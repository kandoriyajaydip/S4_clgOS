import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# We safely conserve the header logic wrapping the Manage System tools & route switching to prevent re-inventing regressions!
start_tag = '<div class="row mb-5" id="timetableMainContainer">'
if start_tag in text:
    header_portion = text.split(start_tag)[0]
    
    new_architecture = """
<div class="row mb-5 animate-slide-up" style="animation-delay: 0.1s;">
    <div class="col-12">
        <div class="bg-white rounded-4 shadow-sm border p-4 position-relative">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h5 class="fw-bold text-dark mb-0"><i class="bi bi-image text-primary me-2"></i> Official Timetable Map</h5>
                {% if overlays %}
                <div class="form-check form-switch cursor-pointer">
                    <input class="form-check-input" type="checkbox" id="toggleOverlays" checked style="cursor:pointer;" onchange="document.getElementById('overlayContainer').style.display = this.checked ? 'block' : 'none';">
                    <label class="form-check-label text-muted fw-bold ms-1" for="toggleOverlays" style="cursor:pointer; font-size: 0.85rem; letter-spacing:0.5px; text-transform:uppercase;">Show Edits</label>
                </div>
                {% endif %}
            </div>

            <div class="position-relative w-100 bg-light rounded" style="overflow:hidden; border: 1px solid #e5e7eb;" id="timetableWorkspace">
                {% if active_timetable.preview_image %}
                <img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain;">
                
                <!-- Overlays -->
                <div id="overlayContainer" class="position-absolute top-0 start-0 w-100 h-100" style="pointer-events: {% if is_timetable_admin %}auto{% else %}none{% endif %};">
                    {% for ov in overlays %}
                    <div class="tt-overlay-badge position-absolute bg-white rounded shadow-sm border border-primary p-2" 
                         style="left: {{ ov.x_percent }}%; top: {{ ov.y_percent }}%; width: {{ ov.width_percent }}%; height: {{ ov.height_percent }}%; z-index: 10;"
                         title="Originally: {{ ov.original_text }}">
                         <span class="badge bg-primary position-absolute top-0 end-0 m-1" style="font-size:0.55rem;">Updated</span>
                         <div class="fw-bold text-dark text-truncate" style="font-size:0.8rem;">{{ ov.new_subject }}</div>
                         <div class="text-muted text-truncate" style="font-size:0.75rem;">{{ ov.new_faculty }} • {{ ov.new_room }}</div>
                         <div class="text-primary text-truncate fw-bold" style="font-size:0.75rem;">{{ ov.new_time }}</div>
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
                            <span class="badge bg-warning text-dark">{{ change.new_time }}</span>
                        </div>
                        <small class="text-muted d-block text-truncate">Replaced: {{ change.original_text|default:"N/A" }}</small>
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
<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px;">
      <div class="modal-header border-bottom-0 pb-0">
        <h5 class="modal-title fw-bold text-dark"><i class="bi bi-bounding-box-circles text-primary me-2"></i> Place Overlay Map</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <p class="text-muted" style="font-size:0.9rem;">Record data covering the physical space selected on the original PDF map.</p>
        <form id="overlayForm">
            <input type="hidden" id="xP" name="x_percent">
            <input type="hidden" id="yP" name="y_percent">
            
            <div class="mb-3">
                <label class="form-label fw-bold text-muted small">Original Block Text (For reference context)</label>
                <input type="text" class="form-control" name="original_text" placeholder="e.g., Prof. Smith">
            </div>
            <hr>
            <div class="mb-3">
                <label class="form-label fw-bold text-muted small">New Subject</label>
                <input type="text" class="form-control" name="new_subject" required>
            </div>
            <div class="row">
                <div class="col-6 mb-3">
                    <label class="form-label fw-bold text-muted small">New Faculty</label>
                    <input type="text" class="form-control" name="new_faculty">
                </div>
                <div class="col-6 mb-3">
                    <label class="form-label fw-bold text-muted small">New Room</label>
                    <input type="text" class="form-control" name="new_room">
                </div>
            </div>
            <div class="mb-3">
                <label class="form-label fw-bold text-muted small">Time Frame</label>
                <input type="text" class="form-control" name="new_time" placeholder="10:00 - 11:00">
            </div>
        </form>
      </div>
      <div class="modal-footer border-top-0 pt-0">
        <button type="button" class="btn btn-light rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-primary rounded-pill px-4" onclick="saveOverlay()">Stamp Overlay</button>
      </div>
    </div>
  </div>
</div>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        const workspace = document.getElementById('timetableWorkspace');
        if(!workspace) return;
        workspace.addEventListener('click', function(e) {
            if (e.target.closest('.tt-overlay-badge')) return;
            
            const rect = workspace.getBoundingClientRect();
            // Ensure bounds logic operates flawlessly against the image mapping container
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            
            document.getElementById('xP').value = x;
            document.getElementById('yP').value = y;
            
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
        if(!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const payload = {
            timetable_id: '{{ active_timetable.id }}',
            x_percent: parseFloat(form.x_percent.value),
            y_percent: parseFloat(form.y_percent.value),
            width_percent: 15.0,
            height_percent: 8.0, 
            new_subject: form.new_subject.value,
            new_faculty: form.new_faculty.value,
            new_room: form.new_room.value,
            new_time: form.new_time.value,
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
        f.write(header_portion + new_architecture)
    print("V2 Image HTML Array installed.")
