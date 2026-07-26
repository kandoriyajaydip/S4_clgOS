import os
import re

for root, _, files in os.walk('f:/Clg OS_P1/templates'):
    for file in files:
        if file == 'import_students.html':
            p = os.path.join(root, file)
            with open(p, 'r', encoding='utf-8') as f:
                t = f.read()
            t = re.sub(r'\{\{\s*item\.(total_found|inserted|skipped|failed)\s*\}\}', 
                       lambda m: f'\n    {{{{ item.{m.group(1)} }}}}\n', t, flags=re.DOTALL)
            with open(p, 'w', encoding='utf-8') as f:
                f.write(t)
            print("Fixed", p)
