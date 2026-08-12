import React, { useState, useRef, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { useNavigate } from 'react-router-dom';

export default function AdminCreateNotice() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState(null);
    const spotlightRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        notice_type: 'academic',
        message: '',
        audience_type: 'all',
        target_sy: 'SY1',
        target_division: ''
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
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const themeConfig = {
        academic: '13, 110, 253', // blue
        general: '25, 135, 84',  // green
        circular: '220, 53, 69', // red
    };

    const currentRgb = themeConfig[formData.notice_type];

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError(null); setSuccess(null);

        const payload = new FormData();
        Object.keys(formData).forEach(key => payload.append(key, formData[key]));

        try {
            const res = await axiosInstance.post('/api/dashboard/admin-create-notice/', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess(res.data.message);
            window.scrollTo(0, 0);
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Fatal execution trace error broadcasting notice!");
            window.scrollTo(0, 0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid px-0 position-relative py-5 animate__animated animate__fadeIn" style={{ minHeight: "85vh", zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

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
                        linear-gradient(145deg, rgba(255, 255, 255, 0.65), rgba(206, 218, 231, 0.3)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.7) 0%, rgba(var(--theme-rgb), 0.35) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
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
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb), 0.07), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.25s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before {
                    opacity: 1;
                }
                .cdse-glass-notice > * { z-index: 1; position: relative; }

                /* Audience Radio Hover Animations */
                .aud-radio-wrapper {
                    position: relative;
                    padding: 0.5rem 1rem;
                    border-radius: 50px;
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid transparent;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                }
                .aud-radio-wrapper:hover {
                    background: rgba(var(--aud-rgb), 0.05);
                    border: 1px solid rgba(var(--aud-rgb), 0.15);
                    box-shadow: 0 0 10px rgba(var(--aud-rgb), 0.1), inset 0 0 10px rgba(255,255,255,0.7);
                    transform: scale(1.02);
                }
                .aud-radio-wrapper:hover .form-check-input {
                    border-color: rgba(var(--aud-rgb), 0.5);
                    box-shadow: 0 0 5px rgba(var(--aud-rgb), 0.2);
                }
                .aud-radio-wrapper.active {
                    background: rgba(var(--aud-rgb), 0.08);
                    border: 1px solid rgba(var(--aud-rgb), 0.25);
                    box-shadow: 0 0 8px rgba(var(--aud-rgb), 0.1);
                }
                
                /* High contrast input styling */
                .master-input {
                    background: rgba(255,255,255,0.7) !important;
                    backdrop-filter: blur(5px);
                    border: 1px solid rgba(var(--theme-rgb), 0.2) !important;
                    transition: all 0.2s ease;
                    color: #1e293b !important;
                    font-weight: 500;
                }
                .master-input:focus {
                    background: rgba(255,255,255,1) !important;
                    border-color: rgba(var(--theme-rgb), 0.8) !important;
                    box-shadow: 0 0 0 4px rgba(var(--theme-rgb), 0.15) !important;
                }
            `}} />

            <div className="row mb-4 px-lg-4 justify-content-center position-relative" style={{ zIndex: 1 }}>
                <div className="col-md-9 col-lg-7">
                    <h3 className="fw-bold mb-4 d-flex align-items-center text-dark" style={{ letterSpacing: "-0.5px" }}>
                        <i className="bi bi-megaphone-fill me-3 fs-2" style={{ color: "rgba(" + currentRgb + ", 1)", transition: "color 0.3s ease" }}></i>
                        Broadcast Notice Master
                    </h3>

                    {error && <div className="alert alert-danger fw-bold shadow-sm border-0"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}
                    {success && <div className="alert alert-success fw-bold shadow-sm border-0"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

                    <div className="cdse-glass-notice" style={{ '--theme-rgb': currentRgb }}>
                        <div className="card-body p-4 p-md-5">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-4 position-relative">
                                    <label className="form-label fw-bold text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Notice Title <span className="text-danger">*</span></label>
                                    <input type="text" name="title" className="form-control form-control-lg master-input rounded-3 shadow-sm"
                                        placeholder="E.g. Final Schedule Updates" required value={formData.title} onChange={handleInputChange} />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-bold text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Logotype / Category <span className="text-danger">*</span></label>
                                    <select name="notice_type" className="form-select master-input rounded-3 shadow-sm"
                                        style={{ height: "3rem", fontSize: "1rem" }} required value={formData.notice_type} onChange={handleInputChange}>
                                        <option value="academic">Academic Notice - System Blue</option>
                                        <option value="general">General Notice - Standard Green</option>
                                        <option value="circular">Circular Document - Alert Red</option>
                                    </select>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-bold text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Full Message Payload <span className="text-danger">*</span></label>
                                    <textarea name="message" className="form-control master-input rounded-3 shadow-sm" rows="6"
                                        placeholder="Type the full detailed notification here..." required value={formData.message} onChange={handleInputChange}></textarea>
                                </div>

                                <div className="mb-5 rounded-4 p-4 shadow-sm" style={{ background: "rgba(255,255,255,0.4)", border: "1px solid rgba(" + currentRgb + ", 0.15)" }}>
                                    <label className="form-label fw-bold text-dark mb-3 fs-6">Target Audience Selection <small
                                        className="text-muted fw-normal ms-1">(Who has authorization to read this?)</small></label>

                                    <div className="d-flex gap-3 mb-4 flex-wrap">
                                        <label className={"aud-radio-wrapper " + (formData.audience_type === 'all' ? 'active' : '')} style={{ '--aud-rgb': '13, 110, 253' }}>
                                            <input className="form-check-input me-2 mt-0" type="radio" name="audience_type"
                                                value="all" checked={formData.audience_type === 'all'} onChange={handleInputChange} style={{ cursor: "pointer" }} />
                                            <span className="fw-bold" style={{ color: '#0d6efd' }}><i className="bi bi-globe me-1"></i> All Students</span>
                                        </label>

                                        <label className={"aud-radio-wrapper " + (formData.audience_type === 'sy' ? 'active' : '')} style={{ '--aud-rgb': '255, 193, 7' /* bs-warning */ }}>
                                            <input className="form-check-input me-2 mt-0" type="radio" name="audience_type"
                                                value="sy" checked={formData.audience_type === 'sy'} onChange={handleInputChange} style={{ cursor: "pointer" }} />
                                            <span className="fw-bold" style={{ color: '#d39e00' }}><i className="bi bi-layers-half me-1"></i> Specific Year (SY)</span>
                                        </label>

                                        <label className={"aud-radio-wrapper " + (formData.audience_type === 'division' ? 'active' : '')} style={{ '--aud-rgb': '25, 135, 84' /* bs-success */ }}>
                                            <input className="form-check-input me-2 mt-0" type="radio" name="audience_type"
                                                value="division" checked={formData.audience_type === 'division'} onChange={handleInputChange} style={{ cursor: "pointer" }} />
                                            <span className="fw-bold" style={{ color: '#198754' }}><i className="bi bi-people-fill me-1"></i> Specific Division</span>
                                        </label>
                                    </div>

                                    {/* Dynamic SY Dropdown */}
                                    {formData.audience_type === 'sy' && (
                                        <div className="animate__animated animate__zoomIn animate__faster mt-3 p-3 bg-white bg-opacity-75 rounded-3 border">
                                            <label className="form-label fw-bold text-muted small text-uppercase">Select Authorized Academic Year <span className="text-danger">*</span></label>
                                            <select name="target_sy" className="form-select border-0 shadow-sm bg-white fw-medium" value={formData.target_sy} onChange={handleInputChange}>
                                                <option value="SY1">First Year Base (SY1)</option>
                                                <option value="SY2">Second Year Logic (SY2)</option>
                                                <option value="SY3">Third Year Advanced (SY3)</option>
                                                <option value="SY4">Fourth Year Master (SY4)</option>
                                            </select>
                                        </div>
                                    )}

                                    {/* Dynamic Division Input */}
                                    {formData.audience_type === 'division' && (
                                        <div className="animate__animated animate__zoomIn animate__faster mt-3 p-3 bg-white bg-opacity-75 rounded-3 border">
                                            <label className="form-label fw-bold text-muted small text-uppercase">Division Authority Code <span className="text-danger">*</span></label>
                                            <input type="text" name="target_division"
                                                className="form-control border-0 shadow-sm bg-white font-monospace text-uppercase fw-bold text-primary"
                                                placeholder="e.g. A4, B2, C9" required={formData.audience_type === 'division'} value={formData.target_division} onChange={handleInputChange} />
                                            <small className="text-danger mt-2 d-block fw-bold"><i className="bi bi-shield-lock-fill me-1"></i> Ensure precise division format (A1 through D9) or it fails.</small>
                                        </div>
                                    )}
                                </div>

                                <div className="text-end mt-2">
                                    <button type="submit" className="btn btn-lg rounded-pill px-5 fw-bold shadow transition-all"
                                        disabled={loading}
                                        style={{
                                            backgroundColor: "rgba(" + currentRgb + ", 1)",
                                            color: "white",
                                            transform: loading ? 'scale(0.95)' : 'scale(1)',
                                            border: "none",
                                            boxShadow: "0 4px 10px rgba(" + currentRgb + ", 0.25)"
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 15px rgba(" + currentRgb + ", 0.3)"; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 10px rgba(" + currentRgb + ", 0.25)"; }}
                                    >
                                        {loading ? <div className="spinner-border spinner-border-sm me-2"></div> : "Deploy Notice Payload "}
                                        {!loading && <i className="bi bi-send-fill ms-2"></i>}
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
