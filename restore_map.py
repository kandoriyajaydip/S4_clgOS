import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

bad_str = '<div class="position-relative d-inline-block" id="overlayContainer" style="pointer-events: {% if is_timetable_admin %}'
if bad_str in text:
    before = text.split(bad_str)[0]
    modal_str = '<!-- Overlay Generator Modal -->'
    after = modal_str + text.split(modal_str, 1)[1]
    
    correct_HTML = """<div class="position-relative d-inline-block" id="overlayContainer" style="pointer-events: {% if is_timetable_admin %}auto{% else %}none{% endif %}; max-width: 100%; user-select: none; -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none;" ondragstart="return false;">
                    <!-- Native base document img -->
                    <img src="{{ active_timetable.preview_image.url }}" class="w-100 h-auto" id="timetableImage" style="display:block; object-fit: contain; pointer-events: none; -webkit-user-drag: none; user-select: none;" draggable="false">
                    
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
                
                <!-- Bottom Right Floating Action Button conditionally tied to Selection State -->
                {% if is_timetable_admin %}
                <button type="button" class="btn btn-primary btn-lg rounded-pill px-4 fw-bold" id="fabUpdateSchedule" onclick="cmdOpenDialog()" style="position: absolute; bottom: 20px; right: 20px; z-index: 105; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                    <i class="bi bi-pencil-square me-2"></i> Update Schedule
                </button>
                {% endif %}
            </div>
        </div>
    </div>
</div>

"""
    fixed_text = before + correct_HTML + after
    with open(path, 'w', encoding='utf-8') as f:
        f.write(fixed_text)
    print("Map structurally restored perfectly!")
