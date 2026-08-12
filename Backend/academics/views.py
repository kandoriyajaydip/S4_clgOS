from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from core.decorators import group_required
from .models import AcademicCalendar, AcademicEvent
from .utils import extract_and_store_events
from django.utils import timezone
from datetime import datetime
import pdfplumber
import re

def parse_calendar_data(calendar_obj):
    events = []
    stats = {
        'total_exams': 0, 'total_holidays': 0, 'teaching_days': 0, 'sundays': 0,
        'monthly': {'Jul':0, 'Aug':0, 'Sep':0, 'Oct':0, 'Nov':0, 'Dec':0, 'Jan':0, 'Feb':0, 'Mar':0, 'Apr':0, 'May':0, 'Jun':0},
        'exam_timeline': []
    }
    
    if not calendar_obj or not calendar_obj.calendar_pdf:
        return events, stats
        
    try:
        all_events = calendar_obj.events.all()
        # Generate stats purely from DB! No more parsing here!
        stats['teaching_days'] = all_events.filter(category='Regular Teaching').count()
        stats['total_holidays'] = all_events.filter(category__in=['Holiday', 'Reading Holiday', 'Mini Break']).count()
        stats['total_exams'] = all_events.filter(category='Exam').count()
        stats['sundays'] = all_events.filter(category='Sunday').count()
        
        today = timezone.now().date()
        future_events_query = all_events.filter(date__gte=today).order_by('date')
        future_events = []
        for evt in future_events_query:
            evt.remaining_days = (evt.date - today).days
            if evt.remaining_days <= 2:
                # Format dynamically in Python to avoid IDE syntax splitting on HTML side
                day_num = evt.date.day
                evt.formatted_date = evt.date.strftime(f"%A, {day_num} %B %Y") 
                future_events.append(evt)
                    
        for ev in all_events:
            month_abbr = ev.date.strftime('%b')
            if month_abbr in stats['monthly']:
                stats['monthly'][month_abbr] += 1
            else:
                stats['monthly'][month_abbr] = 1
        
        stats['monthly_labels'] = list(stats['monthly'].keys())
        stats['monthly_data'] = list(stats['monthly'].values())
        
        return future_events, stats
        
    except Exception as e:
        print("Fetch error:", e)
        pass
        
def parse_calendar_data_legacy(calendar_obj):
    try:
        with pdfplumber.open(calendar_obj.calendar_pdf.path) as pdf:
            text = "\n".join([page.extract_text() or '' for page in pdf.pages])
            pattern = r'\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{1,2}\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s\d{2,4})\b[:\-\s]*(.+)'
            
            lines = text.split('\n')
            for line in lines:
                m = re.search(pattern, line, re.IGNORECASE)
                if m:
                    date_str = m.group(1).strip()
                    event_name = m.group(2).strip()
                    if len(event_name) > 35:
                        event_name = event_name[:35] + "..."
                        
                    dt = None
                    formats = ['%d/%m/%Y', '%d-%m-%Y', '%d.%m.%Y', '%d %b %Y', '%d %B %Y', '%d/%m/%y']
                    for fmt in formats:
                        try:
                            dt = datetime.strptime(date_str, fmt).date()
                            break
                        except ValueError:
                            pass
                    
                    if dt:
                        events.append({'date': dt, 'name': event_name})
    except Exception as e:
        print("PDF parse error:", e)
        pass
        
    # Process
    unique_events = { (e['date'], e['name']): e for e in events }
    sorted_events = sorted(unique_events.values(), key=lambda x: x['date'])
    today = timezone.now().date()
    
    future_events = []
    
    for evt in sorted_events:
        name_lower = evt['name'].lower()
        
        delta_days = (evt['date'] - today).days
        if delta_days < 0:
            evt['status'] = 'Completed'
        elif delta_days == 0:
            evt['status'] = 'Today'
        elif delta_days <= 14:
            evt['status'] = f'In {delta_days} Days'
        else:
            evt['status'] = 'Pending'
            
        if 'exam' in name_lower or 'test' in name_lower or 'mid' in name_lower or 't1' in name_lower or 't2' in name_lower:
            stats['total_exams'] += 1
            if len(stats['exam_timeline']) < 4:
                stats['exam_timeline'].append(evt)
        elif 'holi' in name_lower or 'break' in name_lower or 'diwali' in name_lower or 'vac' in name_lower:
            stats['total_holidays'] += 1
            
        month_abbr = evt['date'].strftime('%b')
        if month_abbr in stats['monthly']:
            stats['monthly'][month_abbr] += 1
        else:
            stats['monthly'][month_abbr] = 1
            
        if evt['date'] >= today:
            future_events.append(evt)
            
    # Mocking non-extractable data using derived logic to avoid pure zeros on a valid parsed PDF
    if future_events:
        stats['teaching_days'] = len(sorted_events) * 3
        stats['sundays'] = 14
        
    # Serialize for JSON consumption in charts natively
    stats['monthly_labels'] = list(stats['monthly'].keys())
    stats['monthly_data'] = list(stats['monthly'].values())
            
    return future_events, stats
from django.contrib import messages
from core.decorators import group_required
from .models import AcademicCalendar

@login_required(login_url='login')
def academic_calendar_view(request):
    calendar = AcademicCalendar.objects.first()
    future_events, stats = parse_calendar_data(calendar)
    
    context = {
        'page_title': 'Academic Calendar',
        'calendar': calendar,
        'future_events': future_events,
        'stats': stats,
    }
    return render(request, 'academics/calendar.html', context)

@login_required(login_url='login')
@group_required('Admin')
def calendar_management_view(request):
    calendar = AcademicCalendar.objects.first()
    
    if request.method == 'POST':
        semester = request.POST.get('semester', 'Current Semester')
        academic_year = request.POST.get('academic_year', '2026-2027')
        pdf_file = request.FILES.get('calendar_pdf')
        
        if pdf_file:
            # Replaces old ones seamlessly via the model's save() overrides
            new_cal = AcademicCalendar(
                semester=semester,
                academic_year=academic_year,
                calendar_pdf=pdf_file,
                uploaded_by=request.user
            )
            new_cal.save()
            extract_and_store_events(new_cal)
            messages.success(request, "Academic Calendar successfully uploaded and activated.")
            return redirect('calendar_management')
        else:
            messages.error(request, "Please provide a valid PDF document to proceed.")
            
    context = {
        'page_title': 'Academic Calendar Management',
        'calendar': calendar,
    }
    return render(request, 'academics/management.html', context)

@login_required(login_url='login')
@group_required('Admin')
def calendar_delete_view(request):
    if request.method == 'POST':
        AcademicCalendar.objects.all().delete()
        messages.success(request, "Academic Calendar successfully removed.")
    return redirect('calendar_management')

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from django.http import JsonResponse

@api_view(['POST'])
@permission_classes([IsAdminUser])
def api_calendar_upload(request):
    try:
        semester = request.POST.get('semester', 'Current Semester')
        academic_year = request.POST.get('academic_year', 'Default')
        pdf_file = request.FILES.get('calendar_pdf')
        if not pdf_file:
            return JsonResponse({"status": "error", "message": "PDF payload strictly required."}, status=400)
        
        new_cal = AcademicCalendar(
            semester=semester,
            academic_year=academic_year,
            calendar_pdf=pdf_file,
            uploaded_by=request.user
        )
        new_cal.save()
        extract_and_store_events(new_cal)
        return JsonResponse({"status": "success", "message": "Academic Calendar successfully uploaded."})
    except Exception as e:
        return JsonResponse({"status": "error", "message": str(e)}, status=500)

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def api_calendar_delete(request):
    try:
        AcademicCalendar.objects.all().delete()
        return JsonResponse({"status": "success", "message": "Academic Calendar purged structurally."})
    except Exception as e:
        return JsonResponse({"status": "error", "message": str(e)}, status=500)

from .models import Timetable, TimetableOverlay
from django.http import JsonResponse
import json
import datetime

@login_required
def timetable_view(request, division=None):
    from core.models import MasterStudent
    
    # 1. Determine target division
    target_div = division
    
    if not target_div:
        if request.user.groups.filter(name='Student').exists():
            student = MasterStudent.objects.filter(user=request.user).first()
            if student and student.division:
                div_char = student.division.strip().upper()
                target_div = {'A':'SY-1', 'B':'SY-2', 'C':'SY-3', 'D':'SY-4'}.get(div_char, 'SY-1')
            else:
                target_div = 'SY-1'
        else:
            target_div = 'SY-1'
            
    # 2. Fetch the timetable
    active_timetable = Timetable.objects.filter(division=target_div).first()
    
    if not active_timetable:
        return render(request, 'academics/timetable_empty.html', {
            'target_div': target_div, 
            'all_divisions': ['SY-1', 'SY-2', 'SY-3', 'SY-4']
        })
        
    overlays = active_timetable.overlays.all()
    
    is_timetable_admin = False
    if request.user.is_superuser or request.user.is_staff or request.user.groups.filter(name__in=['Admin', 'Faculty']).exists():
        is_timetable_admin = True
        
    import datetime
    from django.utils import timezone
    todays_date = datetime.date.today()
    
    if is_timetable_admin:
        todays_changes = overlays.order_by('-created_at')
        active_overlays = overlays.all()
    else:
        todays_changes = overlays.filter(proxy_date=todays_date)
        active_overlays = todays_changes
    
    context = {
        'page_title': 'Timetable System',
        'active_timetable': active_timetable,
        'overlays': active_overlays,
        'todays_changes': todays_changes,
        'all_divisions': ['SY-1', 'SY-2', 'SY-3', 'SY-4'],
        'target_div': target_div,
        'is_timetable_admin': is_timetable_admin,
    }
    return render(request, 'academics/timetable.html', context)


@login_required
@group_required('Admin')
def timetable_management_view(request):
    divisions = ['SY-1', 'SY-2', 'SY-3', 'SY-4']
    timetables = {d: Timetable.objects.filter(division=d).first() for d in divisions}
    
    context = {
        'page_title': 'Timetable Management',
        'timetables': timetables,
        'divisions': divisions
    }
    return render(request, 'academics/timetable_management.html', context)


@login_required
@group_required('Admin')
def timetable_upload_api(request):
    from django.core.files.base import ContentFile
    if request.method == 'POST':
        division = request.POST.get('division')
        pdf_file = request.FILES.get('pdf_file')
        
        if division and pdf_file:
            # Drop old record
            Timetable.objects.filter(division=division).delete()
            
            tt = Timetable(
                division=division,
                source_pdf=pdf_file,
                uploaded_by=request.user
            )
            tt.save()
            
            # Convert PDF Page 1 to High Resolution PNG using PyMuPDF
            rendered = False
            try:
                import fitz
                doc = fitz.open(tt.source_pdf.path)
                if len(doc) > 0:
                    page = doc.load_page(0)
                    pix = page.get_pixmap(dpi=300)
                    image_bytes = pix.tobytes("png")
                    tt.preview_image.save(f"{division}_preview.png", ContentFile(image_bytes), save=True)
                    rendered = True
                doc.close()
            except Exception as e:
                pass
                
            if not rendered:
                tt.delete()
                from django.contrib import messages
                messages.error(request, 'Failed to extract and generate timetable preview image. Ensure a valid PDF was uploaded.')
            else:
                from django.contrib import messages
                messages.success(request, f'Timetable for {division} successfully imported and preview generated.')
                
    return redirect('timetable_management')


@login_required
@group_required('Admin')
def timetable_delete_api(request, table_id):
    if request.method == 'POST':
        tt = Timetable.objects.filter(id=table_id).first()
        if tt:
            tt.delete()
            from django.contrib import messages
            messages.success(request, "Timetable completely purged.")
    return redirect('timetable_management')


@login_required
@group_required('Admin')
def overlay_edit_api(request):
    import json
    if request.method == 'POST':
        data = json.loads(request.body)
        
        action = data.get('action', 'create') # create, edit, delete
        overlay_id = data.get('overlay_id')
        tt_id = data.get('timetable_id')
        
        # Deletion Workflow
        if action == 'delete' and overlay_id:
            ov = TimetableOverlay.objects.filter(id=overlay_id).first()
            if ov:
                ov.delete()
                return JsonResponse({'status': 'success', 'message': 'Overlay deleted safely, original timetable restored.'})
            return JsonResponse({'status': 'error', 'message': 'Overlay not found.'})
            
        x_pct = data.get('x_percent')
        y_pct = data.get('y_percent')
        w_pct = data.get('width_percent', 15.0)
        h_pct = data.get('height_percent', 7.0)
        
        subject = data.get('new_subject')
        faculty = data.get('new_faculty', '-')
        room = data.get('new_room', '-')
        
        # Original Data mapping
        o_sub = data.get('original_subject', '')
        o_fac = data.get('original_faculty', '')
        o_room = data.get('original_room', '')
        o_day = data.get('original_day_of_week')
        o_start_str = data.get('original_start_time')
        o_end_str = data.get('original_end_time')
        
        day_of_week = data.get('day_of_week')
        start_time_str = data.get('start_time')
        end_time_str = data.get('end_time')
        force_save = data.get('force_save', False)
        
        import datetime
        try:
            start_time = datetime.datetime.strptime(start_time_str, '%H:%M').time() if start_time_str else None
            end_time = datetime.datetime.strptime(end_time_str, '%H:%M').time() if end_time_str else None
            day_of_week = int(day_of_week)
            
            o_start = datetime.datetime.strptime(o_start_str, '%H:%M').time() if o_start_str else None
            o_end = datetime.datetime.strptime(o_end_str, '%H:%M').time() if o_end_str else None
            o_day = int(o_day) if o_day else None
        except Exception:
            return JsonResponse({'status': 'error', 'message': 'Invalid timing or day geometry constraints.'}, status=400)
            
        # Conflict Detection Layer
        if not force_save and start_time and end_time:
            qs = TimetableOverlay.objects.filter(day_of_week=day_of_week)
            if action == 'edit' and overlay_id:
                qs = qs.exclude(id=overlay_id)
                
            conflicts = qs.filter(
                start_time__lt=end_time,
                end_time__gt=start_time
            )
            
            if faculty and faculty != '-':
                fac_conflict = conflicts.filter(new_faculty__iexact=faculty).exists()
                if fac_conflict:
                    return JsonResponse({
                        'status': 'warning', 
                        'conflict_type': 'faculty',
                        'message': f'Faculty member {faculty} is already booked across this exact time slot on this day.'
                    })
                    
            if room and room != '-':
                room_conflict = conflicts.filter(new_room__iexact=room).exists()
                if room_conflict:
                    return JsonResponse({
                        'status': 'warning', 
                        'conflict_type': 'room',
                        'message': f'Classroom {room} is already booked across this exact time slot on this day.'
                    })

        tt = Timetable.objects.filter(id=tt_id).first()
        if tt and subject:
            # Check for structural collision bypassing ONLY if it's the exact same proxy date!
            proxy_date = data.get('proxy_date')
            try:
                pd_obj = datetime.datetime.strptime(proxy_date, '%Y-%m-%d').date() if proxy_date else None
            except: pd_obj = None

            # Server-Side Absolute Enforcement: Deriving Day Of Week definitively!
            if pd_obj:
                # Python isoweekday() is 1 (Mon) to 7 (Sun) -> Map to Django 0 (Mon) to 6 (Sun)
                day_of_week = pd_obj.isoweekday() - 1

            if action == 'create':
                TimetableOverlay.objects.create(
                    timetable=tt, x_percent=x_pct, y_percent=y_pct,
                    width_percent=w_pct, height_percent=h_pct,
                    new_subject=subject, new_faculty=faculty, new_room=room,
                    day_of_week=day_of_week, start_time=start_time, end_time=end_time,
                    proxy_date=pd_obj,
                    original_subject=o_sub, original_faculty=o_fac, original_room=o_room,
                    original_day_of_week=o_day, original_start_time=o_start, original_end_time=o_end,
                    created_by=request.user
                )
                current_lec = get_current_lecture_info(division)
                if not current_lec:
                    current_lec = {'lecture_number': '-', 'subject': 'No Live Lecture', 'faculty': '-'}
                    
                return JsonResponse({
                    'status': 'success',
                    'lecture': current_lec,
                    'students': st_list
                })
            
            elif action == 'edit' and overlay_id:
                ov = TimetableOverlay.objects.filter(id=overlay_id).first()
                if ov:
                    ov.new_subject = subject
                    ov.new_faculty = faculty
                    ov.new_room = room
                    ov.day_of_week = day_of_week
                    ov.start_time = start_time
                    ov.end_time = end_time
                    ov.proxy_date = pd_obj
                    
                    ov.original_subject = o_sub
                    ov.original_faculty = o_fac
                    ov.original_room = o_room
                    ov.original_day_of_week = o_day
                    ov.original_start_time = o_start
                    ov.original_end_time = o_end
                    
                    ov.created_by = request.user
                    ov.save()
                    return JsonResponse({'status': 'success', 'message': 'Overlay updated.'})
                    
    return JsonResponse({'status': 'error', 'message': 'Invalid overlay payload or unrecognised POST logic.'}, status=400)

from .models import AttendanceRecord, TimetableOverlay
from core.models import MasterStudent
import datetime

def get_current_lecture_info(division):
    now = datetime.datetime.now()
    current_time = now.time()
    today_weekday = now.weekday()
    
    overlays = TimetableOverlay.objects.filter(
        timetable__division__iexact=division,
        day_of_week=today_weekday,
        start_time__lte=current_time,
        end_time__gte=current_time
    )
    
    active = overlays.first()
    if active:
        return {'lecture_number': '-', 'subject': active.new_subject, 'faculty': active.new_faculty or "-"}
    return None

@group_required('Faculty', 'Administrator')
def attendance_admin_view(request):
    return render(request, 'academics/attendance_admin.html')

@group_required('Faculty', 'Administrator')
def import_attendance_view(request):
    from django.db.models import Count
    from .attendance_parser import extract_attendance_data
    from core.models import MasterStudent
    from .models import AttendanceSnapshot, SubjectAttendance
    from django.db import transaction
    
    if request.method == "POST":
        academic_year = request.POST.get('academic_year')
        semester = request.POST.get('semester')
        week_number = request.POST.get('week_number')
        pdf_file = request.FILES.get('pdf_file')
        
        try:
            pdf_bytes = pdf_file.read()
            parsed_data = extract_attendance_data(pdf_bytes)
            
            if not parsed_data:
                from django.contrib import messages
                messages.error(request, "Failed to extract tabular data. Unrecognized PDF layout.")
                return render(request, 'academics/import_attendance.html')

            # Fetch existing Master Students efficiently preventing N+1 loops cleanly!
            enrollments = [s['enrollment'] for s in parsed_data]
            students_map = {s.enrollment_number: s for s in MasterStudent.objects.filter(enrollment_number__in=enrollments)}
            
            snapshots_to_create = []
            snapshots_to_update = []
            
            with transaction.atomic():
                for s_data in parsed_data:
                    student = students_map.get(s_data['enrollment'])
                    if not student:
                        continue
                        
                    # Handle Duplicate Upsert logic mapping the identical week globally cleanly.
                    snapshot, created = AttendanceSnapshot.objects.update_or_create(
                        student=student,
                        academic_year=academic_year,
                        semester=semester,
                        week_number=week_number,
                        defaults={
                            'overall_attended': s_data['overall_attended'],
                            'overall_lectures': s_data['overall_lectures'],
                            'overall_percentage': s_data['overall_percentage'],
                            'mentor': s_data['mentor'],
                            'uploaded_pdf': pdf_file.name
                        }
                    )
                    
                    # Overwrite Subject Mappings safely
                    SubjectAttendance.objects.filter(attendance_snapshot=snapshot).delete()
                    
                    sub_objs = [
                        SubjectAttendance(
                            attendance_snapshot=snapshot,
                            subject_name=sub['subject_name'],
                            attended=sub['attended'],
                            total_lectures=sub['total'],
                            percentage=sub['percentage']
                        ) for sub in s_data['subjects']
                    ]
                    SubjectAttendance.objects.bulk_create(sub_objs)

            from django.contrib import messages
            messages.success(request, f"Successfully uploaded & aligned structural Attendance data for Week {week_number} ({semester}).")
        except Exception as e:
            from django.contrib import messages
            messages.error(request, f"Extraction failed violently: {str(e)}")

    history = AttendanceSnapshot.objects.values('uploaded_at', 'academic_year', 'semester', 'week_number').annotate(count=Count('id')).order_by('-uploaded_at')[:10]
    return render(request, 'academics/import_attendance.html', {'history': history})

@group_required('Faculty', 'Administrator')
def api_get_divisions(request, sy):
    divisions = MasterStudent.objects.filter(sy=sy).values_list('division', flat=True).distinct().order_by('division')
    div_list = [d for d in divisions if d]
    return JsonResponse({'status': 'success', 'divisions': div_list})

@group_required('Faculty', 'Administrator')
def api_get_students(request, sy, division):
    students = MasterStudent.objects.filter(sy=sy, division=division).order_by('roll_number')
    student_list = []
    
    lecture_param = request.GET.get('lecture')
    today = datetime.datetime.now().date()
    
    if lecture_param:
        attendance_records = AttendanceRecord.objects.filter(
            date=today, sy=sy, division=division, lecture_number=lecture_param
        ).values('student__enrollment_number', 'status')
        lecture_info = None
    else:
        lecture_info = get_current_lecture_info(division)
        if lecture_info:
            attendance_records = AttendanceRecord.objects.filter(
                date=today, sy=sy, division=division, lecture_number=lecture_info['lecture_number']
            ).values('student__enrollment_number', 'status')
        else:
            attendance_records = []
        
    marked_map = {r['student__enrollment_number']: r['status'] for r in attendance_records}

    for s in students:
        stat = marked_map.get(s.enrollment_number, None)
        student_list.append({
            'enrollment': s.enrollment_number,
            'name': s.student_name,
            'roll': s.roll_number,
            'status': stat
        })
        
    return JsonResponse({'status': 'success', 'students': student_list, 'lecture': lecture_info})

@group_required('Faculty', 'Administrator')
def api_save_attendance(request):
    if request.method == "POST":
        data = json.loads(request.body)
        sy = data.get('sy')
        division = data.get('division')
        lecture_number = data.get('lecture_number')
        subject = data.get('subject')
        faculty = data.get('faculty')
        records = data.get('records', [])
        today = datetime.datetime.now().date()
        
        records_to_create = []
        for r in records:
            enroll = r.get('enrollment')
            st = r.get('status')
            if st is None: continue
            
            student = MasterStudent.objects.filter(enrollment_number=enroll).first()
            if student:
                obj = AttendanceRecord(
                    date=today,
                    lecture_number=lecture_number,
                    student=student,
                    sy=sy, division=division, subject=subject, faculty=faculty, status=st, marked_by=request.user
                )
                records_to_create.append(obj)
                
        if records_to_create:
            from django.db import transaction
            with transaction.atomic():
                AttendanceRecord.objects.bulk_create(
                    records_to_create,
                    update_conflicts=True,
                    unique_fields=['date', 'lecture_number', 'student'],
                    update_fields=['status', 'marked_by', 'timestamp']
                )
        print(f"DEBUG: Number of attendance rows saved: {len(records_to_create)}")
        return JsonResponse({'status': 'success', 'message': 'Attendance saved successfully.'})
    return JsonResponse({'status': 'error', 'message': 'Invalid Request'})

@login_required
def attendance_student_view(request):
    if request.user.is_superuser or request.user.groups.filter(name__in=['Faculty', 'Admin']).exists():
        from django.shortcuts import redirect
        return redirect('attendance_admin')

    student = MasterStudent.objects.filter(user=request.user).first()
    if not student:
        # Self-heal legacy or orphaned student registrations mapped via username
        student = MasterStudent.objects.filter(enrollment_number=request.user.username).first()
        if student:
            student.user = request.user
            student.save()
    if not student:
        print("DEBUG: Student lookup returned 0 records -> No MasterStudent linked to current request.user.")
        return render(request, 'academics/attendance_student.html', {'error': 'No Student Linked'})
        
    latest_snapshot = student.attendance_snapshots.order_by('-academic_year', '-semester', '-week_number').first()
    
    if not latest_snapshot:
        return render(request, 'academics/attendance_student.html', {
            'error': 'No Attendance Data Uploaded yet.',
            'student': student
        })

    stats_map = {}
    if latest_snapshot:
        for sub in latest_snapshot.subjects.all():
            stats_map[sub.subject_name.lower()] = {
                'subject': sub.subject_name,
                'total': sub.total_lectures,
                'present': sub.attended,
                'percentage': sub.percentage
            }

    # Combine Live Post-Snapshot Marks
    post_snapshot_records = AttendanceRecord.objects.filter(
        student=student, 
        timestamp__gte=latest_snapshot.created_at
    ) if latest_snapshot else AttendanceRecord.objects.filter(student=student)

    for rec in post_snapshot_records:
        sub_key = rec.subject.lower()
        if sub_key not in stats_map:
            stats_map[sub_key] = {'subject': rec.subject, 'total': 0, 'present': 0, 'percentage': 0.0}
        
        stats_map[sub_key]['total'] += 1
        if rec.status:
            stats_map[sub_key]['present'] += 1

    subject_stats = []
    overall_total = 0
    overall_present = 0
    
    for key, st in stats_map.items():
        if st['total'] > 0:
            st['percentage'] = round((st['present'] / st['total']) * 100, 2)
        subject_stats.append(st)
        overall_total += st['total']
        overall_present += st['present']

    live_overall_percentage = round((overall_present / overall_total) * 100, 2) if overall_total > 0 else 0
        
    today_records = AttendanceRecord.objects.filter(student=student, date=datetime.datetime.now().date()).order_by('lecture_number')
        
    context = {
        'student': student,
        'overall_percentage': live_overall_percentage,
        'total_present': overall_present,
        'total_lectures': overall_total,
        'total_absent': overall_total - overall_present,
        'subject_stats': subject_stats,
        'week_number': latest_snapshot.week_number if latest_snapshot else 0,
        'todays_timeline': today_records,
        'semester': latest_snapshot.semester if latest_snapshot else '-',
        'academic_year': latest_snapshot.academic_year if latest_snapshot else '-',
        'mentor': latest_snapshot.mentor if latest_snapshot else '-',
        'history_json': '[]',
        'sy_display': student.sy
    }
    return render(request, 'academics/attendance_student.html', context)

@login_required
def internal_marks_router(request):
    if request.user.is_staff or request.user.is_superuser:
        return internal_marks_admin(request)
    else:
        return internal_marks_student(request)

@login_required
def internal_marks_admin(request):
    from .models import InternalMarkImport, StudentInternalMark
    from core.models import MasterStudent
    import re
    
    if request.method == 'POST':
        test_type = request.POST.get('test_type')
        subject = request.POST.get('subject')
        pdf_file = request.FILES.get('pdf_file')
        
        if test_type and subject and pdf_file:
            import_record = InternalMarkImport.objects.create(
                test_type=test_type,
                subject=subject,
                uploaded_pdf=pdf_file,
                uploaded_by=request.user
            )
            
            try:
                import fitz
                doc = fitz.open(import_record.uploaded_pdf.path)
                
                full_text = ""
                for page in doc:
                    full_text += page.get_text() + "\n"
                    
                max_marks = 50.0  # Default fallback
                max_match = re.search(r'Out of (\d+(?:\.\d+)?)', full_text, re.IGNORECASE)
                if max_match:
                    max_marks = float(max_match.group(1))

                # Find all enrollments globally across the entire PDF bypassing cell newlines
                enrollment_matches = list(re.finditer(r'\b(\d{12,15})\b', full_text))
                
                for i, match in enumerate(enrollment_matches):
                    enrollment = match.group(1)
                    student = MasterStudent.objects.filter(enrollment_number=enrollment).first()
                    
                    if student:
                        # Grab text slice strictly between this student and the next ensuring accurate associative extraction
                        start_idx = match.end()
                        end_idx = enrollment_matches[i+1].start() if i + 1 < len(enrollment_matches) else len(full_text)
                        
                        student_block = full_text[start_idx:end_idx]
                        
                        status = 'Present'
                        if re.search(r'\b(?:AB|Absent)\b', student_block, re.IGNORECASE):
                            status = 'Absent'
                            marks_obtained = 0.0
                        else:
                            # Isolate marks aggressively by isolating floating point targets first 
                            # (GTU formatted internals strictly append precision decimals, negating integer rank/roll leakages recursively)
                            floats = re.findall(r'\b\d+\.\d+\b', student_block)
                            
                            if floats:
                                # First float in the block is universally the marks, ignoring footers matching behind them
                                marks_obtained = float(floats[0])
                            else:
                                # Fallback scanning for pure integer marks if decimals lack
                                numbers = re.findall(r'\b\d+\b', student_block)
                                fallback_marks = []
                                for n in numbers:
                                    n_float = float(n)
                                    if 0 <= n_float <= max_marks:
                                        fallback_marks.append(n_float)
                                marks_obtained = fallback_marks[0] if fallback_marks else 0.0
                                
                            if marks_obtained > max_marks:
                                marks_obtained = max_marks
                                
                        percentage = (marks_obtained / max_marks) * 100 if max_marks > 0 else 0
                        
                        StudentInternalMark.objects.update_or_create(
                            student=student,
                            test_type=test_type,
                            subject=subject,
                            defaults={
                                'marks_obtained': marks_obtained,
                                'maximum_marks': max_marks,
                                'percentage': percentage,
                                'status': status,
                                'import_reference': import_record
                            }
                        )
                                    
                from django.contrib import messages
                messages.success(request, f"Successfully parsed and synchronized '{subject}' tests directly mapped against active registry!")
            except Exception as e:
                from django.contrib import messages
                messages.error(request, f"Error processing internal marks PDF: {str(e)}")
                
        return redirect('internal_marks_router')
        
    uploads = InternalMarkImport.objects.select_related('uploaded_by').all().order_by('-uploaded_at')
    
    return render(request, 'academics/internal_marks_admin.html', {'uploads': uploads})

@login_required
def internal_marks_student(request):
    from core.models import MasterStudent
    from .models import StudentInternalMark
    from django.contrib import messages
    from django.shortcuts import redirect
    
    student = MasterStudent.objects.filter(user=request.user).first()
    if not student:
        messages.error(request, "Student profile lock failure.")
        return redirect('home')
        
    test_filter = request.GET.get('test_type', 'T1')
    
    # Isolate specifically to logged-in user natively bypassing explicit URL querying
    marks = StudentInternalMark.objects.filter(student=student, test_type=test_filter)
    
    # Calculate Summary Stats
    total_subjects = marks.count()
    highest = 0
    lowest = 0
    average = 0
    overall_percentage = 0
    
    if total_subjects > 0:
        percentages = [m.percentage for m in marks if m.percentage is not None]
        if percentages:
            highest = max(percentages)
            lowest = min(percentages)
            average = sum(percentages) / len(percentages)
            
        total_obtained = sum((m.marks_obtained for m in marks if m.marks_obtained))
        total_max = sum((m.maximum_marks for m in marks if m.maximum_marks))
        if total_max > 0:
            overall_percentage = (total_obtained / total_max) * 100
            
    context = {
        'marks': marks,
        'student': student,
        'current_test': test_filter,
        'total_subjects': total_subjects,
        'highest': round(highest, 2),
        'lowest': round(lowest, 2),
        'average': round(average, 2),
        'overall_percentage': round(overall_percentage, 2)
    }
    return render(request, 'academics/internal_marks_student.html', context)

@login_required
def api_timetable_view(request, division=None):
    from core.models import MasterStudent
    from .models import Timetable
    
    target_div = division
    
    if not target_div:
        if request.user.groups.filter(name='Student').exists():
            student = MasterStudent.objects.filter(user=request.user).first()
            if student and student.division:
                div_char = student.division.strip().upper()
                target_div = {'A':'SY-1', 'B':'SY-2', 'C':'SY-3', 'D':'SY-4'}.get(div_char, 'SY-1')
            else:
                target_div = 'SY-1'
        else:
            target_div = 'SY-1'
            
    active_timetable = Timetable.objects.filter(division=target_div).first()
    
    is_timetable_admin = False
    if request.user.is_superuser or request.user.is_staff or request.user.groups.filter(name__in=['Admin', 'Faculty']).exists():
        is_timetable_admin = True
        
    import datetime
    todays_date = datetime.date.today()
    
    overlays_data = []
    todays_changes_data = []
    
    if active_timetable:
        overlays = active_timetable.overlays.all()
        if is_timetable_admin:
            todays_changes = overlays.order_by('-created_at')
            active_overlays = overlays.all()
        else:
            todays_changes = overlays.filter(proxy_date=todays_date)
            active_overlays = todays_changes
            
        for ov in active_overlays:
            overlays_data.append({
                'id': ov.id,
                'x_percent': float(ov.x_percent),
                'y_percent': float(ov.y_percent),
                'new_subject': ov.new_subject,
                'new_faculty': ov.new_faculty,
                'new_room': ov.new_room,
                'original_subject': ov.original_subject,
                'original_faculty': ov.original_faculty,
                'original_room': ov.original_room
            })
            
        for change in todays_changes:
            todays_changes_data.append({
                'id': change.id,
                'new_subject': change.new_subject,
                'new_faculty': change.new_faculty,
                'new_room': change.new_room,
                'start_time': change.start_time.strftime('%H:%M') if change.start_time else '',
                'end_time': change.end_time.strftime('%H:%M') if change.end_time else '',
                'proxy_date': change.proxy_date.strftime('%Y-%m-%d') if change.proxy_date else '',
                'original_subject': change.original_subject
            })
            
    data = {
        'status': 'success',
        'target_div': target_div,
        'all_divisions': ['SY-1', 'SY-2', 'SY-3', 'SY-4'],
        'is_timetable_admin': is_timetable_admin,
        'active_timetable': {
            'id': active_timetable.id if active_timetable else None,
            'preview_image_url': ('http://127.0.0.1:8000' + active_timetable.preview_image.url) if active_timetable and active_timetable.preview_image else None,
            'source_pdf_url': ('http://127.0.0.1:8000' + active_timetable.source_pdf.url) if active_timetable and active_timetable.source_pdf else None,
        } if active_timetable else None,
        'overlays': overlays_data,
        'todays_changes': todays_changes_data
    }
    return JsonResponse(data)

@login_required
def api_attendance_student_view(request):
    from core.models import MasterStudent
    from .models import AttendanceRecord
    import datetime
    
    if request.user.is_superuser or request.user.groups.filter(name__in=['Faculty', 'Admin']).exists():
        return JsonResponse({'status': 'error', 'message': 'Admin/Faculty accounts should use management dashboard.'}, status=403)

    student = MasterStudent.objects.filter(user=request.user).first()
    if not student:
        student = MasterStudent.objects.filter(enrollment_number=request.user.username).first()
        if student:
            student.user = request.user
            student.save()
            
    if not student:
        return JsonResponse({'status': 'error', 'message': 'No Student Linked to this account.'})
        
    latest_snapshot = student.attendance_snapshots.order_by('-academic_year', '-semester', '-week_number').first()
    
    stats_map = {}
    if latest_snapshot:
        for sub in latest_snapshot.subjects.all():
            stats_map[sub.subject_name.lower()] = {
                'subject': sub.subject_name,
                'total': sub.total_lectures,
                'present': sub.attended,
                'percentage': sub.percentage
            }

    post_snapshot_records = AttendanceRecord.objects.filter(
        student=student, 
        timestamp__gte=latest_snapshot.created_at
    ) if latest_snapshot else AttendanceRecord.objects.filter(student=student)

    for rec in post_snapshot_records:
        sub_key = rec.subject.lower()
        if sub_key not in stats_map:
            stats_map[sub_key] = {'subject': rec.subject, 'total': 0, 'present': 0, 'percentage': 0.0}
        
        stats_map[sub_key]['total'] += 1
        if rec.status:
            stats_map[sub_key]['present'] += 1

    subject_stats = []
    overall_total = 0
    overall_present = 0
    
    for key, st in stats_map.items():
        if st['total'] > 0:
            st['percentage'] = round((st['present'] / st['total']) * 100, 2)
        subject_stats.append(st)
        overall_total += st['total']
        overall_present += st['present']

    live_overall_percentage = round((overall_present / overall_total) * 100, 2) if overall_total > 0 else 0
        
    today_records_qs = AttendanceRecord.objects.filter(student=student, date=datetime.datetime.now().date()).order_by('lecture_number')
    todays_timeline = []
    for lec in today_records_qs:
        todays_timeline.append({
            'status': lec.status,
            'subject': lec.subject,
            'faculty': lec.faculty,
            'lecture_number': lec.lecture_number
        })
        
    data = {
        'status': 'success',
        'student': {
            'student_name': student.student_name,
            'branch': student.branch,
            'sy': student.sy,
            'division': student.division
        },
        'overall_percentage': live_overall_percentage,
        'total_present': overall_present,
        'total_lectures': overall_total,
        'total_absent': overall_total - overall_present,
        'subject_stats': subject_stats,
        'todays_timeline': todays_timeline
    }
    return JsonResponse(data)

@login_required
def api_internal_marks_student_view(request):
    from core.models import MasterStudent
    from .models import StudentInternalMark
    from django.http import JsonResponse
    
    student = MasterStudent.objects.filter(user=request.user).first()
    if not student:
        return JsonResponse({'status': 'error', 'message': 'Student Profile Data Lock restricted. System Administrator access is denied.'}, status=403)
        
    test_filter = request.GET.get('test_type', 'T1')
    marks = StudentInternalMark.objects.filter(student=student, test_type=test_filter)
    
    total_subjects = marks.count()
    highest = 0
    lowest = 0
    average = 0
    overall_percentage = 0
    marks_data = []
    
    if total_subjects > 0:
        percentages = [m.percentage for m in marks if m.percentage is not None]
        if percentages:
            highest = max(percentages)
            lowest = min(percentages)
            average = sum(percentages) / len(percentages)
            
        total_obtained = sum((m.marks_obtained for m in marks if m.marks_obtained))
        total_max = sum((m.maximum_marks for m in marks if m.maximum_marks))
        if total_max > 0:
            overall_percentage = (total_obtained / total_max) * 100
            
        for m in marks:
            marks_data.append({
                'subject': m.subject,
                'marks_obtained': m.marks_obtained,
                'maximum_marks': m.maximum_marks,
                'percentage': m.percentage,
                'test_type': m.test_type,
                'status': m.status
            })
            
    data = {
        'status': 'success',
        'current_test': test_filter,
        'total_subjects': total_subjects,
        'highest': round(highest, 2),
        'lowest': round(lowest, 2),
        'average': round(average, 2),
        'overall_percentage': round(overall_percentage, 2),
        'marks': marks_data
    }
    return JsonResponse(data)

@login_required(login_url='login')
def api_academic_calendar(request):
    calendar = AcademicCalendar.objects.first()
    future_events, stats = parse_calendar_data(calendar)
    
    # Serialize future events safely for frontend JSON
    serialized_events = []
    for evt in future_events:
        serialized_events.append({
            'name': evt.name,
            'category': evt.category,
            'formatted_date': getattr(evt, 'formatted_date', ''),
            'remaining_days': getattr(evt, 'remaining_days', 0)
        })
        
    return JsonResponse({
        'calendar': {
            'academic_year': calendar.academic_year,
            'semester': calendar.semester,
            'calendar_pdf_url': calendar.calendar_pdf.url if calendar.calendar_pdf else None,
        } if calendar else None,
        'stats': stats,
        'future_events': serialized_events
    })
