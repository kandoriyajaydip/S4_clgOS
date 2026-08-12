import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function NoticeList({ category }) {
    const { user } = useContext(AuthContext);
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const spotlightRef = useRef(null);

    useEffect(() => {
        const fetchNotices = async () => {
            try {
                // Fetch physical DB hits from the Global Q-filter logic
                const res = await axiosInstance.get('/api/dashboard/notices/');
                let allNotices = res.data.notices;

                // Client-side categorization mapping exactly to user navigation URLs
                if (category !== 'all') {
                    allNotices = allNotices.filter((n) => n.type === category);
                }

                setNotices(allNotices);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError("Network mapping broken while fetching broadcast data.");
                setLoading(false);
            }
        };
        fetchNotices();
    }, [category]);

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
    }, [notices]);

    // Map Category Styles mathematically matching the HTML CSS block definitions
    const getBadgeStyle = (type) => {
        switch (type) {
            case 'academic': return { bg: 'rgba(13, 110, 253, 0.1)', color: '#0d6efd', rgb: '13, 110, 253', label: 'Academic Notice' };
            case 'general': return { bg: 'rgba(25, 135, 84, 0.1)', color: '#198754', rgb: '25, 135, 84', label: 'General Notice' };
            case 'circular': return { bg: 'rgba(220, 53, 69, 0.1)', color: '#dc3545', rgb: '220, 53, 69', label: 'Official Circular' };
            default: return { bg: 'rgba(108, 117, 125, 0.1)', color: '#6c757d', rgb: '108, 117, 125', label: type };
        }
    };

    const getHeaderIdentity = () => {
        switch (category) {
            case 'academic': return <><i className="bi bi-book-half text-primary me-2"></i> Academic Notices</>;
            case 'general': return <><i className="bi bi-info-circle-fill text-success me-2"></i> General Notices</>;
            case 'circular': return <><i className="bi bi-file-earmark-text-fill text-danger me-2"></i> Official Circulars</>;
            default: return <><i className="bi bi-megaphone-fill text-dark me-2"></i> All Notices</>;
        }
    };

    const renderAudienceBadge = (n) => {
        if (n.audience_type === 'all') return 'All Students';
        if (n.audience_type === 'sy') return `SY: ${n.target_sy}`;
        if (n.audience_type === 'division') return `Div ${n.target_division}`;
        return 'Unknown Target';
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5 mt-5">
                <div className="spinner-border text-primary" role="status"></div>
            </div>
        );
    }

    const isAdmin = user && (user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin'));

    return (
        <div className="container py-4 flex-grow-1 animate__animated animate__fadeIn position-relative" style={{ minHeight: "85vh", zIndex: 1 }}>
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
                        linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.7) 0%, rgba(var(--theme-rgb), 0.3) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.9),
                        inset 0 -1px 3px rgba(var(--theme-rgb), 0.2),
                        0 8px 30px rgba(var(--theme-rgb), 0.08) !important;
                    transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.2s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.01);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 20px 50px rgba(var(--theme-rgb), 0.25) !important;
                    transform: translateY(-4px) scale(1.02) !important;
                    z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb), 0.25), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before {
                    opacity: 1;
                }
                .cdse-glass-notice > * { z-index: 1; position: relative; }
                
                /* Font Overrides for High Contrast */
                .font-master-title { color: #1e293b !important; }
                .font-master-subtitle { color: #475569 !important; font-weight: 500 !important; }
            `}} />

            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom position-relative" style={{ zIndex: 1 }}>
                <h4 className="fw-bold mb-0 text-dark" style={{ fontSize: "1.75rem", letterSpacing: "-0.5px" }}>
                    {getHeaderIdentity()}
                </h4>

                {isAdmin && (
                    <Link to="/admin/notices/create" className="btn btn-primary rounded-pill btn-sm px-4 fw-medium text-white shadow-sm position-relative overflow-hidden"
                        style={{ transition: "all 0.2s ease" }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 8px 20px rgba(13, 110, 253, 0.25)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                        <i className="bi bi-plus-lg me-1"></i> Broadcast New
                    </Link>
                )}
            </div>

            {error ? (
                <div className="alert alert-danger position-relative" style={{ zIndex: 1 }}><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>
            ) : notices.length > 0 ? (
                <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                    {notices.map(notice => {
                        const styleConfig = getBadgeStyle(notice.type);

                        return (
                            <div key={notice.id} className="col-12 col-xl-6">
                                <div className="cdse-glass-notice h-100" style={{ '--theme-rgb': styleConfig.rgb }}>
                                    <div className="p-4 ms-1 h-100 d-flex flex-column">
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <span className="badge rounded px-3 py-2 text-uppercase shadow-sm"
                                                style={{ fontSize: "0.75rem", fontWeight: "700", backgroundColor: styleConfig.bg, color: styleConfig.color, border: "1px solid rgba(" + styleConfig.rgb + ", 0.2)" }}>
                                                {styleConfig.label}
                                            </span>
                                            <small className="text-secondary fw-bold opacity-75" style={{ fontSize: "0.8rem", letterSpacing: "0.5px" }}>
                                                {notice.time}
                                            </small>
                                        </div>

                                        <h5 className="fw-bold font-master-title mb-3" style={{ fontSize: "1.25rem", letterSpacing: "-0.2px" }}>{notice.title}</h5>

                                        <div className="d-flex align-items-center justify-content-between my-2 mt-auto">
                                            <small className="font-master-subtitle d-flex align-items-center" style={{ fontSize: "0.85rem" }}>
                                                <i className="bi bi-person-circle me-2 fs-5" style={{ color: "rgba(" + styleConfig.rgb + ", 1)" }}></i>
                                                {notice.created_by}
                                            </small>
                                            <small className="text-secondary bg-white shadow-sm rounded-pill px-3 py-1 border fw-bold" style={{ fontSize: "0.75rem" }}>
                                                <i className="bi bi-broadcast me-1" style={{ color: "rgba(" + styleConfig.rgb + ", 1)" }}></i>
                                                {renderAudienceBadge(notice)}
                                            </small>
                                        </div>

                                        <p className="text-secondary mb-0 mt-3 p-3 bg-white bg-opacity-50 rounded-3 font-master-subtitle"
                                            style={{ fontSize: "0.95rem", lineHeight: "1.6", border: "1px solid rgba(255,255,255,0.8)", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.02)" }}>
                                            {notice.message.length > 100 ? `${notice.message.substring(0, 100)}...` : notice.message}

                                            {notice.message.length > 100 && (
                                                <span className="fw-bold ms-1" style={{ cursor: "pointer", color: "rgba(" + styleConfig.rgb + ", 1)" }}
                                                    onClick={() => alert('Full Notice:\\n\\n' + notice.message)}>
                                                    Read More..
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-5 mt-5 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1 }}>
                    <i className="bi bi-bell-slash text-muted opacity-50" style={{ fontSize: "4rem" }}></i>
                    <h4 className="mt-3 text-secondary fw-bold text-dark">No Notices Available</h4>
                    <p className="text-muted fw-medium">There are currently no active broadcasts targeting you for this category.</p>
                </div>
            )}
        </div>
    );
}
