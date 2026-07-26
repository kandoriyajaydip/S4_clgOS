import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. CSS Block Removal of Custom Context Menu & Addition of Selection & FAB
style_start = "/* Custom Context Menu */"
style_end = "</style>"
if style_start in text and style_end in text:
    before = text.split(style_start)[0]
    after = text.split(style_end)[1]
    
    fab_styles = """/* Selection & FAB Behaviors */
#selectionHighlight {
    width: 25px;
    height: 25px;
    border: 3px solid #0d6efd;
    border-radius: 4px;
    background-color: rgba(13, 110, 253, 0.2);
    box-shadow: 0 0 10px rgba(13, 110, 253, 0.5);
    position: absolute;
    transform: translate(-50%, -50%);
    z-index: 99;
    pointer-events: none;
    display: none;
}
#fabUpdateSchedule {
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
}
</style>"""
    text = before + fab_styles + after

# 2. Add selection highlight to the DOM
dom_target = """<img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain;">"""
dom_replace = dom_target + """
                    <!-- Dynamic Reticle Selection Box -->
                    <div id="selectionHighlight"></div>"""
text = text.replace(dom_target, dom_replace)

# 3. Strip old AdminContextMenu and inject FAB inside timetableWorkspace bounds
# wait, timetableWorkspace ends right before Today's changes.
# Actually I'll just insert the FAB directly after overlayContainer closes.
end_container = "                {% endif %}\n            </div>\n        </div>\n    </div>\n</div>\n\n<!-- Today's Changes Visualizer -->"
fab_html = """                {% endif %}
                
                <!-- Bottom Right Floating Action Button conditionally tied to Selection State -->
                {% if is_timetable_admin %}
                <button type="button" class="btn btn-primary btn-lg rounded-pill px-4 fw-bold" id="fabUpdateSchedule" onclick="cmdOpenDialog()">
                    <i class="bi bi-pencil-square me-2"></i> Update Schedule
                </button>
                {% endif %}
            </div>
        </div>
    </div>
</div>

<!-- Today's Changes Visualizer -->"""
text = text.replace(end_container, fab_html)

# Now remove the old Admin Custom Context Menu mapping natively
menu_html = """<!-- Admin Custom Context Menu -->
<div id="adminContextMenu" class="admin-context-menu shadow-lg">
    <div id="cm-add" class="cm-item" onclick="cmdAddOverlay()">✏ Update Schedule</div>
    <div id="cm-edit" class="cm-item d-none" onclick="cmdEditOverlay()">✏ Update Schedule</div>
    <div id="cm-history" class="cm-item d-none" onclick="cmdViewHistory()">📜 View History</div>
    <div id="cm-undo" class="cm-item cm-danger d-none" onclick="cmdDeleteOverlay()">↩ Undo Last Change</div>
    <div id="cm-delete" class="cm-item cm-danger d-none" onclick="cmdDeleteOverlay()">🗑 Delete Overlay</div>
</div>"""
text = text.replace(menu_html, "")

# 4. Javascript Revamp targeting exact selection bounds
script_start = "<script>\n    let activeCmdData"
script_end = "    function cmdDeleteOverlay() {\n        if(!confirm(\"Destroying this overlay will instantly drop it, revealing the original PDF timetable map beneath it visually. Confirm 'Undo Changes' restoration?\")) return;\n        document.getElementById('overlayAction').value = 'delete';\n        document.getElementById('overlayId').value = activeCmdData.id;\n        saveOverlay();\n    }\n"
if script_start in text and script_end in text:
    b_scripts = text.split(script_start)[0]
    a_scripts = text.split(script_end)[1]
    
    new_scripts = """<script>
    let activeCmdData = {};
    let overlayModalInstance = null;

    document.addEventListener("click", function(e) {
        // Prevent spurious left clicks from altering the modal state when dots hit
        if(e.button === 0 && e.target.closest('.node-dot')) {
            e.stopPropagation();
        }
    });

    document.addEventListener("DOMContentLoaded", function() {
        // Initialize tooltips conditionally
        const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]');
        const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl, { trigger: 'hover' }));
        
        const workspace = document.getElementById('overlayContainer');
        const img = document.getElementById('timetableImage');
        if(!workspace || !img) return; // Not Admin or no image
        
        // Event Hooks for modal lifecycle cleanup!
        const myModalEl = document.getElementById('addOverlayModal');
        if (myModalEl) {
            myModalEl.addEventListener('hidden.bs.modal', function (event) {
                // Perform FULL cleanup natively as specified!
                document.getElementById('overlayForm').reset();
                resetWarning();
                
                document.getElementById('selectionHighlight').style.display = 'none';
                document.getElementById('fabUpdateSchedule').style.display = 'none';
                activeCmdData = {};
                
                // Unbind ghost locks unconditionally
                document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
                document.body.classList.remove('modal-open');
                document.body.style = '';
                
                // Destroy the modal instance perfectly neutralizing javascript closures
                if(overlayModalInstance) {
                    overlayModalInstance.dispose();
                    overlayModalInstance = null;
                }
            });

            myModalEl.addEventListener('shown.bs.modal', function (event) {
                // Trap focus organically targeting standard edit loop
                const subInput = document.querySelector('input[name="new_subject"]');
                if(subInput) subInput.focus();
            });
        }
        
        workspace.addEventListener('contextmenu', function(e) {
            e.preventDefault(); // Suspend standard Menu block inside workspace unconditionally
            
            // Acquire element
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
            
            // Deploy Selection Highlights cleanly spanning nodes
            const highlight = document.getElementById('selectionHighlight');
            highlight.style.left = selX;
            highlight.style.top = selY;
            highlight.style.display = 'block';
            
            // Present FAB unconditionally
            document.getElementById('fabUpdateSchedule').style.display = 'block';
        });
        
        // Remove double clicking unconditionally!
        workspace.addEventListener('dblclick', function(e) {
            e.preventDefault();
        });
    });

    function cmdOpenDialog() {
        if(!activeCmdData.type) return;
        
        // Assign field hooks mathematically 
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
        
        // Launch via reconstructed array bindings safely establishing fresh state mapping!
        const myModalEl = document.getElementById('addOverlayModal');
        overlayModalInstance = new bootstrap.Modal(myModalEl, { backdrop: 'static', keyboard: true });
        overlayModalInstance.show();
    }
    
    function resetWarning() {
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
    }
"""
    
    text = b_scripts + new_scripts + "\n" + a_scripts
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("New Selection flow and cleanup successfully injected!")
else:
    print("Could not locate script blocks.")
