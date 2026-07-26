import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from django.template.loader import render_to_string
from academics.models import AttendanceRecord
from core.models import MasterStudent
import datetime

student = MasterStudent.objects.filter(student_name__icontains="KANDORIYA JAYDIP").first()
latest_snapshot = student.attendance_snapshots.order_by('-academic_year', '-semester', '-week_number').first()
today_records = AttendanceRecord.objects.filter(student=student, date=datetime.datetime.now().date()).order_by('lecture_number')

print(f"Today records python count: {today_records.count()}")
subject_stats = []
if latest_snapshot:
    for sub in latest_snapshot.subjects.all():
        subject_stats.append({
            'subject': sub.subject_name,
            'total': sub.total_lectures,
            'present': sub.attended,
            'percentage': sub.percentage
        })

context = {
    'student': student,
    'overall_percentage': latest_snapshot.overall_percentage if latest_snapshot else 0,
    'total_present': latest_snapshot.overall_attended if latest_snapshot else 0,
    'total_lectures': latest_snapshot.overall_lectures if latest_snapshot else 0,
    'total_absent': (latest_snapshot.overall_lectures - latest_snapshot.overall_attended) if latest_snapshot else 0,
    'subject_stats': subject_stats,
    'week_number': latest_snapshot.week_number if latest_snapshot else 0,
    'todays_timeline': today_records,
}

html = render_to_string('academics/attendance_student.html', {"request": None, **context})
if "No lectures marked for today" in html:
    print("WARNING: 'No lectures marked' IS in the HTML!")
else:
    print("SUCCESS: Rendered timeline block correctly!")
    import re
    block = re.search(r"Today's Timeline.*?</div>.*?</div>", html, re.DOTALL | re.IGNORECASE)
    if block:
        print("Block extracted:")
        print(block.group(0)[:500])
