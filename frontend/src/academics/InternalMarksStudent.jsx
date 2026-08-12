import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function InternalMarksStudent() {
    const [searchParams] = useSearchParams();
    const test_type = searchParams.get('test_type') || 'T1';
    const spotlightRef = useRef(null);

    const [data, setData] = useState({
        messages: [], current_test: test_type, total_subjects: 0, highest: 0, lowest: 0, average: 0, overall_percentage: 0, marks: []
    });

    useEffect(() => {
        const handleMouseMove = (e) => {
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

        axiosInstance.get(`/api/academics/internal-marks/student/?test_type=${test_type}`)
            .then(res => {
                if (res.data) setData(res.data);
            })
            .catch(err => {
                if (err.response && err.response.data && err.response.data.message) {
                    setData(prev => ({ ...prev, messages: [{ tags: "warning", text: err.response.data.message }] }));
                } else if (err.response && err.response.status === 403) {
                    setData(prev => ({ ...prev, messages: [{ tags: "warning", text: "Restricted View: Administrators must use explicitly designated Administrative Dashboards for academic records." }] }));
                } else {
                    setData(prev => ({ ...prev, messages: [{ tags: "danger", text: `Error Details: ${err.message}. Failed to load internal marks.` }] }));
                }
            });

        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, [test_type]);

    const { messages, current_test, total_subjects, highest, lowest, average, overall_percentage, marks } = data;
    const sysBlue = '13, 110, 253';
    const sysRed = '220, 53, 69';
    const sysGreen = '25, 135, 84';
    const sysGrey = '108, 117, 125';

    // Determines card styling logic based on performance
    const getSubjectRgb = (percentage) => {
        if (percentage >= 85) return sysGreen;
        if (percentage < 40) return sysRed;
        return sysBlue;
    };

    return (
        <div className="container-fluid px-0 position-relative py-5 animate__animated animate__fadeIn" style={{ minHeight: "85vh", zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>
            <div className="px-4" style={{ maxWidth: "1400px", margin: "0 auto", position: "relative", zIndex: 1 }}>

                {/* Secure CSRF Token for External API bindings */}
                <meta name="csrf-token" content="" />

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
                .cdse-glass-notice > * { z-index: 1; position: relative; }
                
                /* Progress bar glowing trace */
                .cdse-glass-progress {
                    background: rgba(var(--theme-rgb), 0.1) !important;
                    box-shadow: inset 0 1px 2px rgba(0,0,0,0.1);
                    border-radius: 10px;
                    overflow: visible !important;
                }
                .cdse-glass-progress-bar {
                    background: linear-gradient(90deg, rgba(var(--theme-rgb), 0.7) 0%, rgba(var(--theme-rgb), 1) 100%) !important;
                    box-shadow: 0 0 10px rgba(var(--theme-rgb), 0.5), inset 0 2px 4px rgba(255,255,255,0.4);
                    border-radius: 10px;
                    transition: width 1s cubic-bezier(0.2, 0.8, 0.2, 1);
                }
                .cdse-badge-pill {
                    background: rgba(var(--theme-rgb), 0.1);
                    color: rgba(var(--theme-rgb), 1);
                    border: 1px solid rgba(var(--theme-rgb), 0.3);
                    box-shadow: inset 0 1px 2px rgba(255,255,255,1), 0 2px 5px rgba(var(--theme-rgb), 0.1);
                }
            `}} />

                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.5px" }}>
                            <i className="bi bi-mortarboard-fill text-primary me-2"></i>My Internal Marks
                        </h4>
                        <p className="text-muted small mb-0 fw-medium">Track your academic performance securely.</p>
                    </div>
                </div>

                {/* Alert Messaging */}
                {messages && messages.length > 0 && (
                    <div className="mb-4">
                        {messages.map((msg, index) => (
                            <div key={index} className="cdse-glass-notice p-3" style={{ '--theme-rgb': msg.tags === 'danger' ? sysRed : msg.tags === 'warning' ? '255, 193, 7' : sysBlue }}>
                                <div className="d-flex align-items-center fw-bold">
                                    <i className="bi bi-exclamation-circle-fill me-2" style={{ color: "rgba(var(--theme-rgb), 1)" }}></i>
                                    {msg.text || msg}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Comparison & Switcher */}
                <div className="cdse-glass-notice mb-4" style={{ '--theme-rgb': sysBlue }}>
                    <div className="card-body p-3 px-4">
                        <h6 className="fw-bold text-muted small text-uppercase mb-3" style={{ letterSpacing: "1px" }}>Viewing Results For</h6>
                        <div className="d-flex flex-wrap gap-2">
                            {['T1', 'T2', 'T3', 'T4'].map(t => (
                                <Link key={t} to={`?test_type=${t}`}
                                    className={`btn rounded-pill fw-bold px-4 transition-all ${current_test === t ? 'shadow' : ''}`}
                                    style={{
                                        background: current_test === t ? `rgba(${sysBlue}, 1)` : `rgba(${sysBlue}, 0.1)`,
                                        color: current_test === t ? 'white' : `rgba(${sysBlue}, 1)`,
                                        border: current_test === t ? '1px solid transparent' : `1px solid rgba(${sysBlue}, 0.3)`,
                                        transform: current_test === t ? 'scale(1.05)' : 'scale(1)'
                                    }}>{t}</Link>
                            ))}
                        </div>
                    </div>
                </div>

                {total_subjects > 0 ? (
                    <>
                        {/* Aggregated Summary Section */}
                        <div className="row g-4 mb-4">
                            <div className="col-6 col-lg-2">
                                <div className="cdse-glass-notice text-center py-4 h-100" style={{ '--theme-rgb': sysGrey }}>
                                    <h3 className="fw-bold text-dark mb-0">{total_subjects}</h3>
                                    <small className="text-muted fw-medium text-uppercase" style={{ letterSpacing: "1px", fontSize: "0.7rem" }}>Subjects</small>
                                </div>
                            </div>
                            <div className="col-6 col-lg-2">
                                <div className="cdse-glass-notice text-center py-4 h-100" style={{ '--theme-rgb': sysGreen }}>
                                    <h3 className="fw-bold text-dark mb-0">{highest}%</h3>
                                    <small className="text-muted fw-medium text-uppercase" style={{ letterSpacing: "1px", fontSize: "0.7rem" }}>Highest</small>
                                </div>
                            </div>
                            <div className="col-6 col-lg-2">
                                <div className="cdse-glass-notice text-center py-4 h-100" style={{ '--theme-rgb': sysRed }}>
                                    <h3 className="fw-bold text-dark mb-0">{lowest}%</h3>
                                    <small className="text-muted fw-medium text-uppercase" style={{ letterSpacing: "1px", fontSize: "0.7rem" }}>Lowest</small>
                                </div>
                            </div>
                            <div className="col-6 col-lg-2">
                                <div className="cdse-glass-notice text-center py-4 h-100" style={{ '--theme-rgb': sysBlue }}>
                                    <h3 className="fw-bold text-dark mb-0">{average}%</h3>
                                    <small className="text-muted fw-medium text-uppercase" style={{ letterSpacing: "1px", fontSize: "0.7rem" }}>Average</small>
                                </div>
                            </div>
                            <div className="col-12 col-lg-4">
                                <div className="cdse-glass-notice text-center py-3 h-100"
                                    style={{ '--theme-rgb': sysBlue }}>
                                    <div className="d-flex align-items-center justify-content-center h-100 gap-4 text-primary position-relative" style={{ zIndex: 2 }}>
                                        <i className="bi bi-pie-chart-fill fs-1 opacity-100 drop-shadow"></i>
                                        <div className="text-start">
                                            <h2 className="fw-bolder mb-0 lh-1 text-dark" style={{ fontSize: "2.5rem" }}>{overall_percentage}%</h2>
                                            <small className="fw-bold text-uppercase text-primary" style={{ letterSpacing: "1px", fontSize: "0.8rem" }}>Overall Percentage</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Subject Cards */}
                        <div className="row row-cols-1 row-cols-md-3 row-cols-xl-5 g-4 mt-2">
                            {marks.map((subject, index) => {
                                const rgb = getSubjectRgb(subject.percentage || 0);
                                return (
                                    <div className="col" key={index}>
                                        <div className="cdse-glass-notice h-100" style={{ '--theme-rgb': rgb }}>
                                            <div className="card-body p-4 position-relative overflow-hidden h-100 d-flex flex-column">

                                                {/* Status Badge */}
                                                {subject.percentage >= 85 ? (
                                                    <div className="position-absolute top-0 end-0 px-3 py-1 fw-bold rounded-start-pill"
                                                        style={{ fontSize: "0.6rem", letterSpacing: "1px", background: `rgba(${sysGreen}, 1)`, color: "white", boxShadow: "0 2px 10px rgba(25,135,84,0.4)" }}>EXCELLENT</div>
                                                ) : subject.percentage < 40 ? (
                                                    <div className="position-absolute top-0 end-0 px-3 py-1 fw-bold rounded-start-pill"
                                                        style={{ fontSize: "0.6rem", letterSpacing: "1px", background: `rgba(${sysRed}, 1)`, color: "white", boxShadow: "0 2px 10px rgba(220,53,69,0.4)" }}>FAILING</div>
                                                ) : null}

                                                <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
                                                    <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                                                        style={{ width: "45px", height: "45px", background: `rgba(${rgb}, 0.1)`, border: `1px solid rgba(${rgb}, 0.3)` }}>
                                                        <span className="fw-bold fs-5" style={{ color: `rgba(${rgb}, 1)` }}>{subject.subject ? subject.subject.charAt(0) : '-'}</span>
                                                    </div>
                                                    <h3 className="fw-bold mb-0" style={{ color: `rgba(${rgb}, 1)`, letterSpacing: "-1px" }}>
                                                        {parseFloat(subject.percentage || 0).toFixed(1)}<span className="fs-6 opacity-75">%</span>
                                                    </h3>
                                                </div>

                                                <h6 className="fw-bold text-dark text-truncate mb-3 fs-5">{subject.subject}</h6>

                                                <div className="mt-auto">
                                                    <div className="d-flex justify-content-between text-secondary small mb-2 fw-bolder">
                                                        <span>Obt: <b className="text-dark fs-6">{parseFloat(subject.marks_obtained || 0).toFixed(0)}</b></span>
                                                        <span>Max: <b className="text-dark fs-6">{parseFloat(subject.maximum_marks || 0).toFixed(0)}</b></span>
                                                    </div>

                                                    <div className="progress cdse-glass-progress mb-3" style={{ height: "8px" }}>
                                                        <div className="progress-bar cdse-glass-progress-bar" role="progressbar" style={{ width: `${subject.percentage || 0}%` }}></div>
                                                    </div>

                                                    <div className="d-flex justify-content-between align-items-center pt-2 border-top" style={{ borderColor: "rgba(0,0,0,0.05) !important" }}>
                                                        <span className="small text-secondary text-uppercase fw-bold" style={{ fontSize: "0.8rem", letterSpacing: "0.5px" }}>
                                                            {subject.test_type}
                                                        </span>
                                                        <span className="badge rounded-pill px-3 py-2 cdse-badge-pill text-uppercase fw-bold" style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}>
                                                            {subject.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </>
                ) : (
                    /* Empty State */
                    <div className="cdse-glass-notice text-center py-5" style={{ '--theme-rgb': sysGrey }}>
                        <div className="card-body p-5">
                            <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-4 shadow-sm"
                                style={{ width: "90px", height: "90px", background: "rgba(108, 117, 125, 0.1)", border: "1px solid rgba(108, 117, 125, 0.2)" }}>
                                <i className="bi bi-clipboard-x fs-1 text-muted opacity-75"></i>
                            </div>
                            <h3 className="fw-bold text-dark mb-2">No Results Available</h3>
                            <p className="text-muted fw-medium mb-0 mx-auto" style={{ maxWidth: "400px" }}>Wait for your administrators to upload the {current_test} internal marks records into the central database.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
