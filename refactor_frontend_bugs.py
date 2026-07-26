import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace Styles for smaller dot and context menu
style_block = """
<style>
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

/* V2 UX 8px Dot Refinements */
.node-dot {
    width: 8px;
    height: 8px;
    background: #0dcaf0;
    border-radius: 50%;
    border: 2px solid #ffffff;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    cursor: context-menu;
    transition: transform 0.2s;
    transform: translate(-50%, -50%);
}
.node-dot:hover {
    transform: translate(-50%, -50%) scale(1.5);
    background: #0dcaf0;
}

/* Custom Context Menu */
.admin-context-menu {
    display: none;
    position: absolute;
    z-index: 9999;
    background: white;
    border-radius: 8px;
    box-shadow: 0 5px 25px rgba(0,0,0,0.15);
    border: 1px solid #e5e7eb;
    min-width: 180px;
    padding: 0.5rem 0;
}
.admin-context-menu .cm-item {
    padding: 0.5rem 1.25rem;
    cursor: pointer;
    font-size: 0.85rem;
    color: #4b5563;
    transition: background 0.1s;
}
.admin-context-menu .cm-item:hover {
    background: #f3f4f6;
    color: #111827;
}
.admin-context-menu .cm-item.cm-danger:hover {
    background: #fef2f2;
    color: #dc2626;
}
</style>
"""
if "<style>" in text:
    before_style = text.split("<style>")[0]
    after_style = text.split("</style>")[1]
    text = before_style + style_block + after_style


# Rewrite from timelineWorkspace till end
start_token = '<div class="position-relative w-100 bg-light rounded" style="overflow:hidden; border: 1px solid #e5e7eb;" id="timetableWorkspace">'
if start_token in text:
    before_ws = text.split(start_token)[0]
    
    new_ws_tail = """<div class="position-relative w-100 bg-light rounded" style="overflow:hidden; border: 1px solid #e5e7eb;" id="timetableWorkspace">
                {% if active_timetable.preview_image %}
                
                <div class="position-relative d-inline-block" id="overlayContainer" style="pointer-events: {% if is_timetable_admin %}auto{% else %}none{% endif %}; max-width: 100%;">
                    <!-- Native base document img -->
                    <img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain;">
                    
                    <!-- 8px Dots natively pinned onto the image coordinate plane! -->
                    {% for ov in overlays %}
                    <div class="node-dot position-absolute" 
                         style="left: {{ ov.x_percent }}%; top: {{ ov.y_percent }}%; z-index: 10;"
                         data-bs-toggle="popover" data-bs-trigger="hover focus" 
                         data-bs-html="true" data-bs-placement="top" data-bs-title="Change Log History"
                         data-bs-content="
                            <div style='font-size:0.8rem; min-width: 250px;'>
                                <div class='row mb-1'>
                                    <div class='col-6 border-end'>
                                        <div class='text-muted' style='font-size:0.65rem;'>ORIGINAL</div>
                                        <b class='text-secondary'>{{ ov.original_subject|default:'-' }}</b><br>
                                        {{ ov.original_faculty|default:'-' }}<br>
                                        {{ ov.original_room|default:'-' }}<br>
                                        {{ ov.original_start_time|time:'H:i'|default:'-' }} - {{ ov.original_end_time|time:'H:i'|default:'-' }}
                                    </div>
                                    <div class='col-6'>
                                        <div class='text-primary fw-bold' style='font-size:0.65rem;'>UPDATED</div>
                                        <b class='text-primary'>{{ ov.new_subject }}</b><br>
                                        {{ ov.new_faculty }}<br>
                                        {{ ov.new_room }}<br>
                                        {{ ov.start_time|time:'H:i' }} - {{ ov.end_time|time:'H:i' }}
                                    </div>
                                </div>
                                <hr class='my-1'>
                                <small class='text-muted' style='font-size:0.7rem;'>Changed by {{ ov.created_by.username }} on {{ ov.created_at|date:'M d' }} at {{ ov.created_at|time:'H:i' }}</small>
                            </div>
                         "
                         data-ov-id="{{ ov.id }}"
                         data-sub="{{ ov.new_subject|escapejs }}"
                         data-fac="{{ ov.new_faculty|escapejs }}"
                         data-room="{{ ov.new_room|escapejs }}"
                         data-day="{{ ov.day_of_week }}"
                         data-start="{{ ov.start_time|time:'H:i' }}"
                         data-end="{{ ov.end_time|time:'H:i' }}"
                         data-osub="{{ ov.original_subject|escapejs }}"
                         data-ofac="{{ ov.original_faculty|escapejs }}"
                         data-oroom="{{ ov.original_room|escapejs }}"
                         data-oday="{{ ov.original_day_of_week|default:'' }}"
                         data-ostart="{{ ov.original_start_time|time:'H:i'|default:'' }}"
                         data-oend="{{ ov.original_end_time|time:'H:i'|default:'' }}"
                         data-x="{{ ov.x_percent }}"
                         data-y="{{ ov.y_percent }}">
                    </div>
                    {% endfor %}
                </div>
                {% else %}
                <div class="p-5 text-center my-5">
                    <i class="bi bi-file-earmark-image fs-1 text-muted mb-3" style="opacity: 0.5;"></i>
                    <h5 class="fw-bold text-dark">Image Processing Pending</h5>
                    <p class="text-muted">The high resolution PDF slice is generating. Please refresh shortly.</p>
                </div>
                {% endif %}
            </div>
        </div>
    </div>
</div>

<!-- Today's Changes Visualizer -->
<div class="row mb-5 animate-slide-up" style="animation-delay: 0.2s;">
    <div class="col-12">
        <div class="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
            <h5 class="fw-bold text-dark mb-4"><i class="bi bi-bell-fill text-warning me-2"></i> Today's Changes</h5>
            {% if todays_changes %}
            <div class="row">
                {% for change in todays_changes %}
                <div class="col-md-6 col-lg-4 mb-3">
                    <div class="border rounded px-3 py-2 bg-light">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <h6 class="fw-bold text-dark mb-0 text-truncate" style="max-width: 200px;">{{ change.new_subject }}</h6>
                            <span class="badge bg-warning text-dark">{{ change.start_time|time:'H:i' }} - {{ change.end_time|time:'H:i' }}</span>
                        </div>
                        <small class="text-muted d-block text-truncate">Replaced: {{ change.original_subject|default:"N/A" }}</small>
                    </div>
                </div>
                {% endfor %}
            </div>
            {% else %}
            <p class="text-muted fw-medium mb-3">No timetable changes applied today.</p>
            {% endif %}
        </div>
    </div>
</div>

{% if is_timetable_admin %}
<!-- Admin Custom Context Menu -->
<div id="adminContextMenu" class="admin-context-menu shadow-lg">
    <div id="cm-add" class="cm-item" onclick="cmdAddOverlay()"><i class="bi bi-plus-circle me-2"></i> Add Overlay</div>
    <div id="cm-edit" class="cm-item d-none" onclick="cmdEditOverlay()"><i class="bi bi-pencil-square me-2"></i> Edit Overlay</div>
    <div id="cm-delete" class="cm-item cm-danger d-none" onclick="cmdDeleteOverlay()"><i class="bi bi-arrow-counterclockwise me-2"></i> Undo Changes (Restore Original)</div>
</div>

<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-lg">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
      <div class="modal-header border-bottom-0 pb-0">
        <h5 class="modal-title fw-bold text-dark"><i class="bi bi-bounding-box-circles text-primary me-2"></i> Timetable Overlay Correction</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body pb-1">
        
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
            
            <h6 class="fw-bold text-muted border-bottom pb-2 mb-3">Original Image Provenance</h6>
            <div class="row">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Subject</label>
                    <input type="text" class="form-control" name="original_subject" placeholder="Math">
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Faculty</label>
                    <input type="text" class="form-control" name="original_faculty" placeholder="Prof. X">
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Room</label>
                    <input type="text" class="form-control" name="original_room" placeholder="R11">
                </div>
            </div>
            <div class="row mb-4">
                <div class="col-md-4">
                    <select class="form-select" name="original_day_of_week">
                        <option value="">Select Original Day...</option>
                        <option value="0">Monday</option><option value="1">Tuesday</option><option value="2">Wednesday</option>
                        <option value="3">Thursday</option><option value="4">Friday</option><option value="5">Saturday</option>
                    </select>
                </div>
                <div class="col-md-4"><input type="time" class="form-control" name="original_start_time"></div>
                <div class="col-md-4"><input type="time" class="form-control" name="original_end_time"></div>
            </div>
            
            <h6 class="fw-bold text-primary border-bottom pb-2 mb-3">Updated Correction</h6>
            <div class="row">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-primary small">New Day of Week</label>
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
                    <label class="form-label fw-bold text-primary small">Start Time</label>
                    <input type="time" class="form-control" name="start_time" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-primary small">End Time</label>
                    <input type="time" class="form-control" name="end_time" required>
                </div>
            </div>
            
            <div class="mb-3">
                <label class="form-label fw-bold text-primary small">New Subject</label>
                <input type="text" class="form-control border-primary" name="new_subject" required>
            </div>
            <div class="row">
                <div class="col-6 mb-2">
                    <label class="form-label fw-bold text-primary small">New Faculty</label>
                    <input type="text" class="form-control" name="new_faculty">
                </div>
                <div class="col-6 mb-2">
                    <label class="form-label fw-bold text-primary small">New Room</label>
                    <input type="text" class="form-control" name="new_room">
                </div>
            </div>
        </form>
      </div>
      <div class="modal-footer border-top-0 pt-2">
        <button type="button" class="btn btn-light rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-primary rounded-pill px-4" id="saveOverlayBtn" onclick="saveOverlay()">Commit Changes</button>
        <button type="button" class="btn btn-warning rounded-pill px-4 text-dark fw-bold d-none" id="forceSaveBtn" onclick="document.getElementById('forceSave').value='true'; saveOverlay();">Force Verify Mapping</button>
      </div>
    </div>
  </div>
</div>

<script>
    let activeCmdData = {};
    const contextMenu = document.getElementById('adminContextMenu');

    document.addEventListener("click", function(e) {
        if(contextMenu) contextMenu.style.display = 'none';
        
        // Ensure left click CANNOT open edits
        if(e.button === 0 && e.target.closest('.node-dot')) {
            // It's a left click on a dot, popovers show natively. No edits happening.
        }
    });

    document.addEventListener("DOMContentLoaded", function() {
        const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
        const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
        
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if(!workspace || !img) return; // Not Admin or no image
        
        workspace.addEventListener('contextmenu', function(e) {
            e.preventDefault(); // Suspend standard Menu block!
            
            contextMenu.style.display = 'block';
            
            // Provide intelligent boundary casting ensuring menu stays clamped inside window boundaries
            let cw = contextMenu.offsetWidth || 200;
            let cx = e.pageX;
            let cy = e.pageY;
            if(window.innerWidth - cx < cw) cx -= cw;
            contextMenu.style.left = cx + 'px';
            contextMenu.style.top = cy + 'px';
            
            // Determine if contextual context was background cast, or targeted dot selection
            const dot = e.target.closest('.node-dot');
            if (dot) {
                // Edit / Delete Route
                document.getElementById('cm-add').classList.add('d-none');
                document.getElementById('cm-edit').classList.remove('d-none');
                document.getElementById('cm-delete').classList.remove('d-none');
                
                activeCmdData = {
                    type: 'edit',
                    id: dot.dataset.ovId,
                    sub: dot.dataset.sub,
                    fac: dot.dataset.fac,
                    room: dot.dataset.room,
                    day: dot.dataset.day,
                    start: dot.dataset.start,
                    end: dot.dataset.end,
                    osub: dot.dataset.osub,
                    ofac: dot.dataset.ofac,
                    oroom: dot.dataset.oroom,
                    oday: dot.dataset.oday,
                    ostart: dot.dataset.ostart,
                    oend: dot.dataset.oend,
                    x: dot.dataset.x,
                    y: dot.dataset.y
                };
            } else {
                // Add Overlay mathematically calculating absolute pixel ratios off native image bounds!!
                document.getElementById('cm-add').classList.remove('d-none');
                document.getElementById('cm-edit').classList.add('d-none');
                document.getElementById('cm-delete').classList.add('d-none');
                
                const rect = img.getBoundingClientRect();
                const x_pct = ((e.clientX - rect.left) / rect.width) * 100;
                const y_pct = ((e.clientY - rect.top) / rect.height) * 100;
                
                activeCmdData = {
                    type: 'create',
                    x: x_pct,
                    y: y_pct
                };
            }
        });
    });

    function cmdAddOverlay() {
        document.getElementById('overlayAction').value = 'create';
        document.getElementById('overlayId').value = '';
        document.getElementById('xP').value = activeCmdData.x;
        document.getElementById('yP').value = activeCmdData.y;
        document.getElementById('forceSave').value = 'false';
        
        resetWarning();
        document.getElementById('overlayForm').reset();
        new bootstrap.Modal(document.getElementById('addOverlayModal')).show();
    }
    
    function cmdEditOverlay() {
        document.getElementById('overlayAction').value = 'edit';
        document.getElementById('overlayId').value = activeCmdData.id;
        document.getElementById('xP').value = activeCmdData.x;
        document.getElementById('yP').value = activeCmdData.y;
        document.getElementById('forceSave').value = 'false';
        
        const form = document.getElementById('overlayForm');
        form.day_of_week.value = activeCmdData.day;
        form.start_time.value = activeCmdData.start;
        form.end_time.value = activeCmdData.end;
        form.new_subject.value = activeCmdData.sub;
        form.new_faculty.value = activeCmdData.fac;
        form.new_room.value = activeCmdData.room;
        
        form.original_subject.value = activeCmdData.osub;
        form.original_faculty.value = activeCmdData.ofac;
        form.original_room.value = activeCmdData.oroom;
        form.original_day_of_week.value = activeCmdData.oday;
        form.original_start_time.value = activeCmdData.ostart;
        form.original_end_time.value = activeCmdData.oend;
        
        resetWarning();
        new bootstrap.Modal(document.getElementById('addOverlayModal')).show();
    }
    
    function cmdDeleteOverlay() {
        if(!confirm("Destroying this overlay will instantly drop it, revealing the original PDF timetable map beneath it visually. Confirm 'Undo Changes' restoration?")) return;
        document.getElementById('overlayAction').value = 'delete';
        document.getElementById('overlayId').value = activeCmdData.id;
        saveOverlay();
    }

    function resetWarning() {
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
    }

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
            
            original_subject: form.original_subject.value,
            original_faculty: form.original_faculty.value,
            original_room: form.original_room.value,
            original_day_of_week: form.original_day_of_week.value,
            original_start_time: form.original_start_time.value,
            original_end_time: form.original_end_time.value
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
    }
</script>
{% endif %}

<script>
    function toggleFullscreen() {
        let doc = window.document;
        let docEl = doc.documentElement;
        if (!doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
            if (docEl.requestFullscreen) docEl.requestFullscreen();
            else if (docEl.msRequestFullscreen) docEl.msRequestFullscreen();
            else if (docEl.mozRequestFullScreen) docEl.mozRequestFullScreen();
            else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
        } else {
            if (doc.exitFullscreen) doc.exitFullscreen();
            else if (doc.msExitFullscreen) doc.msExitFullscreen();
            else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
            else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        }
    }
</script>
{% endblock %}
"""
    with open(path, 'w', encoding='utf-8') as f:
        f.write(before_ws + new_ws_tail)
    print("Javascript Rewrite & Coordinate Math completely successful.")
else:
    print("Could not find start token in formatting HTML.")
