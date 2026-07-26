import os
import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add Proxy Date Field
# Change col-md-4 to col-md-3 for the New Day row to fit 4 columns gracefully
old_new_day = """                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Day</label>
                    <select class="form-select" name="day_of_week" required>"""
new_new_day = """                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">New Day</label>
                    <select class="form-select" name="day_of_week" required>"""
if old_new_day in text: text = text.replace(old_new_day, new_new_day)

old_times = """                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Start Time</label>
                    <input type="time" class="form-control" name="start_time" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New End Time</label>
                    <input type="time" class="form-control" name="end_time" required>
                </div>"""
new_times = """                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">Proxy Date</label>
                    <input type="date" class="form-control" name="proxy_date" required>
                </div>
                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">New Start Time</label>
                    <input type="time" class="form-control" name="start_time" required>
                </div>
                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">New End Time</label>
                    <input type="time" class="form-control" name="end_time" required>
                </div>"""
if old_times in text: text = text.replace(old_times, new_times)

# 2. Update Admin History Card
old_admin_hist = """                        <div class="text-secondary small mb-3 border-top pt-2">
                            Changed By: <strong>{{ change.created_by.username|default:"System Admin" }}</strong><br>
                            Changed On: <strong>{{ change.created_at|date:'M d, Y H:i' }}</strong>
                        </div>"""
new_admin_hist = """                        <div class="text-secondary small mb-3 border-top pt-2">
                            Proxy Date: <strong class="text-dark">{{ change.proxy_date|date:'d M Y'|default:"Permanent" }}</strong><br>
                            Changed By: <strong>{{ change.created_by.username|default:"System Admin" }}</strong><br>
                            Changed On: <strong>{{ change.created_at|date:'M d, Y H:i' }}</strong>
                        </div>"""
if old_admin_hist in text: text = text.replace(old_admin_hist, new_admin_hist)

# 3. Update Student History Card
old_student_hist = """                        <div class="text-muted small">
                            <i class="bi bi-person-fill me-1"></i> {{ change.new_faculty }}<br>
                            <i class="bi bi-geo-alt-fill me-1"></i> {{ change.new_room }}<br>
                            <i class="bi bi-clock-fill me-1"></i> {{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}
                        </div>"""
new_student_hist = """                        <div class="text-muted small">
                            <i class="bi bi-person-fill me-1"></i> {{ change.new_faculty }}<br>
                            <i class="bi bi-geo-alt-fill me-1"></i> {{ change.new_room }}<br>
                            <i class="bi bi-clock-fill me-1"></i> {{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}<br>
                            <i class="bi bi-calendar-event-fill me-1"></i> Date: <strong class="text-dark">{{ change.proxy_date|date:'d M Y' }}</strong>
                        </div>"""
if old_student_hist in text: text = text.replace(old_student_hist, new_student_hist)

# 4. Update cmdEditFromHistory params in the HTML card button
text = text.replace(
    "onclick=\"cmdEditFromHistory('{{ change.id }}', '{{ change.original_subject|escapejs }}', '{{ change.original_faculty|escapejs }}', '{{ change.original_room|escapejs }}', '{{ change.original_day_of_week|default:\"\" }}', '{{ change.original_start_time|time:\"H:i\" }}', '{{ change.original_end_time|time:\"H:i\" }}', '{{ change.new_subject|escapejs }}', '{{ change.new_faculty|escapejs }}', '{{ change.new_room|escapejs }}', '{{ change.day_of_week }}', '{{ change.start_time|time:\"H:i\" }}', '{{ change.end_time|time:\"H:i\" }}', '{{ change.x_percent }}', '{{ change.y_percent }}')\"",
    "onclick=\"cmdEditFromHistory('{{ change.id }}', '{{ change.proxy_date|date:'Y-m-d'|default:'' }}', '{{ change.original_subject|escapejs }}', '{{ change.original_faculty|escapejs }}', '{{ change.original_room|escapejs }}', '{{ change.original_day_of_week|default:\"\" }}', '{{ change.original_start_time|time:\"H:i\" }}', '{{ change.original_end_time|time:\"H:i\" }}', '{{ change.new_subject|escapejs }}', '{{ change.new_faculty|escapejs }}', '{{ change.new_room|escapejs }}', '{{ change.day_of_week }}', '{{ change.start_time|time:\"H:i\" }}', '{{ change.end_time|time:\"H:i\" }}', '{{ change.x_percent }}', '{{ change.y_percent }}')\""
)

# 5. Update Javascript functions
old_cmd_edit = "function cmdEditFromHistory(id, oSub, oFac, oRoom, oDay, oStart, oEnd, nSub, nFac, nRoom, nDay, nStart, nEnd, xP, yP) {"
new_cmd_edit = "function cmdEditFromHistory(id, pDate, oSub, oFac, oRoom, oDay, oStart, oEnd, nSub, nFac, nRoom, nDay, nStart, nEnd, xP, yP) {"
if old_cmd_edit in text: text = text.replace(old_cmd_edit, new_cmd_edit)

old_form_mapping = """        form.new_subject.value = nSub;
        form.new_faculty.value = nFac;
        form.new_room.value = nRoom;
        form.day_of_week.value = nDay;
        form.start_time.value = nStart;
        form.end_time.value = nEnd;"""
new_form_mapping = """        form.new_subject.value = nSub;
        form.new_faculty.value = nFac;
        form.new_room.value = nRoom;
        form.day_of_week.value = nDay;
        form.proxy_date.value = pDate;
        form.start_time.value = nStart;
        form.end_time.value = nEnd;"""
if old_form_mapping in text: text = text.replace(old_form_mapping, new_form_mapping)

old_payload = """            day_of_week: form.day_of_week.value,
            start_time: form.start_time.value,
            end_time: form.end_time.value,
            new_subject: form.new_subject.value,"""
new_payload = """            day_of_week: form.day_of_week.value,
            proxy_date: form.proxy_date.value,
            start_time: form.start_time.value,
            end_time: form.end_time.value,
            new_subject: form.new_subject.value,"""
if old_payload in text: text = text.replace(old_payload, new_payload)

old_del_payload = """            x_percent: 0, y_percent: 0, day_of_week: '0', start_time: '00:00', end_time: '00:00', new_subject: '-', new_faculty: '-', new_room: '-', original_subject: '-', original_faculty: '-', original_room: '-'"""
new_del_payload = """            x_percent: 0, y_percent: 0, proxy_date: '', day_of_week: '0', start_time: '00:00', end_time: '00:00', new_subject: '-', new_faculty: '-', new_room: '-', original_subject: '-', original_faculty: '-', original_room: '-'"""
if old_del_payload in text: text = text.replace(old_del_payload, new_del_payload)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
    
print("Frontend structural paths seamlessly deployed alongside Proxy Date logic limitations!")
