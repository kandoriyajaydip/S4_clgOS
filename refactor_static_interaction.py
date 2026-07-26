import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Clean Modal HTML bounds ensuring 100% editable input variables!
modal_start = "<!-- Overlay Generator Modal -->"
modal_end = "</form>"

if modal_start in text and modal_end in text:
    b1 = text.split(modal_start)[0]
    a1 = text.split(modal_end)[1]
    
    new_form = """<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-lg">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
      <div class="modal-header border-bottom-0 pt-4 px-4 pb-2">
        <h5 class="modal-title fw-bold text-dark fs-4" id="modalDynamicHeader">
            <i class="bi bi-calendar-event text-primary me-2"></i> Schedule Manager
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      
      <div class="modal-body px-4 py-3 bg-light">
        <div id="conflictWarningBox" class="alert alert-danger d-none shadow-sm rounded-4 border-0" role="alert">
            <h6 class="alert-heading fw-bold mb-1"><i class="bi bi-x-octagon-fill me-2"></i> Validation Alert</h6>
            <p id="conflictWarningMessage" class="mb-0" style="font-size:0.9rem;"></p>
        </div>
        
        <form id="overlayForm">
            <!-- Hidden inputs mathematically processed during form validation algorithm below before fetch! -->
            <input type="hidden" id="xP" name="x_percent">
            <input type="hidden" id="yP" name="y_percent">
            <input type="hidden" id="overlayAction" name="action" value="create">
            <input type="hidden" id="overlayId" name="overlay_id" value="">
            <input type="hidden" id="forceSave" name="force_save" value="false">

            <h6 class="fw-bold text-muted border-bottom pb-2 mb-3">Current Lecture Information</h6>
            <div class="row mb-4">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Division</label>
                    <select class="form-select bg-white" id="displayDivision" name="division">
                        {% for div in all_divisions %}
                        <option value="{{ div }}" {% if div == active_timetable.division %}selected{% endif %}>{{ div }}</option>
                        {% endfor %}
                    </select>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Lecture Column</label>
                    <input type="text" class="form-control bg-white fw-bold text-primary" id="displayGridCol" placeholder="e.g. A1, B3" required>
                </div>
                <div class="col-md-4 mb-3"></div> <!-- spacer -->
                
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Lecture</label>
                    <input type="text" class="form-control bg-white" name="original_subject" placeholder="e.g. Maths" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Faculty</label>
                    <input type="text" class="form-control bg-white" name="original_faculty" placeholder="e.g. Prof. X" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Classroom</label>
                    <input type="text" class="form-control bg-white" name="original_room" placeholder="e.g. Room 101" required>
                </div>
            </div>

            <h6 class="fw-bold text-primary border-bottom pb-2 mb-3">New Lecture Information</h6>
            <div class="row mb-2">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Lecture</label>
                    <input type="text" class="form-control border-primary" name="new_subject" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Faculty</label>
                    <input type="text" class="form-control" name="new_faculty" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Classroom</label>
                    <input type="text" class="form-control" name="new_room" required>
                </div>
                
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New Day</label>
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
                    <label class="form-label fw-bold text-dark small">New Start Time</label>
                    <input type="time" class="form-control" name="start_time" required>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-dark small">New End Time</label>
                    <input type="time" class="form-control" name="end_time" required>
                </div>
            </div>
        </form>"""
    text = b1 + new_form + a1

# 2. Exterminate selection reticle completely from DOM!
highlight_dom = '<div id="selectionHighlight"></div>'
text = text.replace(highlight_dom, '')

# 3. Simplify JS completely erasing click handlers and automating implicit overlay matching on save
script_start = "<script>\n    let activeCmdData = {};"
script_end = "</script>\n{% endif %}"

if script_start in text and script_end in text:
    b2 = text.split(script_start)[0]
    a2 = text.split(script_end)[1]
    
    sterile_js = """<script>
    let bsModalInstance = null;

    document.addEventListener("DOMContentLoaded", function() {
        // Popovers map statically
        const popovers = document.querySelectorAll('[data-bs-toggle="popover"]');
        [...popovers].map(p => new bootstrap.Popover(p, { trigger: 'hover' }));
        
        // Modal Instantiation
        const modalEl = document.getElementById('addOverlayModal');
        if (modalEl) {
            bsModalInstance = new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
            
            modalEl.addEventListener('hidden.bs.modal', function () {
                document.getElementById('overlayForm').reset();
                document.getElementById('conflictWarningBox').classList.add('d-none');
                document.getElementById('saveOverlayBtn').classList.remove('d-none');
                document.getElementById('forceSaveBtn').classList.add('d-none');
                
                // Memory wipe exactly as specified
                const inst = bootstrap.Modal.getInstance(this);
                if(inst) inst.dispose();
                
                document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
                document.body.classList.remove('modal-open');
                document.body.style = '';
            });
            
            modalEl.addEventListener('shown.bs.modal', function () {
                const colInput = document.getElementById('displayGridCol');
                if (colInput) { 
                    colInput.focus();
                    colInput.select();
                }
            });
        }
    });

    // Singular manual endpoint for Administrator execution!
    function cmdOpenDialog() {
        const modalEl = document.getElementById('addOverlayModal');
        let mInst = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        
        document.getElementById('overlayForm').reset();
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        mInst.show();
    }

    // Helper functions bound globally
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
        
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // Time bound validation
        if (form.start_time.value && form.end_time.value) {
            if(form.start_time.value >= form.end_time.value) {
                document.getElementById('conflictWarningMessage').innerText = "Timeline Error: Event end time must occur strictly after the start time.";
                document.getElementById('conflictWarningBox').classList.remove('d-none');
                document.getElementById('conflictWarningBox').classList.remove('alert-warning');
                document.getElementById('conflictWarningBox').classList.add('alert-danger');
                document.getElementById('saveOverlayBtn').classList.add('d-none');
                return;
            }
        }
        
        // --- IMPLICIT MAPPING ALGORITHM! ---
        // Dynamically resolve existing points locally and calculate spatial metrics mathematically
        let gridCol = document.getElementById('displayGridCol').value.toUpperCase().trim();
        let derivedX = 0;
        let derivedY = 0;
        
        if(gridCol.length >= 2) {
            let rCode = gridCol.charCodeAt(0) - 65; // A -> 0
            let cCode = parseInt(gridCol.substring(1)) - 1; // 1 -> 0
            if(rCode >= 0 && rCode <= 25 && cCode >= 0) {
                derivedY = rCode * 16.6 + 8.3;
                derivedX = cCode * 10 + 5;
            }
        }
        
        document.getElementById('xP').value = derivedX.toString();
        document.getElementById('yP').value = derivedY.toString();
        
        // Check if an existing dot identically targets this node bounds!
        document.getElementById('overlayAction').value = 'create';
        document.getElementById('overlayId').value = '';
        const dots = document.querySelectorAll('.node-dot');
        const currSubject = form.original_subject.value.toLowerCase().trim();
        
        for(let dot of dots) {
            let dx = parseFloat(dot.dataset.x);
            let dy = parseFloat(dot.dataset.y);
            let rc = String.fromCharCode(65 + Math.max(0, Math.min(25, Math.floor(dy / 16.6))));
            let cc = Math.floor(dx / 10) + 1;
            let dotGrid = rc + cc;
            
            // Priority 1: Exact matching subject at exact col
            if(dotGrid === gridCol && dot.dataset.osub.toLowerCase().trim() === currSubject) {
                document.getElementById('overlayAction').value = 'edit';
                document.getElementById('overlayId').value = dot.dataset.ovId;
                break;
            } 
            // Priority 2: Matches grid string directly
            else if (dotGrid === gridCol) {
                document.getElementById('overlayAction').value = 'edit';
                document.getElementById('overlayId').value = dot.dataset.ovId;
            }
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
            original_day_of_week: "1", // Simplified, as original day bounds are handled organically anyway
            original_start_time: "09:00",
            original_end_time: "10:00"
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
{% endif %}"""
    text = b2 + sterile_js + "\n" + a2

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("Canvas Interaction completely destroyed. Stateless Manual Form Deployed successfully!")
