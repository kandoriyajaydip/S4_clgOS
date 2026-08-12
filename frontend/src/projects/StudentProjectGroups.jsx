import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';

export default function StudentProjectGroups() {
    const [groups, setGroups] = useState([]);
    const [division, setDivision] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const spotlightRef = React.useRef(null);

    useEffect(() => {
        axiosInstance.get('/api/projects/division-projects/')
            .then(res => {
                setGroups(res.data.groups || []);
                setDivision(res.data.division || '');
            })
            .catch(err => {
                console.error(err);
                setError("Network error: Unable to map divisional matrices.");
            })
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
        <div className="container py-4 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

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
                    display: flex;
                    flex-direction: column;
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

            {error && <div className="alert alert-danger fw-bold position-relative z-2"><i className="bi bi-exclamation-octagon-fill me-2"></i>{error}</div>}

            <div className="d-flex align-items-center mb-4 pb-2 border-bottom">
                <i className="bi bi-globe-americas text-primary fs-4 me-2"></i>
                <h4 className="fw-bold mb-0 text-dark">
                    <span>Division </span>
                    <span>{division} </span>
                    <span>Vectors</span>
                </h4>
            </div>

            <div className="row g-4">
                {groups.length > 0 ? (
                    groups.map((grp, idx) => (
                        <div key={idx} className="col-md-6 col-lg-4">
                            <div className="cdse-glass-notice" style={{ '--theme-rgb': '13, 110, 253' }}>
                                <div className="bg-white border-bottom p-3 d-flex justify-content-between align-items-center" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))' }}>
                                    <span className="fw-bold text-dark text-truncate">
                                        <span>{grp.title}</span>
                                    </span>
                                    <span className="badge bg-light text-primary border border-primary-subtle shadow-sm">
                                        <span>{grp.project_type}</span>
                                    </span>
                                </div>
                                <div className="card-body p-3 flex-grow-1 bg-transparent">
                                    <div className="mb-3 text-muted fw-bold small text-uppercase"><i className="bi bi-people-fill me-1"></i> Bound Identities:</div>
                                    <ul className="list-unstyled mb-0 ms-2">
                                        {grp.members.map((member, mIdx) => (
                                            <li key={mIdx} className="mb-2 d-flex align-items-center small">
                                                <i className="bi bi-check-circle-fill text-success text-opacity-50 me-2" style={{ fontSize: '0.7rem' }}></i>
                                                <span className="text-dark">
                                                    <span>{member.student_name}</span>
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-light py-2 px-3 text-center border-top mt-auto" style={{ background: 'rgba(255,255,255,0.6)' }}>
                                    <small className="text-secondary fw-bolder">
                                        <span>Group </span>
                                        <span>{grp.group_number}</span>
                                    </small>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-12 text-center py-5">
                        <i className="bi bi-shield-slash text-muted opacity-25" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-3 fs-5 text-secondary">No physical arrays found randomly active inside your Division parameters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
