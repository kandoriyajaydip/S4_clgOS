document.addEventListener("DOMContentLoaded", function () {
    /**
     * login.html Dynamic Role Handling
     */
    const dynamicFields = document.getElementById('dynamic-fields');
    if (dynamicFields) {
        const roleRadios = document.querySelectorAll('input[name="role"]');
        const updateFields = () => {
            const roleEl = document.querySelector('input[name="role"]:checked');
            if (!roleEl) return;
            const role = roleEl.value;

            if (role === 'student') {
                dynamicFields.innerHTML = `
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Enrollment Number</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-person-badge"></i></span>
                            <input type="text" name="identifier" class="form-control bg-light border-start-0" placeholder="e.g. 12020211" required>
                        </div>
                    </div>
                `;
            } else if (role === 'visitor') {
                dynamicFields.innerHTML = `
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Username or Email</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-envelope"></i></span>
                            <input type="text" name="identifier" class="form-control bg-light border-start-0" placeholder="visitor@example.com" required>
                        </div>
                    </div>
                `;
            } else if (role === 'admin') {
                dynamicFields.innerHTML = `
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Username</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-shield-lock"></i></span>
                            <input type="text" name="identifier" class="form-control bg-light border-start-0" placeholder="admin_user" required>
                        </div>
                    </div>
                `;
            }
        };

        updateFields();
        roleRadios.forEach(radio => radio.addEventListener('change', updateFields));
    }

    /**
     * signup.html Dynamic Role Handling
     */
    const dynamicSignupFields = document.getElementById('dynamic-signup-fields');
    if (dynamicSignupFields) {
        const roleRadios = document.querySelectorAll('input[name="role"]');
        const updateSignupFields = () => {
            const roleEl = document.querySelector('input[name="role"]:checked');
            if (!roleEl) return;
            const role = roleEl.value;

            if (role === 'student') {
                dynamicSignupFields.innerHTML = `
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Enrollment Number</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-person-badge"></i></span>
                            <input type="text" name="enrollment_number" class="form-control bg-light border-start-0" placeholder="Enter enrollment number" required>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">College Email</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-envelope"></i></span>
                            <input type="email" name="college_email" class="form-control bg-light border-start-0" placeholder="student@college.edu" required>
                        </div>
                    </div>
                    <div class="alert alert-primary p-3 rounded" style="background-color: #EFF6FF; border: 1px solid #BFDBFE;">
                        <span class="small fw-medium d-flex align-items-center" style="color: #1D4ED8;">
                            <i class="bi bi-info-circle-fill me-2 fs-5"></i> 
                            Student name will appear after enrollment verification.
                        </span>
                    </div>
                `;
            } else if (role === 'visitor') {
                dynamicSignupFields.innerHTML = `
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Username</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-person"></i></span>
                            <input type="text" name="username" class="form-control bg-light border-start-0" placeholder="Choose a username" required>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-medium" style="color: var(--dark-bg);">Email</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="bi bi-envelope"></i></span>
                            <input type="email" name="email" class="form-control bg-light border-start-0" placeholder="your@email.com" required>
                        </div>
                    </div>
                `;
            }
        };

        updateSignupFields();
        roleRadios.forEach(radio => radio.addEventListener('change', updateSignupFields));
    }
});
