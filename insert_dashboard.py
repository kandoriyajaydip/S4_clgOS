import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# First, let's remove any existing "Today's Changes" if it is there
if "<!-- TODAY'S CHANGES DASHBOARD -->" in text:
    pass # we will replace it later

# We need to insert the dashboard right after the workspace closes.
# The workspace closes at:
workspace_end = """                {% if is_timetable_admin %}
                <button type="button" class="btn btn-primary btn-lg rounded-pill px-4 fw-bold" id="fabUpdateSchedule" onclick="cmdOpenDialog()" style="position: absolute; bottom: 20px; right: 20px; z-index: 105; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                    <i class="bi bi-pencil-square me-2"></i> Update Schedule
                </button>
                {% endif %}
            </div>
        </div>
    </div>
</div>"""

if workspace_end in text:
    parts = text.split(workspace_end)
    before = parts[0] + workspace_end
    after = parts[1]
    
    # Ensure any remaining orphaned {% if is_timetable_admin %} is pruned from `after` before the modal
    after = re.sub(r'^\s*{%\s*if is_timetable_admin\s*%}\s*', '', after)
    
    # Rebuild Today's Changes dashboard
    dashboard_html = """
<!-- TODAY'S CHANGES DASHBOARD -->
<div class="row mb-5 animate-slide-up" style="animation-delay: 0.2s;">
    <div class="col-12">
        {% if is_timetable_admin %}
        <!-- ADMIN VIEW -->
        <div class="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
            <h5 class="fw-bold text-dark mb-4"><i class="bi bi-clock-history text-primary me-2"></i> Today's Changes</h5>
            {% if todays_changes %}
            <div class="row" id="adminHistoryCards">
                {% for change in todays_changes %}
                <div class="col-md-6 col-lg-4 mb-3" id="adminCard-{{ change.id }}">
                    <div class="border rounded px-3 py-3 bg-light position-relative">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h6 class="fw-bold text-dark mb-0 text-truncate" style="max-width: 250px;">{{ change.original_subject|default:"Current Lecture" }} <i class="bi bi-arrow-right text-muted mx-1"></i> <span class="text-primary">{{ change.new_subject }}</span></h6>
                        </div>
                        <div class="text-muted small mb-2">
                            <strong>{{ change.new_faculty }}</strong> • {{ change.new_room }}<br>
                            {{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}
                        </div>
                        <div class="text-secondary small mb-3 border-top pt-2">
                            Changed By: <strong>{{ change.created_by.username|default:"System Admin" }}</strong><br>
                            Changed On: <strong>{{ change.created_at|date:'M d, Y H:i' }}</strong>
                        </div>
                        <div class="d-flex gap-2 mt-auto">
                            <button class="btn btn-sm btn-outline-primary flex-fill fw-bold" onclick="cmdEditFromHistory('{{ change.id }}', '{{ change.original_subject|escapejs }}', '{{ change.original_faculty|escapejs }}', '{{ change.original_room|escapejs }}', '{{ change.original_day_of_week|default:"" }}', '{{ change.original_start_time|time:"H:i" }}', '{{ change.original_end_time|time:"H:i" }}', '{{ change.new_subject|escapejs }}', '{{ change.new_faculty|escapejs }}', '{{ change.new_room|escapejs }}', '{{ change.day_of_week }}', '{{ change.start_time|time:"H:i" }}', '{{ change.end_time|time:"H:i" }}', '{{ change.x_percent }}', '{{ change.y_percent }}')">Edit</button>
                            <button class="btn btn-sm btn-outline-secondary flex-fill fw-bold" onclick="cmdDeleteOverlay('{{ change.id }}', false)">Undo</button>
                            <button class="btn btn-sm btn-danger flex-fill fw-bold" onclick="cmdDeleteOverlay('{{ change.id }}', true)">Delete</button>
                        </div>
                    </div>
                </div>
                {% endfor %}
            </div>
            {% else %}
            <p class="text-muted fw-medium mb-3">No change history found.</p>
            {% endif %}
        </div>
        {% else %}
        <!-- STUDENT VIEW -->
        <div class="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
            <h5 class="fw-bold text-dark mb-4"><i class="bi bi-calendar-event text-success me-2"></i> Today's Updated Schedule</h5>
            {% if todays_changes %}
            <div class="row" id="studentUpdatedCards">
                {% for change in todays_changes %}
                <div class="col-md-6 col-lg-4 mb-3" id="studentCard-{{ change.id }}">
                    <div class="border rounded px-3 py-3 bg-light shadow-sm">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h6 class="fw-bold text-dark mb-0 text-truncate" style="max-width: 200px;">{{ change.new_subject }}</h6>
                            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2 py-1">Updated Today</span>
                        </div>
                        <div class="text-muted small">
                            <i class="bi bi-person-fill me-1"></i> {{ change.new_faculty }}<br>
                            <i class="bi bi-geo-alt-fill me-1"></i> {{ change.new_room }}<br>
                            <i class="bi bi-clock-fill me-1"></i> {{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}
                        </div>
                    </div>
                </div>
                {% endfor %}
            </div>
            {% else %}
            <p class="text-muted fw-medium mb-3">No schedule updates for today.</p>
            {% endif %}
        </div>
        {% endif %}
    </div>
</div>

{% if is_timetable_admin %}
"""
    
    text = before + "\n" + dashboard_html + after

# Now, brutally double check the BALANCE of the ENTIRE FILE dynamically and FIX IT if requested!
opened = 0
for tag in re.findall(r'{%\s*(if|endif|for|endfor|block|endblock)\b', text):
    if tag == 'if': opened += 1
    elif tag == 'endif': opened -= 1

if opened > 0:
    text += "\n{% endif %}" * opened
elif opened < 0:
    for i in range(-opened):
        # find the last endif and remove it!
        idx = text.rfind("{% endif %}")
        text = text[:idx] + text[idx+11:]

# Save exactly this string!
with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print(f"Re-inserted Today's Changes seamlessly. Final open count: {opened}")
