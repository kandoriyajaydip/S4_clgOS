import os

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. We replace the modal HTML!
modal_start = "<!-- Overlay Generator Modal -->"
modal_end = "<!-- Today's Changes Visualizer -->" 
# wait, Today's changes visualizer was actually moved implicitly?
# Let's find exactly what to replace. Wait, looking at timetable.html:
# {% if is_timetable_admin %}
# <!-- Overlay Generator Modal -->
# <div class="modal fade" id="addOverlayModal"

# Let's cleanly replace the exact modal bounds.
# Wait, I'll extract it using precise tokens.

def replace_modal(content):
    start1 = content.find("<!-- Overlay Generator Modal -->")
    if start1 == -1: return content
    end1 = content.find('<script>', start1)
    if end1 == -1: return content
    
    # We replace from start1 to end1 with our new modal!
    before = content[:start1]
    after = content[end1:]
    
    new_modal = """<!-- Overlay Generator Modal -->
<div class="modal fade" id="addOverlayModal" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-lg">
    <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
      <div class="modal-header border-bottom-0 pt-4 px-4 pb-2">
        <h5 class="modal-title fw-bold text-dark fs-4">
            <i class="bi bi-calendar2-week text-primary me-2"></i> Schedule Manager
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="px-4 pb-3">
        <span class="badge bg-light text-secondary border px-3 py-2 fw-medium" id="modalDynamicHeader" style="letter-spacing:0.5px; font-size:0.85rem;">
            {{ active_timetable.get_division_display }} | Column -
        </span>
      </div>
      
      <div class="modal-body px-4 py-3 bg-light">
        <!-- Validation Warning Core -->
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
            <input type="hidden" id="displayGridCol" value=""> <!-- kept for script backwards compatibility -->
            
            <!-- Dynamic Data Lists for Smart Inputs (Optional Backend population could go here, for now it allows history tracking) -->
            <datalist id="subjectList"></datalist>
            <datalist id="facultyList"></datalist>
            <datalist id="roomList"></datalist>

            <div class="bg-white rounded-4 shadow-sm p-4 mb-4 border">
                <h6 class="fw-bold text-dark border-bottom pb-2 mb-3">Lecture Information</h6>
                
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label class="form-label fw-bold text-muted small">Day</label>
                        <select class="form-select border-0 bg-light" name="day_of_week" required>
                            <option value="">Select Day...</option>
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
                        <label class="form-label fw-bold text-muted small">Start Time</label>
                        <input type="time" class="form-control border-0 bg-light" name="start_time" required>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label class="form-label fw-bold text-muted small">End Time</label>
                        <input type="time" class="form-control border-0 bg-light" name="end_time" required>
                    </div>
                </div>
                
                <div class="mb-3">
                    <label class="form-label fw-bold text-muted small">Subject</label>
                    <input type="text" class="form-control border-0 bg-light fw-medium" name="new_subject" autocomplete="off" list="subjectList" placeholder="e.g. Data Structures" required>
                </div>
                
                <div class="row">
                    <div class="col-6 mb-2">
                        <label class="form-label fw-bold text-muted small">Faculty</label>
                        <input type="text" class="form-control border-0 bg-light" name="new_faculty" autocomplete="off" list="facultyList" placeholder="e.g. Prof. Smith" required>
                    </div>
                    <div class="col-6 mb-2">
                        <label class="form-label fw-bold text-muted small">Room</label>
                        <input type="text" class="form-control border-0 bg-light" name="new_room" autocomplete="off" list="roomList" placeholder="e.g. L-502" required>
                    </div>
                </div>
            </div>

            <!-- Original Timeline Accordion Core -->
            <div class="accordion accordion-flush bg-transparent" id="originalInfoAccordion">
              <div class="accordion-item bg-transparent border-0">
                <h2 class="accordion-header" id="headingOriginal">
                  <button class="accordion-button collapsed bg-transparent fw-bold text-secondary shadow-none px-2 rounded" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOriginal" aria-expanded="false" aria-controls="collapseOriginal">
                    <i class="bi bi-clock-history me-2"></i> View Original Schedule
                  </button>
                </h2>
                <div id="collapseOriginal" class="accordion-collapse collapse" aria-labelledby="headingOriginal" data-bs-parent="#originalInfoAccordion">
                  <div class="accordion-body px-2 py-3">
                      <div class="row opacity-75">
                          <div class="col-md-4 mb-2">
                              <label class="form-label fw-bold text-muted small mb-0"><small>Original Subject</small></label>
                              <input type="text" class="form-control-plaintext form-control-sm text-dark fw-medium p-0" name="original_subject" readonly>
                          </div>
                          <div class="col-md-4 mb-2">
                              <label class="form-label fw-bold text-muted small mb-0"><small>Original Faculty</small></label>
                              <input type="text" class="form-control-plaintext form-control-sm text-dark p-0" name="original_faculty" readonly>
                          </div>
                          <div class="col-md-4 mb-2">
                              <label class="form-label fw-bold text-muted small mb-0"><small>Original Room</small></label>
                              <input type="text" class="form-control-plaintext form-control-sm text-dark p-0" name="original_room" readonly>
                          </div>
                          
                          <div class="col-md-4 mt-2">
                              <label class="form-label fw-bold text-muted small mb-0"><small>Original Day</small></label>
                              <select class="form-select form-select-sm border-0 bg-transparent p-0 w-100 text-dark pointer-none" name="original_day_of_week" style="pointer-events:none; appearance:none;" readonly>
                                  <option value="">-</option>
                                  <option value="0">Monday</option><option value="1">Tuesday</option><option value="2">Wednesday</option>
                                  <option value="3">Thursday</option><option value="4">Friday</option><option value="5">Saturday</option>
                              </select>
                          </div>
                          <div class="col-md-4 mt-2">
                              <label class="form-label fw-bold text-muted small mb-0"><small>Original Time</small></label>
                              <div class="d-flex text-dark small">
                                <input type="time" class="form-control-plaintext form-control-sm p-0 w-auto" name="original_start_time" readonly>
                                <span class="mx-1">-</span>
                                <input type="time" class="form-control-plaintext form-control-sm p-0 w-auto" name="original_end_time" readonly>
                              </div>
                          </div>
                      </div>
                  </div>
                </div>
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
    return before + new_modal + after

new_content = replace_modal(text)

# Now we need to update cmdOpenDialog to populate the modalDynamicHeader correctly.
script_find = "document.getElementById('displayGridCol').value = activeCmdData.cId || '-';"
script_replace = """document.getElementById('displayGridCol').value = activeCmdData.cId || '-';
        document.getElementById('modalDynamicHeader').innerHTML = `{{ active_timetable.get_division_display }} | Column ${activeCmdData.cId || '-'}`;"""

new_content = new_content.replace(script_find, script_replace)

# Now we need to update saveOverlay to do local validation!
old_saveOver = """    function saveOverlay() {
        const form = document.getElementById('overlayForm');
        if(document.getElementById('overlayAction').value !== 'delete' && !form.checkValidity()) {
            form.reportValidity();
            return;
        }"""
new_saveOver = """    function saveOverlay() {
        const form = document.getElementById('overlayForm');
        
        if(document.getElementById('overlayAction').value !== 'delete') {
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            // Client-side Semantic Time Validation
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
        }"""
new_content = new_content.replace(old_saveOver, new_saveOver)

with open(path, 'w', encoding='utf-8') as f:
    f.write(new_content)
print("Redesigned User Interface successfully built!")
