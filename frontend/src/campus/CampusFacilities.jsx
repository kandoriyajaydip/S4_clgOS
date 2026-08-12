import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

export default function CampusFacilities() {
    const { user } = useContext(AuthContext);
    const [facilities, setFacilities] = useState([]);
    const [selectedType, setSelectedType] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFacility, setSelectedFacility] = useState(null);

    // Spotlight Physics Engine Ref
    const spotlightRef = useRef(null);

    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');

    // Add / Edit Facility Modal State
    const [showFacilityModal, setShowFacilityModal] = useState(false);
    const [facilityForm, setFacilityForm] = useState({
        id: null,
        name: '',
        facility_type: 'LIBRARY',
        capacity: 100,
        timings: '8:00 AM - 8:00 PM',
        in_charge_person: '',
        contact_number: '',
        description: '',
        services_available: '',
        rules: ''
    });
    const [isSaving, setIsSaving] = useState(false);

    const fetchFacilities = async () => {
        try {
            const resp = await axiosInstance.get('/api/campus/facilities/');
            const data = resp.data || [];
            setFacilities(data);
            if (data.length > 0) {
                setSelectedFacility(data[0]);
            }
        } catch (error) {
            console.error("Failed to load facilities", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFacilities();
    }, []);

    // Dashboard-Grade Spotlight & Cursor Tracking
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .facility-card, .quick-action-btn').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const openAddFacility = () => {
        setFacilityForm({
            id: null,
            name: '',
            facility_type: 'LIBRARY',
            capacity: 100,
            timings: '8:00 AM - 8:00 PM',
            in_charge_person: '',
            contact_number: '',
            description: '',
            services_available: '',
            rules: ''
        });
        setShowFacilityModal(true);
    };

    const openEditFacility = (f) => {
        setFacilityForm({
            id: f.id,
            name: f.name || '',
            facility_type: f.facility_type || 'LIBRARY',
            capacity: f.capacity || 0,
            timings: f.timings || '',
            in_charge_person: f.in_charge_person || '',
            contact_number: f.contact_number || '',
            description: f.description || '',
            services_available: f.services_available || '',
            rules: f.rules || ''
        });
        setShowFacilityModal(true);
    };

    const handleSaveFacility = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (facilityForm.id) {
                const resp = await axiosInstance.put(`/api/campus/facilities/${facilityForm.id}/`, facilityForm);
                setFacilities(prev => prev.map(f => f.id === facilityForm.id ? resp.data : f));
                alert("Campus Facility updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/facilities/', facilityForm);
                setFacilities(prev => [resp.data, ...prev]);
                alert("New Campus Facility registered successfully!");
            }
            setShowFacilityModal(false);
        } catch (err) {
            console.error("Failed to save facility", err);
            alert("Error saving facility. Check required fields or admin permissions.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteFacility = async (facId, facName) => {
        if (window.confirm(`Are you sure you want to remove the facility "${facName}"?`)) {
            try {
                await axiosInstance.delete(`/api/campus/facilities/${facId}/`);
                setFacilities(prev => prev.filter(f => f.id !== facId));
                alert(`Facility "${facName}" has been removed.`);
            } catch (err) {
                console.error("Failed to delete facility", err);
                alert("Error deleting facility. Check your admin permissions.");
            }
        }
    };

    const facilityTypes = [
        { key: 'ALL', label: 'All Amenities', icon: 'bi-grid-fill' },
        { key: 'LIBRARY', label: 'Central Library', icon: 'bi-book-half' },
        { key: 'COMPUTER_LAB', label: 'Computer Labs', icon: 'bi-pc-display' },
        { key: 'SPORTS', label: 'Sports & Fitness', icon: 'bi-dribbble' },
        { key: 'HOSTEL', label: 'Hostel Facilities', icon: 'bi-houses-fill' },
        { key: 'CAFETERIA', label: 'Cafeteria & Food', icon: 'bi-cup-hot-fill' },
        { key: 'TRANSPORT', label: 'Bus & Transport', icon: 'bi-bus-front-fill' },
        { key: 'MEDICAL', label: 'Health & Medical', icon: 'bi-heart-pulse-fill' },
        { key: 'WIFI', label: 'High-Speed Wi-Fi', icon: 'bi-wifi' },
        { key: 'AUDITORIUM', label: 'Auditoriums', icon: 'bi-mic-fill' },
        { key: 'INCUBATION', label: 'Incubation Center', icon: 'bi-lightbulb-fill' },
    ];

    const filteredFacilities = facilities.filter(f => {
        const matchesType = selectedType === 'ALL' || f.facility_type === selectedType;
        const query = searchTerm.toLowerCase();
        const matchesSearch = searchTerm === '' ||
            f.name.toLowerCase().includes(query) ||
            (f.description && f.description.toLowerCase().includes(query)) ||
            (f.services_available && f.services_available.toLowerCase().includes(query));
        return matchesType && matchesSearch;
    });

    if (isLoading) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white">
                <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                <h5 className="fw-bold text-dark mb-1">Scanning Campus Infrastructure & Facilities</h5>
                <p className="text-muted small mb-0">Fetching live amenities and operational coordinates...</p>
            </div>
        );
    }

    return (
        <div className="facilities-master-view container-fluid px-3 px-md-4 py-4 position-relative">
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
                .erp-card, .facility-card { 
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
                .erp-card:hover, .facility-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.2) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .facility-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .facility-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .facility-card > * { z-index: 1; position: relative; }

                .nav-pill-btn {
                    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid rgba(109, 140, 190, 0.2);
                }
                .nav-pill-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }
                .nav-pill-btn.active-pill {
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

            {/* Header & Controls */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 gap-3 position-relative" style={{ zIndex: 1 }}>
                <div>
                    <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 shadow-2xs">
                        <i className="bi bi-building-check text-warning"></i>
                        <span className="small fw-semibold">Campus Amenities, Computing Labs & Infrastructure</span>
                    </div>
                    <h3 className="fw-bold mb-1 text-dark">
                        <i className="bi bi-buildings me-2 text-primary"></i>Campus Facilities & Infrastructure
                    </h3>
                    <p className="text-muted small mb-0">World-class amenities, high-performance computing hubs, sports complexes, and student welfare facilities.</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <div className="position-relative" style={{ maxWidth: "260px" }}>
                        <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input
                            type="text"
                            className="form-control rounded-pill ps-5 bg-white border-0 shadow-sm"
                            placeholder="Search amenities..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    {isAdmin && (
                        <button
                            onClick={openAddFacility}
                            className="btn btn-primary btn-sm rounded-pill fw-bold shadow-sm px-3 flex-shrink-0 nav-pill-btn"
                        >
                            <i className="bi bi-plus-lg me-1"></i> Add Facility
                        </button>
                    )}
                </div>
            </div>

            {/* Type Filter Pills */}
            <div className="erp-card p-3 mb-4 position-relative" style={{ zIndex: 1 }}>
                <div className="d-flex flex-wrap gap-2">
                    {facilityTypes.map(ft => (
                        <button
                            key={ft.key}
                            onClick={() => setSelectedType(ft.key)}
                            className={`btn btn-sm rounded-pill px-3 d-flex align-items-center gap-1 nav-pill-btn ${selectedType === ft.key ? 'active-pill fw-bold' : 'btn-light text-secondary'}`}
                        >
                            <i className={`bi ${ft.icon}`}></i>
                            <span>{ft.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Facilities Grid */}
            <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                {filteredFacilities.length > 0 ? (
                    filteredFacilities.map((facility) => {
                        const isSelected = selectedFacility?.id === facility.id;
                        return (
                            <div key={facility.id} className="col-lg-6">
                                <div
                                    onClick={() => setSelectedFacility(facility)}
                                    className={`facility-card h-100 p-4 d-flex flex-column cursor-pointer ${isSelected ? 'card-selected-glow' : ''}`}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center">
                                            <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center me-3 flex-shrink-0 shadow-sm"
                                                style={{ width: "52px", height: "52px" }}>
                                                <i className="bi bi-buildings fs-3"></i>
                                            </div>
                                            <div>
                                                <h5 className="fw-bold mb-1 text-dark">{facility.name}</h5>
                                                <span className="badge bg-primary bg-opacity-10 text-primary small text-uppercase">
                                                    {facility.facility_type}
                                                </span>
                                            </div>
                                        </div>

                                        {isAdmin && (
                                            <div className="btn-group">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditFacility(facility); }}
                                                    className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-start-3 nav-pill-btn"
                                                    title="Edit Facility"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteFacility(facility.id, facility.name); }}
                                                    className="btn btn-outline-danger btn-sm p-1 px-2 rounded-end-3 nav-pill-btn"
                                                    title="Delete Facility"
                                                >
                                                    <i className="bi bi-trash3"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-secondary small leading-relaxed mb-4 flex-grow-1">
                                        {facility.description || 'Equipped with state-of-the-art infrastructure to foster academic excellence, research, and holistic student life.'}
                                    </p>

                                    {/* Operational Coordinates */}
                                    <div className="bg-white bg-opacity-70 p-3 rounded-4 mb-3 border border-light shadow-2xs">
                                        <div className="row g-2 small">
                                            {facility.timings && (
                                                <div className="col-6 text-secondary">
                                                    <i className="bi bi-clock me-1 text-info"></i><strong>Timings:</strong> {facility.timings}
                                                </div>
                                            )}
                                            {facility.capacity > 0 && (
                                                <div className="col-6 text-secondary">
                                                    <i className="bi bi-people me-1 text-primary"></i><strong>Capacity:</strong> {facility.capacity} Persons
                                                </div>
                                            )}
                                            {facility.in_charge_person && (
                                                <div className="col-6 text-secondary">
                                                    <i className="bi bi-person-badge me-1 text-success"></i><strong>In-Charge:</strong> {facility.in_charge_person}
                                                </div>
                                            )}
                                            {facility.contact_number && (
                                                <div className="col-6 text-secondary">
                                                    <i className="bi bi-telephone me-1 text-warning"></i><strong>Contact:</strong> {facility.contact_number}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Available Services */}
                                    {facility.services_available && (
                                        <div className="mb-3">
                                            <span className="small fw-bold text-dark d-block mb-1">
                                                <i className="bi bi-stars text-warning me-1"></i>Key Services & Equipment:
                                            </span>
                                            <div className="d-flex flex-wrap gap-1">
                                                {facility.services_available.split(',').map((serv, sIdx) => (
                                                    <span key={sIdx} className="badge bg-secondary bg-opacity-10 text-dark small">
                                                        {serv.trim()}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Rules / Access Policy */}
                                    {facility.rules && (
                                        <div className="mt-auto pt-2 border-top">
                                            <small className="text-muted">
                                                <i className="bi bi-shield-check me-1 text-success"></i>
                                                <strong>Access Policy:</strong> {facility.rules}
                                            </small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-12">
                        <div className="erp-card text-center py-5">
                            <i className="bi bi-building-slash display-5 text-muted mb-2 d-block"></i>
                            <h5 className="fw-bold text-dark">No Facilities Match Filter</h5>
                            <p className="text-muted small mb-0">Try clearing your search query or selecting "All Amenities".</p>
                        </div>
                    </div>
                )}
            </div>

            {/* ADMIN MODAL: Add / Edit Facility */}
            {showFacilityModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-buildings me-2"></i>
                                        {facilityForm.id ? 'Edit Campus Facility' : 'Register New Campus Facility'}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Configure amenity specifications, capacity, supervisor, and rules.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowFacilityModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveFacility}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-8">
                                            <label className="form-label fw-bold small text-dark">Facility Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. AI & High Performance Computing Lab"
                                                value={facilityForm.name}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Facility Category</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={facilityForm.facility_type}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, facility_type: e.target.value })}
                                            >
                                                <option value="LIBRARY">Central Library</option>
                                                <option value="COMPUTER_LAB">Computer Lab</option>
                                                <option value="SPORTS">Sports & Fitness</option>
                                                <option value="HOSTEL">Hostel Facility</option>
                                                <option value="CAFETERIA">Cafeteria & Dining</option>
                                                <option value="TRANSPORT">Transport / Bus</option>
                                                <option value="MEDICAL">Health / Medical</option>
                                                <option value="WIFI">Wi-Fi & Network</option>
                                                <option value="AUDITORIUM">Auditorium / Seminar Hall</option>
                                                <option value="INCUBATION">Innovation / Incubation Hub</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Seating / User Capacity</label>
                                            <input
                                                type="number"
                                                className="form-control rounded-3"
                                                value={facilityForm.capacity}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, capacity: parseInt(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Operational Timings</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. 8:00 AM - 8:00 PM"
                                                value={facilityForm.timings}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, timings: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">In-Charge Supervisor / Officer</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Dr. K. Patel"
                                                value={facilityForm.in_charge_person}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, in_charge_person: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Emergency / Helpdesk Contact</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. +91 79 2685 0001"
                                                value={facilityForm.contact_number}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, contact_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Facility Overview & Highlights</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                value={facilityForm.description}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, description: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Services & Key Equipment (Comma Separated)</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. 64 RTX GPUs, 1 Gbps Fiber, Dual Projectors"
                                                value={facilityForm.services_available}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, services_available: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Access Rules & Guidelines</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Prior slot booking required on Student Portal"
                                                value={facilityForm.rules}
                                                onChange={(e) => setFacilityForm({ ...facilityForm, rules: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 nav-pill-btn"
                                        onClick={() => setShowFacilityModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm nav-pill-btn"
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : facilityForm.id ? 'Update Facility' : 'Register Facility'}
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
