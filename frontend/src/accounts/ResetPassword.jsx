import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export default function ResetPassword() {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await authService.resetPassword(password, confirm);
            // After changing the password, smoothly revert user to auth gateway UI
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || "A severe error occurred mapping your Vault.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-7 col-lg-5 col-xl-4">
                <div className="card feature-card border-0 p-4 shadow-sm mb-4">
                    <div className="text-center mb-4 mt-2">
                        <i className="bi bi-key-fill fs-1" style={{ color: "var(--primary-blue)" }}></i>
                        <h3 className="fw-bold mt-2" style={{ color: "var(--dark-bg)" }}>New Password</h3>
                        <p className="text-muted small">Please secure your account</p>
                    </div>

                    {error && (
                        <div className="alert alert-danger shadow-sm border-0 py-2 mb-4" style={{ fontSize: "0.85rem" }}>
                            <i className="bi bi-exclamation-octagon-fill me-2"></i> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>New Password</label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 text-muted">
                                    <i className="bi bi-shield-lock"></i>
                                </span>
                                <input type="password" name="password" className="form-control bg-light border-start-0"
                                    value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••" required minLength="6" autoFocus />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label fw-medium" style={{ color: "var(--dark-bg)" }}>Confirm Password</label>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 text-muted">
                                    <i className="bi bi-shield-check"></i>
                                </span>
                                <input type="password" name="confirm_password" className="form-control bg-light border-start-0"
                                    value={confirm} onChange={e => setConfirm(e.target.value)}
                                    placeholder="••••••••" required />
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="btn btn-primary w-100 py-2 fw-medium rounded-pill mb-3 shadow-sm transition-colors"
                            style={{ backgroundColor: "var(--primary-blue)" }}>
                            {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : 'Save Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
