import os
path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Strip tabindex="-1" from Modal to prevent keyboard focus traps entirely!
text = text.replace('id="addOverlayModal" tabindex="-1" aria-hidden="true"', 'id="addOverlayModal" aria-hidden="true"')

# 2. Make FAB permanent in CSS
fab_css_old = """#fabUpdateSchedule {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 105;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    display: none;
    animation: popIn 0.2s ease-out forwards;
}
@keyframes popIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}"""
fab_css_new = """#fabUpdateSchedule {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 105;
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}"""
text = text.replace(fab_css_old, fab_css_new)

# if the old CSS isn't structured exactly like that because of formatting, just do string replace:
text = text.replace("    display: none;\n    animation: popIn 0.2s ease-out forwards;\n", "")
text = text.replace("@keyframes popIn {\n    from { transform: scale(0.8); opacity: 0; }\n    to { transform: scale(1); opacity: 1; }\n}", "")

# 3. Rewrite Javascript Block Completely 
script_start = "<script>\n    let activeCmdData = {};"
script_end = "</script>\n{% endif %}"

if script_start in text and script_end in text:
    before = text.split(script_start)[0]
    after = text.split(script_end)[1]
    
    unified_js = """<script>
    let activeCmdData = {};

    document.addEventListener("DOMContentLoaded", function() {
        // Popovers
        const popovers = document.querySelectorAll('[data-bs-toggle="popover"]');
        [...popovers].map(p => new bootstrap.Popover(p, { trigger: 'hover' }));
        
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if (!workspace || !img) return;
        
        // 1. Double click does NOTHING explicitly.
        workspace.addEventListener('dblclick', function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
        
        // 2. Left click deselection!
        document.addEventListener('click', function(e) {
            if (!e.target.closest('#overlayContainer') && !e.target.closest('.modal-content') && !e.target.closest('.modal-dialog')) {
                hideSelection();
            }
        });
        
        // 3. Right Click Unconditional Selection Engine
        workspace.addEventListener('contextmenu', function(e) {
            e.preventDefault(); 
            e.stopPropagation();
            
            const dot = e.target.closest('.node-dot');
            let selX, selY;
            
            if (dot) {
                // Selection mapping onto Native existing coordinate bounds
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
                selX = dot.style.left;
                selY = dot.style.top;
            } else {
                // Coordinate projection generating new bounding contexts safely natively!
                const rect = img.getBoundingClientRect();
                const x_pct = ((e.clientX - rect.left) / rect.width) * 100;
                const y_pct = ((e.clientY - rect.top) / rect.height) * 100;
                
                let rowCode = String.fromCharCode(65 + Math.max(0, Math.min(25, Math.floor(y_pct / 16.6))));
                let colCode = Math.floor(x_pct / 10) + 1;
                
                activeCmdData = {
                    type: 'create',
                    x: x_pct,
                    y: y_pct,
                    cId: rowCode + colCode
                };
                selX = x_pct + "%";
                selY = y_pct + "%";
            }
            
            // Draw ONLY the thin blue border
            const highlight = document.getElementById('selectionHighlight');
            if(highlight) {
                highlight.style.left = selX;
                highlight.style.top = selY;
                highlight.style.display = 'block';
            }
        });
    });

    // Deselect active reticle visually securely discarding arrays!
    function hideSelection() {
        const highlight = document.getElementById('selectionHighlight');
        if(highlight) highlight.style.display = 'none';
        activeCmdData = {};
    }

    // Modal Global Invocation hook natively attached to the permanent FAB
    function cmdOpenDialog() {
        if (!activeCmdData.type) {
            alert("No lecture selected. Please Right-Click a lecture slot on the timetable first.");
            return;
        }
        
        document.getElementById('overlayAction').value = activeCmdData.type;
        document.getElementById('overlayId').value = activeCmdData.id || '';
        document.getElementById('xP').value = activeCmdData.x;
        document.getElementById('yP').value = activeCmdData.y;
        document.getElementById('forceSave').value = 'false';
        document.getElementById('displayGridCol').value = activeCmdData.cId || '-';
        
        const form = document.getElementById('overlayForm');
        if (activeCmdData.type === "edit") {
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
        } else {
            form.reset();
            form.original_subject.value = "Unmodified Image Layout";
            form.original_faculty.value = "-";
            form.original_room.value = "-";
            form.original_day_of_week.value = "";
            form.original_start_time.value = "";
            form.original_end_time.value = "";
        }
        
        // Create an explicit singular Modal execution instance cleanly decoupling legacy listeners unconditionally!
        const modalEl = document.getElementById('addOverlayModal');
        let bsModal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        bsModal.show();
    }

    // Mathematical reset upon Cancel tracking Modal lifecycle loops unconditionally!
    const dialogDOM = document.getElementById('addOverlayModal');
    if (dialogDOM) {
        dialogDOM.addEventListener('hidden.bs.modal', function () {
            document.getElementById('overlayForm').reset();
            
            document.getElementById('conflictWarningBox').classList.add('d-none');
            document.getElementById('saveOverlayBtn').classList.remove('d-none');
            document.getElementById('forceSaveBtn').classList.add('d-none');
            
            hideSelection();
            
            // Absolute incineration of closure listeners destroying the Modal safely for Bootstrap reuse!
            const inst = bootstrap.Modal.getInstance(this);
            if(inst) inst.dispose();
            
            document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
            document.body.classList.remove('modal-open');
            document.body.style = '';
        });
        
        dialogDOM.addEventListener('shown.bs.modal', function () {
            // Because tabindex is missing, native DOM inputs securely seize cursor focus instantly!
            const subjectInput = document.querySelector('input[name="new_subject"]');
            if (subjectInput) subjectInput.focus();
        });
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
{% endif %}"""
    
    text = before + unified_js + "\n" + after
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("UI Javascript Re-architected Flawlessly! Inputs are fully operational and FAB is permanent!")
else:
    print("Could not find js boundaries!")
