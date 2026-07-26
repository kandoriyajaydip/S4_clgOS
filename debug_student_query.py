import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import Timetable, TimetableOverlay
import datetime
from django.utils import timezone

print("=================================================")
print("STEP 1: DATABASE RECORDS")
print("=================================================")
overlays = TimetableOverlay.objects.all()
for ov in overlays:
    print(f"ID: {ov.id} | Div: {ov.timetable.division} | X:{ov.x_percent}% Y:{ov.y_percent}% | Proxy Date: {ov.proxy_date} | Weekday: {ov.day_of_week} | Subj: {ov.new_subject} | Fac: {ov.new_faculty} | Room: {ov.new_room} | Time: {ov.start_time} - {ov.end_time} | CreatedAt: {ov.created_at}")

print("\n=================================================")
print("STEP 2: STUDENT TIMETABLE VIEW SIMULATION")
print("=================================================")
todays_date = datetime.date.today()
print(f"Today's actual date: {todays_date}")
print(f"Today's weekday: {todays_date.isoweekday()} (1:Mon, 7:Sun)")

# Pick the first timetable just to simulate
tt = Timetable.objects.first()
if tt:
    student_div = tt.division
else:
    student_div = "N/A"
print(f"Current student division: {student_div}")
print(f"Current student lecture group: N/A")

if tt:
    queryset = tt.overlays.filter(proxy_date=todays_date)
else:
    queryset = TimetableOverlay.objects.none()
    
print(f"Current queryset SQL: {queryset.query}")

print("\n=================================================")
print("STEP 3 & 4 & 5: RESULTS & WHY")
print("=================================================")
print(f"len(queryset): {len(queryset)}")
print("\n--- DETAILED MISMATCH LOGS ---")
if tt:
    all_div_overlays = tt.overlays.all()
    for ov in all_div_overlays:
        if ov.proxy_date == todays_date:
            print(f"Match found! ID {ov.id} matches today's date ({todays_date}).")
        else:
            print(f"Filter MISS: Overlay {ov.id} has Proxy Date '{ov.proxy_date}' != Today '{todays_date}'.")

print("\n=================================================")
print("TEMPLATE CONTEXT (SIMULATED)")
print("=================================================")
print(f"active_timetable: {tt}")
print(f"todays_changes: {queryset}")
print(f"overlays: {queryset}")
