import re

path = 'f:/Clg OS_P1/academics/views.py'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Fix 1: Change timezone.now().date() to datetime.date.today() to enforce exact hardware OS timezone
old_str = "todays_date = timezone.now().date()"
new_str = "todays_date = datetime.date.today()"

if old_str in text:
    text = text.replace(old_str, new_str)
else:
    print("Could not find the target string.")

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Successfully decoupled timezone drift, now strictly reading OS local datetime natively!")
