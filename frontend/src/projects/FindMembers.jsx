import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { Link } from 'react-router-dom';

export default function FindMembers() {
    const [drafts, setDrafts] = useState([]);
    const [outboundRequests, setOutboundRequests] = useState([]);
    const [userDivision, setUserDivision] = useState('');
    const [groupSize, setGroupSize] = useState(3);
    const [loading, setLoading] = useState(true);

    // Modal Simulation State
    const [applyGroup, setApplyGroup] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const spotlightRef = React.useRef(null);

    useEffect(() => {
        fetchDrafts();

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

    const fetchDrafts = () => {
        setLoading(true);
        axiosInstance.get('/api/projects/drafts/')
            .then(res => {
                setDrafts(res.data.drafts || []);
                setOutboundRequests(res.data.outbound_requests || []);
                setUserDivision(res.data.user_division || 'Unknown');
                setGroupSize(res.data.group_size || 3);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    const handleApply = (e) => {
        e.preventDefault();
        setError(null); setSuccess(null);
        axiosInstance.post('/api/projects/join-request/', {
            group_id: applyGroup.group_id, message
        }).then(res => {
            setSuccess(`Request successfully dispatched to ${applyGroup.title}!`);
            // Automatically mark as requested locally without reloading APIs
            setOutboundRequests([...outboundRequests, applyGroup.group_id]);
            setApplyGroup(null); setMessage('');
        }).catch(err => {
            setError(err.response?.data?.error || "Failed to dispatch request");
            setApplyGroup(null);
        })
    };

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
            {success && <div className="alert alert-success fw-bold position-relative z-2"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

            <div className="d-flex align-items-center mb-4 pb-2 border-bottom">
                <i className="bi bi-person-lines-fill text-primary fs-4 me-2"></i>
                <h4 className="fw-bold mb-0 text-dark">
                    <span>Find Members & Matrices (Div </span>
                    <span>{userDivision}</span>
                    <span>)</span>
                </h4>
            </div>

            <div className="row g-4">
                {loading ? (
                    <div className="col-12 text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                    </div>
                ) : drafts.length > 0 ? (
                    drafts.map((grp, idx) => {
                        const hasRequested = outboundRequests.includes(grp.group_id);

                        return (
                            <div key={idx} className="col-md-6 col-lg-4">
                                <div className="cdse-glass-notice" style={{ '--theme-rgb': '255, 193, 7' }}>
                                    <div className="bg-white border-bottom p-3">
                                        <span className="badge bg-warning text-dark fw-bold mb-2 shadow-sm rounded-pill px-3">Looking for Members</span>
                                        <h5 className="fw-bolder text-dark text-truncate mb-1">
                                            <span>{grp.title}</span>
                                        </h5>
                                        <small className="text-secondary fw-semibold">
                                            <i className="bi bi-diagram-3-fill me-2 text-primary"></i>
                                            <span>{grp.type}</span>
                                        </small>
                                    </div>
                                    <div className="card-body p-3 flex-grow-1 bg-transparent">
                                        <div className="mb-3 text-muted small"><i className="bi bi-people-fill me-1"></i>
                                            <span>Current Members: (</span>
                                            <span>{grp.total_members}</span>
                                            <span>/</span>
                                            <span>{groupSize}</span>
                                            <span>)</span>
                                        </div>
                                        <ul className="list-unstyled mb-0 ms-2">
                                            {grp.members.map((member, mIdx) => (
                                                <li key={mIdx} className="mb-2 d-flex align-items-center small">
                                                    <i className="bi bi-person-fill text-secondary opacity-50 me-2" style={{ fontSize: '0.7rem' }}></i>
                                                    <span className="text-dark">
                                                        <span>{member.name}</span>
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-light py-3 px-3 border-top text-center mt-auto shadow-sm" style={{ background: 'rgba(255,255,255,0.7)' }}>
                                        {hasRequested ? (
                                            <button className="btn btn-sm btn-secondary w-100 shadow-sm rounded-pill fw-bold" disabled>
                                                <i className="bi bi-hourglass-split me-2"></i> Request Pending
                                            </button>
                                        ) : (
                                            <button className="btn btn-sm btn-warning w-100 shadow-sm rounded-pill fw-bold text-dark hover-lift" onClick={() => setApplyGroup(grp)}>
                                                <i className="bi bi-person-plus-fill me-2 fs-6"></i> Request Join Comm-Link
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-12 text-center py-5">
                        <i className="bi bi-binoculars text-muted opacity-25" style={{ fontSize: '4rem' }}></i>
                        <h5 className="mt-3 text-secondary">No Modules Broadcasting</h5>
                        <p className="text-muted small">There are currently no partial groups physically looking for members in your division.</p>
                    </div>
                )}
            </div>

            {/* Modal for Join Request - Translated fully onto Hooks avoiding script injections */}
            {applyGroup && (
                <>
                    <div className="modal-backdrop fade show"></div>
                    <div className="modal fade show d-block" tabIndex="-1" aria-labelledby="joinModalLabel" aria-hidden="true" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content rounded-4 border-0 shadow">
                                <div className="modal-header border-bottom">
                                    <h5 className="modal-title fw-bold" id="joinModalLabel">
                                        <span>Request to join </span>
                                        <span>{applyGroup.title}</span>
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setApplyGroup(null)} aria-label="Close"></button>
                                </div>
                                <form onSubmit={handleApply}>
                                    <div className="modal-body p-4">
                                        <p className="text-muted small mb-3">Include a friendly message to the matrix architects requesting an invite to their vector.</p>
                                        <textarea name="message" className="form-control" rows="3"
                                            placeholder="e.g., 'ok guys i wanna join u!'" required
                                            value={message} onChange={e => setMessage(e.target.value)}></textarea>
                                    </div>
                                    <div className="modal-footer border-top bg-light">
                                        <button type="button" className="btn btn-light border px-4" onClick={() => setApplyGroup(null)}>Cancel</button>
                                        <button type="submit" className="btn btn-primary px-4 shadow-sm rounded-pill"><i className="bi bi-send-fill me-2"></i> Send Request</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
