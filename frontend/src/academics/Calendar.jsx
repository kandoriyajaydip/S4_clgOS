import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../axiosInstance';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function Calendar() {
    // Engine Refs
    const bgRef = useRef(null);
    const spotlightRef = useRef(null);
    const [calendarData, setCalendarData] = useState({
        calendar: null,
        stats: {
            teaching_days: 0,
            total_holidays: 0,
            total_exams: 0,
            sundays: 0,
            monthly_labels: [],
            monthly_data: []
        },
        future_events: []
    });

    useEffect(() => {
        axiosInstance.get('/api/academics/calendar/')
            .then(res => {
                if (res.data) setCalendarData(res.data);
            })
            .catch(err => console.error("Error fetching academic calendar", err));

        // Physics Engine: Parallax Binding & Card Spotlight
        const handleMouseMove = (e) => {
            if (bgRef.current) {
                const x = (window.innerWidth - e.pageX * 2) / 100;
                const y = (window.innerHeight - e.pageY * 2) / 100;
                bgRef.current.style.transform = `translateX(${x}px) translateY(${y}px)`;
            }
            // Global Spotlight Tracker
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
            if (clickable) document.body.classList.add('hovering');
            else document.body.classList.remove('hovering');
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseover', detectHover);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseover', detectHover);
        };
    }, []);

    const { calendar, stats, future_events } = calendarData;

    useEffect(() => {
        if (!calendar) return;

        // Native CountUp Bindings extracted implicitly to React useEffect scope
        const counters = document.querySelectorAll('.count-up');
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-val');
            if (target === 0) return;
            const speed = 100;
            const updateCount = () => {
                const current = +counter.innerText;
                const inc = target / speed;
                if (current < target) {
                    counter.innerText = Math.ceil(current + inc);
                    setTimeout(updateCount, 15);
                } else {
                    counter.innerText = target;
                }
            };
            setTimeout(updateCount, 800);
        });

    }, [calendar]);

    // Prepare Donut Chart Data securely for Recharts Component Map
    const safeStats = stats || {};
    const donutData = [
        { name: 'Teaching Days', value: safeStats.teaching_days || 0, color: '#1e3a8a', gradId: 'url(#colorTeaching)' },
        { name: 'Exams', value: safeStats.total_exams || 0, color: '#991b1b', gradId: 'url(#colorExams)' },
        { name: 'Holidays', value: safeStats.total_holidays || 0, color: '#166534', gradId: 'url(#colorHolidays)' },
        { name: 'Sundays', value: safeStats.sundays || 0, color: '#a16207', gradId: 'url(#colorSundays)' },
    ].filter(i => i.value > 0);

    // Prepare Monthly Chart Data natively mapping the parallel JSON arrays
    const barData = (safeStats.monthly_labels || []).map((label, index) => ({
        month: label,
        events: (safeStats.monthly_data || [])[index] || 0
    }));

    return (
        <div className="cdse-p-3 cdse-animate-fade cdse-bg-app cdse-ecosystem-wrapper" style={{ position: "relative", zIndex: 1, minHeight: '100vh' }}>
            {/* Global Spotlight Matrix (Background Aura) */}
            <div className="dashboard-spotlight-layer" ref={spotlightRef} aria-hidden="true" style={{ position: "fixed", overflow: "hidden", pointerEvents: "none", zIndex: 0, top: 0, left: 0, width: "100%", height: "100%" }}></div>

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

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes cdseFloatSymbol { 0% { transform: translate(0px, 0px) rotate(0deg); } 100% { transform: translate(25px, -25px) rotate(15deg); } }
                @property --card-angle { syntax: "<angle>"; inherits: true; initial-value: 0turn; }
                @keyframes cdseBorderTrace { 0% { --card-angle: 0turn; } 100% { --card-angle: 1turn; } }
                
                .dashboard-spotlight-layer { background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 70%); transition: background 0.1s ease; }
                .dashboard-background-layer { transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
                
                .cdse-glass, .cdse-glass-sm {
                    background: linear-gradient(145deg, rgba(235, 240, 245, 0.45), rgba(206, 218, 231, 0.15)) padding-box, conic-gradient(from var(--card-angle, 0turn), rgba(255, 255, 255, 0.9) 0%, rgba(20, 60, 110, 0.35) 30%, rgba(255, 255, 255, 0.9) 100%) border-box !important;
                    border: 1px solid transparent !important; border-radius: 20px !important; backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -1px 3px rgba(109, 140, 190, 0.2), 0 8px 30px rgba(109, 140, 190, 0.15) !important;
                    transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) !important; position: relative; overflow: hidden;
                }
                .cdse-hover-lift:hover, .cdse-glass:hover, .cdse-glass-sm:hover {
                    animation: cdseBorderTrace 2.5s linear infinite; filter: brightness(1.05) saturate(1.03);
                    box-shadow: inset 0 1px 3px rgba(255, 255, 255, 1), 0 16px 40px rgba(109, 140, 190, 0.25) !important;
                    transform: translateY(-4px) scale(1.01);
                }
                .cdse-glass::before, .cdse-glass-sm::before { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 60, 120, 0.15), transparent 80%); opacity: 0; pointer-events: none; transition: opacity 0.15s ease; z-index: 0; }
                .cdse-glass:hover::before, .cdse-glass-sm:hover::before, .cdse-hover-lift:hover::before { opacity: 1; }
                .cdse-glass > *, .cdse-glass-sm > * { position: relative; z-index: 1; }

                .cdse-ecosystem-wrapper { --text-primary: #0f172a !important; --text-secondary: #334155 !important; --title-color: #0f172a !important; --primary-700: #1e40af !important; }
                .cdse-bg-app { background: linear-gradient(135deg, #e1e7f0 0%, #d1d8e0 100%) !important; }

                .calendar-container { padding: 2rem 0; position: relative; z-index: 5; }
                @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                .animate-slide-up { animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
                .pdf-viewer-shell { border-radius: 16px; overflow: hidden; margin-bottom: 4rem; }
                .pdf-toolbar { background: rgba(255,255,255,0.7); border-bottom: 1px solid rgba(0,0,0,0.05); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
                .pdf-content-area { background-color: rgba(255,255,255,0.5); padding: 3rem; display: flex; justify-content: center; min-height: 600px; }
                .section-title { font-weight: 800; color: var(--text-primary); margin-bottom: 1.5rem; letter-spacing: -0.5px; }
                .stat-icon { width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin-right: 1.5rem; box-shadow: inset 2px 2px 5px rgba(255,255,255,0.8), 2px 2px 8px rgba(0,0,0,0.05); }
                .icon-blue { background: #eff6ff; color: #3b82f6; }
                .icon-green { background: #f0fdf4; color: #22c55e; }
            ` }} />


            {!calendar ? (
                <div className="row w-100 mx-0 mt-4">
                    <div className="col-12 px-0">
                        <div className="empty-state-wrapper animate-slide-up">
                            <div
                                style={{ width: "140px", height: "140px", background: "#f1f5f9", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem" }}>
                                <i className="bi bi-calendar-x fs-1 text-primary" style={{ opacity: "0.8 !important" }}></i>
                            </div>
                            <h2 className="fw-bold text-dark mb-4">No Academic Calendar Available</h2>
                            <p className="text-muted mb-5" style={{ maxWidth: "600px", fontSize: "1.2rem", lineHeight: "1.6" }}>
                                The administrative team has not uploaded the academic calendar for this semester yet. Once uploaded,
                                wait to see immersive insights, interactive schedules, and automated exam timelines.
                            </p>
                            <Link to="/" className="btn btn-primary px-5 py-3 rounded-pill shadow fw-bold fs-5">
                                <i className="bi bi-arrow-left me-2"></i> Return to Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="calendar-container container-fluid px-lg-5">
                    <div className="pdf-viewer-shell cdse-glass animate-slide-up" style={{ animationDelay: "0.1s" }}>
                        <div className="pdf-toolbar">
                            <div className="d-flex align-items-center">
                                <span className="badge bg-primary me-3 px-4 py-2 rounded-pill fs-6 shadow-sm">
                                    <i className="bi bi-calendar2-check me-2"></i> {calendar.academic_year}
                                </span>
                                <h4 className="text-dark fw-bold mb-0">{calendar.semester || "Semester Schedule"}</h4>
                            </div>
                            <div>
                                <a href={calendar.calendar_pdf_url || "#"}
                                    download={`Academic_Calendar_${calendar.semester ? calendar.semester + '_' : ''}${calendar.academic_year}.pdf`}
                                    className="btn btn-dark rounded-circle me-2 shadow position-relative" title="Download Academic Calendar"
                                    style={{ width: "48px", height: "48px", display: "inline-flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s ease" }}>
                                    <i className="bi bi-cloud-arrow-down-fill fs-5"></i>
                                </a>
                            </div>
                        </div>

                        <div className="pdf-content-area p-0 overflow-hidden" style={{ borderRadius: '0 0 16px 16px', background: '#f8fafc' }}>
                            {calendar.calendar_pdf_url ? (
                                <iframe
                                    src={`${calendar.calendar_pdf_url}#toolbar=0`}
                                    width="100%"
                                    height="800px"
                                    style={{ border: 'none' }}
                                    title="Academic Calendar View">
                                </iframe>
                            ) : (
                                <div className="d-flex flex-column justify-content-center align-items-center w-100" style={{ height: "600px" }}>
                                    <i className="bi bi-file-earmark-pdf fs-1 text-muted mb-3"></i>
                                    <h5 className="fw-bold text-muted">PDF Resource Unavailable</h5>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* DB Integrated Statistics */}
                    <h2 className="section-title animate-slide-up" style={{ animationDelay: "0.3s" }}>Semester Highlights</h2>
                    <div className="row gx-4 mb-5 animate-slide-up" style={{ animationDelay: "0.4s" }}>
                        <div className="col-md-6 col-lg-3">
                            <div className="cdse-glass-sm cdse-hover-lift cdse-p-3 d-flex align-items-center mb-3">
                                <div className="stat-icon icon-blue"><i className="bi bi-person-video3"></i></div>
                                <div>
                                    <small className="text-muted fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Est. Teaching Days</small>
                                    <h2 className="mb-0 fw-bolder text-dark count-up" data-val={stats.teaching_days || 0}>0</h2>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <div className="cdse-glass-sm cdse-hover-lift cdse-p-3 d-flex align-items-center mb-3">
                                <div className="stat-icon icon-green"><i className="bi bi-tree"></i></div>
                                <div>
                                    <small className="text-muted fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Holidays Logged</small>
                                    <h2 className="mb-0 fw-bolder text-dark count-up" data-val={stats.total_holidays || 0}>0</h2>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <div className="cdse-glass-sm cdse-hover-lift cdse-p-3 d-flex align-items-center mb-3">
                                <div className="stat-icon" style={{ background: "#fef2f2", color: "#ef4444" }}>
                                    <i className="bi bi-file-earmark-text"></i>
                                </div>
                                <div>
                                    <small className="text-muted fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Major Exams</small>
                                    <h2 className="mb-0 fw-bolder text-dark count-up" data-val={stats.total_exams || 0}>0</h2>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <div className="cdse-glass-sm cdse-hover-lift cdse-p-3 d-flex align-items-center mb-3">
                                <div className="stat-icon" style={{ background: "#fefce8", color: "#eab308" }}><i className="bi bi-sun"></i></div>
                                <div>
                                    <small className="text-muted fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Sundays</small>
                                    <h2 className="mb-0 fw-bolder text-dark count-up" data-val={stats.sundays || 0}>0</h2>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Future Events Filtered strictly from today forward */}
                    <div className="row gx-5 mb-5 align-items-start">
                        <div className="col-lg-6 animate-slide-up" style={{ animationDelay: "0.5s" }}>
                            <h2 className="section-title">Upcoming Schedule</h2>

                            {future_events.length > 0 ? future_events.map((event, i) => (
                                <div key={i} className="cdse-glass cdse-hover-lift cdse-p-3 mb-3 border-0" style={{ borderLeft: "5px solid var(--primary-700) !important" }}>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div className="w-100">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <h5 className="fw-bold mb-0 text-dark">{event.name}</h5>
                                                <span className="badge bg-light text-primary border px-2 py-1">{event.category}</span>
                                            </div>
                                            <p className="mb-2 text-muted" style={{ fontSize: "0.9rem" }}>
                                                <i className="bi bi-calendar2-heart me-2 text-primary"></i>
                                                <span className="fw-medium">
                                                    {event.formatted_date}
                                                </span>
                                            </p>
                                            <p className="mb-0 text-secondary" style={{ fontSize: "0.85rem" }}>
                                                <i className="bi bi-clock-history me-2"></i>
                                                {event.remaining_days === 0 ? (
                                                    <span className="fw-bold text-success"> Happening Today </span>
                                                ) : event.remaining_days === 1 ? (
                                                    <span className="fw-bold text-warning"> 1 Day Remaining </span>
                                                ) : (
                                                    <span className="fw-bold text-muted"> {event.remaining_days} Days Remaining </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="alert alert-light border d-flex align-items-center mb-0 text-muted">
                                    <i className="bi bi-exclamation-circle me-3 fs-3"></i>
                                    <div>
                                        No academic activities scheduled in the next 2 days.
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="col-lg-6 animate-slide-up" style={{ animationDelay: "0.6s" }}>
                            <h2 className="section-title">Distribution Matrix</h2>
                            <div className="cdse-glass cdse-hover-lift cdse-p-4 h-100 d-flex flex-column border-0" style={{ minHeight: "250px" }}>
                                <div style={{ height: "300px", position: "relative" }} className="w-100 mt-2">
                                    {/* Pure SVG isolated Definition block for deep gradients */}
                                    <svg width="0" height="0">
                                        <defs>
                                            <linearGradient id="colorTeaching" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#1e40af" />
                                                <stop offset="100%" stopColor="#0f172a" />
                                            </linearGradient>
                                            <linearGradient id="colorExams" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#dc2626" />
                                                <stop offset="100%" stopColor="#450a0a" />
                                            </linearGradient>
                                            <linearGradient id="colorHolidays" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#16a34a" />
                                                <stop offset="100%" stopColor="#052e16" />
                                            </linearGradient>
                                            <linearGradient id="colorSundays" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#d97706" />
                                                <stop offset="100%" stopColor="#422006" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    {donutData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={donutData}
                                                    innerRadius={80}
                                                    outerRadius={110}
                                                    dataKey="value"
                                                    stroke="none"
                                                    strokeWidth={0}
                                                    isAnimationActive={true}
                                                    animationBegin={500}
                                                    animationDuration={2500}
                                                    animationEasing="ease-in-out"
                                                >
                                                    {donutData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.gradId} stroke="none" strokeWidth={0} style={{ outline: 'none' }} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip formatter={(value) => [`${value} Days`, 'Duration']} />
                                                <Legend verticalAlign="bottom" height={36} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="d-flex h-100 align-items-center justify-content-center text-muted fw-bold">Structuring Matrix Vectors...</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
