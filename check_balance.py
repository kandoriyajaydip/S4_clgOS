import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
content = open(path, encoding='utf-8').read()

lines = content.split('\n')
stack = []

for i, line in enumerate(lines):
    tags = re.findall(r'{%\s*(if|endif|for|endfor|block|endblock)\b', line)
    for tag in tags:
        if tag in ['if', 'for', 'block']:
            stack.append((tag, i+1))
        elif tag in ['endif', 'endfor', 'endblock']:
            target = {'endif': 'if', 'endfor': 'for', 'endblock': 'block'}
            if stack:
                top = stack[-1]
                if top[0] == target[tag]:
                    stack.pop()
                else:
                    print(f"Error at line {i+1}: expected end{top[0]}, got {tag}. Unclosed {top[0]} is from line {top[1]}")
                    break
            else:
                print(f"Error at line {i+1}: unmatched {tag} without opening tag")
                break

if stack:
    print("UNBALANCED TAGS REMAINING IN FILE:")
    for tag in stack:
        print(f"Line {tag[1]}: {{% {tag[0]} %}}")
