import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import Timetable, TimetableOverlay
from django.utils import timezone

today = timezone.now().date()
print(f"--- SERVER TIME INFO ---")
print(f"Timezone now: {timezone.now()}")
print(f"Today's Date: {today}")
print(f"------------------------\n")

print(f"--- OVERLAYS IN DB ---")
overlays = TimetableOverlay.objects.all()
print(f"Total overlays: {overlays.count()}")
for ov in overlays:
    print(f"ID: {ov.id} | Division: {ov.timetable.division} | Proxy Date: {ov.proxy_date} | New Subject: {ov.new_subject} | Created By: {ov.created_by}")
print(f"------------------------\n")

# Simulate student view
for div in ['SY-1', 'SY-2', 'SY-3', 'SY-4']:
    tt = Timetable.objects.filter(division=div).first()
    if tt:
        div_overlays = tt.overlays.all()
        student_todays_changes = div_overlays.filter(proxy_date=today)
        print(f"Student Division: {div}")
        print(f"Query: div_overlays.filter(proxy_date='{today}')")
        print(f"Matching records: {student_todays_changes.count()}")
        for rc in student_todays_changes:
            print(f"  -> Object: {rc.new_subject} on {rc.proxy_date}")
        print("")
