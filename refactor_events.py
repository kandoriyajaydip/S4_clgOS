import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update HTML tags to prevent native browser behavior 
target_container = """<div class="position-relative d-inline-block" id="overlayContainer" style="pointer-events: {% if is_timetable_admin %}auto{% else %}none{% endif %}; max-width: 100%;">"""
replace_container = """<div class="position-relative d-inline-block" id="overlayContainer" style="pointer-events: {% if is_timetable_admin %}auto{% else %}none{% endif %}; max-width: 100%; user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none;" ondragstart="return false;">"""
text = text.replace(target_container, replace_container)

target_image = """<img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain;">"""
replace_image = """<img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain; pointer-events: none; -webkit-user-drag: none; user-select: none;" draggable="false">"""
text = text.replace(target_image, replace_image)

# 2. Re-write the Javascript Event logic cleanly wrapping specific Click hooks without remnants of older frameworks!
script_start = "<script>\n    let activeCmdData = {};"
script_end = "function resetWarning() {"

if script_start in text and script_end in text:
    before = text.split(script_start)[0]
    after = "    function resetWarning() {" + text.split(script_end)[1]
    
    clean_scripts = """<script>
    let activeCmdData = {};
    let overlayModalInstance = null;

    document.addEventListener("DOMContentLoaded", function() {
        // Initialize tooltips natively over Node Dots conditionally bound to hover only
        const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
        const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl, { trigger: 'hover' }));
        
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if(!workspace || !img) return;
        
        // Modal Event Hooks
        const myModalEl = document.getElementById('addOverlayModal');
        if (myModalEl) {
            myModalEl.addEventListener('hidden.bs.modal', function (event) {
                // Perform FULL cleanup natively!
                document.getElementById('overlayForm').reset();
                resetWarning();
                
                // Eradicate structural state logic!
                document.getElementById('selectionHighlight').style.display = 'none';
                document.getElementById('fabUpdateSchedule').style.display = 'none';
                activeCmdData = {};
                
                // Terminate closures unconditionally
                document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
                document.body.classList.remove('modal-open');
                document.body.style = '';
                
                if(overlayModalInstance) {
                    overlayModalInstance.dispose();
                    overlayModalInstance = null;
                }
            });

            myModalEl.addEventListener('shown.bs.modal', function (event) {
                const subInput = document.querySelector('input[name="new_subject"]');
                if(subInput) subInput.focus();
            });
        }
        
        // Left Click Handler resolving cleanly mapping deselection flows organically! 
        workspace.addEventListener('click', function(e) {
            if(e.button === 0) { // strictly left click
                document.getElementById('selectionHighlight').style.display = 'none';
                document.getElementById('fabUpdateSchedule').style.display = 'none';
                activeCmdData = {};
            }
        });
        
        // Exterminate Double Click functionality totally unconditionally!
        workspace.addEventListener('dblclick', function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
        
        // Purist Right-Click Flow replacing everything else unconditionally!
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
                const rect = workspace.getBoundingClientRect();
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
            
            const highlight = document.getElementById('selectionHighlight');
            highlight.style.left = selX;
            highlight.style.top = selY;
            highlight.style.display = 'block';
            
            document.getElementById('fabUpdateSchedule').style.display = 'block';
        });
    });

    function cmdOpenDialog() {
        if(!activeCmdData.type) return;
        
        document.getElementById('overlayAction').value = activeCmdData.type;
        document.getElementById('overlayId').value = activeCmdData.id || '';
        document.getElementById('xP').value = activeCmdData.x;
        document.getElementById('yP').value = activeCmdData.y;
        document.getElementById('forceSave').value = 'false';
        document.getElementById('displayGridCol').value = activeCmdData.cId;
        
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
        
        resetWarning();
        
        // Deploy mathematically secure Modal state block strictly when invoking dialog natively
        const myModalEl = document.getElementById('addOverlayModal');
        overlayModalInstance = new bootstrap.Modal(myModalEl, { backdrop: 'static', keyboard: true });
        overlayModalInstance.show();
    }
    
"""
    
    text = before + clean_scripts + after
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("Script injection effectively blocked all dragging and rogue event arrays!")
else:
    print("Could not find js boundaries!")
