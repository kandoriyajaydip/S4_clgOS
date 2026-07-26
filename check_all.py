import traceback
import sys
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from django.template.loader import get_template

open('err_all.txt', 'w').close() # clear file

templates = [
    'academics/calendar.html',
    'dashboard/admin_dashboard.html', 
    'dashboard/visitor_dashboard.html', 
    'dashboard/student_dashboard.html', 
    'navbar.html', 
    'sidebar.html', 
    'base.html'
]

for t in templates:
    try:
        get_template(t)
        print(f"OK: {t}")
    except Exception as e:
        with open('err_all.txt', 'a', encoding='utf-8') as f:
            f.write(f"Error in {t}:\n")
            traceback.print_exc(file=f)
