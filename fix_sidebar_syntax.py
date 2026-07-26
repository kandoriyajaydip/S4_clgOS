import os

path = 'f:/Clg OS_P1/templates/sidebar.html'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

fixed = False
for i, line in enumerate(lines):
    if "{% if 'calendar' in request.resolver_match.url_name or 'timetable' in" in line:
        if "request.resolver_match.url_name %}" in lines[i+1]:
            print(f"Found broken multi-line tag at {i+1} and {i+2}")
            # Safely combine them into a single valid django tag on ONE line
            lines[i] = '                        {% if \'calendar\' in request.resolver_match.url_name or \'timetable\' in request.resolver_match.url_name %} aria-expanded="true" {% endif %}>\n'
            lines.pop(i+1)
            fixed = True
            break

if fixed:
    with open(path, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print("Successfully repaired sidebar.html")
else:
    print("Could not find the target broken lines.")
