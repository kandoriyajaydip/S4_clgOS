import React, { useState } from 'react';
import axiosInstance from '../axiosInstance';
import { useNavigate } from 'react-router-dom';

export default function AdminCreateEvent() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        registration_link: '',
        event_start_date: '',
        audition_date: '',
        submission_start_date: '',
        submission_end_date: '',
        has_certificate: false
    });

    const [files, setFiles] = useState({
        info_pdf: null,
        certificate_template: null,
        gallery_images: []
    });

    const handleInputChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleFileChange = (e) => {
        if (e.target.name === 'gallery_images') {
            setFiles({ ...files, gallery_images: e.target.files });
        } else {
            setFiles({ ...files, [e.target.name]: e.target.files[0] });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        // Map into Multipart DOM Payload explicitly for binary streaming
        const payload = new FormData();
        Object.keys(formData).forEach(key => payload.append(key, formData[key]));

        if (files.info_pdf) payload.append('info_pdf', files.info_pdf);
        if (formData.has_certificate && files.certificate_template) {
            payload.append('certificate_template', files.certificate_template);
        }

        for (let i = 0; i < files.gallery_images.length; i++) {
            payload.append('gallery_images', files.gallery_images[i]);
        }

        try {
            const res = await axiosInstance.post('/api/events/create/', payload, {
                headers: { 'Content-Type': 'multipart/form-data' } // explicitly bind boundary parsing
            });
            setSuccess(res.data.message);
            window.scrollTo(0, 0);
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Fatal execution trace error injecting data!");
            window.scrollTo(0, 0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid px-0 animate__animated animate__fadeIn">
            <div className="row mb-4 mt-2 px-lg-4">
                <div className="col-12">
                    <div className="d-flex align-items-center mb-4 pb-2 border-bottom">
                        <i className="bi bi-calendar2-star-fill text-success fs-3 me-3"></i>
                        <h4 className="fw-bold mb-0 text-dark">Broadcast Global Event</h4>
                    </div>
                </div>
            </div>

            <div className="row px-lg-4">
                <div className="col-lg-10 col-xl-8">
                    {error && <div className="alert alert-danger fw-bold"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
                    {success && <div className="alert alert-success fw-bold"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

                    <form onSubmit={handleSubmit} className="bg-white p-4 p-md-5 rounded-4 shadow-sm border-0 position-relative overflow-hidden">
                        <div className="position-absolute top-0 start-0 w-100" style={{ height: "4px", backgroundColor: "#198754" }}></div>

                        <h5 className="fw-bold text-dark mb-4 border-bottom pb-2">Core Identity</h5>
                        <div className="row g-4 mb-5">
                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Event Title <span className="text-danger">*</span></label>
                                <input type="text" name="title" className="form-control form-control-lg bg-light"
                                    placeholder="e.g., HackOS Innovation Summit" required value={formData.title} onChange={handleInputChange} />
                            </div>

                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Detailed Description <span className="text-danger">*</span></label>
                                <textarea name="description" className="form-control bg-light" rows="5"
                                    placeholder="Describe the event... Allows basic HTML (<b>bold</b>)." required value={formData.description} onChange={handleInputChange}></textarea>
                                <small className="text-muted"><i class="bi bi-info-circle me-1"></i>You can securely use HTML tags like
                                    <code>&lt;b&gt;</code> for bolder/attractive text!</small>
                            </div>

                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Information Brochure (Optional)</label>
                                <input type="file" name="info_pdf" className="form-control bg-light" accept=".pdf" onChange={handleFileChange} />
                                <small className="text-muted">Attach a global PDF document detailing schedules.</small>
                            </div>

                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">External Registration Link (Optional)</label>
                                <input type="url" name="registration_link" className="form-control bg-light"
                                    placeholder="https://forms.google.com/..." value={formData.registration_link} onChange={handleInputChange} />
                            </div>
                        </div>

                        <h5 className="fw-bold text-dark mb-4 border-bottom pb-2">Temporal Coordinates (Dates)</h5>
                        <div className="row g-4 mb-5">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold text-secondary">Event Start Date <span className="text-danger">*</span></label>
                                <input type="date" name="event_start_date" className="form-control bg-light" required value={formData.event_start_date} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold text-secondary">Audition Date (Optional)</label>
                                <input type="date" name="audition_date" className="form-control bg-light" value={formData.audition_date} onChange={handleInputChange} />
                                <small className="text-muted">Leave completely empty if auditions are skipped.</small>
                            </div>
                            <div class="col-md-6">
                                <label className="form-label fw-semibold text-secondary">Submission Start Date <span className="text-danger">*</span></label>
                                <input type="date" name="submission_start_date" className="form-control bg-light" required value={formData.submission_start_date} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold text-secondary">Submission End Date <span className="text-danger">*</span></label>
                                <input type="date" name="submission_end_date" className="form-control bg-light" required value={formData.submission_end_date} onChange={handleInputChange} />
                            </div>
                        </div>

                        <h5 className="fw-bold text-dark mb-4 border-bottom pb-2">Academic Validation (Certificates)</h5>
                        <div className="row g-4 mb-5">
                            <div className="col-md-12">
                                <div className="form-check form-switch mb-3 bg-light p-3 rounded-3 border d-flex align-items-center cursor-pointer">
                                    <div style={{ transform: "scale(1.2)" }}>
                                        <input className="form-check-input ms-0 me-3 mt-0 shadow-none" type="checkbox" role="switch" id="hasCertificate"
                                            name="has_certificate" checked={formData.has_certificate} onChange={handleInputChange} />
                                    </div>
                                    <label className="form-check-label fw-bold text-dark h5 mb-0" htmlFor="hasCertificate">Authorize Certificates
                                        (Hackathon/Innovation)</label>
                                </div>
                            </div>
                            {formData.has_certificate && (
                                <div className="col-md-12 animate__animated animate__fadeInDown">
                                    <label className="form-label fw-semibold text-secondary">Certificate Base Template <span className="text-danger">*</span></label>
                                    <input type="file" name="certificate_template" className="form-control bg-light border-warning border-2" accept=".pdf,.png,.jpg" onChange={handleFileChange} required={formData.has_certificate} />
                                    <small className="text-muted">Attach the raw .pdf or .png master certificate template.</small>
                                </div>
                            )}
                        </div>

                        <h5 className="fw-bold text-dark mb-4 border-bottom pb-2">Event Media Gallery (Optional)</h5>
                        <div className="row g-4 mb-5">
                            <div className="col-md-12">
                                <label className="form-label fw-semibold text-secondary">Inject Photo Arrays (.jpg, .png)</label>
                                <input type="file" name="gallery_images" className="form-control bg-light py-3 border-2"
                                    style={{ borderStyle: "dashed" }} accept="image/*" multiple onChange={handleFileChange} />
                                <small className="text-muted"><i class="bi bi-images text-primary me-1 mt-2 d-inline-block"></i>You can
                                    seamlessly bundle multiple photos to initialize the Global Highlights stack natively during
                                    broadcast!</small>
                            </div>
                        </div>

                        <div className="d-flex justify-content-end align-items-center gap-3 pt-3 border-top mt-4">
                            <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-light border px-4 shadow-sm fw-medium">Cancel</button>
                            <button type="submit" className="btn btn-success px-5 rounded-pill shadow-sm fw-medium" disabled={loading}>
                                {loading ? <div className="spinner-border spinner-border-sm me-2"></div> : <i className="bi bi-hdd-network-fill me-2"></i>}
                                Formulate Event
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
