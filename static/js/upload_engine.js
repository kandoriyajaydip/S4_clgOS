document.addEventListener("DOMContentLoaded", function () {
    // ----------------------------------------------------
    // Database Deletion Handler (import_students.html)
    // ----------------------------------------------------
    const clearDatabaseForm = document.getElementById('clearDatabaseForm');
    if (clearDatabaseForm) {
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        const normalState = confirmDeleteBtn.querySelector('.normal-state');
        const loadingState = confirmDeleteBtn.querySelector('.loading-state');

        clearDatabaseForm.addEventListener('submit', function () {
            // Initiate spinner graphics
            confirmDeleteBtn.disabled = true;
            normalState.classList.add('d-none');
            loadingState.classList.remove('d-none');

            // Allow form to serialize properly before disarming default behaviors
            setTimeout(() => {
                this.submit();
            }, 100);
        });
    }

    // ----------------------------------------------------
    // Generic Upload Form Handler (import_attendance.html / import_students.html)
    // ----------------------------------------------------
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) {
        const form = uploadBtn.closest('form');
        const normalState = uploadBtn.querySelector('.normal-state');
        const loadingState = uploadBtn.querySelector('.loading-state');

        if (form) {
            form.addEventListener('submit', function () {
                uploadBtn.disabled = true;
                if (normalState && loadingState) {
                    normalState.classList.add('d-none');
                    loadingState.classList.remove('d-none');
                }
            });
        }
    }
});
