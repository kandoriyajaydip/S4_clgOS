import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axiosInstance from '../axiosInstance';

export default function AnonymousComplaints() {
    const { user } = useContext(AuthContext);

    // Form State
    const [topic, setTopic] = useState('');
    const [description, setDescription] = useState('');
    const [submitStatus, setSubmitStatus] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Tracking State
    const [complaints, setComplaints] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const spotlightRef = React.useRef(null);

    useEffect(() => {
        if (user && Object.keys(user).length > 0) {
            fetchComplaints();
        }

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
    }, [user]);

    const fetchComplaints = async () => {
        setIsLoading(true);
        try {
            const endpoint = user.is_superuser ? '/api/dashboard/complaints/all/' : '/api/dashboard/complaints/me/';
            const resp = await axiosInstance.get(endpoint);
            setComplaints(resp.data.complaints || []);
        } catch (e) {
            console.error("Failed to load complaints", e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResolve = async (id) => {
        try {
            await axiosInstance.post(`/api/dashboard/complaints/${id}/resolve/`);
            setComplaints(complaints.map(c => c.id === id ? { ...c, is_resolved: true } : c));
        } catch (e) {
            alert('Failed to resolve complaint.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await axiosInstance.post('/api/dashboard/complaints/submit/', {
                topic,
                description
            });
            setSubmitStatus('success');
            setTopic('');
            setDescription('');
            fetchComplaints(); // Refresh local trajectory
        } catch (e) {
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
            setTimeout(() => setSubmitStatus(null), 5000);
        }
    };

    // Protect against uninitialized context
    if (!user || Object.keys(user).length === 0) return null;

    // View for generic non-student staff members lacking Superuser access
    if ((user.is_staff || user.role?.toLowerCase() === 'admin') && !user.is_superuser) {
        return (
            <div className="container-fluid px-4 py-5 text-center">
                <div className="text-muted mb-3"><i className="bi bi-shield-lock fs-1 opacity-50"></i></div>
                <h4 className="fw-bold">Superuser Authorization Required</h4>
                <p className="text-muted">General administration accounts cannot access the Anonymous Grievance tracking subsystem due to strict confidentiality constraints.</p>
            </div>
        );
    }

    return (
        <div className="container-fluid px-4 py-4 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1, minHeight: '85vh' }}>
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
                
                .optic-input {
                    background: rgba(255, 255, 255, 0.9) !important;
                    border: 1px solid rgba(255, 255, 255, 0.8) !important;
                    box-shadow: 
                        inset 0 2px 6px rgba(0, 0, 0, 0.04),
                        0 8px 24px rgba(13, 110, 253, 0.08) !important;
                    backdrop-filter: blur(10px);
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
                }
                .optic-input:focus {
                    background: rgba(255, 255, 255, 1) !important;
                    border-color: rgba(13, 110, 253, 0.4) !important;
                    box-shadow: 
                        inset 0 2px 4px rgba(0, 0, 0, 0.02),
                        0 8px 30px rgba(13, 110, 253, 0.2) !important;
                    outline: none;
                }
                
                .tracker-glass-override {
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(248, 250, 255, 0.7)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(25, 135, 84, 0.5) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    box-shadow: 0 10px 30px rgba(25, 135, 84, 0.08) !important;
                }
                
                .tracker-inner-bg {
                    background: linear-gradient(180deg, rgba(240, 252, 245, 0.6), rgba(230, 250, 240, 0.8));
                    box-shadow: 
                        inset 15px 0 30px -15px rgba(25, 135, 84, 0.15),
                        inset -15px 0 30px -15px rgba(25, 135, 84, 0.15),
                        inset 0 10px 20px -10px rgba(25, 135, 84, 0.05);
                }
                
                .tracker-item-blush {
                    background: linear-gradient(135deg, rgba(130, 230, 160, 0.3), rgba(190, 245, 210, 0.8)) !important;
                    border-radius: 12px;
                    margin-bottom: 12px;
                    border: 1px solid rgba(25, 135, 84, 0.25) !important;
                    box-shadow: 0 6px 15px rgba(25, 135, 84, 0.1);
                    transition: all 0.3s ease;
                }
                .tracker-item-blush:hover {
                    background: linear-gradient(135deg, rgba(110, 220, 140, 0.4), rgba(175, 235, 195, 0.9)) !important;
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(25, 135, 84, 0.15);
                }
                `}
            </style>

            <div className="d-flex justify-content-between align-items-center mb-4 position-relative z-2">
                <div>
                    <h3 className="fw-bold mb-1"><i className="bi bi-mask me-2 text-primary"></i>Anonymous Complaint Cell</h3>
                    <p className="text-muted mb-0">Secure and untraceable academic resolution portal</p>
                </div>
            </div>

            {user.is_superuser ? (
                // SUPERUSER VIEW
                <div className="row mt-4">
                    {isLoading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                        </div>
                    ) : complaints.length > 0 ? (
                        <div className="col-12 position-relative z-2">
                            <div className="row gx-4 gy-4">
                                {complaints.map((c) => (
                                    <div key={c.id} className="col-md-6 col-lg-4">
                                        <div className={`cdse-glass-notice`} style={{ '--theme-rgb': c.is_resolved ? '25, 135, 84' : '220, 53, 69' }}>
                                            <div className="card-body p-4 d-flex flex-column h-100">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <span className={`badge ${c.is_resolved ? 'bg-success' : 'bg-danger'} bg-opacity-10 ${c.is_resolved ? 'text-success' : 'text-danger'}`}>
                                                        {c.is_resolved ? 'RESOLVED' : 'ACTIVE Grievance'}
                                                    </span>
                                                    <small className="text-muted" style={{ fontSize: "0.75rem" }}>{c.timestamp}</small>
                                                </div>
                                                <h5 className="fw-bold mb-3">{c.topic}</h5>
                                                <p className="text-muted small mb-4">{c.description}</p>

                                                {!c.is_resolved && (
                                                    <button
                                                        onClick={() => handleResolve(c.id)}
                                                        className="btn btn-sm btn-outline-success w-100 fw-bold mt-auto"
                                                    >
                                                        <i className="bi bi-check2-circle me-1"></i> Mark as Resolved
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="col-12 text-center py-5 text-muted">
                            <i className="bi bi-inbox fs-1 opacity-25 mb-3 d-block"></i>
                            <h5>No active complaints recorded.</h5>
                        </div>
                    )}
                </div>
            ) : (
                // STUDENT VIEW
                <div className="row mt-4 gx-5 position-relative z-2">
                    {/* Submission Matrix */}
                    <div className="col-lg-7 mb-4">
                        <div className="cdse-glass-notice" style={{ '--theme-rgb': '13, 110, 253' }}>
                            <div className="text-white p-4 border-bottom" style={{ background: 'linear-gradient(135deg, rgba(13, 110, 253, 0.8), rgba(6, 75, 180, 0.8))' }}>
                                <h5 className="fw-bold mb-2"><i className="bi bi-incognito me-2"></i> Submit an Anonymous Complaint</h5>
                                <p className="mb-0 small opacity-75">Your identity is physically stripped from administrative payloads. Administration cannot view who authored this submission.</p>
                            </div>
                            <div className="card-body p-4 p-md-5">
                                {submitStatus === 'success' && (
                                    <div className="alert alert-success fw-bold p-3 mb-4 rounded-3 d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill fs-5 me-2"></i> Complaint encrypted and dispatched successfully.
                                    </div>
                                )}
                                {submitStatus === 'error' && (
                                    <div className="alert alert-danger fw-bold p-3 mb-4 rounded-3 d-flex align-items-center">
                                        <i className="bi bi-exclamation-triangle-fill fs-5 me-2"></i> Server error. Could not dispatch the payload.
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold text-dark mb-2">Topic of Issue</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-lg optic-input rounded-3 px-4"
                                            placeholder="E.g. Faculty Behavior, Infrastructure Issue, etc."
                                            value={topic}
                                            onChange={(e) => setTopic(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-5">
                                        <label className="form-label fw-bold text-dark mb-2">Description</label>
                                        <textarea
                                            className="form-control optic-input rounded-3 p-4"
                                            rows="5"
                                            placeholder="Write your issue in detail. Please remain professional and specific."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            required
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg w-100 fw-bold shadow-sm d-flex justify-content-center align-items-center"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Encrypting payload...</>
                                        ) : (
                                            <><i className="bi bi-send-fill me-2"></i> Submit Anonymous Payload</>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Personal Tracking Matrix */}
                    <div className="col-lg-5 mb-4 position-relative z-2">
                        <div className="cdse-glass-notice tracker-glass-override" style={{ '--theme-rgb': '25, 135, 84' }}>
                            <div className="border-bottom p-4" style={{ background: 'rgba(255, 255, 255, 0.85)' }}>
                                <h5 className="fw-bold mb-0 text-success"><i className="bi bi-shield-check me-2"></i>My Grievances Tracker</h5>
                                <p className="text-secondary small mb-0 mt-1">Live status of your submitted unlinked issues.</p>
                            </div>
                            <div className="card-body p-3 tracker-inner-bg" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                                {isLoading ? (
                                    <div className="text-center py-5"><div className="spinner-border text-success spinner-border-sm"></div></div>
                                ) : complaints.length === 0 ? (
                                    <div className="text-center py-5 text-muted">
                                        <i className="bi bi-journal-x fs-1 opacity-25 mb-3 d-block"></i>
                                        <h6>You have not submitted any complaints yet.</h6>
                                    </div>
                                ) : (
                                    <ul className="list-unstyled mb-0">
                                        {complaints.map(c => (
                                            <li key={c.id} className="tracker-item-blush p-4">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <h6 className="fw-bold mb-0 text-truncate me-2" style={{ maxWidth: '200px' }}>{c.topic}</h6>
                                                    <span className={`badge rounded-pill ${c.is_resolved ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'} fw-bold px-3 py-2`}>
                                                        {c.is_resolved ? (
                                                            <><i className="bi bi-check-circle-fill me-1"></i> RESOLVED</>
                                                        ) : (
                                                            <><i className="bi bi-hourglass-split me-1"></i> PENDING</>
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="text-muted small mb-2 text-wrap text-break" style={{ maxHeight: '3em', overflow: 'hidden' }}>{c.description}</p>
                                                <small className="text-muted d-block mt-2" style={{ fontSize: "0.75rem" }}><i className="bi bi-clock me-1"></i> Submitted: {c.timestamp}</small>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}
