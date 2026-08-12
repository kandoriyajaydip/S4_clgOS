import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

export default function Departments() {
    const { user } = useContext(AuthContext);
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Spotlight Physics Engine Ref
    const spotlightRef = useRef(null);

    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');

    // Add / Edit Department Modal
    const [showDeptModal, setShowDeptModal] = useState(false);
    const [deptForm, setDeptForm] = useState({
        id: null,
        name: '',
        code: '',
        degree_level: 'UG',
        hod_name: '',
        hod_email: '',
        office_location: '',
        description: '',
        website_url: '',
        intake_capacity: 120,
        established_year: 2007
    });
    const [isSaving, setIsSaving] = useState(false);

    const fetchDepartments = async () => {
        try {
            const resp = await axiosInstance.get('/api/campus/departments/');
            const data = resp.data || [];
            setDepartments(data);
            if (data.length > 0) {
                setSelectedDept(data[0]);
            }
        } catch (error) {
            console.error("Failed to load academic departments", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    // Dashboard-Grade Spotlight & Cursor Tracking
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .dept-card, .quick-action-btn').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const openAddDept = () => {
        setDeptForm({
            id: null,
            name: '',
            code: '',
            degree_level: 'UG',
            hod_name: '',
            hod_email: '',
            office_location: '',
            description: '',
            website_url: '',
            intake_capacity: 120,
            established_year: 2007
        });
        setShowDeptModal(true);
    };

    const openEditDept = (dept) => {
        setDeptForm({
            id: dept.id,
            name: dept.name || '',
            code: dept.code || '',
            degree_level: dept.degree_level || 'UG',
            hod_name: dept.hod_name || '',
            hod_email: dept.hod_email || '',
            office_location: dept.office_location || '',
            description: dept.description || '',
            website_url: dept.website_url || '',
            intake_capacity: dept.intake_capacity || 120,
            established_year: dept.established_year || 2007
        });
        setShowDeptModal(true);
    };

    const handleSaveDept = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (deptForm.id) {
                const resp = await axiosInstance.put(`/api/campus/departments/${deptForm.id}/`, deptForm);
                setDepartments(prev => prev.map(d => d.id === deptForm.id ? resp.data : d));
                alert("Department updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/departments/', deptForm);
                setDepartments(prev => [resp.data, ...prev]);
                alert("New Academic Department added successfully!");
            }
            setShowDeptModal(false);
        } catch (err) {
            console.error("Failed to save department", err);
            alert("Error saving department. Please check required fields or admin permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteDept = async (deptId, deptName) => {
        if (window.confirm(`Are you sure you want to remove the department "${deptName}"?`)) {
            try {
                await axiosInstance.delete(`/api/campus/departments/${deptId}/`);
                setDepartments(prev => prev.filter(d => d.id !== deptId));
                alert(`Department "${deptName}" has been removed.`);
            } catch (err) {
                console.error("Failed to delete department", err);
                alert("Error deleting department. Please check admin permissions.");
            }
        }
    };

    const filteredDepartments = departments.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.code && d.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.hod_name && d.hod_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (isLoading) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white">
                <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                <h5 className="fw-bold text-dark mb-1">Loading Academic Departments & Faculty Councils</h5>
                <p className="text-muted small mb-0">Synchronizing department curriculums and HOD registers...</p>
            </div>
        );
    }

    return (
        <div className="departments-master-view container-fluid px-3 px-md-4 py-4 position-relative">
            {/* Global Spotlight Layer */}
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            {/* Dashboard-Grade Unified Stylesheet */}
            <style dangerouslySetInnerHTML={{
                __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 140px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(30, 64, 175, 0.1), transparent 80%);
                    transition: background 0.08s ease;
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
                .erp-card, .dept-card { 
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(241, 245, 249, 0.6)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.9) 0%, rgba(109, 140, 190, 0.25) 30%, rgba(255, 255, 255, 0.9) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.95),
                        inset 0 -1px 3px rgba(109, 140, 190, 0.1),
                        0 8px 30px rgba(109, 140, 190, 0.06) !important;
                    transition: all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                    z-index: 1;
                }
                .erp-card:hover, .dept-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.2) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .dept-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .dept-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .dept-card > * { z-index: 1; position: relative; }

                .nav-pill-btn {
                    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid rgba(109, 140, 190, 0.2);
                }
                .nav-pill-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }

                .card-selected-glow {
                    box-shadow: 0 0 0 2px #2563eb, 0 12px 30px rgba(37, 99, 235, 0.22) !important;
                    border-color: #2563eb !important;
                }

                .fw-bold, .fw-semibold, .fw-medium { color: #0f172a; }
                .text-muted { color: #475569 !important; }
            `}} />

            {/* Header & Actions */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 gap-3 position-relative" style={{ zIndex: 1 }}>
                <div>
                    <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 shadow-2xs">
                        <i className="bi bi-cpu-fill text-warning"></i>
                        <span className="small fw-semibold">Undergraduate & Postgraduate Academic Disciplines</span>
                    </div>
                    <h3 className="fw-bold mb-1 text-dark">
                        <i className="bi bi-diagram-3-fill me-2 text-primary"></i>Academic Departments
                    </h3>
                    <p className="text-muted small mb-0">Undergraduate & postgraduate degree programs, specialized laboratories, and research clusters.</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <div className="position-relative" style={{ maxWidth: "260px" }}>
                        <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input
                            type="text"
                            className="form-control rounded-pill ps-5 bg-white border-0 shadow-sm"
                            placeholder="Search departments..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    {isAdmin && (
                        <button
                            onClick={openAddDept}
                            className="btn btn-primary btn-sm rounded-pill fw-bold shadow-sm px-3 flex-shrink-0 nav-pill-btn"
                        >
                            <i className="bi bi-plus-lg me-1"></i> Add Department
                        </button>
                    )}
                </div>
            </div>

            {/* Department Grid */}
            <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                {filteredDepartments.length > 0 ? (
                    filteredDepartments.map((dept) => {
                        const isSelected = selectedDept?.id === dept.id;
                        return (
                            <div key={dept.id} className="col-lg-6">
                                <div
                                    onClick={() => setSelectedDept(dept)}
                                    className={`dept-card h-100 p-4 d-flex flex-column cursor-pointer ${isSelected ? 'card-selected-glow' : ''}`}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center">
                                            <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center me-3 flex-shrink-0 shadow-sm"
                                                style={{ width: "52px", height: "52px" }}>
                                                <i className="bi bi-cpu fs-3"></i>
                                            </div>
                                            <div>
                                                <div className="d-flex align-items-center gap-2 mb-1">
                                                    <h5 className="fw-bold mb-0 text-dark">{dept.name}</h5>
                                                    {dept.code && (
                                                        <span className="badge bg-primary text-white small px-2">
                                                            {dept.code}
                                                        </span>
                                                    )}
                                                </div>
                                                {dept.office_location && (
                                                    <small className="text-muted"><i className="bi bi-geo-alt-fill me-1 text-danger"></i>{dept.office_location}</small>
                                                )}
                                            </div>
                                        </div>

                                        {isAdmin && (
                                            <div className="btn-group">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditDept(dept); }}
                                                    className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-start-3 nav-pill-btn"
                                                    title="Edit Department"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteDept(dept.id, dept.name); }}
                                                    className="btn btn-outline-danger btn-sm p-1 px-2 rounded-end-3 nav-pill-btn"
                                                    title="Delete Department"
                                                >
                                                    <i className="bi bi-trash3"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* HOD & Key Coordinates */}
                                    <div className="bg-white bg-opacity-70 p-3 rounded-4 mb-3 border border-light shadow-2xs">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <span className="text-muted small fw-semibold">Head of Department (HOD)</span>
                                            {dept.degree_level && (
                                                <span className="badge bg-secondary bg-opacity-10 text-dark small">{dept.degree_level} Degree</span>
                                            )}
                                        </div>
                                        <h6 className="fw-bold text-dark mb-1">{dept.hod_name || 'Department Chair'}</h6>
                                        {dept.hod_email && (
                                            <small>
                                                <a href={`mailto:${dept.hod_email}`} className="text-primary text-decoration-none">
                                                    <i className="bi bi-envelope-at me-1"></i>{dept.hod_email}
                                                </a>
                                            </small>
                                        )}
                                    </div>

                                    <p className="text-secondary small leading-relaxed mb-4 flex-grow-1">
                                        {dept.description || 'Dedicated to providing comprehensive engineering education, research excellence, and hands-on laboratory experiences.'}
                                    </p>

                                    {/* Academic Programs & Labs preview */}
                                    {dept.courses && dept.courses.length > 0 && (
                                        <div className="mb-3">
                                            <span className="fw-bold text-dark small d-block mb-2">Offered Degree Programs:</span>
                                            <div className="d-flex flex-wrap gap-1">
                                                {dept.courses.map(c => (
                                                    <span key={c.id} className="badge bg-light text-dark border small">
                                                        {c.name} ({c.code})
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {dept.laboratories && dept.laboratories.length > 0 && (
                                        <div className="mb-3">
                                            <span className="fw-bold text-dark small d-block mb-2">Key Laboratories:</span>
                                            <div className="d-flex flex-wrap gap-1">
                                                {dept.laboratories.map(lab => (
                                                    <span key={lab.id} className="badge bg-primary bg-opacity-10 text-primary small">
                                                        <i className="bi bi-pc me-1"></i>{lab.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Card Footer */}
                                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                                        <div className="d-flex gap-3 small text-muted">
                                            {dept.intake_capacity > 0 && (
                                                <span><i className="bi bi-person-lines-fill me-1 text-primary"></i>Intake: {dept.intake_capacity}</span>
                                            )}
                                            {dept.established_year && (
                                                <span><i className="bi bi-calendar3 me-1 text-success"></i>Est: {dept.established_year}</span>
                                            )}
                                        </div>
                                        {dept.website_url && (
                                            <a href={dept.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-link p-0 text-decoration-none fw-bold text-primary">
                                                Portal <i className="bi bi-arrow-up-right-square ms-1"></i>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-12">
                        <div className="erp-card text-center py-5">
                            <i className="bi bi-journal-x display-5 text-muted mb-2 d-block"></i>
                            <h5 className="fw-bold text-dark">No Departments Match Search</h5>
                            <p className="text-muted small mb-0">Try searching for other department names or codes.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* ADMIN MODAL: Add / Edit Department */}
            {showDeptModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-diagram-3-fill me-2"></i>
                                        {deptForm.id ? 'Edit Department' : 'Register New Department'}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Configure academic details, HOD contact, degree levels, and intake.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowDeptModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveDept}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-8">
                                            <label className="form-label fw-bold small text-dark">Department Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Computer Science and Engineering"
                                                value={deptForm.name}
                                                onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Department Code</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. CSE"
                                                value={deptForm.code}
                                                onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Degree Level</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={deptForm.degree_level}
                                                onChange={(e) => setDeptForm({ ...deptForm, degree_level: e.target.value })}
                                            >
                                                <option value="UG">Undergraduate (B.Tech / B.E.)</option>
                                                <option value="PG">Postgraduate (M.Tech / M.E.)</option>
                                                <option value="DIPLOMA">Diploma</option>
                                                <option value="PHD">Doctoral / PhD</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Head of Department (HOD)</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Dr. R. Trivedi"
                                                value={deptForm.hod_name}
                                                onChange={(e) => setDeptForm({ ...deptForm, hod_name: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">HOD Email</label>
                                            <input
                                                type="email"
                                                className="form-control rounded-3"
                                                placeholder="hod.cse@ljiet.edu.in"
                                                value={deptForm.hod_email}
                                                onChange={(e) => setDeptForm({ ...deptForm, hod_email: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Office / Block Location</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Block A, 2nd Floor, Room 204"
                                                value={deptForm.office_location}
                                                onChange={(e) => setDeptForm({ ...deptForm, office_location: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label fw-bold small text-dark">Annual Intake</label>
                                            <input
                                                type="number"
                                                className="form-control rounded-3"
                                                value={deptForm.intake_capacity}
                                                onChange={(e) => setDeptForm({ ...deptForm, intake_capacity: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label fw-bold small text-dark">Est. Year</label>
                                            <input
                                                type="number"
                                                className="form-control rounded-3"
                                                value={deptForm.established_year}
                                                onChange={(e) => setDeptForm({ ...deptForm, established_year: parseInt(e.target.value) || 2007 })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Department Overview & Objectives</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                value={deptForm.description}
                                                onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Department Web URL</label>
                                            <input
                                                type="url"
                                                className="form-control rounded-3"
                                                placeholder="https://cse.ljiet.edu.in"
                                                value={deptForm.website_url}
                                                onChange={(e) => setDeptForm({ ...deptForm, website_url: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 nav-pill-btn"
                                        onClick={() => setShowDeptModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm nav-pill-btn"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : deptForm.id ? 'Update Department' : 'Create Department'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
