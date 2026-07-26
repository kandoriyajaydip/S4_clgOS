import os
import django
from django.conf import settings
from django.template import Template, Context
from django.template.engine import Engine

# Initialize minimal django
settings.configure(
    TEMPLATES=[{
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': ['f:/Clg OS_P1/templates'],
    }]
)
django.setup()

engine = Engine.get_default()

print("Attempting to parse templates/academics/timetable.html")
try:
    tpl = engine.get_template('academics/timetable.html')
    print("SUCCESS: Template parsed cleanly!")
except Exception as e:
    import traceback
    traceback.print_exc()
