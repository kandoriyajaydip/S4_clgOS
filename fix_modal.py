import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Remove the broken hidden.bs.modal lifecycle event block.
# We will just strip it out mathematically.
hidden_block = """            modalEl.addEventListener('hidden.bs.modal', function () {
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
            });"""

if hidden_block in text:
    text = text.replace(hidden_block, "")
else:
    print("WARNING: Could not find hidden.bs.modal block...")

# Remove shown.bs.modal bound globally
shown_block = """            modalEl.addEventListener('shown.bs.modal', function () {
                const colInput = document.getElementById('displayGridCol');
                if (colInput) { 
                    colInput.focus();
                    colInput.select();
                }
            });"""
if shown_block in text:
    text = text.replace(shown_block, "")
else:
    print("WARNING: Could not find shown.bs.modal block...")

# Let's replace cmdOpenDialog
old_cmdOpenDialog = """    // Singular manual endpoint for Administrator execution!
    function cmdOpenDialog() {
        const modalEl = document.getElementById('addOverlayModal');
        let mInst = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        
        document.getElementById('overlayForm').reset();
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        mInst.show();
    }"""

new_cmdOpenDialog = """    // Singular manual endpoint for Administrator execution!
    function cmdOpenDialog() {
        const modalEl = document.getElementById('addOverlayModal');
        
        // 1. Dispose old instance strictly
        let mInst = bootstrap.Modal.getInstance(modalEl);
        if (mInst) mInst.dispose();
        
        // 2. Absolute DOM environment cleanup
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style = '';
        
        // 3. Reset core form variables
        document.getElementById('overlayForm').reset();
        document.getElementById('displayProxyDay').value = '-';
        document.getElementById('hiddenProxyDay').value = '';
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        // 4. Force specific one-time focus listener
        if (window.shownFocusTrap) modalEl.removeEventListener('shown.bs.modal', window.shownFocusTrap);
        window.shownFocusTrap = function () {
            const colInput = document.getElementById('displayGridCol');
            if (colInput) { colInput.focus(); colInput.select(); }
        };
        modalEl.addEventListener('shown.bs.modal', window.shownFocusTrap);
        
        // 5. Bootstrap explicitly re-initialized
        mInst = new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        mInst.show();
    }"""

if old_cmdOpenDialog in text:
    text = text.replace(old_cmdOpenDialog, new_cmdOpenDialog)

# And now cmdEditFromHistory
old_cmdEdit = """        const modalEl = document.getElementById('addOverlayModal');
        let mInst = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        mInst.show();"""

new_cmdEdit = """        const modalEl = document.getElementById('addOverlayModal');
        let mInst = bootstrap.Modal.getInstance(modalEl);
        if (mInst) mInst.dispose();
        
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style = '';
        
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
        
        // 4. Force specific one-time focus listener
        if (window.shownFocusTrap) modalEl.removeEventListener('shown.bs.modal', window.shownFocusTrap);
        window.shownFocusTrap = function () {
            const colInput = document.getElementById('displayGridCol');
            if (colInput) { colInput.focus(); colInput.select(); }
        };
        modalEl.addEventListener('shown.bs.modal', window.shownFocusTrap);
        
        mInst = new bootstrap.Modal(modalEl, { backdrop: 'static', keyboard: true });
        mInst.show();"""

if old_cmdEdit in text:
    text = text.replace(old_cmdEdit, new_cmdEdit)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
    
print("Successfully rigorously replaced the Javascript execution cycle implementing exact memory wipes and DOM reset loops safely!")
