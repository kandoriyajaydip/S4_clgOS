import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Completely extract the script block and replace it flawlessly!
script_start = "<script>\n    let activeCmdData = {};"
script_end = "</script>\n{% endif %}"

if script_start in text and script_end in text:
    before = text.split(script_start)[0]
    after = text.split(script_end)[1]
    
    pristine_script = """<script>
    let activeCmdData = {};
    let bsModalInstance = null;

    document.addEventListener("DOMContentLoaded", function() {
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if (!workspace || !img) return;

        // Initialize tooltip engine organically
        const popovers = document.querySelectorAll('[data-bs-toggle="popover"]');
        [...popovers].map(p => new bootstrap.Popover(p, { trigger: 'hover' }));
        
        const modalEl = document.getElementById('addOverlayModal');
        if (modalEl) {
            // Instantiate exactly once to entirely fix the typing focus trap bug!
            bsModalInstance = new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
            
            modalEl.addEventListener('hidden.bs.modal', function () {
                document.getElementById('overlayForm').reset();
                
                // Clear active conflict messages natively
                document.getElementById('conflictWarningBox').classList.add('d-none');
                document.getElementById('saveOverlayBtn').classList.remove('d-none');
                document.getElementById('forceSaveBtn').classList.add('d-none');
                
                hideSelection();
            });
            
            modalEl.addEventListener('shown.bs.modal', function () {
                // Focus organically passes natively through the pure DOM hierarchy now!
                const subjectInput = document.querySelector('input[name="new_subject"]');
                if (subjectInput) subjectInput.focus();
            });
        }
        
        function hideSelection() {
            document.getElementById('selectionHighlight').style.display = 'none';
            document.getElementById('fabUpdateSchedule').style.display = 'none';
            activeCmdData = {};
        }

        // Click outside logic natively tracking selection destruction
        document.addEventListener("click", function(e) {
            // If they click on the dialog itself or inside the workspace, do nothing
            if (!e.target.closest('#overlayContainer') && !e.target.closest('.modal-content')) {
                hideSelection();
            }
        });

        // The singular interaction endpoint for Admins
        workspace.addEventListener('contextmenu', function(e) {
            e.preventDefault(); 
            e.stopPropagation();
            
            const dot = e.target.closest('.node-dot');
            let selX, selY;
            
            if (dot) {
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
            
            // Render explicit selection mapping natively!
            const highlight = document.getElementById('selectionHighlight');
            highlight.style.left = selX;
            highlight.style.top = selY;
            highlight.style.display = 'block';
            
            // Summon the FAB
            const fab = document.getElementById('fabUpdateSchedule');
            if (fab) {
                // Ensure there is no inline onclick attribute fighting our listener!
                fab.removeAttribute('onclick'); 
                fab.style.display = 'block';
            }
        });
        
        // Ensure the FAB click executes exactly once and opens the dialogue
        const fab = document.getElementById('fabUpdateSchedule');
        if (fab) {
            fab.addEventListener('click', function(e) {
                if(!activeCmdData.type) return;
                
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
                
                if (bsModalInstance) {
                    bsModalInstance.show();
                }
            });
        }
    });

    // Helper functions attached statically globally ensuring fetch scopes function beautifully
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
    
    text = before + pristine_script + "\n" + after
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("UI Javascript Re-architected Flawlessly!")
else:
    print("Could not find js boundaries!")
