import os
path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

start1 = text.find("<!-- Overlay Generator Modal -->")
end1 = text.find("<script>", start1)

if start1 != -1 and end1 != -1:
    before = text[:start1]
    after = text[end1:]
    
    clean_modal = """<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-lg">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
      <div class="modal-header border-bottom-0 pt-4 px-4 pb-2">
        <h5 class="modal-title fw-bold text-dark fs-4">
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
            <input type="hidden" id="xP" name="x_percent">
            <input type="hidden" id="yP" name="y_percent">
            <input type="hidden" id="overlayAction" name="action" value="create">
            <input type="hidden" id="overlayId" name="overlay_id" value="">
            <input type="hidden" id="forceSave" name="force_save" value="false">
            <input type="hidden" id="displayGridCol" value="">

            <h6 class="fw-bold text-muted border-bottom pb-2 mb-3">Current Lecture Information</h6>
            <div class="row mb-4">
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Division</label>
                    <select class="form-select bg-white" name="division">
                        {% for div in all_divisions %}
                        <option value="{{ div }}" {% if div == active_timetable.division %}selected{% endif %}>{{ div }}</option>
                        {% endfor %}
                    </select>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Lecture</label>
                    <input type="text" class="form-control bg-light text-muted" name="original_subject" readonly>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Faculty</label>
                    <input type="text" class="form-control bg-light text-muted" name="original_faculty" readonly>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Classroom</label>
                    <input type="text" class="form-control bg-light text-muted" name="original_room" readonly>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Day</label>
                    <select class="form-select bg-light text-muted pointer-none" name="original_day_of_week" style="pointer-events:none; appearance:none;" readonly>
                        <option value="">-</option>
                        <option value="0">Monday</option>
                        <option value="1">Tuesday</option>
                        <option value="2">Wednesday</option>
                        <option value="3">Thursday</option>
                        <option value="4">Friday</option>
                        <option value="5">Saturday</option>
                    </select>
                </div>
                <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold text-secondary small">Current Time</label>
                    <div class="d-flex align-items-center">
                        <input type="time" class="form-control bg-light text-muted px-1" name="original_start_time" readonly>
                        <span class="mx-1 text-muted">-</span>
                        <input type="time" class="form-control bg-light text-muted px-1" name="original_end_time" readonly>
                    </div>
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
        </form>
      </div>
      <div class="modal-footer bg-white border-top-0 pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
        <button type="button" class="btn btn-light rounded-pill px-4 fw-medium text-secondary" data-bs-dismiss="modal">Cancel</button>
        <div>
            <button type="button" class="btn btn-warning rounded-pill px-4 text-dark fw-bold d-none me-2" id="forceSaveBtn" onclick="document.getElementById('forceSave').value='true'; saveOverlay();">Force Confirm Mapping</button>
            <button type="button" class="btn btn-primary rounded-pill px-5 fw-bold shadow-sm" id="saveOverlayBtn" onclick="saveOverlay()">Save Changes</button>
        </div>
      </div>
    </div>
  </div>
</div>
"""
    with open(path, 'w', encoding='utf-8') as f:
        f.write(before + clean_modal + "\n" + after)
    print("Modal successfully simplified!")
else:
    print("HTML bounds failed.")
