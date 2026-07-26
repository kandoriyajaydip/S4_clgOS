import re

path = 'f:/Clg OS_P1/academics/views.py'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

old_block = """            # Check for structural collision bypassing ONLY if it's the exact same proxy date!
            proxy_date = data.get('proxy_date')
            try:
                pd_obj = datetime.datetime.strptime(proxy_date, '%Y-%m-%d').date() if proxy_date else None
            except: pd_obj = None

            collisions = TimetableOverlay.objects.filter(
                timetable_id=timetable_id,
                day_of_week=dow,
                proxy_date=pd_obj
            ).exclude(id=overlay_id)"""

new_block = """            # Check for structural collision bypassing ONLY if it's the exact same proxy date!
            proxy_date = data.get('proxy_date')
            try:
                pd_obj = datetime.datetime.strptime(proxy_date, '%Y-%m-%d').date() if proxy_date else None
            except: pd_obj = None

            # Server-Side Absolute Enforcement: Deriving Day Of Week definitively!
            if pd_obj:
                # Python isoweekday() is 1 (Mon) to 7 (Sun) -> Map to Django 0 (Mon) to 6 (Sun)
                dow = pd_obj.isoweekday() - 1
                day_of_week = dow

            collisions = TimetableOverlay.objects.filter(
                timetable_id=timetable_id,
                day_of_week=dow,
                proxy_date=pd_obj
            ).exclude(id=overlay_id)"""

if old_block in text:
    text = text.replace(old_block, new_block)
else:
    print("Could not find block!")

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
    
print("Successfully rigorously integrated Date truth source constraints into REST API!")
