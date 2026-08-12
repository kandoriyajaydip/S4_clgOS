import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function AdminDashboard({
    greeting = "Hello",
    user = { first_name: "Administrator" }
}) {
    const [stats, setStats] = useState({
        student_count: 0,
        login_student_count: 0,
        faculty_count: 0,
        visitor_count: 0,
        calendar_status: "Not Uploaded",
        proxy_lectures_count: 0
    });

    const spotlightRef = useRef(null);

    useEffect(() => {
        axiosInstance.get('/api/dashboard/stats/')
            .then(res => {
                if (res.data) setStats(res.data);
            })
            .catch(err => console.error("Error fetching dashboard statistics", err));

        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .quick-action-btn').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const { student_count, login_student_count, faculty_count, visitor_count, calendar_status, proxy_lectures_count } = stats;

    return (
        <div className="container-fluid position-relative px-0 animate__animated animate__fadeIn" style={{ minHeight: "85vh", zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 80%);
                    transition: background 0.1s ease;
                }
                @property --card-angle {
                    syntax: "<angle>";
                    initial-value: 0deg;
                    inherits: false;
                }
                @keyframes profileBorderTrace {
                    0% { --card-angle: 0deg; }
                    100% { --card-angle: 360deg; }
                }
                .erp-card { 
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.7) 0%, rgba(109, 140, 190, 0.15) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.9),
                        inset 0 -1px 3px rgba(109, 140, 190, 0.1),
                        0 8px 30px rgba(109, 140, 190, 0.05) !important;
                    transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .erp-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.01);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 20px 50px rgba(109, 140, 190, 0.22) !important;
                    transform: translateY(-4px) scale(1.02);
                    z-index: 10;
                }
                .erp-card::before, .quick-action-btn::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 40, 80, 0.25), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .quick-action-btn:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .quick-action-btn > * { z-index: 1; position: relative; }
                
                .quick-action-btn { 
                    background: 
                        linear-gradient(135deg, rgba(255, 255, 255, 0.6), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(109, 140, 190, 0.2) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 18px !important; 
                    padding: 1.25rem; 
                    text-align: center; 
                    color: var(--dark-bg); 
                    font-weight: 600;
                    font-size: 0.9rem;
                    transition: all 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) !important; 
                    display: flex; 
                    flex-direction: column; 
                    align-items: center; 
                    justify-content: center; 
                    box-shadow: inset 0 1px 3px rgba(255,255,255,0.9), 0 4px 15px rgba(109, 140, 190, 0.05) !important;
                    backdrop-filter: blur(12px) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                    height: 100%;
                }
                .quick-action-btn:hover { 
                    animation: profileBorderTrace 2s linear infinite;
                    background: 
                        linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(206, 218, 231, 0.35)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 1) 0%, rgba(109, 140, 190, 0.2) 30%, rgba(255, 255, 255, 1) 100%) border-box !important;
                    color: #1d4ed8; 
                    filter: brightness(1.03) saturate(1.05);
                    box-shadow: inset 0 2px 4px rgba(255,255,255,1), 0 20px 40px rgba(109, 140, 190, 0.22) !important;
                    transform: translateY(-4px) scale(1.03);
                    z-index: 10;
                }
                
                .timeline-item { position: relative; padding-left: 1.5rem; margin-bottom: 1.5rem; border-left: 2px solid rgba(109, 140, 190, 0.2); }
                .timeline-item::before { content: ''; position: absolute; left: -6px; top: 4px; width: 10px; height: 10px; border-radius: 50%; background-color: var(--primary-blue, #2563eb); }
                .status-indicator { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; }
                .status-ok { background-color: #22c55e; }
                .status-warn { background-color: #eab308; }
                .status-error { background-color: #ef4444; }
                
                /* Deep font contrast fix for Master Prompt */
                .fw-bold, .fw-medium { color: #1e293b !important; }
                .text-muted { color: #64748b !important; }
            `}} />

            {/* Greeting */}
            <div className="row align-items-center mb-4 mt-2 position-relative" style={{ zIndex: 1 }}>
                <div className="col-12">
                    <h3 className="fw-bold text-dark mb-1" style={{ fontSize: "1.75rem", letterSpacing: "-0.5px" }}>
                        {greeting}, {user.first_name || "Administrator"}
                    </h3>
                    <p className="text-muted fw-medium">Welcome to the ClgOS Central Dashboard.</p>
                </div>
            </div>

            {/* Overview Cards */}
            <div className="row gx-3 mb-4 position-relative" style={{ zIndex: 1 }}>
                {/* Students */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(239, 246, 255, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6" }}>
                                <i className="bi bi-people-fill fs-5"></i>
                            </div>
                        </div>
                        <div className="mt-2 fw-bold text-uppercase" style={{ fontSize: "0.85rem", letterSpacing: "0.5px" }}>
                            <div className="mb-1 text-muted">Total Student: <span className="text-dark fs-6" style={{ float: "right" }}>{student_count}</span></div>
                            <div className="text-muted">Active Node: <span className="text-primary fs-6" style={{ float: "right" }}>{login_student_count}</span></div>
                        </div>
                    </div>
                </div>
                {/* Faculty */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(240, 253, 244, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#22c55e" }}>
                                <i className="bi bi-person-badge-fill fs-5"></i>
                            </div>
                        </div>
                        <h3 className="fw-bold mb-1 mt-1 text-dark">{faculty_count}</h3>
                        <small className="text-muted fw-bold text-uppercase" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Faculty Units</small>
                    </div>
                </div>
                {/* Visitors */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(254, 252, 232, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#eab308" }}>
                                <i className="bi bi-person-lines-fill fs-5"></i>
                            </div>
                        </div>
                        <h3 className="fw-bold mb-1 mt-1 text-dark">{visitor_count}</h3>
                        <small className="text-muted fw-bold text-uppercase" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Visitor Logs</small>
                    </div>
                </div>
                {/* Calendar Status */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(243, 244, 246, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#4b5563" }}>
                                <i className="bi bi-calendar-event fs-5"></i>
                            </div>
                        </div>
                        {calendar_status === 'Active' ? (
                            <h5 className="fw-bold mb-1 mt-2 text-success" style={{ fontSize: "1.2rem" }}>Active</h5>
                        ) : (
                            <h5 className="fw-bold mb-1 mt-2 text-danger" style={{ fontSize: "1.2rem" }}>Offline</h5>
                        )}
                        <small className="text-muted fw-bold text-uppercase" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Calendar Sync</small>
                    </div>
                </div>
                {/* Notices */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(254, 242, 242, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444" }}>
                                <i className="bi bi-broadcast fs-5"></i>
                            </div>
                        </div>
                        <h5 className="fw-bold mb-1 mt-2 text-dark" style={{ fontSize: "1.2rem" }}>0 Broadcasts</h5>
                        <small className="text-muted fw-bold text-uppercase" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Global Notices</small>
                    </div>
                </div>
                {/* Events */}
                <div className="col-md-4 col-lg-2 mb-3 mb-lg-0">
                    <div className="erp-card p-3">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <div style={{ width: "40px", height: "40px", background: "rgba(250, 245, 255, 0.7)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7" }}>
                                <i className="bi bi-award-fill fs-5"></i>
                            </div>
                        </div>
                        <h5 className="fw-bold mb-1 mt-2 text-dark" style={{ fontSize: "1.2rem" }}>{proxy_lectures_count} Adjusted</h5>
                        <small className="text-muted fw-bold text-uppercase" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>Proxy Classes</small>
                    </div>
                </div>
            </div>

            <div className="row gx-4 position-relative" style={{ zIndex: 1 }}>
                {/* Main Column */}
                <div className="col-lg-8 mb-4">
                    {/* Quick Actions */}
                    <div className="erp-card p-4 p-lg-5 mb-4 border-0">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0 fs-4">Command Portals</h5>
                        </div>
                        <div className="row gx-3 gy-3">
                            <div className="col-md-4">
                                <Link to="/calendar_management" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-cloud-arrow-up text-primary mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Update<br />Calendar Master</span>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-md-4">
                                <Link to="/os_placeholder/notices" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-megaphone text-danger mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Deploy<br />Global Notices</span>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-md-4">
                                <Link to="/os_placeholder/events" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-calendar2-week text-success mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Network<br />Campus Events</span>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-md-4">
                                <Link to="/timetable_management" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-clock-history text-warning mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Sync<br />Class Timetables</span>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-md-4">
                                <Link to="/os_placeholder/study_hub" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-journals text-info mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Moderate<br />Learning Hub</span>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-md-4">
                                <Link to="/os_placeholder/projects" className="text-decoration-none d-block h-100">
                                    <div className="quick-action-btn shadow-sm">
                                        <i className="bi bi-kanban text-secondary mb-3" style={{ fontSize: "2rem" }}></i>
                                        <span>Review<br />Database Projects</span>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity Timeline */}
                    <div className="erp-card p-4 p-lg-5">
                        <h5 className="fw-bold mb-4 fs-4">System Activity Feed</h5>
                        <div className="timeline-container px-2 mt-3">
                            <div className="timeline-item">
                                <div className="d-flex justify-content-between">
                                    <h6 className="mb-1 text-dark fw-bold">Calendar Synchronized</h6>
                                    <small className="text-primary fw-bold">Runtime</small>
                                </div>
                                <p className="text-muted small mb-0 fw-medium">Core system recognized newly compiled academic calendar from root node.</p>
                            </div>
                            <div className="timeline-item">
                                <div className="d-flex justify-content-between">
                                    <h6 className="mb-1 text-dark fw-bold">Notices Deployed</h6>
                                    <small className="text-muted fw-bold">Yesterday</small>
                                </div>
                                <p className="text-muted small mb-0 fw-medium">Global alert pushed regarding T2 Examination architecture.</p>
                            </div>
                            <div className="timeline-item border-0 mb-0">
                                <div className="d-flex justify-content-between">
                                    <h6 className="mb-1 text-dark fw-bold">Subnet Timetable Offset</h6>
                                    <small className="text-muted fw-bold">48 Hours Ago</small>
                                </div>
                                <p className="text-muted small mb-0 fw-medium">Operations escalated: Shifted Friday networking practical metrics.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="col-lg-4 mb-4">
                    <div className="erp-card p-4 h-100">
                        <h5 className="fw-bold mb-4 mt-2 fs-4">Module Health</h5>

                        <ul className="list-group list-group-flush mt-4">
                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 bg-transparent border-bottom">
                                <div className="d-flex align-items-center">
                                    <div className="rounded p-2 me-3 shadow-sm bg-white border"><i className="bi bi-shield-lock-fill text-primary"></i></div>
                                    <div>
                                        <h6 className="mb-0 fw-bold fs-6">Authentication</h6>
                                        <small className="text-muted fw-medium">Identity Gateway</small>
                                    </div>
                                </div>
                                <span className="badge bg-white text-dark shadow-sm border py-2 px-3 fw-bold">
                                    <span className="status-indicator status-ok"></span>Active
                                </span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 bg-transparent border-bottom">
                                <div className="d-flex align-items-center">
                                    <div className="rounded p-2 me-3 shadow-sm bg-white border"><i className="bi bi-database-fill-gear text-success"></i></div>
                                    <div>
                                        <h6 className="mb-0 fw-bold fs-6">Database</h6>
                                        <small className="text-muted fw-medium">SQLite Core</small>
                                    </div>
                                </div>
                                <span className="badge bg-white text-dark shadow-sm border py-2 px-3 fw-bold">
                                    <span className="status-indicator status-ok"></span>Linked
                                </span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 bg-transparent border-bottom">
                                <div className="d-flex align-items-center">
                                    <div className="rounded p-2 me-3 shadow-sm bg-white border"><i className="bi bi-envelope-check-fill text-warning"></i></div>
                                    <div>
                                        <h6 className="mb-0 fw-bold fs-6">Email Servers</h6>
                                        <small className="text-muted fw-medium">SMTP Node</small>
                                    </div>
                                </div>
                                <span className="badge bg-white text-dark shadow-sm border py-2 px-3 fw-bold">
                                    <span className="status-indicator status-ok"></span>Listening
                                </span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center px-0 py-3 bg-transparent border-0">
                                <div className="d-flex align-items-center">
                                    <div className="rounded p-2 me-3 shadow-sm bg-white border"><i className="bi bi-calendar2-check-fill text-info"></i></div>
                                    <div>
                                        <h6 className="mb-0 fw-bold fs-6">Timetable Core</h6>
                                        <small className="text-muted fw-medium">Engine Registry</small>
                                    </div>
                                </div>
                                {calendar_status === 'Active' ? (
                                    <span className="badge bg-white text-dark shadow-sm border py-2 px-3 fw-bold">
                                        <span className="status-indicator status-ok"></span>Synced
                                    </span>
                                ) : (
                                    <span className="badge bg-white text-dark shadow-sm border py-2 px-3 fw-bold">
                                        <span className="status-indicator status-error"></span>Dormant
                                    </span>
                                )}
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
