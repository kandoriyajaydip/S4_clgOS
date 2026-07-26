import re

with open('rendered.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Extract sidebar.html
sidebar_start = "<!-- Sidebar -->"
sidebar_end = '<!-- Page Content -->'

s_idx1 = text.find(sidebar_start)
s_idx2 = text.find(sidebar_end, s_idx1)

if s_idx1 != -1 and s_idx2 != -1:
    sidebar_html = text[s_idx1:s_idx2]
    
    # Replace absolute URLs with Django templates
    replacements = {
        'href="/dashboard/"': 'href="{% url \'home\' %}"',
        'href="/core/os/my_profile/"': 'href="{% url \'os_placeholder\' \'my_profile\' %}"',
        'href="/core/os/edit_profile/"': 'href="{% url \'os_placeholder\' \'edit_profile\' %}"',
        'href="/core/os/change_password/"': 'href="{% url \'os_placeholder\' \'change_password\' %}"',
        'href="/academics/management/"': 'href="{% url \'calendar_management\' %}"',
        'href="/academics/calendar/"': 'href="{% url \'academic_calendar\' %}"',
        'href="/core/os/timetable/"': 'href="{% url \'timetable_view\' %}"',
        'href="/core/os/attendance/"': 'href="{% url \'attendance_student\' %}"',
    }
    for old, new in replacements.items():
        sidebar_html = sidebar_html.replace(old, new)
        
    sidebar_html = re.sub(r'href="/core/os/([^/]+)/"', r'href="{% url \'os_placeholder\' \'\1\' %}"', sidebar_html)
    
    # Write sidebar.html
    with open('templates/sidebar.html', 'w', encoding='utf-8') as sf:
        sf.write(sidebar_html)
    print("RESTORED sidebar.html.")
