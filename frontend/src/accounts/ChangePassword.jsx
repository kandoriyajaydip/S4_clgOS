import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function ChangePassword() {
    const [formData, setFormData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [status, setStatus] = useState({ type: '', msg: '' });
    const [loading, setLoading] = useState(false);

    const spotlightRef = useRef(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.feature-card, .btn-primary').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.new_password !== formData.confirm_password) {
            setStatus({ type: 'danger', msg: 'New passwords do not match' });
            return;
        }

        setStatus({ type: '', msg: '' });
        setLoading(true);

        try {
            const response = await axiosInstance.post('/api/change_password/', {
                old_password: formData.current_password,
                new_password: formData.new_password
            });
            setStatus({ type: 'success', msg: response.data.message || 'Password successfully updated' });
            setFormData({ current_password: '', new_password: '', confirm_password: '' });
        } catch (error) {
            setStatus({
                type: 'danger',
                msg: error.response?.data?.error || 'Failed to update password. Please check your current password.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid position-relative cdse-p-3 cdse-animate-fade" style={{ minHeight: "85vh" }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <style>{`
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
                .feature-card {
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.7) 0%, rgba(109, 140, 190, 0.15) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.9),
                        inset 0 -1px 3px rgba(109, 140, 190, 0.1),
                        0 8px 30px rgba(109, 140, 190, 0.05) !important;
                    transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .feature-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.01);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 16px 40px rgba(109, 140, 190, 0.15) !important;
                    transform: translateY(-2px);
                }
                .feature-card::before, .btn-primary::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 40, 80, 0.25), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .feature-card:hover::before, .btn-primary:hover::before {
                    opacity: 1;
                }
                .feature-card > *, .btn-primary > * { z-index: 1; position: relative; }
                .form-control, .input-group-text {
                    transition: all 0.15s ease;
                    border-color: rgba(109, 140, 190, 0.2) !important;
                    position: relative;
                    z-index: 2;
                }
                .input-group:hover .form-control, .input-group:hover .input-group-text {
                    background-color: #ffffff !important;
                    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(109, 140, 190, 0.08);
                }
            `}</style>

            <div className="row justify-content-center pt-md-5 mt-md-4" style={{ zIndex: 1, position: "relative" }}>
                <div className="col-md-8 col-lg-5">
                    <div className="card feature-card border-0 p-4 p-md-5">
                        <div className="text-center mb-5">
                            <i className="bi bi-shield-lock text-primary fs-1 mb-2 d-inline-block"></i>
                            <h3 className="fw-bold text-dark">Change Password</h3>
                            <p className="text-secondary small">Update your account security credentials</p>
                        </div>

                        {status.msg && (
                            <div className={`alert alert-${status.type} shadow-sm border-0`} role="alert">
                                {status.type === 'success' ? <i className="bi bi-check-circle-fill me-2"></i> : <i className="bi bi-exclamation-triangle-fill me-2"></i>}
                                {status.msg}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="form-label fw-bold text-dark" style={{ fontSize: "0.95rem" }}>Current Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted border-end-0">
                                        <i className="bi bi-key"></i>
                                    </span>
                                    <input
                                        type="password"
                                        name="current_password"
                                        className="form-control bg-light border-start-0"
                                        value={formData.current_password}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter current password"
                                    />
                                </div>
                                <div className="text-end mt-2">
                                    <Link to="/forgot-password" className="small text-decoration-none fw-semibold transition-colors" style={{ color: "#1e40af" }}>
                                        Forgot current password?
                                    </Link>
                                </div>
                            </div>

                            <hr className="my-4" style={{ opacity: 0.1 }} />

                            <div className="mb-4">
                                <label className="form-label fw-bold text-dark" style={{ fontSize: "0.95rem" }}>New Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted border-end-0">
                                        <i className="bi bi-shield-check"></i>
                                    </span>
                                    <input
                                        type="password"
                                        name="new_password"
                                        className="form-control bg-light border-start-0"
                                        value={formData.new_password}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter new password"
                                    />
                                </div>
                                <div className="form-text small mt-2 opacity-75 fw-medium">
                                    Password must be at least 8 characters long and include numbers and special characters.
                                </div>
                            </div>

                            <div className="mb-5">
                                <label className="form-label fw-bold text-dark" style={{ fontSize: "0.95rem" }}>Confirm New Password</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted border-end-0">
                                        <i className="bi bi-shield-lock-fill"></i>
                                    </span>
                                    <input
                                        type="password"
                                        name="confirm_password"
                                        className="form-control bg-light border-start-0"
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                        required
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>

                            <button type="submit" disabled={loading} className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm transition-colors position-relative overflow-hidden">
                                {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-check2-circle me-2"></i>}
                                <span>Update Password</span>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
