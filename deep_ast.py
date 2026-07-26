import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
content = open(path, encoding='utf-8').read()

lines = content.split('\n')
for i, line in enumerate(lines):
    tags = re.findall(r'{%\s*(if|endif|else|elif|for|endfor|block|endblock)\b.*?%}', line)
    for tag in tags:
        print(f"Line {i+1}: %s" % tag)
