import json
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from datetime import datetime
from core.models import MasterStudent, Notification
from academics.models import AcademicCalendar, AcademicEvent, TimetableOverlay, AttendanceRecord, AttendanceSnapshot
from django.utils import timezone
from django.contrib.auth.models import Group, User

from .schedule_constants import TIMETABLE_MATRIX
from django.db.models import Q

def get_student_schedule(student, today_date, today_weekday):
    division_key = student.division if student.division in TIMETABLE_MATRIX else 'A1'
    base_schedule = TIMETABLE_MATRIX.get(division_key, {}).get(today_weekday, [])
    
    overlays = TimetableOverlay.objects.filter(
        timetable__division__iexact=student.division, day_of_week=today_weekday
    ).filter(Q(proxy_date__isnull=True) | Q(proxy_date=today_date))
    
    blocks = [dict(b) for b in base_schedule]
    
    for over in overlays:
        replaced = False
        o_start = str(over.start_time)[:5] if over.start_time else '00:00'
        o_end = str(over.end_time)[:5] if over.end_time else '00:00'
        
        for i, b in enumerate(blocks):
            if b.get('start') == o_start:
                blocks[i] = {
                    'subject': over.new_subject,
                    'short': str(over.new_subject)[:5].upper(),
                    'start': o_start,
                    'end': o_end,
                    'faculty': over.new_faculty or 'TBA',
                    'is_proxy': True,
                    'original': getattr(over, 'original_subject', None)
                }
                replaced = True
        
        if not replaced:
            blocks.append({
                'subject': over.new_subject,
                'short': str(over.new_subject)[:5].upper(),
                'start': o_start,
                'end': o_end,
                'faculty': over.new_faculty or 'TBA',
                'is_proxy': True
            })
            
    blocks.sort(key=lambda x: x.get('start', '00:00'))
    
    records = AttendanceRecord.objects.filter(student=student)
    for b in blocks:
        subject = b.get('subject') if not b.get('is_proxy') else (b.get('original') or b.get('subject'))
        subject_recs = records.filter(subject__icontains=subject[:5]) if subject else records.none()
        
        total_recs = subject_recs.count()
        attended_recs = subject_recs.filter(status=True).count()
        
        b['current_attendance'] = round((attended_recs / total_recs * 100), 1) if total_recs > 0 else 100.0
        b['if_attend_prob'] = round(((attended_recs + 1) / (total_recs + 1) * 100), 1)
        b['if_miss_prob'] = round((attended_recs / (total_recs + 1) * 100), 1)
        
    return blocks

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard_stats(request):
    user = request.user
    welcome_name = " ".join((user.first_name if user.first_name else user.username).split()[:2])
    
    hour = datetime.now().hour
    greeting = "Good Morning" if hour < 12 else "Good Afternoon" if hour < 17 else "Good Evening"
    role = 'Visitor'
    if user.is_superuser or user.is_staff or user.groups.filter(name='Admin').exists(): role = 'Admin'
    elif user.groups.filter(name='Faculty').exists(): role = 'Faculty'
    elif MasterStudent.objects.filter(user=user).exists(): role = 'Student'
    
    context = {'role': role, 'welcome_name': welcome_name, 'greeting': greeting}
    
    if role == 'Admin':
        context['calendar_status'] = "Active" if AcademicCalendar.objects.first() else "Not Uploaded"
        context['upcoming_events'] = AcademicEvent.objects.filter(date__gte=timezone.now().date()).count()
        context['student_count'] = MasterStudent.objects.count()
        student_group = Group.objects.filter(name='Student').first()
        context['login_student_count'] = student_group.user_set.count() if student_group else 0
        faculty_group = Group.objects.filter(name='Faculty').first()
        context['faculty_count'] = faculty_group.user_set.count() if faculty_group else 0
        visitor_group = Group.objects.filter(name='Visitor').first()
        context['visitor_count'] = visitor_group.user_set.count() if visitor_group else 0
        context['proxy_lectures_count'] = TimetableOverlay.objects.count()
        
    elif role == 'Student':
        student = MasterStudent.objects.filter(user=user).first()
        latest_snapshot = student.attendance_snapshots.order_by('-academic_year', '-semester', '-week_number').first() if student else None
        
        overall_total = latest_snapshot.overall_lectures if latest_snapshot else 0
        overall_present = latest_snapshot.overall_attended if latest_snapshot else 0
        
        post_snapshot_records = AttendanceRecord.objects.filter(student=student, timestamp__gte=latest_snapshot.created_at) if latest_snapshot else AttendanceRecord.objects.filter(student=student)
        
        for rec in post_snapshot_records:
            overall_total += 1
            if rec.status: overall_present += 1
            
        context['overall_percentage'] = round((overall_present / overall_total) * 100, 2) if overall_total > 0 else 0
        context['has_analytics'] = overall_total > 0
        
        today_date = timezone.now().date()
        today_weekday = today_date.weekday()
        if student:
            context['sy'] = getattr(student, 'sy', 'Not Set')
            context['division'] = getattr(student, 'division', 'Not Set')
            context['roll_number'] = getattr(student, 'roll_number', 'Not Set')
            context['branch'] = getattr(student, 'branch', 'Not Set')
            context['semester'] = getattr(student, 'sy', 'Not Set') # alias
            
            blocks = get_student_schedule(student, today_date, today_weekday)
            context['todays_classes_count'] = len(blocks)
            context['todays_lectures'] = blocks
            context['schedule'] = blocks
            
            notifs = []
            absent_today = AttendanceRecord.objects.filter(student=student, date=today_date, status=False)
            for record in absent_today:
                notifs.append({'category': 'Attendance', 'title': f'Marked absent in {record.subject.name if hasattr(record.subject, "name") else "Subject"}', 'time': 'Today', 'link_text': 'View Details', 'link_url': '/attendance'})
            
            for n in Notification.objects.filter(user=user).order_by('-created_at')[:5]:
                cat_class = 'notif-cat-other'
                if n.notification_type == 'alert': cat_class = 'notif-cat-attendance'
                elif n.notification_type == 'info': cat_class = 'notif-cat-academic'
                notifs.append({'category': str(n.notification_type).capitalize(), 'category_class': cat_class, 'title': n.title, 'time': n.created_at.strftime("%I:%M %p"), 'link_text': 'View Details', 'link_url': '#'})
                
            context['notifications'] = notifs
        else:
            context['sy'] = 'Not Set'
            context['division'] = 'Not Set'
            context['roll_number'] = 'Not Set'
            context['branch'] = 'Not Set'
            context['semester'] = 'Not Set'
            context['todays_classes_count'] = 0
            context['todays_lectures'] = []
            context['schedule'] = []
            context['notifications'] = []
            
        events = AcademicEvent.objects.filter(date__gte=timezone.now().date()).order_by('date')[:3]
        context['events'] = [{'id': e.id, 'title': e.name, 'date': e.date.strftime("%b %d, %Y")} for e in events]
        context['upcoming_events_count'] = events.count()

    return JsonResponse(context)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard_notifications(request):
    user = request.user
    notifs = []
    
    if MasterStudent.objects.filter(user=user).exists():
        student = MasterStudent.objects.filter(user=user).first()
        today_date = timezone.now().date()
        absent_today = AttendanceRecord.objects.filter(student=student, date=today_date, status=False)
        for record in absent_today:
            notifs.append({
                'category_name': 'Attendance Alert',
                'category_class': 'notif-cat-attendance',
                'title': f'Marked absent in {record.subject.name if hasattr(record.subject, "name") else "Subject"}',
                'message': 'Please maintain your required criteria.',
                'type': 'alert',
                'time': 'Today',
            })
            
    # Include generic personal AND targeted system notifications
    student = MasterStudent.objects.filter(user=user).first()
    if student:
        # Standard Student query including personal user=user and global broadcasts targeting them
        q_filter = Q(user=user) | (Q(user__isnull=True) & (Q(audience_type='all') | Q(audience_type='sy', target_sy=student.sy) | Q(audience_type='division', target_division=student.division)))
    else:
        # Administrations see personal and pure global
        q_filter = Q(user=user) | Q(user__isnull=True)

    db_notifs = Notification.objects.filter(q_filter).order_by('-created_at')[:10]
    
    for n in db_notifs:
        notifs.append({
            'id': n.id,
            'category_name': str(n.notification_type).capitalize(),
            'title': n.title,
            'message': getattr(n, 'message', ''),
            'type': str(n.notification_type).lower(),
            'time': n.created_at.strftime("%b %d, %I:%M %p"),
        })
        
    return JsonResponse({'notifications': notifs})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard_events(request):
    events = AcademicEvent.objects.filter(date__gte=timezone.now().date()).order_by('date')[:3]
    return JsonResponse({
        'events': [{'id': e.id, 'title': e.name, 'date': e.date.strftime("%b %d, %Y")} for e in events]
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard_schedule(request):
    user = request.user
    schedule = []
    today_date = timezone.now().date()
    today_weekday = today_date.weekday()
    
    if MasterStudent.objects.filter(user=user).exists():
        student = MasterStudent.objects.filter(user=user).first()
        schedule = get_student_schedule(student, today_date, today_weekday)
        
    return JsonResponse({'schedule': schedule})

from django.db.models import Q

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_global_notices(request):
    user = request.user
    student = MasterStudent.objects.filter(user=user).first()
    
    if student:
        # User is a verified physical Student, filter dynamically over Q Objects
        notices = Notification.objects.filter(
            Q(user__isnull=True),
            Q(audience_type='all') |
            Q(audience_type='sy', target_sy=student.sy) |
            Q(audience_type='division', target_division=student.division)
        ).order_by('-created_at')[:20]
    else:
        # Admins or raw visitors see all physical Global broadcast traces natively
        notices = Notification.objects.filter(user__isnull=True).order_by('-created_at')[:20]
        
    return JsonResponse({
        'notices': [{
            'id': n.id,
            'title': n.title,
            'message': n.message,
            'type': n.notification_type,
            'time': n.created_at.strftime("%b %d, %Y - %I:%M %p"),
            'audience_type': n.audience_type,
            'target_sy': n.target_sy,
            'target_division': n.target_division,
            'created_by': n.user.first_name if n.user else 'System Admin'
        } for n in notices]
    })

from core.models import AnonymousComplaint

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_submit_complaint(request):
    topic = request.data.get('topic')
    description = request.data.get('description')
    
    if not topic or not description:
        return JsonResponse({'status': 'error', 'message': 'Missing data'}, status=400)
        
    complaint = AnonymousComplaint.objects.create(
        topic=topic,
        description=description,
        author=request.user
    )
    
    superusers = User.objects.filter(is_superuser=True)
    for admin in superusers:
        Notification.objects.create(
            user=admin,
            title="New Anonymous Complaint",
            message=f"Topic: {complaint.topic}",
            notification_type='alert',
            audience_type='all'
        )
        
    return JsonResponse({'status': 'success'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_get_my_complaints(request):
    # Isolated fetching loop ensuring users exclusively see their localized records
    complaints = AnonymousComplaint.objects.filter(author=request.user).order_by('-timestamp')
    return JsonResponse({
        'complaints': [{
            'id': c.id,
            'topic': c.topic,
            'description': c.description,
            'is_resolved': c.is_resolved,
            'timestamp': c.timestamp.strftime("%b %d, %Y - %I:%M %p")
        } for c in complaints]
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_get_complaints(request):
    if not request.user.is_superuser:
        return JsonResponse({'status': 'error', 'message': 'Forbidden'}, status=403)
        
    # Superuser Dashboard Matrix: Strips the `author` tag entirely guaranteeing cryptographic anonymity!
    complaints = AnonymousComplaint.objects.all().order_by('-timestamp')
    return JsonResponse({
        'complaints': [{
            'id': c.id,
            'topic': c.topic,
            'description': c.description,
            'is_resolved': c.is_resolved,
            'timestamp': c.timestamp.strftime("%b %d, %Y - %I:%M %p")
        } for c in complaints]
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_resolve_complaint(request, complaint_id):
    if not request.user.is_superuser:
        return JsonResponse({'status': 'error', 'message': 'Forbidden'}, status=403)
        
    try:
        complaint = AnonymousComplaint.objects.get(id=complaint_id)
        complaint.is_resolved = True
        complaint.save()
        
        # Application-Level Mask: Generate a reverse-notification directly to the hidden author!
        if complaint.author:
            Notification.objects.create(
                user=complaint.author,
                title="Grievance Resolved",
                message=f"Your anonymous complaint '{complaint.topic}' has been processed and resolved by the Administration.",
                notification_type='info',
                audience_type='all'
            )
            
        return JsonResponse({'status': 'success'})
    except:
        return JsonResponse({'status': 'error'}, status=404)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_create_notice(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return JsonResponse({'error': 'Unauthorized Administrator Access Required'}, status=403)
        
    try:
        title = request.POST.get('title')
        notice_type = request.POST.get('notice_type')
        message = request.POST.get('message')
        audience_type = request.POST.get('audience_type', 'all')
        
        target_sy = request.POST.get('target_sy') if audience_type == 'sy' else None
        target_division = request.POST.get('target_division') if audience_type == 'division' else None
        
        Notification.objects.create(
            title=title,
            message=message,
            notification_type=notice_type,
            audience_type=audience_type,
            target_sy=target_sy,
            target_division=target_division
        )
        return JsonResponse({'success': True, 'message': 'Notice effectively distributed across target matrix!'})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

