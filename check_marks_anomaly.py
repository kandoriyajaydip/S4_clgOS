import os
import sys
import django

sys.path.append('f:\\Clg OS_P1')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import StudentInternalMark

marks = StudentInternalMark.objects.filter(marks_obtained__gt=50.0)
print(f"Anomalous Marks Count: {marks.count()}")
for mark in marks:
    username = mark.student.user.first_name if mark.student and mark.student.user else "NO_USER"
    print(f"Mark: {mark.student.enrollment_number} - {username} - {mark.subject} - {mark.marks_obtained}/{mark.maximum_marks}")

print(f"Marks for K... users:")
for mark in StudentInternalMark.objects.filter(subject__icontains='FSD'):
    name = mark.student.user.first_name if mark.student and mark.student.user else ''
    if name.startswith('K'):
        print(f"Mark for {name} ({mark.student.enrollment_number}): {mark.marks_obtained}")

