import os

path = r'f:\Clg OS_P1\templates\studyhub\student_hub.html'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Eliminate the stubborn template newline regardless of \r\n or \n securely
content = content.replace("{{ rec.title\n                                    }}", "{{ rec.title }}")
content = content.replace("{{ rec.title\r\n                                    }}", "{{ rec.title }}")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("DOM Template Successfully Forced!")
