import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { useNavigate, Link } from 'react-router-dom';

const PartnerInput = ({ index, p, myDiv, handlePartnerChange }) => {

    useEffect(() => {
        const timer = setTimeout(() => {
            if (p.value.trim().length > 3 && p.validation === null && !p.loading) {
                handlePartnerChange(index, p.value, { loading: true });
                axiosInstance.get(`/api/projects/validate-enrollment/?enrollment_number=${encodeURIComponent(p.value.trim())}`)
                    .then(res => {
                        handlePartnerChange(index, p.value, { loading: false, validation: res.data });
                    })
                    .catch(() => {
                        handlePartnerChange(index, p.value, { loading: false, validation: { valid: false, error: 'Network Sync Failure' } });
                    });
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [p.value]);

    let resultUI;
    if (p.value.trim() === '') {
        resultUI = <><i className="bi bi-three-dots text-secondary fs-5 me-2"></i><span className="small font-monospace">Awaiting network sync...</span></>;
    } else if (p.loading) {
        resultUI = <><div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div> <span className="small">Resolving index...</span></>;
    } else if (p.validation) {
        if (p.validation.valid) {
            let hasError = false;
            let badges = [];
            badges.push(<span key="div" className="badge bg-secondary ms-3">Div: {p.validation.division || 'Unknown'}</span>);

            if (p.validation.division !== myDiv) {
                badges.push(<span key="err1" className="badge bg-danger ms-2" title="Cross-Division mapping prohibited"><i className="bi bi-exclamation-triangle-fill"></i> Mismatch</span>);
                hasError = true;
            }

            if (p.validation.is_locked) {
                badges.push(<span key="err2" className="badge bg-danger ms-2" title="Already active in another Matrix"><i className="bi bi-shield-lock-fill"></i> Locked</span>);
                hasError = true;
            }

            resultUI = (
                <div className="name-resolve-anim d-flex align-items-center">
                    <i className={`bi ${hasError ? 'bi-x-circle-fill text-danger' : 'bi-check-circle-fill text-success'} fs-5 me-2`}></i>
                    <span className={`fw-semibold ${hasError ? 'text-danger text-decoration-line-through' : 'text-dark'}`}>{p.validation.name || p.validation.student_name}</span>
                    {badges}
                </div>
            );
        } else {
            resultUI = (
                <>
                    <i className="bi bi-x-circle-fill text-danger fs-5 me-2"></i>
                    <span className="fw-semibold text-danger">Invalid / Remaining Student</span>
                </>
            );
        }
    } else {
        resultUI = <span className="text-danger small">Network Sync Failure</span>;
    }

    const animClass = p.isRemoving ? 'partner-slot-exit' : 'partner-slot-enter';

    return (
        <div className={`row g-3 align-items-center mb-3 ${animClass}`}>
            <div className="col-12 col-md-4">
                <label className="form-label fw-semibold text-muted mb-1" style={{ fontSize: '0.8rem' }}>Member {index + 2}</label>
                <input type="text" className="form-control" placeholder="e.g. 24002170" required
                    value={p.value} onChange={(e) => handlePartnerChange(index, e.target.value)} />
            </div>
            <div className="col-12 col-md-8 pt-md-2 mt-md-4">
                <div className="validation-result d-flex align-items-center text-muted">
                    {resultUI}
                </div>
            </div>
        </div>
    );
};

export default function StudentSubmitProject() {
    const navigate = useNavigate();
    const [config, setConfig] = useState(null);
    const [formData, setFormData] = useState({ title: '', project_type: '' });

    const [partners, setPartners] = useState([{ value: '', validation: null, loading: false }]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const spotlightRef = React.useRef(null);

    useEffect(() => {
        axiosInstance.get('/api/projects/config/')
            .then(res => setConfig(res.data))
            .catch(err => setError(err.response?.data?.error || "Unable to fetch project configuration."));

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

    const handlePartnerChange = (idx, value, extraProps = {}) => {
        const newP = [...partners];
        if (newP[idx].value !== value) {
            newP[idx] = { value, validation: null, loading: false };
        } else {
            newP[idx] = { ...newP[idx], ...extraProps };
        }
        setPartners(newP);
    };

    const handleAddSlot = () => {
        if (!config) return;
        // Member 1 is hardcoded. So total members = partners.length + 1
        if ((partners.length + 1) >= config.members_per_group) {
            alert(`Maximum structural constraints reached (${config.members_per_group} explicitly locked by Administration).`);
            return;
        }
        setPartners([...partners, { value: '', validation: null, loading: false }]);
    };

    const handleRemoveSlot = () => {
        if (partners.length > 0) {
            const newP = [...partners];
            newP[newP.length - 1].isRemoving = true;
            setPartners(newP);
            setTimeout(() => {
                setPartners(prev => {
                    const finalP = [...prev];
                    finalP.pop();
                    return finalP;
                });
            }, 550);
        } else {
            alert("No standard structural rows remain. Absolute lower limits reached.");
        }
    };

    const handleSubmit = (e, action) => {
        e.preventDefault();
        setError(null); setSuccess(null);
        if (!formData.title || !formData.project_type) return setError("Title and Classification Type are required.");

        // Check if there are errors matching HTML logic: data.division !== myDiv OR is_locked OR valid == false
        const hasWarning = partners.some(p => {
            if (!p.validation) return true; // Waiting for sync
            if (!p.validation.valid) return true; // Remaining student
            if (p.validation.is_locked) return true;
            if (p.validation.division !== config?.student?.division) return true;
            return false;
        });

        if (hasWarning) {
            setError("Cannot submit. One or more network partners are physically invalid or explicitly locked!");
            return;
        }

        // Draft mode activated if not matching theoretical limit exactly
        const isDraft = action === 'draft';

        axiosInstance.post('/api/projects/submit/', {
            title: formData.title,
            project_type: formData.project_type,
            save_as_draft: isDraft,
            partners: partners.filter(p => p.value.trim() !== '').map(p => p.value.trim())
        })
            .then(res => {
                setSuccess("Project Matrix formulated successfully!");
                setTimeout(() => navigate('/projects/my_groups'), 2000); // Redirect back to My active projects
            })
            .catch(err => setError(err.response?.data?.error || "Failed to finalize Matrix trajectory."));
    };

    if (error && !config) {
        return (
            <div className="container py-4 text-center">
                <i className="bi bi-cone-striped text-warning" style={{ fontSize: '4rem' }}></i>
                <h5 className="mt-3 fw-bold text-dark">{error}</h5>
            </div>
        );
    }

    if (!config) return <div className="text-center py-5"><div className="spinner-border text-primary" role="status"></div></div>;

    const myDiv = config.student?.division || '';
    const totalSlots = partners.length + 1; // You + partners
    const maxSlots = config.members_per_group;
    const hasErrors = partners.some(p => !p.validation || !p.validation.valid || p.validation.is_locked || p.validation.division !== myDiv);

    return (
        <div className="container py-4 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <style>
                {`
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.2), transparent 80%);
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
                        linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(240, 245, 250, 0.6)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb, 13, 110, 253), 0.35) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 0.9),
                        0 8px 30px rgba(var(--theme-rgb, 13, 110, 253), 0.05) !important;
                    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    z-index: 1;
                    height: 100%;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    box-shadow: 0 15px 40px rgba(var(--theme-rgb, 13, 110, 253), 0.12) !important;
                    z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb, 13, 110, 253), 0.1), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.25s ease;
                    z-index: 0;
                }
                .cdse-glass-notice:hover::before { opacity: 1; }
                .cdse-glass-notice > * { z-index: 1; position: relative; }
                
                @keyframes createBoxFx {
                    0% { opacity: 0; transform: translateY(20px) scale(0.95); filter: blur(5px); }
                    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
                }
                @keyframes nameResolveFx {
                    0% { opacity: 0; transform: translateX(-15px); filter: blur(3px); }
                    100% { opacity: 1; transform: translateX(0); filter: blur(0); }
                }
                @keyframes fogDisappearFx {
                    0% { opacity: 1; transform: scale(1); filter: blur(0); }
                    50% { transform: scale(1.05); filter: blur(4px); opacity: 0.5; }
                    100% { transform: scale(1.1) translateY(-10px); filter: blur(10px); opacity: 0; }
                }
                .partner-slot-enter {
                    animation: createBoxFx 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
                .partner-slot-exit {
                    animation: fogDisappearFx 0.6s ease forwards;
                    pointer-events: none;
                }
                .name-resolve-anim {
                    animation: nameResolveFx 0.4s ease forwards;
                    display: inline-flex;
                }
                @keyframes glassDropdownReveal {
                    0% { opacity: 0; transform: translateY(-10px) scale(0.98); filter: blur(4px); }
                    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
                }
                .glass-dropdown {
                    animation: glassDropdownReveal 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
                .cdse-dropdown-notice {
                    background: linear-gradient(145deg, rgba(240, 240, 240, 0.95), rgba(248, 248, 248, 0.95));
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(25px) !important;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1) !important;
                    border-radius: 16px;
                }
                .dropdown-optic-item { 
                    transition: all 0.25s ease; 
                    background: linear-gradient(135deg, #f8f9fa, #e9ecef);
                    border: 1px solid transparent; 
                    color: #495057 !important;
                }
                .dropdown-optic-item:hover, .dropdown-optic-item.selected-item {
                    background: linear-gradient(135deg, #dee2e6, #ced4da);
                    transform: translateX(8px);
                    color: #212529 !important;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.05);
                    border: 1px solid rgba(255,255,255,0.7);
                }
                .transition-transform { transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .rotate-180 { transform: rotate(180deg); }
                `}
            </style>

            <div className="row justify-content-center position-relative z-2">
                <div className="col-12 col-xl-10">
                    <div className="cdse-glass-notice" style={{ '--theme-rgb': '13, 110, 253' }}>
                        <div className="bg-white border-bottom p-4" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))' }}>
                            <h4 className="mb-0 fw-bold d-flex align-items-center">
                                <i className="bi bi-rocket-takeoff-fill text-primary me-2"></i> Lock Project Group
                            </h4>
                            <p className="text-muted mb-0 mt-2 small">Deploy your final project matrix according to mathematically prescribed division limits.</p>
                        </div>

                        <div className="card-body p-4 p-md-5">
                            <div className="alert alert-info border-0 rounded mb-5 p-4 shadow-sm" style={{ backgroundColor: 'var(--bs-primary-bg-subtle)' }}>
                                <h6 className="fw-bold d-flex align-items-center mb-3">
                                    <i className="bi bi-info-circle-fill me-2 fs-5"></i> Configuration Matrix Active
                                </h6>
                                <ul className="mb-0 text-dark small" style={{ lineHeight: 1.8 }}>
                                    <li><strong>Target Strict Structure:</strong> Exact {config.members_per_group} Members</li>
                                    <li><strong>Global Deadline:</strong> {config.deadline || "Not Defined"}</li>
                                    <li>
                                        <strong>Mathematics Exception Mode:</strong>{' '}
                                        {config.allow_remainder_group ? (
                                            <span className="text-success fw-bold">Mathematical Remainder Allowed</span>
                                        ) : (
                                            <span className="text-danger fw-bold">No Exceptions</span>
                                        )}
                                    </li>
                                </ul>
                            </div>

                            {error && <div className="alert alert-danger fw-bold shadow-sm mb-4"><i className="bi bi-shield-exclamation me-2"></i>{error}</div>}
                            {success && <div className="alert alert-success fw-bold shadow-sm mb-4"><i className="bi bi-check-circle-fill me-2"></i>{success}</div>}

                            <form>
                                <h6 className="fw-bold text-primary mb-3 text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>1. Project Definitions</h6>
                                <div className="row g-4 mb-5">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Project Title</label>
                                        <input type="text" className="form-control" placeholder="e.g. Next-Gen Security AI" required
                                            value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                                    </div>
                                    <div className="col-md-6 position-relative">
                                        <label className="form-label fw-semibold">Classification Type</label>
                                        <div className="custom-select-container">
                                            <div
                                                className={`form-control d-flex justify-content-between align-items-center ${isDropdownOpen ? 'border-primary shadow-sm' : 'border-secondary-subtle'}`}
                                                style={{ cursor: 'pointer', backgroundColor: '#fff', minHeight: '38px' }}
                                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                            >
                                                <span className={formData.project_type ? "text-dark" : "text-muted"}>
                                                    {formData.project_type || "Select Physical Classification..."}
                                                </span>
                                                <i className={`bi bi-chevron-down text-muted transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}></i>
                                            </div>

                                            {isDropdownOpen && (
                                                <>
                                                    <div className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 999 }} onClick={() => setIsDropdownOpen(false)}></div>
                                                    <div className="position-absolute mt-2 w-100 cdse-dropdown-notice shadow-lg p-2 glass-dropdown" style={{ zIndex: 1000, height: 'auto' }}>
                                                        {config.types.map((t, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`px-3 py-2 rounded mb-1 dropdown-optic-item fw-medium ${formData.project_type === t ? 'selected-item' : ''}`}
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={() => {
                                                                    setFormData({ ...formData, project_type: t });
                                                                    setIsDropdownOpen(false);
                                                                }}
                                                            >
                                                                {t}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <h6 className="fw-bold text-primary mb-3 text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>2. Teammate Binding Matrices</h6>
                                <p className="text-muted small mb-4">Enter exact enrollment digits. System inherently verifies profile bounds against physical tracking matrices.</p>

                                {/* Self Slot */}
                                <div className="row g-3 align-items-center mb-3">
                                    <div className="col-12 col-md-4">
                                        <label className="form-label fw-semibold text-muted mb-1" style={{ fontSize: '0.8rem' }}>Member 1 (You)</label>
                                        <input type="text" className="form-control bg-light border-secondary" required readOnly
                                            value={config.student?.enrollment_number || ''} />
                                    </div>
                                    <div className="col-12 col-md-8 pt-md-2 mt-md-4">
                                        <div className="d-flex align-items-center">
                                            <i className="bi bi-check-circle-fill text-success fs-5 me-2"></i>
                                            <span className="fw-semibold text-dark">{config.student?.student_name}</span>
                                            <span className="badge bg-secondary ms-3">Div: {config.student?.division}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Validation Slots */}
                                {partners.map((p, idx) => (
                                    <PartnerInput key={idx} index={idx} p={p} myDiv={myDiv} handlePartnerChange={handlePartnerChange} />
                                ))}

                                <div className="d-flex align-items-center gap-2 mt-2">
                                    <button type="button" className="btn btn-sm btn-outline-danger shadow-sm" onClick={handleRemoveSlot}>
                                        <i className="bi bi-person-dash-fill me-1"></i>Drop slot (Trigger Draft Mode)
                                    </button>
                                    <button type="button" className="btn btn-sm btn-outline-success shadow-sm" onClick={handleAddSlot}>
                                        <i className="bi bi-person-plus-fill me-1"></i>Restore slot
                                    </button>
                                    <small className="text-muted ms-2 fw-semibold">Slots mapped: {totalSlots} of {maxSlots}</small>
                                </div>

                                <hr className="my-4" />
                                <div className="d-flex flex-wrap justify-content-end align-items-center gap-2">
                                    <Link to="/dashboard" className="btn btn-light fw-medium border px-4 shadow-sm">Cancel</Link>

                                    {totalSlots < maxSlots ? (
                                        <button type="button" className="btn btn-warning fw-medium px-4 rounded-pill shadow-sm text-dark ms-2" onClick={(e) => handleSubmit(e, 'draft')} disabled={hasErrors}>
                                            <i className="bi bi-megaphone me-1"></i> Raise Hand (Draft Mode)
                                        </button>
                                    ) : (
                                        <button type="button" className="btn btn-primary fw-medium px-4 px-md-5 rounded-pill shadow-sm" onClick={(e) => handleSubmit(e, 'locked')} disabled={hasErrors}>
                                            <i className="bi bi-link-45deg me-2"></i> Lock Matrix Submission
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
