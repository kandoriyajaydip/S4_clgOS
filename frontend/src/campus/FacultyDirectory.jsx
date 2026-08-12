import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

export default function FacultyDirectory() {
    const { user } = useContext(AuthContext);
    const [faculty, setFaculty] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFaculty, setSelectedFaculty] = useState(null);

    // Spotlight Physics Engine Ref
    const spotlightRef = useRef(null);

    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');

    // Add / Edit Faculty Modal State
    const [showFacultyModal, setShowFacultyModal] = useState(false);
    const [facultyForm, setFacultyForm] = useState({
        id: null,
        name: '',
        designation: 'Assistant Professor',
        department: '',
        email: '',
        phone: '',
        qualification: 'M.Tech',
        specialisation: '',
        experience_years: 5,
        office_location: '',
        office_hours: 'Mon-Fri: 3:00 PM - 5:00 PM',
        teaching_subjects: '',
        research_interests: '',
        google_scholar_url: '',
        linkedin_url: ''
    });
    const [isSaving, setIsSaving] = useState(false);

    const fetchFacultyAndDepts = async () => {
        try {
            const [facRes, deptRes] = await Promise.all([
                axiosInstance.get('/api/campus/faculty/'),
                axiosInstance.get('/api/campus/departments/')
            ]);
            const facList = facRes.data || [];
            setFaculty(facList);
            setDepartments(deptRes.data || []);
            if (facList.length > 0) {
                setSelectedFaculty(facList[0]);
            }
        } catch (error) {
            console.error("Failed to load faculty directory", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFacultyAndDepts();
    }, []);

    // Dashboard-Grade Spotlight & Cursor Tracking
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .faculty-card, .quick-action-btn').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const openAddFaculty = () => {
        setFacultyForm({
            id: null,
            name: '',
            designation: 'Assistant Professor',
            department: departments.length > 0 ? departments[0].id : '',
            email: '',
            phone: '',
            qualification: 'M.Tech',
            specialisation: '',
            experience_years: 5,
            office_location: '',
            office_hours: 'Mon-Fri: 3:00 PM - 5:00 PM',
            teaching_subjects: '',
            research_interests: '',
            google_scholar_url: '',
            linkedin_url: ''
        });
        setShowFacultyModal(true);
    };

    const openEditFaculty = (prof) => {
        setFacultyForm({
            id: prof.id,
            name: prof.name || '',
            designation: prof.designation || 'Assistant Professor',
            department: prof.department || (departments.length > 0 ? departments[0].id : ''),
            email: prof.email || '',
            phone: prof.phone || '',
            qualification: prof.qualification || '',
            specialisation: prof.specialisation || '',
            experience_years: prof.experience_years || 0,
            office_location: prof.office_location || '',
            office_hours: prof.office_hours || '',
            teaching_subjects: prof.teaching_subjects || '',
            research_interests: prof.research_interests || '',
            google_scholar_url: prof.google_scholar_url || '',
            linkedin_url: prof.linkedin_url || ''
        });
        setShowFacultyModal(true);
    };

    const handleSaveFaculty = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (facultyForm.id) {
                const resp = await axiosInstance.put(`/api/campus/faculty/${facultyForm.id}/`, facultyForm);
                setFaculty(prev => prev.map(f => f.id === facultyForm.id ? resp.data : f));
                alert("Faculty profile updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/faculty/', facultyForm);
                setFaculty(prev => [resp.data, ...prev]);
                alert("New Faculty member registered successfully!");
            }
            setShowFacultyModal(false);
        } catch (err) {
            console.error("Failed to save faculty", err);
            alert("Error saving faculty. Check required fields or admin permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteFaculty = async (facId, facName) => {
        if (window.confirm(`Are you sure you want to remove faculty member "${facName}"?`)) {
            try {
                await axiosInstance.delete(`/api/campus/faculty/${facId}/`);
                setFaculty(prev => prev.filter(f => f.id !== facId));
                alert(`Faculty member "${facName}" has been removed.`);
            } catch (err) {
                console.error("Failed to delete faculty", err);
                alert("Error deleting faculty. Check your admin permissions.");
            }
        }
    };

    const filteredFaculty = faculty.filter(prof => {
        const matchesDept = selectedDept === 'ALL' ||
            (prof.department_name && prof.department_name.toLowerCase() === selectedDept.toLowerCase()) ||
            (prof.department && String(prof.department) === String(selectedDept));

        const query = searchTerm.toLowerCase();
        const matchesSearch = searchTerm === '' ||
            prof.name.toLowerCase().includes(query) ||
            (prof.designation && prof.designation.toLowerCase().includes(query)) ||
            (prof.teaching_subjects && prof.teaching_subjects.toLowerCase().includes(query)) ||
            (prof.research_interests && prof.research_interests.toLowerCase().includes(query)) ||
            (prof.department_name && prof.department_name.toLowerCase().includes(query));

        return matchesDept && matchesSearch;
    });

    if (isLoading) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white">
                <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                <h5 className="fw-bold text-dark mb-1">Retrieving Faculty Directory & Academic Profiles</h5>
                <p className="text-muted small mb-0">Loading research portfolios and department faculty registers...</p>
            </div>
        );
    }

    return (
        <div className="faculty-master-view container-fluid px-3 px-md-4 py-4 position-relative">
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
                .erp-card, .faculty-card { 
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
                .erp-card:hover, .faculty-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.2) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .faculty-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .faculty-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .faculty-card > * { z-index: 1; position: relative; }

                .dept-pill-btn {
                    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid rgba(109, 140, 190, 0.2);
                }
                .dept-pill-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }
                .dept-pill-btn.active-pill {
                    background-color: #2563eb !important;
                    color: #ffffff !important;
                    border-color: #2563eb !important;
                    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3) !important;
                }

                .card-selected-glow {
                    box-shadow: 0 0 0 2px #2563eb, 0 12px 30px rgba(37, 99, 235, 0.22) !important;
                    border-color: #2563eb !important;
                }

                .fw-bold, .fw-semibold, .fw-medium { color: #0f172a; }
                .text-muted { color: #475569 !important; }
            `}} />

            {/* Header */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 gap-3 position-relative" style={{ zIndex: 1 }}>
                <div>
                    <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 shadow-2xs">
                        <i className="bi bi-people-fill text-warning"></i>
                        <span className="small fw-semibold">Distinguished Professors, Mentors & Research Fellows</span>
                    </div>
                    <h3 className="fw-bold mb-1 text-dark">
                        <i className="bi bi-person-badge-fill me-2 text-primary"></i>Faculty Directory
                    </h3>
                    <p className="text-muted small mb-0">Meet our esteemed professors, researchers, and academic mentors across all engineering disciplines.</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    {isAdmin && (
                        <button
                            onClick={openAddFaculty}
                            className="btn btn-primary btn-sm rounded-pill fw-bold shadow-sm px-3 flex-shrink-0 dept-pill-btn"
                        >
                            <i className="bi bi-person-plus me-1"></i> Add Faculty
                        </button>
                    )}
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="erp-card p-4 mb-4 position-relative" style={{ zIndex: 1 }}>
                <div className="row g-3 align-items-center">
                    <div className="col-lg-6">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control rounded-pill ps-5 bg-white bg-opacity-70 border shadow-none"
                                placeholder="Search by faculty name, subject, research topic, designation..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                            <button
                                onClick={() => setSelectedDept('ALL')}
                                className={`btn btn-sm rounded-pill px-3 fw-bold dept-pill-btn ${selectedDept === 'ALL' ? 'active-pill' : 'btn-light text-secondary'}`}
                            >
                                All Departments
                            </button>
                            {departments.map(d => (
                                <button
                                    key={d.id}
                                    onClick={() => setSelectedDept(d.name)}
                                    className={`btn btn-sm rounded-pill px-3 dept-pill-btn ${selectedDept === d.name ? 'active-pill fw-bold' : 'btn-light text-secondary'}`}
                                >
                                    {d.code || d.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Faculty Profiles Grid */}
            <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                {filteredFaculty.length > 0 ? (
                    filteredFaculty.map((prof) => {
                        const isSelected = selectedFaculty?.id === prof.id;
                        return (
                            <div key={prof.id} className="col-xl-4 col-md-6">
                                <div
                                    onClick={() => setSelectedFaculty(prof)}
                                    className={`faculty-card h-100 p-4 d-flex flex-column cursor-pointer ${isSelected ? 'card-selected-glow' : ''}`}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                                        <div className="d-flex align-items-start gap-3">
                                            <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                                style={{ width: "56px", height: "56px" }}>
                                                <i className="bi bi-person-workspace fs-3"></i>
                                            </div>
                                            <div>
                                                <h5 className="fw-bold text-dark mb-1">{prof.name}</h5>
                                                <span className="badge bg-primary bg-opacity-10 text-primary small d-inline-block mb-1">
                                                    {prof.designation}
                                                </span>
                                                <div className="text-secondary small fw-semibold">
                                                    <i className="bi bi-diagram-3 me-1 text-muted"></i>{prof.department_name || 'Engineering'}
                                                </div>
                                            </div>
                                        </div>

                                        {isAdmin && (
                                            <div className="btn-group">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditFaculty(prof); }}
                                                    className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-start-3 dept-pill-btn"
                                                    title="Edit Faculty Profile"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteFaculty(prof.id, prof.name); }}
                                                    className="btn btn-outline-danger btn-sm p-1 px-2 rounded-end-3 dept-pill-btn"
                                                    title="Delete Faculty Profile"
                                                >
                                                    <i className="bi bi-trash3"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Qualifications & Coordinates */}
                                    <div className="bg-white bg-opacity-70 p-3 rounded-4 mb-3 border border-light shadow-2xs">
                                        <div className="row g-2 small">
                                            {prof.qualification && (
                                                <div className="col-12 text-dark">
                                                    <i className="bi bi-mortarboard-fill me-2 text-warning"></i>
                                                    <strong>Degree:</strong> {prof.qualification} {prof.specialisation && `(${prof.specialisation})`}
                                                </div>
                                            )}
                                            {prof.experience_years > 0 && (
                                                <div className="col-12 text-secondary">
                                                    <i className="bi bi-award me-2 text-primary"></i>
                                                    <strong>Experience:</strong> {prof.experience_years} Years Teaching & Research
                                                </div>
                                            )}
                                            {prof.office_location && (
                                                <div className="col-12 text-secondary">
                                                    <i className="bi bi-geo-alt-fill me-2 text-danger"></i>
                                                    <strong>Cabin:</strong> {prof.office_location}
                                                </div>
                                            )}
                                            {prof.office_hours && (
                                                <div className="col-12 text-secondary">
                                                    <i className="bi bi-clock-history me-2 text-info"></i>
                                                    <strong>Consulting:</strong> {prof.office_hours}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Teaching & Research Details */}
                                    {prof.teaching_subjects && (
                                        <div className="mb-2">
                                            <span className="small fw-bold text-dark d-block mb-1">
                                                <i className="bi bi-journal-code text-primary me-1"></i>Teaching Subjects:
                                            </span>
                                            <div className="d-flex flex-wrap gap-1">
                                                {prof.teaching_subjects.split(',').map((subj, sIdx) => (
                                                    <span key={sIdx} className="badge bg-secondary bg-opacity-10 text-dark small">
                                                        {subj.trim()}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {prof.research_interests && (
                                        <div className="mb-3">
                                            <span className="small fw-bold text-dark d-block mb-1">
                                                <i className="bi bi-lightbulb text-warning me-1"></i>Research Domains:
                                            </span>
                                            <p className="text-secondary small mb-0">
                                                {prof.research_interests}
                                            </p>
                                        </div>
                                    )}

                                    {/* Footer Contact Coordinates */}
                                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                                        <div className="d-flex gap-2">
                                            {prof.email && (
                                                <a href={`mailto:${prof.email}`} className="btn btn-light btn-sm rounded-circle p-2 dept-pill-btn" title={prof.email}>
                                                    <i className="bi bi-envelope-at text-primary"></i>
                                                </a>
                                            )}
                                            {prof.phone && (
                                                <a href={`tel:${prof.phone}`} className="btn btn-light btn-sm rounded-circle p-2 dept-pill-btn" title={prof.phone}>
                                                    <i className="bi bi-telephone text-success"></i>
                                                </a>
                                            )}
                                            {prof.google_scholar_url && (
                                                <a href={prof.google_scholar_url} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm rounded-circle p-2 dept-pill-btn" title="Google Scholar">
                                                    <i className="bi bi-google text-warning"></i>
                                                </a>
                                            )}
                                            {prof.linkedin_url && (
                                                <a href={prof.linkedin_url} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm rounded-circle p-2 dept-pill-btn" title="LinkedIn Profile">
                                                    <i className="bi bi-linkedin text-info"></i>
                                                </a>
                                            )}
                                        </div>
                                        <span className="badge bg-success bg-opacity-10 text-success small">
                                            Active Faculty
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-12">
                        <div className="erp-card text-center py-5">
                            <i className="bi bi-person-x display-5 text-muted mb-2 d-block"></i>
                            <h5 className="fw-bold text-dark">No Faculty Members Found</h5>
                            <p className="text-muted small mb-0">Try searching for a different query or clearing your department filter.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* ADMIN MODAL: Add / Edit Faculty */}
            {showFacultyModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-person-badge-fill me-2"></i>
                                        {facultyForm.id ? 'Edit Faculty Profile' : 'Register New Faculty Member'}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Configure academic rank, subjects, research domains, and cabin coordinates.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowFacultyModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveFaculty}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-7">
                                            <label className="form-label fw-bold small text-dark">Faculty Full Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Dr. Rajesh Kumar Sharma"
                                                value={facultyForm.name}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-5">
                                            <label className="form-label fw-bold small text-dark">Designation / Rank</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={facultyForm.designation}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })}
                                            >
                                                <option value="Professor & Head">Professor & Head</option>
                                                <option value="Professor">Professor</option>
                                                <option value="Associate Professor">Associate Professor</option>
                                                <option value="Assistant Professor">Assistant Professor</option>
                                                <option value="Adjunct Faculty">Adjunct Faculty</option>
                                                <option value="Research Fellow">Research Fellow</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Assigned Department</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={facultyForm.department}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, department: e.target.value })}
                                                required
                                            >
                                                <option value="">Select Academic Department...</option>
                                                {departments.map(d => (
                                                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Highest Qualification</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Ph.D. in Machine Learning (IITB)"
                                                value={facultyForm.qualification}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, qualification: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Official Email</label>
                                            <input
                                                type="email"
                                                className="form-control rounded-3"
                                                placeholder="rajesh.sharma@ljiet.edu.in"
                                                value={facultyForm.email}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Contact Phone</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="+91 98765 43210"
                                                value={facultyForm.phone}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Office Cabin Location</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Block B, Room 305"
                                                value={facultyForm.office_location}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, office_location: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Student Consulting Hours</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Mon-Fri: 3:00 PM - 5:00 PM"
                                                value={facultyForm.office_hours}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, office_hours: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Teaching Subjects (Comma Separated)</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Data Structures, Cloud Computing, DBMS"
                                                value={facultyForm.teaching_subjects}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, teaching_subjects: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Years of Experience</label>
                                            <input
                                                type="number"
                                                className="form-control rounded-3"
                                                value={facultyForm.experience_years}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, experience_years: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Research Domains & Publications</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                placeholder="Deep Learning, Federated AI, Computer Vision, Smart Grid IoT"
                                                value={facultyForm.research_interests}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, research_interests: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Google Scholar URL</label>
                                            <input
                                                type="url"
                                                className="form-control rounded-3"
                                                placeholder="https://scholar.google.com/citations?user=..."
                                                value={facultyForm.google_scholar_url}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, google_scholar_url: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">LinkedIn Profile URL</label>
                                            <input
                                                type="url"
                                                className="form-control rounded-3"
                                                placeholder="https://linkedin.com/in/..."
                                                value={facultyForm.linkedin_url}
                                                onChange={(e) => setFacultyForm({ ...facultyForm, linkedin_url: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 dept-pill-btn"
                                        onClick={() => setShowFacultyModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm dept-pill-btn"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : facultyForm.id ? 'Update Profile' : 'Register Faculty'}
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
