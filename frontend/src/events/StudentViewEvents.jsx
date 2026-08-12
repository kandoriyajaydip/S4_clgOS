import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { Link } from 'react-router-dom';

export default function StudentViewEvents() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const spotlightRef = React.useRef(null);

    useEffect(() => {
        axiosInstance.get('/api/events/list/')
            .then(res => setEvents(res.data.events || []))
            .catch(err => setError(err.response?.data?.error || "Network error bridging Event timeline."))
            .finally(() => setLoading(false));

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
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5 mt-5">
                <div className="spinner-border text-primary" role="status"></div>
            </div>
        );
    }

    return (
        <>
            <style>
                {`
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.2), transparent 80%);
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
                        linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(240, 245, 250, 0.6)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb, 13, 110, 253), 0.35) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 0.9),
                        0 8px 30px rgba(var(--theme-rgb, 13, 110, 253), 0.05) !important;
                    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    z-index: 1;
                    height: 100%;
                    overflow: hidden;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    box-shadow: 0 15px 40px rgba(var(--theme-rgb, 13, 110, 253), 0.12) !important;
                    transform: translateY(-4px) scale(1.02) !important;
                    z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb, 13, 110, 253), 0.1), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.25s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before { opacity: 1; }
                .cdse-glass-notice > * { z-index: 1; position: relative; }
                `}
            </style>

            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <div className="container py-5 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1 }}>
                {error && <div className="alert alert-danger fw-bold"><i className="bi bi-exclamation-octagon-fill me-2"></i>{error}</div>}

                <div className="d-flex align-items-center mb-5 pb-3 border-bottom border-secondary border-opacity-10">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-flex justify-content-center align-items-center me-3" style={{ width: '48px', height: '48px' }}>
                        <i className="bi bi-calendar-check-fill text-primary fs-4"></i>
                    </div>
                    <h3 className="fw-bold mb-0 text-dark">Global Event Pipeline</h3>
                </div>

                {events.length > 0 ? (
                    <div className="row g-4">
                        {events.map((event, idx) => {
                            // Safely strip HTML tags matching Django's {{ description|striptags }}
                            const strippedDesc = event.description ? event.description.replace(/<[^>]*>?/gm, '') : '';

                            return (
                                <div key={idx} className="col-md-6 col-lg-4">
                                    <div className="cdse-glass-notice" style={{ '--theme-rgb': '13, 110, 253' }}>
                                        <div className="p-4 bg-primary text-white d-flex justify-content-between align-items-center" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #3a7bd5 100%)' }}>
                                            <h5 className="fw-bold mb-0 text-truncate" style={{ maxWidth: '80%' }}>{event.title}</h5>
                                            <i className="bi bi-broadcast fs-3 opacity-50"></i>
                                        </div>
                                        <div className="card-body p-4 bg-transparent d-flex flex-column h-100">
                                            <p className="text-muted small mb-4 flex-grow-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {strippedDesc}
                                            </p>

                                            <div className="d-flex flex-column gap-2 mb-4">
                                                <div className="d-flex align-items-center text-dark fw-medium small">
                                                    <i className="bi bi-skip-start-circle-fill text-success me-2 fs-5"></i>
                                                    Starts: {event.event_start_date}
                                                </div>
                                                <div className="d-flex align-items-center text-dark fw-medium small">
                                                    <i className="bi bi-stop-circle-fill text-danger me-2 fs-5"></i>
                                                    Submissions Close: {event.submission_end_date}
                                                </div>
                                            </div>

                                            <Link to={`/events/details/${event.id}`} className="btn btn-primary w-100 rounded-pill fw-bold stretched-link mt-auto shadow-sm" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #3a7bd5 100%)', border: 'none' }}>
                                                Access Event Protocol <i className="bi bi-arrow-right ms-1"></i>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <i className="bi bi-calendar-x text-muted opacity-25" style={{ fontSize: '5rem' }}></i>
                        <h4 className="fw-bold mt-4 text-dark">No Active Signals</h4>
                        <p className="text-muted">Administrators have not mapped any upcoming events into the global timeline yet.</p>
                    </div>
                )}
            </div>
        </>
    );
}
