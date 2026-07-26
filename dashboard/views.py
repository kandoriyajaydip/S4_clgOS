from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from core.models import MasterStudent
from datetime import datetime

@login_required(login_url='login')
def dashboard_home(request):
    welcome_name = ""
    if request.user.is_authenticated:
        name_source = request.user.first_name if request.user.first_name else request.user.username
        welcome_name = " ".join(name_source.split()[:2])
        
    hour = datetime.now().hour
    if hour < 12:
        greeting = "Good Morning"
    elif hour < 17:
        greeting = "Good Afternoon"
    else:
        greeting = "Good Evening"
        
    # Calendar Status Hook
    from academics.models import AcademicCalendar, AcademicEvent
    from django.utils import timezone
    
    calendar_status = "Active" if AcademicCalendar.objects.first() else "Not Uploaded"
    upcoming_events_count = AcademicEvent.objects.filter(date__gte=timezone.now().date()).count()
        
    # Route according to Groups (Strict RBAC Dispatch)
    if request.user.groups.filter(name='Admin').exists() or request.user.is_superuser or request.user.is_staff:
        from django.contrib.auth.models import Group
        
        student_count = MasterStudent.objects.count()
        student_group = Group.objects.filter(name='Student').first()
        login_student_count = student_group.user_set.count() if student_group else 0
        
        faculty_group = Group.objects.filter(name='Faculty').first()
        faculty_count = faculty_group.user_set.count() if faculty_group else 0
        visitor_group = Group.objects.filter(name='Visitor').first()
        visitor_count = visitor_group.user_set.count() if visitor_group else 0
        
        from academics.models import TimetableOverlay
        proxy_lectures_count = TimetableOverlay.objects.count()
        
        context = {
            'welcome_name': welcome_name,
            'greeting': greeting,
            'calendar_status': calendar_status,
            'upcoming_events': upcoming_events_count,
            'student_count': student_count,
            'login_student_count': login_student_count,
            'faculty_count': faculty_count,
            'visitor_count': visitor_count,
            'proxy_lectures_count': proxy_lectures_count,
        }
        return render(request, 'dashboard/admin_dashboard.html', context)
        
    elif request.user.groups.filter(name='Visitor').exists():
        context = {
            'welcome_name': welcome_name,
            'greeting': greeting,
        }
        return render(request, 'dashboard/visitor_dashboard.html', context)
        
    else:
        # Implicitly students, fetch strict model schema payload
        student = MasterStudent.objects.filter(user=request.user).first()
        if not student:
            # Self-heal legacy or orphaned student registrations mapped via username
            student = MasterStudent.objects.filter(enrollment_number=request.user.username).first()
            if student:
                student.user = request.user
                student.save()
        
        # 1. Overall Attendance
        from academics.models import AttendanceRecord, TimetableOverlay, AttendanceSnapshot
        if student:
            latest_snapshot = student.attendance_snapshots.order_by('-academic_year', '-semester', '-week_number').first()
            if latest_snapshot:
                overall_total = latest_snapshot.overall_lectures
                overall_present = latest_snapshot.overall_attended
                
                # Combine Live Post-Snapshot Marks
                post_snapshot_records = AttendanceRecord.objects.filter(
                    student=student, 
                    timestamp__gte=latest_snapshot.created_at
                )
            else:
                overall_total = 0
                overall_present = 0
                post_snapshot_records = AttendanceRecord.objects.filter(student=student)
                
            for rec in post_snapshot_records:
                overall_total += 1
                if rec.status:
                    overall_present += 1
                    
            if overall_total > 0:
                overall_percentage = round((overall_present / overall_total) * 100, 2)
            else:
                overall_percentage = 0
            
            # 2. Timetable (Today's Schedule)
            from django.utils import timezone
            today_date = timezone.now().date()
            today_weekday = today_date.weekday()
            todays_lectures = TimetableOverlay.objects.filter(
                timetable__division__iexact=student.division, 
                day_of_week=today_weekday
            ).order_by('start_time')
            todays_classes_count = todays_lectures.count()
            
            # Notifications Engine
            notifications = []
            
            # Attendance Notifications
            absent_today = AttendanceRecord.objects.filter(student=student, date=today_date, status=False)
            for record in absent_today:
                notifications.append({
                    'category_class': 'notif-cat-attendance',
                    'category_name': 'Attendance',
                    'title': f'Marked absent in {record.subject}',
                    'link_text': 'View Attendance',
                    'time': 'Today'
                })
                
            # Timetable Notifications
            todays_changes = TimetableOverlay.objects.filter(
                timetable__division__iexact=student.division, 
                proxy_date=today_date
            )
            for overlay in todays_changes:
                notifications.append({
                    'category_class': 'notif-cat-academic',
                    'category_name': 'Academic',
                    'title': f'{overlay.new_subject} rescheduled',
                    'link_text': 'View Timetable',
                    'time': 'Today'
                })
        else:
            overall_percentage = 0
            todays_lectures = []
            todays_classes_count = 0
            notifications = []
            
        context = {
            'welcome_name': welcome_name,
            'greeting': greeting,
            'student': student,
            'overall_percentage': overall_percentage,
            'has_analytics': overall_total > 0,
            'todays_lectures': todays_lectures,
            'todays_classes_count': todays_classes_count,
            'upcoming_events_count': upcoming_events_count,
            'notifications': notifications,
        }
        return render(request, 'home.html', context)
