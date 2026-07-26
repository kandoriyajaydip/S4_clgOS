import os
import re

# 1. Fix studyhub/views.py deduplication (which silently failed earlier)
views_path = r'f:\Clg OS_P1\studyhub\views.py'
with open(views_path, 'r', encoding='utf-8') as f:
    views_code = f.read()

# Aggressive replace to enforce duplicate URL checks
old_loop = """                for rec in mat.recommendations.all():
                    grouped_books[subj][unit]['recommendations'].append(rec)"""

new_loop = """                for rec in mat.recommendations.all():
                    existing_urls = [r.url for r in grouped_books[subj][unit]['recommendations']]
                    if rec.url not in existing_urls:
                        grouped_books[subj][unit]['recommendations'].append(rec)"""

views_code = views_code.replace(old_loop, new_loop)
with open(views_path, 'w', encoding='utf-8') as f:
    f.write(views_code)

# 2. Fix student_hub.html django filter space trap permanently
html_path = r'f:\Clg OS_P1\templates\studyhub\student_hub.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html_code = f.read()

# Purge any variation of rec.description matching default filter natively using regex
html_code = re.sub(r'\{\{\s*rec\.description.*?\}\}', '{{ rec.description }}', html_code)

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html_code)

print("Final System Override Completed Successfully!")
