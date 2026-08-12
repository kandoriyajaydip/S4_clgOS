import React, { useState } from 'react';
import axiosInstance from '../axiosInstance';
import { useNavigate } from 'react-router-dom';

export default function AdminCreateProject() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        group_size: 3,
        allow_remainder: true,
        project_types: '',
        track_gender_diversity: true,
        track_region_diversity: true,
        deadline: '',
        rules_note: ''
    });

    const [targets, setTargets] = useState([]);

    const handleInputChange = (e) => {
        const target = e.target;
        const value = target.type === 'checkbox' ? target.checked : target.value;
        setFormData({ ...formData, [target.name]: value });
    };

    const handleMultipleSelect = (e) => {
        const options = e.target.options;
        const selected = [];
        for (let i = 0; i < options.length; i++) {
            if (options[i].selected) {
                selected.push(options[i].value);
            }
        }
        setTargets(selected);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError(null); setSuccess(null);

        const payload = new FormData();
        Object.keys(formData).forEach(key => payload.append(key, formData[key]));

        targets.forEach(t => payload.append('targets', t)); // Allows getlist() tracking on Django side

        try {
            const res = await axiosInstance.post('/api/projects/admin-create-config/', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess(res.data.message);
            window.scrollTo(0, 0);
            setTimeout(() => navigate('/projects/admin'), 2500);
        } catch (err) {
            setError(err.response?.data?.error || "Fatal execution trace error injecting matrix!");
            window.scrollTo(0, 0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid px-0 animate__animated animate__fadeIn">
            <div className="row justify-content-center mb-4 mt-2 px-lg-4">
                <div className="col-12 col-xl-10">

                    <div className="card shadow-sm border-0 rounded-4">
                        <div className="card-header bg-white border-bottom p-4">
                            <h4 className="mb-0 fw-bold d-flex align-items-center">
                                <i className="bi bi-diagram-3-fill text-primary me-2"></i> Configure Project Framework
                            </h4>
                            <p className="text-muted mb-0 mt-2 small">Deploy mathematical remainder algorithms and strict diversity constraints across absolute classroom matrices natively.</p>
                        </div>

                        <div className="card-body p-4 p-md-5">
                            {error && <div className="alert alert-danger fw-bold"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
                            {success && <div className="alert alert-success fw-bold"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

                            <form onSubmit={handleSubmit}>
                                {/* Section 1: Audience & Core Matrix */}
                                <h6 className="fw-bold text-primary mb-4 text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>1. Base Matrix & Limitations</h6>

                                <div className="row g-4 mb-5">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Target Audience</label>
                                        <select className="form-select" name="targets" multiple required size="5" value={targets} onChange={handleMultipleSelect}>
                                            <option value="ALL">All Students (Entire University)</option>
                                            <option value="SY1">First Year (SY1)</option>
                                            <option value="SY2">Second Year (SY2)</option>
                                            <option value="SY3">Third Year (SY3)</option>
                                            <option value="SY4">Fourth Year (SY4)</option>
                                        </select>
                                        <div className="form-text mt-2"><i className="bi bi-info-circle me-1"></i>Hold <code>Ctrl</code> (Windows) or <code>Command</code> (Mac) to select multiple target cohorts mathematically.</div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold">Group Size (Members)</label>
                                            <input type="number" name="group_size" className="form-control" min="1" max="10" required value={formData.group_size} onChange={handleInputChange} />
                                        </div>
                                        <div className="form-check form-switch p-3 bg-light rounded border border-secondary border-opacity-25 mt-3 d-flex align-items-center cursor-pointer">
                                            <input className="form-check-input ms-0 me-3 shadow-none mt-0" type="checkbox" name="allow_remainder" id="allow_remainder" checked={formData.allow_remainder} onChange={handleInputChange} style={{ width: '2.5rem', height: '1.25rem' }} />
                                            <div>
                                                <label className="form-check-label fw-medium ms-1" htmlFor="allow_remainder">Allow Mathematical Remainder</label>
                                                <div className="form-text text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                                    If division <span className="fw-bold text-dark">B3</span> has 35 students and size is 3, the engine will strictly allow <b>11 groups of 3</b> and exactly <b>1 dynamic group of 2</b> if toggled ON.
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Architecture & Diversity */}
                                <h6 className="fw-bold text-primary mb-4 text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>2. Structural Restrictions</h6>

                                <div className="row g-4 mb-5">
                                    <div className="col-md-12">
                                        <label className="form-label fw-semibold">Project Types Array <span className="text-danger">*</span></label>
                                        <input type="text" name="project_types" className="form-control" placeholder="Major, Minor, Capstone, Mini-Project" required value={formData.project_types} onChange={handleInputChange} />
                                        <div className="form-text"><i className="bi bi-tags ms-1 me-1"></i>Separate distinct project constraints via commas. Students will select precisely from this dropdown matrix.</div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="form-check p-3 border rounded h-100 bg-white">
                                            <input className="form-check-input ms-1 mt-2" type="checkbox" name="track_gender_diversity" id="track_gender_diversity" checked={formData.track_gender_diversity} onChange={handleInputChange} />
                                            <label className="form-check-label ms-3 w-100 cursor-pointer" htmlFor="track_gender_diversity">
                                                <span className="fw-semibold text-dark d-block">Track Gender Diversity</span>
                                                <small className="text-muted d-block mt-1">Calculates male/female ratio algorithms scanning explicitly into innate `MasterStudent` definitions.</small>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="form-check p-3 border rounded h-100 bg-white">
                                            <input className="form-check-input ms-1 mt-2" type="checkbox" name="track_region_diversity" id="track_region_diversity" checked={formData.track_region_diversity} onChange={handleInputChange} />
                                            <label className="form-check-label ms-3 w-100 cursor-pointer" htmlFor="track_region_diversity">
                                                <span className="fw-semibold text-dark d-block">Track Regional Diversity</span>
                                                <small className="text-muted d-block mt-1">Evaluates cross-origin coordinates tracking diverse city matrices natively within the cohort.</small>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 3: Submissions */}
                                <h6 className="fw-bold text-primary mb-4 text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>3. Deployment Rules</h6>

                                <div className="row g-4 mb-4">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Global Deadline Constraint <span className="text-danger">*</span></label>
                                        <input type="datetime-local" name="deadline" className="form-control bg-light" required value={formData.deadline} onChange={handleInputChange} />
                                        <div className="form-text"><i className="bi bi-clock-history ms-1 me-1"></i>Remaining students will receive fully automated System Alerts exactly 48 hours prior.</div>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Architectural Guidelines / Notes</label>
                                        <textarea name="rules_note" className="form-control bg-light" rows="3" placeholder="Define any explicit physical rules or grading rubrics here..." value={formData.rules_note} onChange={handleInputChange}></textarea>
                                    </div>
                                </div>

                                <hr className="my-5 opacity-25" />

                                <div className="d-flex justify-content-end align-items-center border-top pt-4">
                                    <button type="button" onClick={() => navigate('/projects/admin')} className="btn btn-light fw-medium me-3 border px-4">Cancel</button>
                                    <button type="submit" className="btn btn-primary fw-medium px-4 px-md-5 rounded-pill shadow-sm" disabled={loading}>
                                        {loading ? <div className="spinner-border spinner-border-sm me-2"></div> : <i className="bi bi-rocket-takeoff-fill me-2"></i>}
                                        Deploy Matrix
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
