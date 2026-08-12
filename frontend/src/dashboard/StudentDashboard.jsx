import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function StudentDashboard({
    greeting = "Hello",
    student = null
}) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const navigate = useNavigate();

    // Engine Refs
    const bgRef = useRef(null);
    const spotlightRef = useRef(null);

    useEffect(() => {
        axiosInstance.get('/api/dashboard/stats/')
            .then(res => {
                if (res.data) setStats(res.data);
            })
            .catch(err => console.error("Error fetching dashboard statistics", err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        // Physics Engine: Parallax Binding & Card Spotlight
        const handleMouseMove = (e) => {
            if (bgRef.current) {
                // High-damped extreme slow tracking math
                const x = (window.innerWidth - e.pageX * 2) / 100;
                const y = (window.innerHeight - e.pageY * 2) / 100;
                bgRef.current.style.transform = `translateX(${x}px) translateY(${y}px)`;
            }

            // Global Dashboard Spotlight Tracker
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }

            // Spotlight Engine Variables
            document.querySelectorAll('.cdse-hover-lift, .cdse-glass, .cdse-glass-sm, .quick-action-btn').forEach(card => {
                const rect = card.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                const mouseY = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${mouseX}px`);
                card.style.setProperty('--mouse-y', `${mouseY}px`);
            });
        };

        const detectHover = (e) => {
            const clickable = e.target.closest('a, button, .cdse-hover-lift, [role="button"], input');
            if (clickable) {
                document.body.classList.add('hovering');
            } else {
                document.body.classList.remove('hovering');
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseover', detectHover);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseover', detectHover);
        };
    }, []);

    // Portal Engine Route Intercept Pipeline (Phase A.8)
    const handlePortalClick = (e, path) => {
        e.preventDefault();
        setIsTransitioning(true);
        setTimeout(() => {
            navigate(path);
        }, 300); // Strict duration mapping
    };

    if (loading) {
        return (
            <div className="container-fluid cdse-p-5 text-center cdse-bg-app">
                <div className="spinner-border cdse-text-accent" role="status" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading Dashboard...</span>
                </div>
            </div>
        );
    }

    const attendancePercent = stats?.overall_percentage || 0;
    const isAttendanceWarning = attendancePercent < 75;

    return (
        <div className="cdse-p-3 cdse-animate-fade cdse-bg-app cdse-ecosystem-wrapper" style={{ position: "relative", zIndex: 1 }}>

            {/* Global Transition Overlay Fog Matrix (Portal Engine) */}
            <div className={`portal-transition-layer ${isTransitioning ? 'active' : ''}`}></div>

            {/* Global Spotlight Matrix (Background Aura) */}
            <div className="dashboard-spotlight-layer" ref={spotlightRef} aria-hidden="true" style={{ position: "fixed", overflow: "hidden", pointerEvents: "none", zIndex: 0, top: 0, left: 0, width: "100%", height: "100%" }}></div>

            {/* Parallax Symbol Matrix Background */}
            <div className="dashboard-background-layer" ref={bgRef} aria-hidden="true" style={{ position: "fixed", overflow: "hidden", pointerEvents: "none", zIndex: 0, top: 0, left: 0, width: "100%", height: "100%" }}>
                {['+', '-', '*', '/', '=', '&&', '||', '()', '{}', '[]', '<>', '</>', 'λ', 'π', 'Σ', '∫'].map((symbol, idx) => {
                    const randomSize = Math.random() * 2 + 1; // 1rem to 3rem
                    const randomDur = Math.random() * 15 + 10; // 10s to 25s
                    return (
                        <span key={idx} className="math-symbol" style={{
                            position: "absolute",
                            left: `${(idx * 27 + 13) % 100}%`,
                            top: `${(idx * 33 + 7) % 100}%`,
                            opacity: 0.02,
                            filter: "blur(1px)",
                            fontSize: `${randomSize}rem`,
                            color: "#0f172a",
                            userSelect: "none",
                            animation: `cdseFloatSymbol ${randomDur}s linear infinite alternate`
                        }}>{symbol}</span>
                    );
                })}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes cdseFloatSymbol {
                    0% { transform: translate(0px, 0px) rotate(0deg); }
                    100% { transform: translate(25px, -25px) rotate(15deg); }
                }

                @property --card-angle {
                    syntax: "<angle>";
                    inherits: true;
                    initial-value: 0turn;
                }
                
                @keyframes cdseBorderTrace {
                    0% { --card-angle: 0turn; }
                    100% { --card-angle: 1turn; }
                }

                .portal-transition-layer { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(255, 255, 255, 0); backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); z-index: 99990; pointer-events: none; transition: background 0.3s ease, backdrop-filter 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); opacity: 0; }
                .portal-transition-layer.active { background: rgba(255, 255, 255, 0.4); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); opacity: 1; pointer-events: all; }
                
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 70%);
                    transition: background 0.1s ease;
                }

                .dashboard-background-layer { transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
                .timeline-item { position: relative; padding-left: 1.5rem; margin-bottom: 1.5rem; border-left: 2px solid var(--glass-border); }
                .timeline-item::before { content: ''; position: absolute; left: -6px; top: 4px; width: 10px; height: 10px; border-radius: 50%; background-color: var(--primary-700); }
                .timeline-item.warning::before { background-color: #ef4444; }

                /* Phase A.5: Base Card Engine (Glass Properties) */
                .cdse-glass, .cdse-glass-sm {
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0turn), rgba(255, 255, 255, 0.7) 0%, rgba(109, 140, 190, 0.15) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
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
                }

                /* Phase A.6 & A.7: Hover Engines & Border Animatons */
                .cdse-hover-lift:hover, .cdse-glass:hover, .cdse-glass-sm:hover {
                    animation: cdseBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.01);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 16px 40px rgba(109, 140, 190, 0.15) !important;
                }

                /* Portal Action Engine */
                .quick-action-btn { 
                    background: 
                        linear-gradient(135deg, rgba(255, 255, 255, 0.6), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0turn), rgba(255, 255, 255, 0.8) 0%, rgba(109, 140, 190, 0.2) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 18px !important; 
                    padding: 1.25rem; 
                    text-align: center; 
                    color: var(--text-primary); 
                    transition: all 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) !important; 
                    display: flex; 
                    flex-direction: column; 
                    align-items: center; 
                    justify-content: center; 
                    box-shadow: inset 0 1px 3px rgba(255,255,255,0.9), 0 4px 15px rgba(109, 140, 190, 0.05) !important;
                    backdrop-filter: blur(12px) !important;
                    position: relative;
                    overflow: hidden;
                }

                .quick-action-btn:hover { 
                    animation: cdseBorderTrace 2s linear infinite;
                    background: 
                        linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(206, 218, 231, 0.35)) padding-box,
                        conic-gradient(from var(--card-angle, 0turn), rgba(255, 255, 255, 1) 0%, rgba(109, 140, 190, 0.2) 30%, rgba(255, 255, 255, 1) 100%) border-box !important;
                    color: var(--primary-700); 
                    filter: brightness(1.03) saturate(1.05); /* Increased reflection limits */
                    box-shadow: inset 0 2px 4px rgba(255,255,255,1), 0 12px 25px rgba(109, 140, 190, 0.18) !important;
                }

                /* Internal Dynamic Spotlight Matrix (Radial Tracker) */
                .quick-action-btn::before, .cdse-glass::before, .cdse-glass-sm::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 40, 80, 0.25), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .quick-action-btn:hover::before, .cdse-glass:hover::before, .cdse-glass-sm:hover::before, .cdse-hover-lift:hover::before {
                    opacity: 1;
                }
                
                /* Protect content tracking overlay */
                .quick-action-btn > *, .cdse-glass > *, .cdse-glass-sm > * {
                    position: relative;
                    z-index: 1;
                }

                .attendance-circle { 
                    width: 75px; 
                    height: 75px; 
                    border-radius: 50%; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    font-family: 'Inter'; 
                    font-weight: 700; 
                    font-size: 1rem; 
                    background: rgba(109, 140, 190, 0.75); 
                    color: #ffffff; 
                    box-shadow: inset 2px 2px 4px rgba(255,255,255,0.4), 4px 4px 8px rgba(109, 140, 190, 0.3) !important; 
                }

                /* Font Deepening Overrides */
                .cdse-ecosystem-wrapper {
                    --text-primary: #0f172a !important; /* Deep Slate 900 */
                    --text-secondary: #334155 !important; /* Deep Slate 700 */
                    --title-color: #0f172a !important; 
                    --primary-700: #1e40af !important; /* Saturated Blue */
                }
            `}} />

            {/* Greeting */}
            <div className="row align-items-center cdse-mb-4 mt-2">
                <div className="col-12">
                    <h3 className="cdse-title cdse-text-2xl mb-1 cdse-animate-slide-up" style={{ color: "var(--text-primary)" }}>
                        {greeting}, <span style={{ color: "var(--action-primary)" }}>{student ? student.student_name : "Student"}</span>
                    </h3>
                    <p className="cdse-body-text cdse-text-md cdse-animate-slide-up" style={{ color: "var(--text-secondary)", animationDelay: '0.1s' }}>Welcome to your Academic Command Center.</p>
                </div>
            </div>

            {/* Overview Cards Array */}
            <div className="row gx-3 cdse-mb-4">
                {/* Attendance Card */}
                <div className="col-md-4 col-lg-3 mb-3 mb-lg-0">
                    <div className="cdse-glass-sm cdse-p-3 cdse-hover-lift cdse-animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="d-flex justify-content-between align-items-center cdse-mb-3">
                            <div className="d-flex align-items-center">
                                <div style={{ width: "42px", height: "42px", background: isAttendanceWarning ? "#fef2f2" : "var(--primary-100)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", color: isAttendanceWarning ? "#ef4444" : "var(--primary-700)", boxShadow: "inset 2px 2px 4px var(--neo-highlight)" }}>
                                    <i className="bi bi-person-check-fill fs-5"></i>
                                </div>
                                <div className="ms-3 pt-1">
                                    <small className="cdse-label-muted d-block lh-1">Avg Attendance</small>
                                </div>
                            </div>
                            <div className={`attendance-circle ${isAttendanceWarning ? 'bg-danger text-white' : 'cdse-bg-brand-500 text-white'}`}>
                                {attendancePercent}%
                            </div>
                        </div>
                        {isAttendanceWarning ? (
                            <small className="text-danger fw-600 font-inter"><i className="bi bi-exclamation-triangle-fill me-1"></i> Default Notice Warning</small>
                        ) : (
                            <small className="cdse-text-secondary fw-600 font-inter"><i className="bi bi-check-circle-fill me-1"></i> Satisfactory Records</small>
                        )}
                    </div>
                </div>

                {/* Today's Classes */}
                <div className="col-md-4 col-lg-3 mb-3 mb-lg-0">
                    <div className="cdse-glass-sm cdse-p-3 cdse-hover-lift cdse-animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="d-flex justify-content-between align-items-start cdse-mb-3">
                            <div style={{ width: "42px", height: "42px", background: "var(--neutral-100)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-700)", boxShadow: "2px 2px 5px var(--neo-shadow)" }}>
                                <i className="bi bi-book-half fs-5"></i>
                            </div>
                        </div>
                        <h3 className="cdse-font-inter fw-bold mb-1 cdse-text-xl">{stats?.todays_classes_count || 0} Lectures</h3>
                        <small className="cdse-label-muted">Scheduled Today</small>
                    </div>
                </div>

                {/* Pending Actions */}
                <div className="col-md-4 col-lg-3 mb-3 mb-lg-0">
                    <div className="cdse-glass-sm cdse-p-3 cdse-hover-lift cdse-animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="d-flex justify-content-between align-items-start cdse-mb-3">
                            <div style={{ width: "42px", height: "42px", background: "var(--neutral-100)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-700)", boxShadow: "2px 2px 5px var(--neo-shadow)" }}>
                                <i className="bi bi-journal-text fs-5"></i>
                            </div>
                        </div>
                        <h3 className="cdse-font-inter fw-bold mb-1 cdse-text-xl">{stats?.upcoming_events_count || 0} Events</h3>
                        <small className="cdse-label-muted">Academic Calendar</small>
                    </div>
                </div>

                {/* Academic Standing */}
                <div className="col-md-4 col-lg-3 mb-3 mb-lg-0">
                    <div className="cdse-glass-sm cdse-p-3 cdse-hover-lift cdse-animate-slide-up" style={{ animationDelay: '0.4s' }}>
                        <div className="d-flex justify-content-between align-items-start cdse-mb-3">
                            <div style={{ width: "42px", height: "42px", background: "var(--primary-700)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", boxShadow: "2px 2px 8px var(--neo-shadow)" }}>
                                <i className="bi bi-award-fill fs-5"></i>
                            </div>
                        </div>
                        <h5 className="cdse-font-inter fw-bold mb-0 mt-2 cdse-text-lg">{stats?.sy || 'SY'} &bull; {stats?.division || 'NA'}</h5>
                        <small className="cdse-label-muted mt-1 d-block">Active Semester</small>
                    </div>
                </div>
            </div>

            <div className="row gx-4 d-flex align-items-stretch cdse-animate-slide-up" style={{ animationDelay: '0.5s' }}>
                {/* Main Column */}
                <div className="col-lg-8 mb-4 d-flex flex-column">
                    {/* Quick Access */}
                    <div className="cdse-glass cdse-p-4 cdse-mb-4 cdse-shadow-float">
                        <h5 className="cdse-title cdse-text-xl cdse-text-primary cdse-mb-4">Student Portals</h5>
                        <div className="row gx-3 gy-3">
                            <div className="col-md-4">
                                <a href="/academic_calendar" onClick={(e) => handlePortalClick(e, "/academic_calendar")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-calendar-range cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Academic Calendar</span>
                                    </div>
                                </a>
                            </div>
                            <div className="col-md-4">
                                <a href="/attendance" onClick={(e) => handlePortalClick(e, "/attendance")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-person-bounding-box cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Detailed Attendance</span>
                                    </div>
                                </a>
                            </div>
                            <div className="col-md-4">
                                <a href="/internal_marks" onClick={(e) => handlePortalClick(e, "/internal_marks")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-file-earmark-bar-graph cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Internal Marks</span>
                                    </div>
                                </a>
                            </div>
                            <div className="col-md-4">
                                <a href="/timetable_view" onClick={(e) => handlePortalClick(e, "/timetable_view")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-clock-history cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Class Timetable</span>
                                    </div>
                                </a>
                            </div>
                            <div className="col-md-4">
                                <a href="/studyhub" onClick={(e) => handlePortalClick(e, "/studyhub")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-cloud-arrow-down cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Study Hub</span>
                                    </div>
                                </a>
                            </div>
                            <div className="col-md-4">
                                <a href="/profile" onClick={(e) => handlePortalClick(e, "/profile")} className="text-decoration-none d-block">
                                    <div className="quick-action-btn cdse-hover-lift">
                                        <i className="bi bi-gear-fill cdse-text-secondary cdse-mb-2 fs-3"></i>
                                        <span className="cdse-font-inter fw-500">Profile Settings</span>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Today's Schedule */}
                    <div className="cdse-glass cdse-p-4 flex-grow-1 d-flex flex-column cdse-shadow-float">
                        <div className="d-flex justify-content-between align-items-center cdse-mb-4">
                            <h5 className="cdse-title cdse-text-xl cdse-text-primary mb-0">Today's change in lecture</h5>
                            <Link to="/timetable_view" className="cdse-neo-button cdse-text-sm text-decoration-none">Full Timetable</Link>
                        </div>

                        {stats?.todays_lectures?.length > 0 ? (
                            <div className="d-flex flex-column cdse-minimal-gap">
                                {stats.todays_lectures.map((lec, idx) => (
                                    <div key={idx} className="cdse-p-3 rounded transition-colors cdse-neo-inset"
                                        style={{
                                            borderLeft: lec.is_proxy ? '4px solid #fde047' : '4px solid var(--primary-500)'
                                        }}>
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h6 className="cdse-font-inter fw-bold mb-1 cdse-text-md" style={{ color: "var(--text-primary)" }}>
                                                    {lec.is_proxy && <span className="badge bg-warning text-dark me-2 px-2 border border-warning shadow-sm" style={{ fontSize: "0.65rem" }}>PROXY</span>}
                                                    {lec.subject}
                                                </h6>
                                                <div className="d-flex flex-wrap gap-2 cdse-text-tertiary fw-medium mt-2 mb-1" style={{ fontSize: "0.80rem" }}>
                                                    <span className="cdse-glass-sm rounded px-2 py-1"><i className="bi bi-clock me-1 cdse-text-accent"></i> {lec.start} - {lec.end}</span>
                                                    <span className="cdse-glass-sm rounded px-2 py-1"><i className="bi bi-person-video3 me-1 cdse-text-accent"></i> {lec.faculty}</span>
                                                </div>
                                                {lec.is_proxy && lec.original && (
                                                    <small className="cdse-text-muted d-block mt-1" style={{ fontSize: "0.75rem", fontStyle: "italic" }}>
                                                        <i className="bi bi-info-circle me-1"></i>Replaces {lec.original}
                                                    </small>
                                                )}
                                            </div>
                                            <div className="cdse-glass-sm px-2 py-1 d-flex align-items-center" style={{ minWidth: "60px", justifyContent: "center" }}>
                                                <span className="cdse-font-inter fw-bold" style={{ fontSize: "0.95rem", color: lec.current_attendance >= 75 ? "var(--primary-700)" : "#ef4444" }}>
                                                    {lec.current_attendance}%
                                                </span>
                                            </div>
                                        </div>

                                        <div className="d-flex mt-3 pt-3" style={{ borderTop: "1px solid var(--glass-border)" }}>
                                            <div className="flex-fill" style={{ borderRight: "1px solid var(--glass-border)" }}>
                                                <span className="cdse-label-muted d-block mb-1">If Attended</span>
                                                <span className="fw-bold" style={{ fontSize: "1rem", color: "var(--primary-700)" }}>
                                                    <i className="bi bi-arrow-up-right-circle-fill me-1"></i> {lec.if_attend_prob}%
                                                </span>
                                            </div>
                                            <div className="flex-fill ps-3">
                                                <span className="cdse-label-muted d-block mb-1">If Missed</span>
                                                <span className="fw-bold text-danger" style={{ fontSize: "1rem" }}>
                                                    <i className="bi bi-arrow-down-right-circle-fill me-1"></i> {lec.if_miss_prob}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-5 rounded cdse-glass-sm border-0">
                                <div className="cdse-glass rounded-circle d-inline-flex justify-content-center align-items-center cdse-mb-3" style={{ width: "80px", height: "80px", color: "var(--primary-700)" }}>
                                    <i className="bi bi-calendar2-x fs-1"></i>
                                </div>
                                <h6 className="cdse-title cdse-text-lg cdse-text-primary mb-1">Schedule Clear</h6>
                                <p className="cdse-body-text small mb-0 px-4">No academic lectures or assigned proxies recorded for today. Enjoy your break!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="col-lg-4 mb-4 d-flex flex-column">
                    <div className="cdse-glass cdse-p-4 cdse-mb-4 cdse-shadow-float">
                        <h5 className="cdse-title cdse-text-xl cdse-text-primary cdse-mb-4">Alerts & Notifications</h5>
                        <div className="timeline-container px-2">
                            {stats?.notifications?.length > 0 ? stats.notifications.map((notif, idx) => {
                                const isAlert = notif.category === 'Attendance' || notif.category?.toLowerCase() === 'alert';
                                return (
                                    <div key={idx} className={`timeline-item ${isAlert ? 'warning' : ''}`}>
                                        <div className="d-flex justify-content-between">
                                            <h6 className={`mb-1 cdse-font-inter fw-600 fs-6 ${isAlert ? 'text-danger' : 'cdse-text-primary'}`}>{notif.title}</h6>
                                            <small className="cdse-text-tertiary fw-medium" style={{ fontSize: "0.75rem" }}>{notif.time}</small>
                                        </div>
                                        {notif.category === 'Attendance' && (
                                            <p className="cdse-body-text cdse-text-sm mb-0 mt-1">Please verify your medical certificates.</p>
                                        )}
                                        {notif.link_url !== '#' && (
                                            <Link to={notif.link_url} className="d-inline-block mt-2 cdse-text-sm text-decoration-none fw-bold cdse-text-secondary"><i className="bi bi-box-arrow-up-right me-1"></i> {notif.link_text}</Link>
                                        )}
                                    </div>
                                );
                            }) : (
                                <div className="text-center py-3">
                                    <span className="cdse-text-tertiary cdse-text-sm">No new notifications.</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="cdse-glass cdse-bg-gradient-silver-blue cdse-p-4 flex-grow-1 d-flex flex-column cdse-shadow-float">
                        <div className="d-flex align-items-center cdse-mb-3">
                            <div className="cdse-glass-sm cdse-text-accent rounded cdse-p-2 me-3"><i className="bi bi-stars"></i></div>
                            <h5 className="cdse-title cdse-text-xl cdse-text-primary mb-0">Upcoming Events</h5>
                        </div>
                        {stats?.events?.length > 0 ? (
                            <ul className="list-group list-group-flush bg-transparent">
                                {stats.events.map((evt, idx) => (
                                    <li key={idx} className="list-group-item bg-transparent px-0 border-opacity-25 pb-2 pt-3" style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                        <h6 className="cdse-font-inter fw-600 mb-1 cdse-text-primary fs-6">{evt.title}</h6>
                                        <small className="cdse-text-secondary fw-500"><i className="bi bi-calendar3 me-1"></i> {evt.date}</small>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="cdse-text-tertiary cdse-text-sm py-2 flex-grow-1">No upcoming events scheduled via administrative block.</div>
                        )}
                        <div className="mt-auto pt-3">
                            <Link to="/academic_calendar" className="cdse-neo-button w-100 text-decoration-none">Full Calendar View</Link>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
