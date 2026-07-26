import os
path='f:/Clg OS_P1/templates/academics/timetable_management.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()
if 'd-flex;' in text:
    print("Found invalid CSS! Fixing...")
    text = text.replace('d-flex;', 'display: flex;')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
else:
    print("All good! CSS is valid.")
