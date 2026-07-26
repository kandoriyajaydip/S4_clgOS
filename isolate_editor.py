import os

# 1. Update views.py to pass is_timetable_admin
path_views = 'f:/Clg OS_P1/academics/views.py'
with open(path_views, 'r', encoding='utf-8') as f:
    views_text = f.read()

if "is_timetable_admin =" not in views_text:
    injection = """
    # Today's Schedule and Changes
    today_weekday = timezone.now().weekday()
    
    is_timetable_admin = False
    if request.user.is_superuser or request.user.is_staff or request.user.groups.filter(name__in=['Admin', 'Faculty']).exists():
        is_timetable_admin = True
"""
    views_text = views_text.replace("    # Today's Schedule and Changes\n    today_weekday = timezone.now().weekday()", injection)
    
    context_injection = """        'todays_changes': todays_changes,
        'is_timetable_admin': is_timetable_admin,
    }"""
    views_text = views_text.replace("        'todays_changes': todays_changes,\n    }", context_injection)
    
    with open(path_views, 'w', encoding='utf-8') as f:
        f.write(views_text)

# 2. Update timetable.html
path_html = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path_html, 'r', encoding='utf-8') as f:
    html_text = f.read()

# Change header
html_text = html_text.replace('<h5 class="fw-bold text-dark mb-4 ms-2">Weekly Schedule Array</h5>', '<h5 class="fw-bold text-dark mb-4 ms-2">Weekly Schedule</h5>')

# Wrap empty slots for admin only
empty_block_1 = """                    {% else %}
                    {% if is_timetable_admin %}
                    <div class="lec-empty" data-id="{{ l.id }}" data-day="{{ day_index }}"
                        data-tt="{{ active_timetable.id }}" data-start="{{ l.start_time|time:'H:i' }}"
                        data-end="{{ l.end_time|time:'H:i' }}" oncontextmenu="showContextMenu(event, this)">
                        <i class="bi bi-plus-circle me-2"></i> Unassigned Slot
                    </div>
                    {% endif %}
                    {% endif %}"""
html_text = html_text.replace("""                    {% else %}
                    <div class="lec-empty" data-id="{{ l.id }}" data-day="{{ day_index }}"
                        data-tt="{{ active_timetable.id }}" data-start="{{ l.start_time|time:'H:i' }}"
                        data-end="{{ l.end_time|time:'H:i' }}" oncontextmenu="showContextMenu(event, this)">
                        <i class="bi bi-plus-circle me-2"></i> Unassigned Slot
                    </div>
                    {% endif %}""", empty_block_1)

empty_block_2 = """                    {% empty %}
                    {% if is_timetable_admin %}
                    <div class="lec-empty" style="opacity: 0.5;" data-day="{{ day_index }}"
                        data-tt="{{ active_timetable.id }}" oncontextmenu="showContextMenu(event, this, true)">
                        <i class="bi bi-plus-circle me-2"></i> Append Lecture Block
                    </div>
                    {% endif %}"""
html_text = html_text.replace("""                    {% empty %}
                    <div class="lec-empty" style="opacity: 0.5;" data-day="{{ day_index }}"
                        data-tt="{{ active_timetable.id }}" oncontextmenu="showContextMenu(event, this, true)">
                        <i class="bi bi-plus-circle me-2"></i> Append Lecture Block
                    </div>""", empty_block_2)

with open(path_html, 'w', encoding='utf-8') as f:
    f.write(html_text)

print("Safeguarded the layout!")
