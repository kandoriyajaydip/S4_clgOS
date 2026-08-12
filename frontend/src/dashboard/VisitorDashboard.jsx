import React from 'react';

export default function VisitorDashboard({
    greeting = "Hello",
    user = { username: "Guest" }
}) {
    return (
        <>
            <div className="row align-items-center mb-4 mt-3 animate__animated animate__fadeIn">
                <div className="col-8">
                    {/* JSX dynamically handles the Django title evaluation inline natively! */}
                    <h3 className="fw-bold text-dark mb-1">
                        {greeting}, {user.username ? (user.username.charAt(0).toUpperCase() + user.username.slice(1)) : "Guest"}
                    </h3>
                    <p className="text-muted">Welcome to the ClgOS Open Campus Experience.</p>
                </div>
            </div>

            <div className="row gx-4 animate__animated animate__slideInUp">
                <div className="col-md-8">
                    <div className="card border-0 rounded-4 shadow-sm p-4">
                        <h5 className="fw-bold mb-3">
                            <i className="bi bi-compass text-primary me-2"></i> Visitor Hub
                        </h5>
                        <p className="text-muted">
                            As a visitor, you have read-only access to select campus endpoints such as the
                            <strong> Academic Calendar</strong> on your left navigational ribbon. All student-tier data structures
                            strictly require authenticated student credentials.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
