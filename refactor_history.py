import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Replace the "Today's Changes" visualizer block entirely.
start_visualizer = "<!-- Today's Changes Visualizer -->"
end_visualizer = "{% if is_timetable_admin %}"

if start_visualizer in text and end_visualizer in text:
    b1 = text.split(start_visualizer)[0]
    a1 = "{% if is_timetable_admin %}" + text.split(end_visualizer, 1)[1]
    
    new_visualizer = """<!-- Timetable Historical Dashboards separated by Roles -->
<div class="row mb-5 animate-slide-up" style="animation-delay: 0.2s;">
    <div class="col-12">
        {% if is_timetable_admin %}
        <!-- Administrator View -> Full Transparency -->
        <div class="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
            <h5 class="fw-bold text-dark mb-4"><i class="bi bi-clock-history text-primary me-2"></i> Admin Change History</h5>
            {% if todays_changes %}
            <div class="row" id="adminHistoryCards">
                {% for change in todays_changes %}
                <div class="col-md-6 col-lg-4 mb-3" id="adminCard-{{ change.id }}">
                    <div class="border rounded px-3 py-3 bg-light position-relative">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h6 class="fw-bold text-dark mb-0 text-truncate" style="max-width: 250px;">{{ change.original_subject|default:"Unmodified" }} <i class="bi bi-arrow-right text-muted mx-1"></i> <span class="text-primary">{{ change.new_subject }}</span></h6>
                        </div>
                        
                        <div class="text-muted small mb-2">
                            <strong>{{ change.new_faculty }}</strong> • {{ change.new_room }}<br>
                            {{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}
                        </div>
                        
                        <div class="text-secondary small mb-3 border-top pt-2">
                            Updated By: <strong>{{ change.created_by.username|default:"System Admin" }}</strong><br>
                            Updated On: <strong>{{ change.created_at|date:'M d, Y H:i' }}</strong>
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
        
        <!-- Student View -> Clean, Abstracted Results -->
        <div class="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
            <h5 class="fw-bold text-dark mb-4"><i class="bi bi-calendar-event text-success me-2"></i> Today's Updated Schedule</h5>
            {% if todays_changes %}
            <div class="row" id="studentUpdatedCards">
                {% for change in todays_changes %}
                <div class="col-md-6 col-lg-4 mb-3" id="studentCard-{{ change.id }}">
                    <div class="border rounded px-3 py-3 bg-light shadow-sm">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h6 class="fw-bold text-dark mb-0 text-truncate" style="max-width: 200px;">{{ change.new_subject }}</h6>
                            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2 py-1"><i class="bi bi-stars"></i> Updated Today</span>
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

"""
    text = b1 + new_visualizer + a1

# 2. Inject `cmdEditFromHistory` and `cmdDeleteOverlay` right before `</script>` ending tag (in the admin logic section at the bottom)
script_end_tag = "</script>\n{% endif %}"
if script_end_tag in text:
    b2 = text.split(script_end_tag)[0]
    a2 = "\n" + script_end_tag + text.split(script_end_tag, 1)[1]
    
    injected_funcs = """
    function cmdEditFromHistory(id, oSub, oFac, oRoom, oDay, oStart, oEnd, nSub, nFac, nRoom, nDay, nStart, nEnd, xP, yP) {
        document.getElementById('overlayAction').value = 'edit';
        document.getElementById('overlayId').value = id;
        document.getElementById('xP').value = xP || '0';
        document.getElementById('yP').value = yP || '0';
        document.getElementById('forceSave').value = 'false';
        
        // Reverse engineer grid col from spatial metrics since it's the only reference
        let dx = parseFloat(xP) || 0;
        let dy = parseFloat(yP) || 0;
        let rc = String.fromCharCode(65 + Math.max(0, Math.min(25, Math.floor(dy / 16.6))));
        let cc = Math.floor(dx / 10) + 1;
        document.getElementById('displayGridCol').value = (dx > 0) ? (rc + cc) : '-';
        
        const form = document.getElementById('overlayForm');
        form.original_subject.value = oSub;
        form.original_faculty.value = oFac;
        form.original_room.value = oRoom;
        form.original_day_of_week.value = oDay;
        form.original_start_time.value = oStart;
        form.original_end_time.value = oEnd;
        
        form.new_subject.value = nSub;
        form.new_faculty.value = nFac;
        form.new_room.value = nRoom;
        form.day_of_week.value = nDay;
        form.start_time.value = nStart;
        form.end_time.value = nEnd;
        
        const modalEl = document.getElementById('addOverlayModal');
        let mInst = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        mInst.show();
    }
    
    function cmdDeleteOverlay(id, requiresConfirmation) {
        if (requiresConfirmation) {
            if(!confirm("Are you sure you want to permanently delete this timetable update?")) return;
        }
        
        const payload = {
            action: 'delete',
            overlay_id: id,
            timetable_id: '{{ active_timetable.id }}',
            // Default placeholder values to pass form serialization checks inside the backend api flawlessly
            x_percent: 0, y_percent: 0, day_of_week: '0', start_time: '00:00', end_time: '00:00', new_subject: '-', new_faculty: '-', new_room: '-', original_subject: '-', original_faculty: '-', original_room: '-'
        };

        fetch("{% url 'overlay_edit' %}", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie('csrftoken')
            },
            body: JSON.stringify(payload)
        })
        .then(r => r.json())
        .then(data => {
            if(data.status === 'success') {
                if (requiresConfirmation) {
                    window.location.reload(); 
                } else {
                    // Undo flow: No page refresh. Prune DOM structures instantly.
                    let adminCard = document.getElementById('adminCard-' + id);
                    if(adminCard) adminCard.remove();
                    
                    let dot = document.querySelector(`.node-dot[data-ov-id='${id}']`);
                    if(dot) dot.remove();
                }
            } else {
                alert(data.message);
            }
        });
    }
"""
    text = b2 + injected_funcs + a2


with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("Role separation and history commands executed smoothly!")
