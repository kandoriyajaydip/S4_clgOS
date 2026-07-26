import codecs

# 1. Add Manage Timetable Button
path_tt = 'f:/Clg OS_P1/templates/academics/timetable.html'
with codecs.open(path_tt, 'r', 'utf-8') as f:
    text_tt = f.read()

injection = """
        {% if request.user.is_superuser or request.user.is_staff %}
        <a href="{% url 'timetable_management' %}" class="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold me-1 d-none d-md-block text-dark hover-lift">
            <i class="bi bi-gear-fill me-2 text-secondary"></i> Manage Timetable
        </a>
        {% else %}
            {% for group in request.user.groups.all %}
                {% if group.name == 'Admin' or group.name == 'Faculty' %}
                <a href="{% url 'timetable_management' %}" class="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold me-1 d-none d-md-block text-dark hover-lift">
                    <i class="bi bi-gear-fill me-2 text-secondary"></i> Manage Timetable
                </a>
                {% endif %}
            {% endfor %}
        {% endif %}
        
        <div class="dropdown ms-2">
"""
if "Manage Timetable" not in text_tt:
    text_tt = text_tt.replace('<div class="dropdown ms-2">', injection)
    with codecs.open(path_tt, 'w', 'utf-8') as f:
        f.write(text_tt)

# 2. Update Placeholder Phrasing
path_empty = 'f:/Clg OS_P1/templates/academics/timetable_empty.html'
with codecs.open(path_empty, 'r', 'utf-8') as f:
    text_empty = f.read()

text_empty = text_empty.replace("Timetable Not Available Yet", "Timetable Not Available")
text_empty = text_empty.replace("The administrative team has not yet mapped the schedule grid for <strong>{{ target_div }}</strong>. Once released, your dynamic HTML timetable will automatically populate here.", "The timetable for this division has not been uploaded yet. Please check back later or contact your department.")

with codecs.open(path_empty, 'w', 'utf-8') as f:
    f.write(text_empty)

# 3. Suppress Exception Output in API
path_views = 'f:/Clg OS_P1/academics/views.py'
with codecs.open(path_views, 'r', 'utf-8') as f:
    text_views = f.read()

text_views = text_views.replace('print("PDF Extraction Exception: ", e)', "messages.error(request, 'PDF parser encountered structural deviations. Triggered backup grid generation payload.')")
with codecs.open(path_views, 'w', 'utf-8') as f:
    f.write(text_views)

print("UI Refinements and Graceful Degration active.")
