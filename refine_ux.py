import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

modal_start = "<!-- Admin Custom Context Menu -->"
if modal_start in text:
    before = text.split(modal_start)[0]
    
    new_html = """<!-- Admin Custom Context Menu -->
<div id="adminContextMenu" class="admin-context-menu shadow-lg">
    <div id="cm-add" class="cm-item" onclick="cmdAddOverlay()"><i class="bi bi-plus-circle me-2"></i> Add Overlay</div>
    <div id="cm-edit" class="cm-item d-none" onclick="cmdEditOverlay()"><i class="bi bi-pencil-square me-2"></i> Edit Tracker</div>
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
            
            <h6 class="fw-bold text-muted border-bottom pb-2 mb-3">Locked Target Identity Context</h6>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label class="form-label fw-bold text-muted small">Target Division</label>
                    <input type="text" class="form-control bg-light text-muted" id="displayDivision" value="{{ active_timetable.get_division_display }}" readonly>
                </div>
                <div class="col-md-6 mb-3">
                    <label class="form-label fw-bold text-muted small">Map Column ID</label>
                    <input type="text" class="form-control bg-light text-muted" id="displayGridCol" readonly>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Subject</label>
                    <input type="text" class="form-control bg-light" name="original_subject" readonly>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Faculty</label>
                    <input type="text" class="form-control bg-light" name="original_faculty" readonly>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-muted small">Original Room</label>
                    <input type="text" class="form-control bg-light" name="original_room" readonly>
                </div>
            </div>
            <div class="row mb-4">
                <div class="col-md-4">
                    <select class="form-select bg-light pointer-none" name="original_day_of_week" style="pointer-events:none;" readonly>
                        <option value="">Origin Day...</option>
                        <option value="0">Monday</option><option value="1">Tuesday</option><option value="2">Wednesday</option>
                        <option value="3">Thursday</option><option value="4">Friday</option><option value="5">Saturday</option>
                    </select>
                </div>
                <div class="col-md-4"><input type="time" class="form-control bg-light" name="original_start_time" readonly></div>
                <div class="col-md-4"><input type="time" class="form-control bg-light" name="original_end_time" readonly></div>
            </div>
            
            <h6 class="fw-bold text-primary border-bottom pb-2 mb-3">Updated Correction Target</h6>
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
            e.stopPropagation();
        }
    });

    document.addEventListener("DOMContentLoaded", function() {
        const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
        const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl));
        
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if(!workspace || !img) return; // Not Admin or no image
        
        // Setup Modal Cleanup mapping lifecycle to avoid breaking future UI
        const myModalEl = document.getElementById('addOverlayModal');
        myModalEl.addEventListener('hidden.bs.modal', function (event) {
            document.getElementById('overlayForm').reset();
            resetWarning();
            activeCmdData = {};
        });
        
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
                    y: dot.dataset.y,
                    cId: "O-" + dot.dataset.ovId
                };
            } else {
                // Add Overlay mathematically calculating absolute pixel ratios off native image bounds!!
                document.getElementById('cm-add').classList.remove('d-none');
                document.getElementById('cm-edit').classList.add('d-none');
                document.getElementById('cm-delete').classList.add('d-none');
                
                const rect = img.getBoundingClientRect();
                const x_pct = ((e.clientX - rect.left) / rect.width) * 100;
                const y_pct = ((e.clientY - rect.top) / rect.height) * 100;
                
                // Dynamically calculate grid cell placeholder (A1, B5) derived from mathematical coordinate ratios
                let rowCode = String.fromCharCode(65 + Math.max(0, Math.min(25, Math.floor(y_pct / 16.6)))); // A-F
                let colCode = Math.floor(x_pct / 10) + 1;
                
                activeCmdData = {
                    type: 'create',
                    x: x_pct,
                    y: y_pct,
                    cId: rowCode + colCode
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
        
        document.getElementById('displayGridCol').value = activeCmdData.cId;
        
        const form = document.getElementById('overlayForm');
        form.original_subject.value = "Unmodified Image Layout";
        form.original_faculty.value = "-";
        form.original_room.value = "-";
        form.original_day_of_week.value = "";
        form.original_start_time.value = "";
        form.original_end_time.value = "";
        
        resetWarning();
        new bootstrap.Modal(document.getElementById('addOverlayModal')).show();
    }
    
    function cmdEditOverlay() {
        document.getElementById('overlayAction').value = 'edit';
        document.getElementById('overlayId').value = activeCmdData.id;
        document.getElementById('xP').value = activeCmdData.x;
        document.getElementById('yP').value = activeCmdData.y;
        document.getElementById('forceSave').value = 'false';
        
        document.getElementById('displayGridCol').value = activeCmdData.cId;
        
        const form = document.getElementById('overlayForm');
        form.day_of_week.value = activeCmdData.day;
        form.start_time.value = activeCmdData.start;
        form.end_time.value = activeCmdData.end;
        form.new_subject.value = activeCmdData.sub;
        form.new_faculty.value = activeCmdData.fac;
        form.new_room.value = activeCmdData.room;
        
        form.original_subject.value = activeCmdData.osub || "Image Node";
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
        f.write(before + new_html)
    print("UI Javascript Updates Deployed Successfully.")
else:
    print("Start token not found.")
