import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function Signup() {
    const [role, setRole] = useState('student');
    const [formData, setFormData] = useState({
        enrollment_number: '',
        college_email: '',
        username: '',
        email: '',
        password: '',
        confirm_password: ''
    });
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        try {
            const payload = {
                role: role,
                password: formData.password,
                confirm_password: formData.confirm_password,
                ...(role === 'student' ? {
                    enrollment_number: formData.enrollment_number,
                    college_email: formData.college_email
                } : {
                    username: formData.username,
                    email: formData.email
                })
            };

            const response = await axiosInstance.post('/api/register/', payload);
            if (response.data.success) {
                if (response.data.verify_token) {
                    localStorage.setItem('reset_token', response.data.verify_token);
                }
                navigate('/verify-otp');
            }
        } catch (error) {
            if (error.response && error.response.data && error.response.data.error) {
                setErrorMsg(error.response.data.error);
            } else {
                setErrorMsg('Network Error: Could not connect to API.');
            }
        }
    };

    const spotlightRef = useRef(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.feature-card, .btn-primary, .btn-outline-primary').forEach(node => {
                const rect = node.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                const mouseY = e.clientY - rect.top;
                node.style.setProperty('--mouse-x', `${mouseX}px`);
                node.style.setProperty('--mouse-y', `${mouseY}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="cdse-p-3 cdse-animate-fade cdse-bg-app cdse-ecosystem-wrapper auth-wrapper" style={{ minHeight: "100vh", position: "relative", display: "flex", alignItems: "center" }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>
            <style>{`
                /* Global Spatial Spotlight */
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 70%);
                    transition: background 0.1s ease;
                }
                
                /* Auth Form Glass Engine */
                .feature-card {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.6), rgba(206, 218, 231, 0.2)) padding-box,
                                conic-gradient(from 0deg, rgba(255, 255, 255, 0.8) 0%, rgba(109, 140, 190, 0.2) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 18px !important;
                    backdrop-filter: blur(12px) !important;
                    box-shadow: inset 0 1px 3px rgba(255,255,255,0.9), 0 4px 15px rgba(109, 140, 190, 0.05) !important;
                    position: relative;
                    overflow: hidden;
                    transition: transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.15s ease, filter 0.15s ease !important;
                }
                .feature-card:hover { 
                    filter: brightness(1.03) saturate(1.05); 
                    box-shadow: inset 0 2px 4px rgba(255,255,255,1), 0 12px 25px rgba(109, 140, 190, 0.18) !important;
                }
                
                /* Internal Component Radial Tracking */
                .feature-card::before, .btn-primary::before, .btn-outline-primary::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 40, 80, 0.1), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .feature-card:hover::before, .btn-primary:hover::before, .btn-outline-primary:hover::before { opacity: 1; }
                .feature-card > * { position: relative; z-index: 1; }
                
                .btn-primary, .btn-outline-primary { position: relative; overflow: hidden; }
                
                /* Form Control Overrides */
                .form-control, .input-group-text {
                    transition: all 0.15s ease;
                    border-color: rgba(109, 140, 190, 0.2) !important;
                }
                .input-group:hover .form-control, .input-group:hover .input-group-text {
                    background-color: #ffffff !important;
                    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.9), 0 2px 8px rgba(109, 140, 190, 0.08);
                }
                
                .auth-wrapper {
                    --dark-bg: #0f172a;
                    --primary-blue: #1e40af;
                }
                .cdse-bg-app {
                    background: linear-gradient(135deg, #eef2f6 0%, #f6f8fb 100%) !important;
                }
            `}</style>
            <div className="container py-5 position-relative" style={{ zIndex: 1 }}>
                <div className="row justify-content-center">
                    <div className="col-md-7 col-lg-5 col-xl-4">
                        <div className="card feature-card border-0 p-4 shadow-sm mb-4">
                            <div className="text-center mb-4 mt-2">
                                <i className="bi bi-person-plus-fill fs-1" style={{ color: "var(--primary-blue)" }}></i>
                                <h3 className="fw-bold mt-2" style={{ color: "var(--dark-bg)" }}>Create an Account</h3>
                                <p className="text-muted small">Join the ClgOS platform</p>
                            </div>

                            {errorMsg && (
                                <div className="alert alert-danger" role="alert">
                                    {errorMsg}
                                </div>
                            )}

                            <form id="signup-form" onSubmit={handleSignup}>
                                {/* Role Selection */}
                                <div className="mb-4 text-center">
                                    <div className="btn-group w-75" role="group">
                                        <input type="radio" className="btn-check" name="role" id="role-student" value="student" checked={role === 'student'} onChange={() => setRole('student')} />
                                        <label className="btn btn-outline-primary fw-medium" htmlFor="role-student">Student</label>

                                        <input type="radio" className="btn-check" name="role" id="role-visitor" value="visitor" checked={role === 'visitor'} onChange={() => setRole('visitor')} />
                                        <label className="btn btn-outline-primary fw-medium" htmlFor="role-visitor">Visitor</label>
                                    </div>
                                </div>

                                <div id="dynamic-signup-fields">
                                    {role === 'student' ? (
                                        <>
                                            <div className="mb-3">
                                                <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Enrollment Number</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-person-badge"></i></span>
                                                    <input type="text" name="enrollment_number" className="form-control bg-light border-start-0" placeholder="e.g. 19001011001" required value={formData.enrollment_number} onChange={handleChange} />
                                                </div>
                                            </div>
                                            <div className="mb-3">
                                                <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>College Email</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-envelope"></i></span>
                                                    <input type="email" name="college_email" className="form-control bg-light border-start-0" placeholder="student@clgos.edu" required value={formData.college_email} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mb-3">
                                                <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Username</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-person"></i></span>
                                                    <input type="text" name="username" className="form-control bg-light border-start-0" placeholder="Username" required value={formData.username} onChange={handleChange} />
                                                </div>
                                            </div>
                                            <div className="mb-3">
                                                <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Email Address</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-envelope"></i></span>
                                                    <input type="email" name="email" className="form-control bg-light border-start-0" placeholder="visitor@example.com" required value={formData.email} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-muted">
                                            <i className="bi bi-shield-lock"></i>
                                        </span>
                                        <input type="password" name="password" className="form-control bg-light border-start-0"
                                            placeholder="••••••••" required value={formData.password} onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Confirm Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-muted">
                                            <i className="bi bi-shield-check"></i>
                                        </span>
                                        <input type="password" name="confirm_password" className="form-control bg-light border-start-0"
                                            placeholder="••••••••" required value={formData.confirm_password} onChange={handleChange} />
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary w-100 py-2 fw-medium rounded-pill mb-3 shadow-sm"
                                    style={{ backgroundColor: "var(--primary-blue)" }}>Create Account</button>
                            </form>

                            <div className="text-center mt-2">
                                <span className="text-muted small">Already have an account? <Link to="/login"
                                    className="text-decoration-none fw-bold transition-colors" style={{ color: "var(--primary-blue)" }}>Sign
                                    In</Link></span>
                            </div>

                            <div className="text-center mt-4">
                                <Link to="/" className="text-muted text-decoration-none small transition-colors">
                                    <i className="bi bi-arrow-left me-1"></i> Back to Home
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
