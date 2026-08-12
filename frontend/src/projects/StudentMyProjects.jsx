import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { Link, useNavigate } from 'react-router-dom';

export default function StudentMyProjects() {
    const navigate = useNavigate();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Modal state for rejection logic
    const [rejectRequest, setRejectRequest] = useState(null);
    const [rejectReason, setRejectReason] = useState('');

    useEffect(() => {
        fetchMyGroups();
    }, []);

    const fetchMyGroups = () => {
        setLoading(true);
        axiosInstance.get('/api/projects/my-groups/')
            .then(res => setGroups(res.data.groups || []))
            .catch(err => {
                setError("Unable to sync Matrix allocations from server.");
                console.error(err);
            })
            .finally(() => setLoading(false));
    };

    const handleAccept = (reqId) => {
        if (!window.confirm('Accept this identity into your matrix?')) return;

        setError(null); setSuccess(null);
        axiosInstance.post('/api/projects/handle-request/', {
            request_id: reqId,
            action: 'ACCEPT'
        }).then(res => {
            setSuccess("Identity securely added to your Active Matrix!");
            fetchMyGroups(); // Reload to reflect layout states
        }).catch(err => {
            setError(err.response?.data?.error || "Error processing system request.");
        });
    };

    const handleReject = (e) => {
        e.preventDefault();
        if (!rejectRequest) return;

        setError(null); setSuccess(null);
        axiosInstance.post('/api/projects/handle-request/', {
            request_id: rejectRequest.id,
            action: 'REJECT',
            reject_reason: rejectReason
        }).then(res => {
            setSuccess(`Identity (${rejectRequest.student.student_name}) successfully severed from matrix.`);
            setRejectRequest(null);
            setRejectReason('');
            fetchMyGroups();
        }).catch(err => {
            setError(err.response?.data?.error || "Error processing system request.");
        });
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5 mt-5">
                <div className="spinner-border text-primary" role="status"></div>
            </div>
        );
    }

    return (
        <div className="container py-4 animate__animated animate__fadeIn">
            {error && <div className="alert alert-danger fw-bold shadow-sm mb-4"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
            {success && <div className="alert alert-success fw-bold shadow-sm mb-4"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

            <div className="d-flex align-items-center mb-4 pb-2 border-bottom">
                <i className="bi bi-hdd-stack text-primary fs-4 me-2"></i>
                <h4 className="fw-bold mb-0 text-dark">My Active Projects</h4>
            </div>

            {groups.length > 0 ? (
                groups.map((grp, idx) => (
                    <div key={idx} className="card shadow-sm border-0 rounded-4 mb-4">
                        <div className="card-header bg-white border-bottom p-3">
                            <h5 className="mb-0 fw-bold">
                                <span>{grp.title}</span>
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <span className="badge bg-primary px-3 py-2 fs-6">
                                        <span>{grp.project_type}</span>
                                    </span>
                                </div>
                                <div className="col-md-6 text-md-end mb-3">
                                    <small className="text-muted">
                                        <i className="bi bi-calendar-event me-1"></i>
                                        <span>Bound on </span>
                                        <span className="fw-bold">
                                            <span>{new Date(grp.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        </span>
                                    </small>
                                </div>
                            </div>

                            <h6 className="fw-bold text-muted text-uppercase mb-3 mt-2" style={{ fontSize: '0.8rem' }}>Current Vectors</h6>

                            <div className="d-flex flex-wrap gap-2">
                                {grp.members.map((member, mIdx) => (
                                    <div key={mIdx} className="border rounded p-2 bg-light d-flex align-items-center">
                                        <i className="bi bi-person-fill text-secondary me-2"></i>
                                        <div>
                                            <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>
                                                <span>{member.name || member.student_name}</span>
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                <span>{member.enrollment || member.enrollment_number}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {grp.status === 'draft' && (
                                <>
                                    <hr className="my-4" />
                                    <h6 className="fw-bold text-dark mb-3"><i className="bi bi-inbox-fill text-primary me-2"></i>Inbound Join Requests</h6>

                                    {grp.inbound_requests && grp.inbound_requests.length > 0 ? (
                                        <div className="list-group">
                                            {grp.inbound_requests.map((req, rIdx) => (
                                                <div key={rIdx} className="list-group-item list-group-item-action p-3 border border-secondary border-opacity-25 bg-white rounded mb-2 shadow-sm">
                                                    <div className="d-flex justify-content-between align-items-start">
                                                        <div>
                                                            <div className="fw-bold text-dark d-flex align-items-center">
                                                                <i className="bi bi-person-fill text-secondary me-2"></i>
                                                                <span>{req.student.student_name}</span>
                                                                <span className="badge bg-secondary ms-2">
                                                                    <span>{req.student.enrollment_number}</span>
                                                                </span>
                                                            </div>
                                                            {req.message && (
                                                                <div className="mt-2 text-dark bg-light p-2 rounded small fst-italic border-start border-3 border-primary">
                                                                    "<span>{req.message}</span>"
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="d-flex flex-column flex-md-row gap-2 mt-2 mt-md-0 ms-3">
                                                            <button
                                                                className="btn btn-sm btn-success rounded-pill w-100 shadow-sm px-3"
                                                                onClick={() => handleAccept(req.id)}
                                                            >
                                                                <i className="bi bi-check-lg me-1"></i>Accept
                                                            </button>
                                                            <button
                                                                className="btn btn-sm btn-outline-danger rounded-pill w-100 shadow-sm px-3"
                                                                onClick={() => setRejectRequest(req)}
                                                            >
                                                                <i className="bi bi-x-lg me-1"></i>Reject
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center bg-light p-4 rounded border border-secondary border-opacity-25" style={{ borderStyle: 'dashed !important' }}>
                                            <i className="bi bi-wind text-muted opacity-25 fs-1"></i>
                                            <p className="text-muted small mt-2 mb-0">No inbound member broadcast signals received yet.</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-5">
                    <i className="bi bi-inbox text-muted opacity-25" style={{ fontSize: '4rem' }}></i>
                    <h5 className="mt-3 text-secondary">No Assigned Matrices</h5>
                    <Link to="/projects/submission" className="btn btn-outline-primary mt-3 rounded-pill px-4">Lock System Vector Now</Link>
                </div>
            )}

            {/* Reject Modal Logic implemented strictly React-safe */}
            {rejectRequest && (
                <>
                    <div className="modal-backdrop fade show"></div>
                    <div className="modal fade show d-block" tabIndex="-1" aria-labelledby="rejectModalLabel" aria-hidden="true" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content rounded-4 border-0 shadow">
                                <div className="modal-header border-bottom">
                                    <h5 className="modal-title fw-bold">
                                        <span>Decline </span>
                                        <span>{rejectRequest.student.student_name}</span>
                                    </h5>
                                    <button type="button" className="btn-close" onClick={() => setRejectRequest(null)} aria-label="Close"></button>
                                </div>
                                <form onSubmit={handleReject}>
                                    <div className="modal-body p-4">
                                        <p className="text-muted small mb-3">Include a friendly reason for declining their request.</p>
                                        <textarea name="reject_reason" className="form-control" rows="3"
                                            placeholder="e.g., 'Sry bro next time may be'" required
                                            value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}></textarea>
                                    </div>
                                    <div className="modal-footer border-top bg-light">
                                        <button type="button" className="btn btn-light border px-4" onClick={() => setRejectRequest(null)}>Cancel</button>
                                        <button type="submit" className="btn btn-danger px-4 shadow-sm rounded-pill">
                                            <i className="bi bi-send-fill me-2"></i> Reject Application
                                        </button>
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
