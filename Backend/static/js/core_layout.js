// ----------------------------------------------------
// Base Layout Handlers (base.html / base_auth.html)
// ----------------------------------------------------

// 1. Sidebar Toggle Mechanism
document.getElementById('menu-toggle')?.addEventListener('click', function (e) {
    e.preventDefault();
    document.getElementById('wrapper').classList.toggle('toggled');
});

// 2. Django Flash Messages Auto-Dismiss System
document.addEventListener("DOMContentLoaded", function () {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(function (alert) {
        alert.style.transition = 'opacity 0.4s ease-out';

        const dismissTimer = setTimeout(function () {
            alert.style.opacity = '0';
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 400);
        }, 5000);

        const closeBtn = alert.querySelector('.btn-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function () {
                clearTimeout(dismissTimer);
            });
        }
    });
});
