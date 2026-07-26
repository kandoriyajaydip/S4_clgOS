import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# The error was caused because text.split('{% if is_timetable_admin %}') matched line 160 instead of the one before the modal.
# Resulting in:
# b1 (up to visualizer) + new_visualizer + "{% if is_timetable_admin %}" + "auto{% else %}none{% endif %}; max-width: 100%;" ...

start_bad = text.find("{% if is_timetable_admin %}auto{% else %}none{% endif %};")
if start_bad != -1:
    # We need to find where the duplicated block ends. 
    # It ends right before the NEXT occurrence of `<!-- Overlay Generator Modal -->` which was what `a1` was originally supposed to start with.
    # Wait, original `a1` was supposed to be: "{% if is_timetable_admin %}\n\n<!-- Overlay Generator Modal -->"
    # The duplicate block contains another "<!-- Today's Changes Visualizer -->", then "{% if is_timetable_admin %}", then "<!-- Overlay Generator Modal -->"
    
    # So if we search for "<!-- Today's Changes Visualizer -->" starting from `start_bad`, and then find the NEXT "<!-- Overlay Generator Modal -->"
    
    next_visualizer = text.find("<!-- Today's Changes Visualizer -->", start_bad)
    # The `{ % if is_timetable_admin % }` we actually wanted was right before the modal.
    # Let's find "<!-- Overlay Generator Modal -->" after `start_bad`
    resume_idx = text.find("{% if is_timetable_admin %}", next_visualizer)
    
    if resume_idx != -1:
        # Delete everything from `start_bad` up to `resume_idx`
        fixed_text = text[:start_bad] + text[resume_idx:]
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(fixed_text)
        print("Duplicated block successfully pruned!")
    else:
        print("Could not find resume idx!")
else:
    print("Could not find bad block!")

