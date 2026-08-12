import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export default function VerifyOtp() {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const resp = await authService.verifyOtp(otp);
            if (resp.redirect_login) {
                navigate('/login');
            } else {
                navigate('/resetpassword');
            }
        } catch (err) {
            setError(err.response?.data?.error || "Invalid Verification Process");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-7 col-lg-5 col-xl-4">
                <div className="card feature-card border-0 p-4 shadow-sm mb-4">
                    <div className="text-center mb-4 mt-2">
                        <i className="bi bi-shield-lock-fill fs-1" style={{ color: "var(--primary-blue)" }}></i>
                        <h3 className="fw-bold mt-2" style={{ color: "var(--dark-bg)" }}>Verify Identity</h3>
                        <p className="text-muted small">Enter the 6-digit code sent to your email.</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger shadow-sm border-0 py-2 mb-4" style={{ fontSize: "0.85rem" }}>
                            <i className="bi bi-exclamation-octagon-fill me-2"></i> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>OTP Code</label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 text-muted">
                                    <i className="bi bi-123"></i>
                                </span>
                                <input type="text" name="otp" className="form-control bg-light border-start-0"
                                    value={otp} onChange={e => setOtp(e.target.value)}
                                    placeholder="6-digit code" required maxLength="6" pattern="\d{6}" autoFocus />
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="btn btn-primary w-100 py-2 fw-medium rounded-pill mb-3 shadow-sm transition-colors"
                            style={{ backgroundColor: "var(--primary-blue)" }}>
                            {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : 'Verify OTP'}
                        </button>
                    </form>

                    <div className="text-center mt-3">
                        <span className="text-muted small">
                            <Link to="/login" className="text-decoration-none fw-bold transition-colors" style={{ color: "var(--primary-blue)" }}>Back to Login</Link>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
