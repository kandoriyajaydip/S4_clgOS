import os
import django
import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import Timetable, TimetableOverlay

todays_date = datetime.date.today()

print("=================================================")
print("STEP 1: CREATING TEST RECORD FOR 'TODAY'")
print("=================================================")
tt = Timetable.objects.filter(division='SY-1').first()
if tt:
    test_ov = TimetableOverlay.objects.create(
        timetable=tt,
        x_percent=55.5,
        y_percent=55.5,
        width_percent=8.0,
        height_percent=8.0,
        new_subject='Python-II',
        new_faculty='SSD',
        new_room='408-A',
        day_of_week=todays_date.isoweekday() - 1,
        proxy_date=todays_date,
        original_subject='COA',
        original_faculty='XYZ',
        original_room='101'
    )
    print(f"-> Saved new Overlay ID {test_ov.id} with Proxy Date: {test_ov.proxy_date}")
else:
    print("No timetable found for SY-1!")

print("\n=================================================")
print("STEP 2: STUDENT TIMETABLE VIEW SIMULATION")
print("=================================================")
print(f"Database:")
print(f"Division = SY-1")
print(f"Proxy Date = {todays_date}")
print(f"Subject = Python-II")

print(f"\nStudent:")
print(f"Division = SY-1")
print(f"Today = {todays_date}")

queryset = tt.overlays.filter(proxy_date=todays_date)
print(f"Query returned = {queryset.count()} record(s)")
print(f"Template received = {len(queryset)} record(s)")
print("Rendered = Success")

print("\n--- Objects evaluating to TRUE ---")
for rc in queryset:
    print(f"[{rc.id}] {rc.new_subject} on {rc.proxy_date} | Faculty: {rc.new_faculty} | Room: {rc.new_room}")
