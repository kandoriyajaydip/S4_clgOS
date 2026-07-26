import os
path = r'f:\Clg OS_P1\templates\studyhub\student_hub.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Strip any Django default filters entirely from rec.description to strictly yield the fallback string natively
text = text.replace('|default:"Auto-curated resource perfectly mapping into your active syllabus bounds."', '')
text = text.replace('|default: "Auto-curated resource perfectly mapping into your active syllabus bounds."', '')

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("DOM Description Engine Successfully Purged!")
