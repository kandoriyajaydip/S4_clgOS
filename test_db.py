import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from academics.models import AttendanceRecord, MasterStudent
import datetime

student = MasterStudent.objects.filter(student_name__icontains="KANDORIYA JAYDIP").first()
print("Student:", student)
print("Student ID:", student.id if student else None)

today = datetime.datetime.now().date()
print("Today in python:", today)

recs = AttendanceRecord.objects.filter(student=student, date=today)
print("Queryset Count:", recs.count())
for r in recs:
    print(f"- Record: {r.id}, Date: {r.date}, Lec: {r.lecture_number}")

print("Checking ALL records for this student:")
all_recs = AttendanceRecord.objects.filter(student=student)
print("All count:", all_recs.count())
for r in all_recs:
    print(f"- Record: {r.id}, Date: {r.date}, Lec: {r.lecture_number}")
