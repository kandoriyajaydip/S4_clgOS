import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';

export default function AttendanceStudent() {
    const [data, setData] = useState({
        student: { student_name: "Loading...", branch: "", sy: "", division: "" },
        total_lectures: 0,
        total_present: 0,
        total_absent: 0,
        overall_percentage: 0,
        subject_stats: [],
        todays_timeline: []
    });
    const [error, setError] = useState(null);
    const spotlightRef = React.useRef(null);
    const bgRef = React.useRef(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (bgRef.current) {
                const x = (window.innerWidth - e.pageX * 2) / 100;
                const y = (window.innerHeight - e.pageY * 2) / 100;
                bgRef.current.style.transform = `translateX(${x}px) translateY(${y}px)`;
            }
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.cdse-glass-notice').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);

        axiosInstance.get('/api/academics/attendance/student/')
            .then(res => {
                if (res.data) Object.keys(res.data).length > 0 ? setData(res.data) : null;
            })
            .catch(err => {
                if (err.response && err.response.data && err.response.data.message) {
                    if (err.response.data.message === 'Admin/Faculty accounts should use management dashboard.') {
                        window.location.href = '/attendance-admin';
                        return;
                    }
                    setError(err.response.data.message);
                } else if (err.response && err.response.status === 403) {
                    setError("Student Tracking Interface restricted: Administrators must utilize the designated Academic Management Dashboard.");
                } else {
                    setError(`Error Details: ${err.message}. Failed to load attendance data physically. Ensure your backend synchronization is active.`);
                }
            });

        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const { student, total_lectures, total_present, total_absent, overall_percentage, subject_stats, todays_timeline } = data;
    const isDanger = overall_percentage < 75;

    // Assign proper aesthetic color based on danger state for the master optics
    const masterRgb = isDanger ? '220, 53, 69' : '25, 135, 84';

    return (
        <div className="container-fluid px-0 position-relative py-5 animate__animated animate__fadeIn cdse-bg-app" style={{ minHeight: "85vh", zIndex: 1 }}>

            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            {/* Parallax Symbol Matrix Background */}
            <div className="dashboard-background-layer" ref={bgRef} aria-hidden="true" style={{ position: "fixed", overflow: "hidden", pointerEvents: "none", zIndex: 0, top: 0, left: 0, width: "100%", height: "100%" }}>
                {['+', '-', '*', '/', '=', '&&', '||', '()', '{}', '[]', '<>', '</>', 'λ', 'π', 'Σ', '∫'].map((symbol, idx) => {
                    const randomSize = Math.random() * 2 + 1;
                    const randomDur = Math.random() * 15 + 10;
                    return (
                        <span key={idx} className="math-symbol" style={{
                            position: "absolute", left: `${(idx * 27 + 13) % 100}%`, top: `${(idx * 33 + 7) % 100}%`,
                            opacity: 0.06, filter: "blur(0.5px)", fontSize: `${randomSize}rem`, color: "#1e3a8a",
                            userSelect: "none", animation: `cdseFloatSymbol ${randomDur}s linear infinite alternate`
                        }}>{symbol}</span>
                    );
                })}
            </div>

            <div className="px-4" style={{ maxWidth: "1400px", margin: "0 auto", position: "relative", zIndex: 1 }}>

                <style dangerouslySetInnerHTML={{
                    __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 80%);
                    transition: background 0.1s ease;
                }
                .cdse-bg-app { background: linear-gradient(135deg, #e1e7f0 0%, #d1d8e0 100%) !important; }
                @keyframes cdseFloatSymbol { 0% { transform: translate(0px, 0px) rotate(0deg); } 100% { transform: translate(25px, -25px) rotate(15deg); } }
                .dashboard-background-layer { transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
                @property --card-angle {
                    syntax: "<angle>";
                    initial-value: 0deg;
                    inherits: false;
                }
                @keyframes profileBorderTrace {
                    0% { --card-angle: 0deg; }
                    100% { --card-angle: 360deg; }
                }
                .cdse-glass-notice { 
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.75), rgba(206, 218, 231, 0.45)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb), 0.35) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 0.9),
                        inset 0 -1px 4px rgba(var(--theme-rgb), 0.1),
                        0 8px 30px rgba(var(--theme-rgb), 0.05) !important;
                    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 4px rgba(255, 255, 255, 1),
                        0 15px 40px rgba(var(--theme-rgb), 0.12) !important;
                    transform: translateY(-4px) scale(1.01) !important;
                    z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb), 0.1), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.25s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before {
                    opacity: 1;
                }
                .cdse-glass-notice > * { z-index: 1; position: relative; }
                @keyframes drawCircleProgress {
                    0% { stroke-dasharray: 0, 100; opacity: 0; }
                    10% { opacity: 1; }
                    100% { stroke-dasharray: var(--overall-pct), 100; opacity: 1; }
                }
                .svg-ring-progress {
                    animation: drawCircleProgress 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
                @keyframes barGrowUp {
                    0% { transform: scaleY(0); opacity: 0; }
                    100% { transform: scaleY(1); opacity: 1; }
                }
                .animated-bar {
                    width: 100%;
                    animation: barGrowUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                    transform-origin: bottom;
                    border-radius: 8px;
                    transition: filter 0.2s ease;
                }
                .matrix-bar-wrapper:hover .animated-bar {
                    filter: brightness(1.2);
                }
                .matrix-bar-wrapper:hover .tooltip-matrix {
                    opacity: 1;
                    transform: translateY(-8px);
                    visibility: visible;
                }
                
                /* Master Optic Lasers */
                .bg-safe-bar {
                    background: rgba(25, 135, 84, 0.2);
                    border: 1px solid rgba(25, 135, 84, 0.5);
                    box-shadow: 0 0 15px rgba(25,135,84,0.3), inset 0 2px 10px rgba(25,135,84,0.2);
                }
                .bg-danger-bar {
                    background: rgba(220, 53, 69, 0.2);
                    border: 1px solid rgba(220, 53, 69, 0.5);
                    box-shadow: 0 0 15px rgba(220,53,69,0.3), inset 0 2px 10px rgba(220,53,69,0.2);
                }

                .tooltip-matrix {
                    position: absolute;
                    top: -55px;
                    left: 50%;
                    margin-left: -35px; /* Centers 70px width */
                    width: 70px;
                    background: rgba(15, 23, 42, 0.95);
                    color: white;
                    padding: 8px 0;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    text-align: center;
                    opacity: 0;
                    visibility: hidden;
                    pointer-events: none;
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
                    z-index: 10;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    backdrop-filter: blur(4px);
                }
                .tooltip-matrix::after {
                    content: '';
                    position: absolute;
                    bottom: -5px;
                    left: 50%;
                    transform: translateX(-50%);
                    border-width: 5px 5px 0;
                    border-style: solid;
                    border-color: rgba(15, 23, 42, 0.95) transparent transparent transparent;
                }
                /* Master Optical Traces */
                .cdse-glass-panel {
                    background: linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(248,250,253,0.8) 100%);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(13, 110, 253, 0.05);
                    box-shadow: 0 8px 30px rgba(0,0,0,0.03), inset 0 1px 2px rgba(255,255,255,1);
                    transition: transform 0.25s ease, box-shadow 0.25s ease;
                }
                .cdse-glass-panel:hover {
                    box-shadow: 0 15px 40px rgba(13, 110, 253, 0.08), inset 0 1px 2px rgba(255,255,255,1);
                    transform: translateY(-2px);
                }
            `}} />

                {error ? (
                    <div className="alert alert-danger cdse-glass-notice p-4 text-center" style={{ '--theme-rgb': '220, 53, 69' }}>
                        <i className="bi bi-exclamation-triangle-fill fs-1 d-block mb-3 text-danger"></i>
                        <h5 className="fw-bold">{error}</h5>
                    </div>
                ) : (
                    <>
                        {/* Header & Student Context */}
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                            <div>
                                <h3 className="fw-bold text-dark mb-1 d-flex align-items-center">
                                    <i className="bi bi-person-check-fill text-primary me-2"></i>My Attendance Tracker
                                </h3>
                                <p className="text-muted small mb-0 fw-medium">{student.student_name} &bull; {student.branch} &bull;
                                    {student.sy} &bull; Div {student.division}</p>
                            </div>

                            {/* Statistics Pills */}
                            <div className="d-flex gap-2">
                                <div className="cdse-glass-notice px-4 py-2 text-center" style={{ minWidth: "90px", '--theme-rgb': masterRgb }}>
                                    <div className="small fw-bold text-muted text-uppercase" style={{ fontSize: "0.65rem", letterSpacing: "1px" }}>Total</div>
                                    <div className="fw-bold fs-5 text-dark">{total_lectures}</div>
                                </div>
                                <div className="cdse-glass-notice px-4 py-2 text-center" style={{ minWidth: "90px", '--theme-rgb': masterRgb }}>
                                    <div className="small fw-bold text-muted text-uppercase" style={{ fontSize: "0.65rem", letterSpacing: "1px" }}>Present</div>
                                    <div className="fw-bold fs-5 text-success">{total_present}</div>
                                </div>
                                <div className="cdse-glass-notice px-4 py-2 text-center" style={{ minWidth: "90px", '--theme-rgb': masterRgb }}>
                                    <div className="small fw-bold text-muted text-uppercase" style={{ fontSize: "0.65rem", letterSpacing: "1px" }}>Absent</div>
                                    <div className="fw-bold fs-5 text-danger">{total_absent}</div>
                                </div>
                            </div>
                        </div>

                        {/* Warnings Filter */}
                        {isDanger && (
                            <div className="alert alert-danger border-danger border-2 rounded-4 shadow-sm mb-4 d-flex align-items-center gap-3 animate__animated animate__shakeX glass-danger-panel">
                                <div className="bg-danger text-white rounded-circle d-flex justify-content-center align-items-center shadow-lg"
                                    style={{ width: "50px", height: "50px" }}>
                                    <i className="bi bi-exclamation-octagon-fill fs-4"></i>
                                </div>
                                <div>
                                    <h5 className="fw-bold mb-1 text-danger">Critical Deficit Warning (<span id="criticalPercent">{overall_percentage || "0"}</span>%)</h5>
                                    <p className="mb-0 small text-danger opacity-75"><span className="fw-bold">Required lectures missing</span>. Prioritize attendance immediately to securely avoid enrollment action.</p>
                                </div>
                            </div>
                        )}

                        <div className="row g-4">
                            {/* LEFT COLUMN */}
                            <div className="col-lg-4 d-flex flex-column gap-4">
                                {/* Overall Progress Widget */}
                                <div className="cdse-glass-notice overflow-hidden flex-shrink-0" style={{ '--theme-rgb': masterRgb }}>
                                    <div className="card-body p-4 text-center d-flex flex-column justify-content-center align-items-center position-relative">
                                        <h6 className="fw-bold text-muted text-uppercase mb-4 w-100 text-start" style={{ letterSpacing: "1px" }}>Overall Attendance</h6>

                                        <div className="position-relative d-inline-flex justify-content-center align-items-center mb-2"
                                            style={{ width: "220px", height: "220px" }}>
                                            <svg className="w-100 h-100" viewBox="0 0 36 36">
                                                {/* Glow Filter Defs */}
                                                <defs>
                                                    <filter id="svg-glow-safe" x="-50%" y="-50%" width="200%" height="200%">
                                                        <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="rgba(25,135,84,0.4)" />
                                                    </filter>
                                                    <filter id="svg-glow-danger" x="-50%" y="-50%" width="200%" height="200%">
                                                        <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="rgba(220,53,69,0.4)" />
                                                    </filter>
                                                </defs>
                                                {/* Background Track Circle */}
                                                <path className="text-secondary opacity-25" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845
                                                a 15.9155 15.9155 0 0 1 0 31.831
                                                a 15.9155 15.9155 0 0 1 0 -31.831" />
                                                {/* Animated Progress Circle */}
                                                <path className={`svg-ring-progress ${isDanger ? 'text-danger' : 'text-success'}`}
                                                    style={{ '--overall-pct': overall_percentage || 0 }}
                                                    filter={isDanger ? "url(#svg-glow-danger)" : "url(#svg-glow-safe)"}
                                                    strokeDasharray="0, 100" strokeLinecap="round" strokeWidth="3"
                                                    stroke="currentColor" fill="none" d="M18 2.0845
                                                a 15.9155 15.9155 0 0 1 0 31.831
                                                a 15.9155 15.9155 0 0 1 0 -31.831" />
                                            </svg>

                                            <div className="position-absolute d-flex flex-column justify-content-center align-items-center mt-2 animate__animated animate__fadeIn animate__delay-1s">
                                                <h1 className="fw-bold mb-0 text-dark" style={{ fontSize: "3.5rem", letterSpacing: "-2px" }}>{overall_percentage}<span
                                                    className="fs-4 text-muted ms-1">%</span></h1>
                                                <span className="text-muted small fw-bold text-uppercase" style={{ letterSpacing: "2px" }}>Score</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Subject Wise Linear Metrics */}
                                <div className="cdse-glass-notice flex-shrink-0" style={{ '--theme-rgb': masterRgb }}>
                                    <div className="card-body p-4">
                                        <h6 className="fw-bold text-muted text-uppercase mb-4" style={{ letterSpacing: "1px" }}>Subject Summary</h6>

                                        <div className="d-flex flex-column gap-3">
                                            {subject_stats.length > 0 ? subject_stats.map((sub, index) => (
                                                <div key={index} className="position-relative">
                                                    <div className="d-flex justify-content-between align-items-end mb-1">
                                                        <span className="fw-bold text-dark small">{sub.subject}</span>
                                                        <div className="text-end">
                                                            <span className={`fw-bold fs-6 ${sub.percentage >= 75 ? 'text-success' : 'text-danger'}`}>{sub.percentage || "0"}%</span>
                                                        </div>
                                                    </div>
                                                    <div className="progress rounded-pill bg-light" style={{ height: "8px", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)" }}>
                                                        <div className={`progress-bar ${sub.percentage >= 75 ? 'bg-success' : 'bg-danger'} rounded-pill`}
                                                            role="progressbar" style={{ width: `${sub.percentage || '0'}%`, boxShadow: `0 0 8px ${sub.percentage >= 75 ? 'rgba(25,135,84,0.5)' : 'rgba(220,53,69,0.5)'}` }}></div>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="text-muted small text-center py-4">No specific class histories exist mathematically yet.</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT COLUMN */}
                            <div className="col-lg-8 d-flex flex-column gap-4">

                                {/* NEW: Subject Wise Matrix Bar Graph Engine */}
                                <div className="cdse-glass-notice flex-grow-1" style={{ '--theme-rgb': masterRgb }}>
                                    <div className="card-body p-4 p-lg-5 d-flex flex-column flex-grow-1">
                                        <h6 className="fw-bold text-muted text-uppercase mb-4" style={{ letterSpacing: "1px" }}>Visual Subject Matrix <i className="bi bi-bar-chart-fill ms-2" style={{ color: "rgba(" + masterRgb + ", 1)" }}></i></h6>

                                        <div className="d-flex align-items-end justify-content-around flex-grow-1 pt-5 pb-2 border-bottom position-relative" style={{ minHeight: "280px" }}>
                                            {/* Background Grid Lines optional aesthetic */}
                                            <div className="position-absolute w-100 h-100 d-flex flex-column justify-content-between" style={{ top: 0, left: 0, zIndex: 0, pointerEvents: "none", opacity: 0.05 }}>
                                                <div className="border-top w-100 h-25"></div>
                                                <div className="border-top w-100 h-25"></div>
                                                <div className="border-top w-100 h-25"></div>
                                                <div className="border-top w-100 h-25"></div>
                                            </div>

                                            {subject_stats.length > 0 ? subject_stats.map((sub, index) => (
                                                <div key={index} className="d-flex flex-column align-items-center position-relative matrix-bar-wrapper h-100 justify-content-end" style={{ width: "16%", zIndex: 1 }}>

                                                    {/* Tooltip Info Card (3D Lift) */}
                                                    <div className="tooltip-matrix">
                                                        <span className={`fs-6 ${sub.percentage >= 75 ? 'text-success' : 'text-danger'}`}>{sub.percentage}%</span>
                                                        <br />
                                                        <span className="opacity-75">{sub.present} / {sub.total} L</span>
                                                    </div>

                                                    {/* The Animated Growing Bar */}
                                                    <div className="w-100 bg-secondary bg-opacity-10 position-relative" style={{ height: "100%", borderRadius: "8px", boxShadow: "inset 0 0 5px rgba(0,0,0,0.02)", overflow: "hidden", border: "1px solid rgba(0,0,0,0.05)" }}>
                                                        <div className={`animated-bar ${sub.percentage >= 75 ? 'bg-safe-bar' : 'bg-danger-bar'}`}
                                                            style={{ position: 'absolute', bottom: 0, left: 0, height: `${sub.percentage || 0}%` }}></div>
                                                    </div>

                                                    <div className="mt-3 fw-bold small text-dark text-truncate w-100 text-center">{sub.subject}</div>
                                                </div>
                                            )) : (
                                                <div className="text-muted w-100 text-center py-5 d-flex flex-column align-items-center">
                                                    <i className="bi bi-bar-chart-steps fs-1 opacity-25 mb-3"></i>
                                                    <span>Insufficient Subject Data to Compile Matrix</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Today's Attendance List */}
                                <div className="cdse-glass-notice" style={{ '--theme-rgb': masterRgb }}>
                                    <div className="card-body p-4">
                                        <h6 className="fw-bold text-muted text-uppercase mb-4" style={{ letterSpacing: "1px" }}>Today's Timeline</h6>

                                        {todays_timeline.length > 0 ? (
                                            <div className="list-group list-group-flush border-0">
                                                {todays_timeline.map((lec, index) => (
                                                    <div key={index}
                                                        className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center border-bottom-0 bg-transparent transition-all hover-highlight">
                                                        <div className="d-flex align-items-center gap-3">
                                                            {lec.status ? (
                                                                <div className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center shadow-sm"
                                                                    style={{ width: "45px", height: "45px" }}>
                                                                    <i className="bi bi-check-lg fs-4"></i>
                                                                </div>
                                                            ) : (
                                                                <div className="bg-danger text-white rounded-circle d-flex justify-content-center align-items-center shadow-sm"
                                                                    style={{ width: "45px", height: "45px" }}>
                                                                    <i className="bi bi-x-lg fs-4"></i>
                                                                </div>
                                                            )}
                                                            <div>
                                                                <h6 className="fw-bold text-dark mb-0">{lec.subject}</h6>
                                                                <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.5px" }}>
                                                                    Faculty {lec.faculty || "-"} &bull; Lec {lec.lecture_number || "-"}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="text-end">
                                                            {lec.status ? (
                                                                <span className="badge bg-success-subtle text-success border border-success fw-bold px-3 py-2 rounded-pill shadow-sm">Present</span>
                                                            ) : (
                                                                <span className="badge bg-danger-subtle text-danger border border-danger fw-bold px-3 py-2 rounded-pill shadow-sm">Absent</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="py-5 text-center text-muted">
                                                <i className="bi bi-calendar2-x fs-1 d-block mb-3 opacity-25"></i>
                                                <span className="fw-medium">No active synchronization logs traced for today.</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
