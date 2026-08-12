import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from './axiosInstance';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css'; // Requires npm install bootstrap-icons natively

const Login = () => {
    const navigate = useNavigate();
    const [enrollment, setEnrollment] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [role, setRole] = useState('student');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axiosInstance.post('/login/', {
                identifier: enrollment,
                password: password,
                role: role // Synchronize role checking statically 
            });
            localStorage.setItem('access_token', res.data.access);
            localStorage.setItem('refresh_token', res.data.refresh);
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError('Invalid Credentials or Token Mismatch');
        }
    };

    return (
        <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-7 col-lg-5 col-xl-4 mb-3">
                        {error && (
                            <div className="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
                                {error}
                                <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="row justify-content-center">
                    <div className="col-md-7 col-lg-5 col-xl-4">
                        <div className="card feature-card border-0 p-4 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                            <div className="text-center mb-4 mt-2">
                                <i className="bi bi-layers-fill fs-1" style={{ color: '#0d6efd' }}></i>
                                <h3 className="fw-bold mt-2" style={{ color: '#212529' }}>Welcome Back</h3>
                                <p className="text-muted small">Sign in to your ClgOS account</p>
                            </div>

                            <form onSubmit={handleLogin}>
                                {/* Role Selection */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold text-secondary small text-uppercase"
                                        style={{ letterSpacing: '0.5px' }}>Select Role</label>
                                    <div className="btn-group w-100" role="group">
                                        <input type="radio" className="btn-check" name="role" id="role-student"
                                            value="student" checked={role === 'student'} onChange={() => setRole('student')} />
                                        <label className="btn btn-outline-primary" htmlFor="role-student">Student</label>

                                        <input type="radio" className="btn-check" name="role" id="role-visitor"
                                            value="visitor" checked={role === 'visitor'} onChange={() => setRole('visitor')} />
                                        <label className="btn btn-outline-primary" htmlFor="role-visitor">Visitor</label>

                                        <input type="radio" className="btn-check" name="role" id="role-admin"
                                            value="admin" checked={role === 'admin'} onChange={() => setRole('admin')} />
                                        <label className="btn btn-outline-primary" htmlFor="role-admin">Admin</label>
                                    </div>
                                </div>

                                {/* Dynamic Fields Array */}
                                <div className="mb-3">
                                    <label className="form-label fw-medium" style={{ color: '#212529' }}>Enrollment / Email</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-muted">
                                            <i className="bi bi-person"></i>
                                        </span>
                                        <input type="text" className="form-control bg-light border-start-0"
                                            value={enrollment} onChange={(e) => setEnrollment(e.target.value)} required />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-medium" style={{ color: '#212529' }}>Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-end-0 text-muted">
                                            <i className="bi bi-lock"></i>
                                        </span>
                                        <input type="password" name="password" className="form-control bg-light border-start-0"
                                            placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-4 mt-2">
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" id="rememberMe" />
                                        <label className="form-check-label text-muted small" htmlFor="rememberMe">Remember Me</label>
                                    </div>
                                    <a href="#" className="small text-decoration-none fw-semibold" style={{ color: '#0d6efd' }}>Forgot Password?</a>
                                </div>

                                <button type="submit" className="btn btn-primary w-100 py-2 fw-medium rounded-pill mb-3"
                                    style={{ backgroundColor: '#0d6efd' }}>Sign In</button>
                            </form>

                            <div className="text-center mt-2">
                                <span className="text-muted small">Don't have an account? <a href="#"
                                    className="text-decoration-none fw-bold" style={{ color: '#0d6efd' }}>Sign Up</a></span>
                            </div>

                            <div className="text-center mt-4">
                                <a href="#" className="text-muted text-decoration-none small"><i className="bi bi-arrow-left me-1"></i> Back to Home</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
