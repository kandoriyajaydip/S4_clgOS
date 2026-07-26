import os
import re

# 1. Fix management.html
path_mgmt = 'f:/Clg OS_P1/templates/academics/management.html'
with open(path_mgmt, 'r', encoding='utf-8') as f:
    text_mgmt = f.read()

pattern_mgmt = re.compile(r'<strong class="text-dark">\s*\{\{\s*calendar\.uploaded_by\.first_name\|default:calendar\.uploaded_by\.username\s*\}\}\s*</strong>', re.DOTALL)
rep_mgmt = '''<strong class="text-dark">
    {{ calendar.uploaded_by.first_name|default:calendar.uploaded_by.username }}
</strong>'''

text_mgmt = pattern_mgmt.sub(rep_mgmt, text_mgmt)
with open(path_mgmt, 'w', encoding='utf-8') as f:
    f.write(text_mgmt)


# 2. Fix import_students.html
path_imp = 'f:/Clg OS_P1/templates/accounts/import_students.html'
if os.path.exists(path_imp):
    with open(path_imp, 'r', encoding='utf-8') as f:
        text_imp = f.read()
    
    for field in ['total_found', 'inserted', 'skipped', 'failed']:
        pattern_imp = re.compile(r'\{\{\s*item\.' + field + r'\s*\}\}', re.DOTALL)
        rep_imp = f'\n    {{{{ item.{field} }}}}\n'
        text_imp = pattern_imp.sub(rep_imp, text_imp)
        
    with open(path_imp, 'w', encoding='utf-8') as f:
        f.write(text_imp)

print("Management and Import Students templates successfully insulated!")
