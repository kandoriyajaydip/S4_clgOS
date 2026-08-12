import React from 'react';
import { Link } from 'react-router-dom';

export default function Home({
    greeting = "Welcome back",
    user = { first_name: "Admin", last_name: "", username: "admin" },
    student = null,
    has_analytics = false,
    overall_percentage = 0,
    notifications = []
}) {
    // We map the fallback for name exactly as Django did
    const displayName = student
        ? student.student_name
        : (user.first_name ? `${user.first_name} ${user.last_name}` : user.username);

    return (
        <div className="container-fluid py-2">

            {/* Injecting Scoped Dashboard Styles */}
            <style>{`
                /* Student Command Center Styles */
                .cmd-header { margin-bottom: 2rem; }
                .cmd-greeting { font-size: 1.1rem; color: var(--text-muted, #6c757d); font-weight: 500; margin-bottom: 0.25rem; }
                .cmd-name { font-size: 2rem; font-weight: 700; color: var(--dark-bg, #1f2937); margin-bottom: 0.25rem; letter-spacing: -0.5px; }
                .cmd-meta { font-size: 0.95rem; color: var(--text-muted, #6c757d); font-weight: 500; }

                /* Cards */
                .dashboard-card { background: #ffffff; border-radius: 16px; border: 1px solid rgba(0, 0, 0, 0.05); box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02); padding: 1.5rem; height: 100%; transition: transform 0.2s ease, box-shadow 0.2s ease; }
                .dashboard-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.03); }
                .card-title-muted { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; color: #9ca3af; margin-bottom: 1rem; font-weight: 600; }
                .card-value { font-size: 1.75rem; font-weight: 700; color: var(--dark-bg, #1f2937); margin-bottom: 0.5rem; }
                .card-empty-state { color: #9ca3af; font-size: 0.9rem; font-weight: 500; }

                /* Notification Center */
                .notif-item { padding: 1rem 0; border-bottom: 1px solid #f3f4f6; }
                .notif-item:last-child { border-bottom: none; }
                .notif-category { font-size: 0.75rem; font-weight: 600; padding: 0.25rem 0.5rem; border-radius: 4px; margin-bottom: 0.5rem; display: inline-block; }
                .notif-cat-attendance { background: #fef2f2; color: #dc2626; }
                .notif-cat-study { background: #ecfdf5; color: #059669; }
                .notif-cat-academic { background: #eff6ff; color: #2563eb; }
                .notif-cat-marks { background: #fdf4ff; color: #c026d3; }
                .notif-cat-events { background: #fffbeb; color: #d97706; }
                .notif-cat-other { background: #f3f4f6; color: #4b5563; }
                .notif-title { font-size: 0.95rem; font-weight: 600; color: #1f2937; margin-bottom: 0.25rem; }
                .notif-time { font-size: 0.8rem; color: #9ca3af; }
                .notif-action { font-size: 0.85rem; font-weight: 500; color: var(--primary-blue, #2563eb); text-decoration: none; margin-top: 0.5rem; display: inline-block; }

                /* Section Headers */
                .section-title { font-size: 1.25rem; font-weight: 600; color: #1f2937; margin-bottom: 1rem; }
            `}</style>

            {/* SECTION 1: STUDENT HEADER */}
            <div className="cmd-header">
                <div className="cmd-greeting">{greeting},</div>

                <div className="cmd-name">{displayName}</div>

                {student ? (
                    <div className="cmd-meta">
                        <span>{student.branch || "Department Not Set"}</span> &bull;{' '}
                        <span>{student.sy || "Semester Not Set"}</span> &bull;{' '}
                        <span>{student.division || "Division Not Set"}</span> &bull;{' '}
                        <span>Roll {student.roll_number || "Not Set"}</span>
                    </div>
                ) : (
                    <div className="cmd-meta">Administrator / Faculty Account</div>
                )}
            </div>

            {/* SECTION 2: QUICK OVERVIEW CARDS */}
            <div className="row g-4 mb-5">
                {/* CARD 1: Attendance */}
                <div className="col-md-6 col-lg-3">
                    <div className="dashboard-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="card-title-muted mb-0">Overall Attendance</div>
                            <i className="bi bi-person-check text-muted fs-5"></i>
                        </div>
                        {has_analytics ? (
                            <>
                                <div className={`card-value fs-2 fw-bold ${overall_percentage >= 75 ? 'text-success' : 'text-danger'}`}>
                                    {overall_percentage}%
                                </div>
                                <div className="card-empty-state mt-2 bg-transparent text-muted p-0 border-0" style={{ fontSize: "0.8rem" }}>
                                    Snapshot Synchronized
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="card-value text-muted">--</div>
                                <div className="card-empty-state">Analytics not published yet.</div>
                            </>
                        )}
                    </div>
                </div>

                {/* CARD 2: Schedule */}
                <div className="col-md-6 col-lg-3">
                    <div className="dashboard-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="card-title-muted mb-0">Today's Schedule</div>
                            <i className="bi bi-calendar3 text-muted fs-5"></i>
                        </div>
                        {/* Future integration with Timetable module */}
                        <div className="card-empty-state mt-2">No timetable published.</div>
                    </div>
                </div>

                {/* CARD 3: Notifications */}
                <div className="col-md-6 col-lg-3">
                    <div className="dashboard-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="card-title-muted mb-0">Notifications</div>
                            <i className="bi bi-bell text-muted fs-5"></i>
                        </div>
                        {notifications && notifications.length > 0 ? (
                            <>
                                <div className="card-value fs-2 fw-bold text-dark">{notifications.length}</div>
                                <div className="card-empty-state mt-2 bg-transparent text-muted p-0 border-0" style={{ fontSize: "0.8rem" }}>
                                    New Alerts
                                </div>
                            </>
                        ) : (
                            <div className="card-empty-state mt-2">No notifications.</div>
                        )}
                    </div>
                </div>

                {/* CARD 4: Events */}
                <div className="col-md-6 col-lg-3">
                    <div className="dashboard-card">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <div className="card-title-muted mb-0">Upcoming Events</div>
                            <i className="bi bi-calendar-event text-muted fs-5"></i>
                        </div>
                        {/* Future integration with Events module */}
                        <div className="card-empty-state mt-2">No upcoming events.</div>
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-4">
                {/* SECTION 3: TODAY'S SCHEDULE (Large Timetable Area) */}
                <div className="col-lg-8">
                    <h4 className="section-title">Today's Schedule</h4>
                    {/* Connected to Faculty Timetable System later */}
                    <div className="dashboard-card d-flex align-items-center justify-content-center" style={{ minHeight: "300px" }}>
                        <div className="text-center">
                            <div className="bg-light rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                style={{ width: "64px", height: "64px" }}>
                                <i className="bi bi-calendar-x fs-3 text-muted"></i>
                            </div>
                            <h5 className="fw-medium text-dark">No classes today</h5>
                            <p className="text-muted">No timetable has been published.</p>
                        </div>
                    </div>

                    {/* SECTION 5: UPCOMING EVENTS (Placeholder for Event Module) */}
                    <h4 className="section-title mt-5">Upcoming Events</h4>
                    <div className="dashboard-card d-flex align-items-center justify-content-center" style={{ minHeight: "150px" }}>
                        <div className="text-center">
                            <p className="text-muted mb-0">No upcoming events.</p>
                        </div>
                    </div>
                </div>

                {/* SECTION 4: NOTIFICATION CENTER */}
                <div className="col-lg-4">
                    <h4 className="section-title">Notification Center</h4>
                    {/* Connected to centralized Notification System later */}
                    <div className="dashboard-card" style={{ padding: "1rem 1.5rem" }}>
                        {notifications && notifications.length > 0 ? (
                            notifications.map((notif, idx) => (
                                <div key={idx} className={`notif-item ${idx === notifications.length - 1 ? 'border-bottom-0 pb-0' : ''}`}>
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <span className={`notif-category ${notif.category_class || 'notif-cat-other'}`}>
                                                {notif.category_name}
                                            </span>
                                            <div className="notif-title">{notif.title}</div>
                                            <Link to="/attendance" className="notif-action">
                                                {notif.link_text} &rarr;
                                            </Link>
                                        </div>
                                        <span className="notif-time">{notif.time}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-3 text-center text-muted">
                                No notifications.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
