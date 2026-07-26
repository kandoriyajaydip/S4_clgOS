import re
with open(r'f:/Clg OS_P1/templates/academics/calendar.html', 'r', encoding='utf-8') as f:
    t = f.read()
t = re.sub(r'\|\s*default\s*:\s*0', '', t)
t = re.sub(r'\|\s*default\s*:\s*"Semester Schedule"', '', t)
with open(r'f:/Clg OS_P1/templates/academics/calendar.html', 'w', encoding='utf-8') as f:
    f.write(t)
print('SANITIZED HTML DEFAULTS')
