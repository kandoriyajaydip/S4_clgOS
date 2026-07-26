import os, django, traceback
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from django.template.loader import render_to_string
try:
    render_to_string('dashboard/admin_dashboard.html')
except Exception as e:
    with open('error_log.txt', 'w', encoding='utf-8') as f:
        f.write(f"Message: {str(e)}\n\n")
        traceback.print_exc(file=f)
