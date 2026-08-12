import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function AdminEventGalleries() {
    const { event_id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [gallerySets, setGallerySets] = useState([]);

    const [setTitle, setSetTitle] = useState('');
    const [files, setFiles] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);

    const loadData = () => {
        axiosInstance.get(`/api/events/admin-galleries/${event_id}/`)
            .then(res => {
                setEvent(res.data.event);
                setGallerySets(res.data.gallery_sets || []);
            })
            .catch(err => {
                setError(err.response?.data?.error || "Error analyzing Event arrays.");
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadData();
    }, [event_id]);

    const handleUpload = (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);

        if (!files || files.length === 0) {
            setError("You must select at least one physical file cluster to deploy.");
            return;
        }

        const formData = new FormData();
        formData.append('set_title', setTitle);
        for (let i = 0; i < files.length; i++) {
            formData.append('images', files[i]);
        }

        setSubmitting(true);
        axiosInstance.post(`/api/events/admin-galleries/${event_id}/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
            .then(res => {
                setSuccessMessage("Gallery Matrix Bounded!");
                setSetTitle('');
                e.target.reset(); // clear file input
                setFiles(null);
                loadData(); // Re-fetch physically grouped arrays
            })
            .catch(err => {
                setError(err.response?.data?.error || "Upload pipeline failure. Retry transmission.");
            })
            .finally(() => setSubmitting(false));
    };

    if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary" role="status"></div></div>;

    if (!event) return (
        <div className="container py-5 text-center mt-5 animate__animated animate__fadeIn">
            <i className="bi bi-x-octagon text-danger" style={{ fontSize: '4rem' }}></i>
            <h4 className="fw-bold mt-4">Invalid Tracking Protocol</h4>
            <Link to="/dashboard" className="btn btn-outline-secondary mt-3">Return to Headquarters</Link>
        </div>
    );

    return (
        <div className="container py-4 animate__animated animate__fadeIn">

            {/* Header Block mapping admin_event_galleries.html exactly */}
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <div>
                    <h4 className="fw-bold mb-0 text-dark">
                        <i className="bi bi-images text-primary me-2"></i> Event Depository: {event.title}
                    </h4>
                </div>
                {/* Notice: since the html redirects to admin_create_event, I'm mapping it relative via React Navigate */}
                <button onClick={() => navigate(-1)} className="btn btn-outline-secondary btn-sm rounded-pill fw-medium px-4">
                    <i className="bi bi-chevron-left me-1"></i> Back to Events
                </button>
            </div>

            {error && <div className="alert alert-danger fw-bold"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
            {successMessage && <div className="alert alert-success fw-bold"><i className="bi bi-check-circle-fill me-2"></i>{successMessage}</div>}

            {/* Active Sets List */}
            <div className="row mb-5">
                <div className="col-12">
                    <h5 className="fw-bold text-secondary mb-3">Locked Gallery Sets</h5>

                    {gallerySets.length > 0 ? (
                        <div className="row g-3">
                            {gallerySets.map((gset, idx) => (
                                <div key={idx} className="col-md-4">
                                    <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                                        <div className="card-body">
                                            <h6 className="fw-bold text-dark">{gset.title}</h6>
                                            <p className="text-muted small mb-0">
                                                <i className="bi bi-images me-1"></i> {gset.count} Encrypted Images
                                            </p>
                                            <small className="text-secondary d-block mt-2">{gset.created_at}</small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-light rounded p-4 text-center border" style={{ borderStyle: 'dashed !important' }}>
                            <p className="text-muted mb-0 small"><i className="bi bi-wind me-1"></i> No gallery matrices linked to this event yet.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Upload Engine */}
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="card-header bg-white border-bottom p-4">
                    <h5 className="mb-0 fw-bold text-dark"><i className="bi bi-cloud-arrow-up-fill text-primary me-2"></i> Deploy New Gallery Set</h5>
                </div>
                <div className="card-body p-4 p-md-5 bg-white">
                    <form onSubmit={handleUpload}>
                        <div className="row g-4">
                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Set Identifier (Optional)</label>
                                <input type="text" className="form-control bg-light" placeholder="e.g., 'Day 1: Opening Ceremony'"
                                    value={setTitle} onChange={(e) => setSetTitle(e.target.value)} />
                            </div>
                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Image Array Upload</label>
                                <input type="file" className="form-control form-control-lg bg-light" accept="image/*" multiple required
                                    onChange={(e) => setFiles(e.target.files)} />
                                <small className="text-muted"><i className="bi bi-info-circle me-1"></i>You can select multiple raw images simultaneously using CTRL/CMD.</small>
                            </div>
                            <div className="col-12 mt-4 text-end">
                                <button type="submit" className="btn btn-primary rounded-pill px-5 fw-medium shadow-sm" disabled={submitting}>
                                    {submitting ? (
                                        <><div className="spinner-border spinner-border-sm me-2" role="status"></div> Uploading Files...</>
                                    ) : (
                                        <><i className="bi bi-link-45deg me-2"></i> Bind Matrix Set</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

        </div>
    );
}
