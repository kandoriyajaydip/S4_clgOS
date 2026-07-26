import os
import textwrap

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace Styles
style_block = """
<style>
/* Base modern dashboard styling stripped to basics */
.tt-header-card {
    background: #ffffff;
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: 1px solid rgba(0,0,0,0.05);
}
.hover-lift { transition: transform 0.2s ease; }
.hover-lift:hover { transform: translateY(-2px); }

/* V2 UX Refinements */
.node-dot {
    width: 20px;
    height: 20px;
    background: #0d6efd;
    border-radius: 50%;
    border: 3px solid #ffffff;
    box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    cursor: pointer;
    transition: transform 0.2s;
    transform: translate(-50%, -50%);
}
.node-dot:hover {
    transform: translate(-50%, -50%) scale(1.3);
    background: #0a58ca;
}
</style>
"""
if "<style>" in text:
    before_style = text.split("<style>")[0]
    after_style = text.split("</style>")[1]
    text = before_style + style_block + after_style

# Rewrite Overlays rendering Loop
old_overlay_loop = """                    {% for ov in overlays %}
                    <div class="tt-overlay-badge position-absolute bg-white rounded shadow-sm border border-primary p-2" 
                         style="left: {{ ov.x_percent }}%; top: {{ ov.y_percent }}%; width: {{ ov.width_percent }}%; height: {{ ov.height_percent }}%; z-index: 10;"
                         title="Originally: {{ ov.original_text }}">
                         <span class="badge bg-primary position-absolute top-0 end-0 m-1" style="font-size:0.55rem;">Updated</span>
                         <div class="fw-bold text-dark text-truncate" style="font-size:0.8rem;">{{ ov.new_subject }}</div>
                         <div class="text-muted text-truncate" style="font-size:0.75rem;">{{ ov.new_faculty }} • {{ ov.new_room }}</div>
                         <div class="text-primary text-truncate fw-bold" style="font-size:0.75rem;">{{ ov.new_time }}</div>
                    </div>
                    {% endfor %}"""

new_overlay_loop = """                    {% for ov in overlays %}
                    <div class="node-dot position-absolute" 
                         style="left: {{ ov.x_percent }}%; top: {{ ov.y_percent }}%; z-index: 10;"
                         data-bs-toggle="popover" data-bs-trigger="hover focus" 
                         data-bs-html="true" data-bs-placement="top" data-bs-title="Overlay History"
                         data-bs-content="
                            <b class='text-secondary'>Original Value:</b> {{ ov.original_text|default:'Not provided' }}<br>
                            <b class='text-primary'>Updated Subject:</b> {{ ov.new_subject }}<br>
                            <b>Faculty:</b> {{ ov.new_faculty }}<br>
                            <b>Room:</b> {{ ov.new_room }}<br>
                            <b>Time:</b> {{ ov.start_time|time:'H:i' }} - {{ ov.end_time|time:'H:i' }}<br>
                            <hr class='my-1'>
                            <small class='text-muted'>Changed by {{ ov.created_by.username }} on {{ ov.created_at|date:'M d, Y' }} at {{ ov.created_at|time:'H:i' }}</small>
                         "
                         {% if is_timetable_admin %}
                         onclick="editOverlay(event, {{ ov.id }}, '{{ ov.x_percent }}', '{{ ov.y_percent }}', '{{ ov.day_of_week }}', '{{ ov.start_time|time:'H:i' }}', '{{ ov.end_time|time:'H:i' }}', '{{ ov.new_subject|escapejs }}', '{{ ov.new_faculty|escapejs }}', '{{ ov.new_room|escapejs }}', '{{ ov.original_text|escapejs }}')"
                         {% endif %}>
                    </div>
                    {% endfor %}"""

text = text.replace(old_overlay_loop, new_overlay_loop)

# Today's Changes
old_history = """                            <span class="badge bg-warning text-dark">{{ change.new_time }}</span>"""
new_history = """                            <span class="badge bg-warning text-dark">{{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}</span>"""
text = text.replace(old_history, new_history)

# Rewrite Modal entirely
modal_start = "<!-- Overlay Generator Modal -->"
modal_end = "<script>"
if modal_start in text and modal_end in text:
    before_m = text.split(modal_start)[0]
    after_m = "<script>" + text.split(modal_end, 1)[1]
    
    new_modal = """
<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-lg">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
      <div class="modal-header border-bottom-0 pb-0">
        <h5 class="modal-title fw-bold text-dark"><i class="bi bi-bounding-box-circles text-primary me-2"></i> Timetable Overlay Correction</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        
        <div id="conflictWarningBox" class="alert alert-warning d-none" role="alert">
            <h6 class="alert-heading fw-bold"><i class="bi bi-exclamation-triangle-fill me-2"></i> Collision Warning Detected!</h6>
            <p id="conflictWarningMessage" class="mb-0" style="font-size:0.9rem;"></p>
        </div>
        
        <form id="overlayForm">
            <input type="hidden" id="xP" name="x_percent">
            <input type="hidden" id="yP" name="y_percent">
            <input type="hidden" id="overlayAction" name="action" value="create">
            <input type="hidden" id="overlayId" name="overlay_id" value="">
            <input type="hidden" id="forceSave" name="force_save" value="false">
            
            <div class="mb-3">
                <label class="form-label fw-bold text-muted small">Original Value Layout (History Context)</label>
                <input type="text" class="form-control" name="original_text" placeholder="e.g., Prof. Smith - Mathematics">
            </div>
            <hr>
            
            <div class="row">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Day of Week</label>
                    <select class="form-select" name="day_of_week" required>
                        <option value="0">Monday</option>
                        <option value="1">Tuesday</option>
                        <option value="2">Wednesday</option>
                        <option value="3">Thursday</option>
                        <option value="4">Friday</option>
                        <option value="5">Saturday</option>
                        <option value="6">Sunday</option>
                    </select>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Start Time</label>
                    <input type="time" class="form-control" name="start_time" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">End Time</label>
                    <input type="time" class="form-control" name="end_time" required>
                </div>
            </div>
            
            <div class="mb-3">
                <label class="form-label fw-bold text-muted small">Updated Subject</label>
                <input type="text" class="form-control" name="new_subject" required>
            </div>
            <div class="row">
                <div class="col-6 mb-2">
                    <label class="form-label fw-bold text-muted small">Updated Faculty</label>
                    <input type="text" class="form-control" name="new_faculty">
                </div>
                <div class="col-6 mb-2">
                    <label class="form-label fw-bold text-muted small">Updated Room</label>
                    <input type="text" class="form-control" name="new_room">
                </div>
            </div>
        </form>
      </div>
      <div class="modal-footer border-top-0 pt-0 justify-content-between">
        <button type="button" class="btn btn-outline-danger rounded-pill px-4 ms-2 d-none" id="deleteOverlayBtn" onclick="submitDelete()">Restore Original</button>
        <div>
            <button type="button" class="btn btn-light rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn btn-primary rounded-pill px-4" id="saveOverlayBtn" onclick="saveOverlay()">Commit Stamp</button>
            <button type="button" class="btn btn-warning rounded-pill px-4 text-dark fw-bold d-none" id="forceSaveBtn" onclick="document.getElementById('forceSave').value='true'; saveOverlay();">Force Bypass</button>
        </div>
      </div>
    </div>
  </div>
</div>
"""
    text = before_m + new_modal + after_m


# Replace Scripts
script_target = "function saveOverlay() {"
if script_target in text:
    script_logic = """
    function editOverlay(e, id, x, y, day, start, end, sub, fac, room, orig) {
        e.stopPropagation(); // Stop background workspace click
        
        document.getElementById('overlayAction').value = 'edit';
        document.getElementById('overlayId').value = id;
        document.getElementById('xP').value = x;
        document.getElementById('yP').value = y;
        document.getElementById('forceSave').value = 'false';
        
        const form = document.getElementById('overlayForm');
        form.day_of_week.value = day;
        form.start_time.value = start;
        form.end_time.value = end;
        form.new_subject.value = sub;
        form.new_faculty.value = fac;
        form.new_room.value = room;
        form.original_text.value = orig;
        
        document.getElementById('deleteOverlayBtn').classList.remove('d-none');
        resetWarning();
        new bootstrap.Modal(document.getElementById('addOverlayModal')).show();
    }
    
    function submitDelete() {
        if(!confirm("Destroying this overlay will instantly restore the original pixels of this block onto the map. Confirm?")) return;
        document.getElementById('overlayAction').value = 'delete';
        saveOverlay();
    }
    
    function resetWarning() {
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
    }

    document.addEventListener("DOMContentLoaded", function() {
        // Initialize Popovers natively
        const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
        const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
        
        const workspace = document.getElementById('timetableWorkspace');
        if(!workspace) return;
        workspace.addEventListener('click', function(e) {
            if (e.target.closest('.node-dot')) return;
            
            const rect = workspace.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            
            document.getElementById('xP').value = x;
            document.getElementById('yP').value = y;
            document.getElementById('overlayAction').value = 'create';
            document.getElementById('overlayId').value = '';
            document.getElementById('forceSave').value = 'false';
            
            document.getElementById('deleteOverlayBtn').classList.add('d-none');
            resetWarning();
            
            document.getElementById('overlayForm').reset();
            new bootstrap.Modal(document.getElementById('addOverlayModal')).show();
        });
    });

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    function saveOverlay() {
        const form = document.getElementById('overlayForm');
        // Validate HTML5 elements natively prior to sending data unless deleting
        if(document.getElementById('overlayAction').value !== 'delete' && !form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const payload = {
            action: form.action.value,
            overlay_id: form.overlay_id.value,
            force_save: form.force_save.value === 'true',
            timetable_id: '{{ active_timetable.id }}',
            x_percent: parseFloat(form.x_percent.value || 0),
            y_percent: parseFloat(form.y_percent.value || 0),
            day_of_week: form.day_of_week.value,
            start_time: form.start_time.value,
            end_time: form.end_time.value,
            new_subject: form.new_subject.value,
            new_faculty: form.new_faculty.value,
            new_room: form.new_room.value,
            original_text: form.original_text.value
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
                window.location.reload();
            } else if (data.status === 'warning') {
                document.getElementById('conflictWarningMessage').innerText = data.message;
                document.getElementById('conflictWarningBox').classList.remove('d-none');
                document.getElementById('saveOverlayBtn').classList.add('d-none');
                document.getElementById('forceSaveBtn').classList.remove('d-none');
            } else {
                alert(data.message);
            }
        });
    }"""
    
    before_save = text.split("function saveOverlay() {")[0]
    after_save = text.split("function saveOverlay() {")[1]
    
    # We must replace all old scripts including DOMContentLoaded because we rewrote DOM events entirely
    old_scripts_start = "    document.addEventListener(\"DOMContentLoaded\", function() {"
    
    before_js = text.split(old_scripts_start)[0]
    # We replace from old_scripts_start up to end of saveOverlay body
    # Instead of brittle splitting, let's substitute the whole string between <script> and {% endif %}
    script_section_start = "<script>\n    document.addEventListener(\"DOMContentLoaded\""
    if script_section_start in text:
        bjs = text.split("<script>\n    document.addEventListener(\"DOMContentLoaded\"")[0]
        # Skip down to where toggleFullscreen begins
        ajs = "<script>\n    function toggleFullscreen()" + text.split("function toggleFullscreen()")[1]
        text = bjs + "<script>" + script_logic + "\n</script>\n" + "{% endif %}\n\n" + ajs

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("Finished rewriting HTML natively.")
