import traceback
import sys
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from django.template.loader import get_template

try:
    get_template('academics/calendar.html')
    print("SUCCESS")
except Exception as e:
    with open('err_utf8.txt', 'w', encoding='utf-8') as f:
        traceback.print_exc(file=f)
