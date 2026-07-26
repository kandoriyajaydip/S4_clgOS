import os
import django
import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import Timetable, TimetableOverlay
from django.template import Engine, Context
from django.test import RequestFactory
from django.contrib.auth.models import User, Group

tt = Timetable.objects.filter(division='SY-1').first()
today = datetime.date.today()
ov = TimetableOverlay.objects.filter(timetable=tt, proxy_date=today).first()

print("=================================================")
print("STEP 7: FINAL OUTPUT")
print("=================================================")

print("Database:")
if ov:
    print(f"Division = {ov.timetable.division}")
    print(f"Column = (X:{ov.x_percent}, Y:{ov.y_percent})")
    print(f"Proxy Date = {ov.proxy_date}")
else:
    print("No valid overlay found.")

print("\nStudent:")
print("Division = SY-1")
print(f"Today = {today}")

qs = tt.overlays.filter(proxy_date=today)
print(f"Query returned = {qs.count()} record(s)")

# Simulate Template Render
factory = RequestFactory()
request = factory.get('/academics/timetable/')
request.user = User.objects.filter(is_superuser=False).first() # typical student
if not request.user:
    request.user = User.objects.first()

contextdict = {
    'request': request,
    'todays_changes': qs,
    'is_timetable_admin': False
}

tpl_string = """
        {% if is_timetable_admin %}
            Admin View Block
        {% else %}
            {% if todays_changes %}
                <div id="studentUpdatedCards">
                {% for change in todays_changes %}
                    <div id="studentCard-{{ change.id }}">{{ change.new_subject }}</div>
                {% endfor %}
                </div>
            {% else %}
                <p>No schedule updates for today.</p>
            {% endif %}
        {% endif %}
"""

engine = Engine.get_default()
template = engine.from_string(tpl_string)
rendered = template.render(Context(contextdict))

print(f"Template received = {len(qs)} record(s)")
if "studentCard-" in rendered:
    print("Rendered = Success")
else:
    print("Rendered = Failed")

print("\n--- RENDERED HTML SNIPPET ---")
print(rendered.strip())
