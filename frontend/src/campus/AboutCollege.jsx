import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';
import OrgHierarchyChart from './components/OrgHierarchyChart';

const DEFAULT_PROFILE = {
    name: "L.J. Institute of Engineering & Technology",
    short_name: "LJIET",
    tagline: "Empowering Minds, Innovating Future",
    address: "Near Sarkhej Sanand Cross Road, S.G. Highway, Ahmedabad, Gujarat 382210",
    google_maps_url: "https://maps.google.com/?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad",
    contact_email: "info@ljiet.edu.in",
    contact_phone: "+91 79 2685 0000",
    website_url: "https://www.ljiet.edu.in",
    vision: "To be an institution of repute in technical education and research, fostering innovation, leadership, and ethical values among students.",
    mission: "To impart quality technical education through state-of-the-art infrastructure, hands-on learning, industry-academia partnerships, and community engagement.",
    history: "Established under the aegis of Lok Jagruti Kendra (LJK) Trust in 2007, L.J. Institute of Engineering & Technology has grown into one of Gujarat's most respected educational hubs.",
    academic_philosophy: "Outcome-Based Education (OBE) integrated with experiential learning, industrial capstone projects, interdisciplinary research, and continuous mentorship.",
    rules_and_regulations: "1. Mandatory display of Smart RFID Student Identity Card within campus boundaries.\n2. Minimum 75% attendance mandatory in theoretical lectures and laboratory sessions as per GTU guidelines.\n3. Mobile phones strictly prohibited inside lecture halls, laboratories, and exam halls.\n4. Complete adherence to academic integrity with zero tolerance for plagiarism.",
    attendance_policies: "As per Gujarat Technological University (GTU) academic norms, a minimum of 75% aggregate attendance is strictly mandatory to qualify for end-semester external examinations. Students with sub-75% attendance without verified medical certification will be debarred.",
    campus_code_of_conduct: "LJIET maintains a zero-tolerance policy against ragging, harassment, and discrimination under Supreme Court and AICTE directives. Respectful demeanor towards faculty, staff, and peers is mandatory.",
    interactive_map_embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3672.846554589984!2d72.4883389758557!3d22.99264421744111!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e9b251147774d%3A0xbcf779c1eef95b71!2sLJ%20Institute%20of%20Engineering%20and%20Technology!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    organisational_structure: "Board of Trustees -> Principal -> Deans -> HODs -> Faculty -> Students"
};

export default function AboutCollege() {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(DEFAULT_PROFILE);
    const [locations, setLocations] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'policies' | 'map' | 'hierarchy'
    const [selectedPoi, setSelectedPoi] = useState(null);

    // Spotlight Engine Ref for Global Cursor Tracking
    const spotlightRef = useRef(null);

    // Admin State & Modals
    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [profileForm, setProfileForm] = useState(DEFAULT_PROFILE);
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const [showLocationModal, setShowLocationModal] = useState(false);
    const [locationForm, setLocationForm] = useState({
        id: null,
        name: '',
        category: 'DEPT',
        building: '',
        floor: '',
        room_number: '',
        description: '',
        map_marker_icon: 'bi-geo-alt',
        latitude: '',
        longitude: ''
    });
    const [isSavingLocation, setIsSavingLocation] = useState(false);

    const fetchCampusData = async () => {
        try {
            const [profileRes, locationsRes] = await Promise.allSettled([
                axiosInstance.get('/api/campus/institution/'),
                axiosInstance.get('/api/campus/locations/')
            ]);

            if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
                const pData = profileRes.value.data;
                if (Array.isArray(pData) && pData.length > 0) {
                    setProfile(prev => ({ ...prev, ...pData[0] }));
                    setProfileForm(prev => ({ ...prev, ...pData[0] }));
                } else if (pData && typeof pData === 'object' && !Array.isArray(pData)) {
                    setProfile(prev => ({ ...prev, ...pData }));
                    setProfileForm(prev => ({ ...prev, ...pData }));
                }
            }

            if (locationsRes.status === 'fulfilled' && locationsRes.value?.data) {
                const locs = locationsRes.value.data || [];
                setLocations(locs);
                if (locs.length > 0) {
                    setSelectedPoi(locs[0]);
                }
            }
        } catch (error) {
            console.error("Failed to load campus architecture data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCampusData();
    }, []);

    // Dashboard-Grade Spotlight & Cursor Physics
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .campus-card, .quick-action-btn, .poi-card').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Handle Profile Save
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setIsSavingProfile(true);
        try {
            const resp = await axiosInstance.post('/api/campus/institution/update_profile/', profileForm);
            setProfile(resp.data);
            setShowProfileModal(false);
            alert("Institutional profile updated successfully!");
        } catch (err) {
            console.error("Failed to update profile", err);
            alert("Error updating profile. Please ensure you are logged in with Admin rights.");
        } finally {
            setIsSavingProfile(false);
        }
    };

    // Handle Location Add / Edit
    const handleSaveLocation = async (e) => {
        e.preventDefault();
        setIsSavingLocation(true);
        try {
            if (locationForm.id) {
                const resp = await axiosInstance.put(`/api/campus/locations/${locationForm.id}/`, locationForm);
                setLocations(prev => prev.map(loc => loc.id === locationForm.id ? resp.data : loc));
                alert("Location updated successfully!");
            } else {
                const resp = await axiosInstance.post('/api/campus/locations/', locationForm);
                setLocations(prev => [resp.data, ...prev]);
                alert("New POI Location added successfully!");
            }
            setShowLocationModal(false);
        } catch (err) {
            console.error("Failed to save location", err);
            alert("Error saving location. Check required fields or admin permissions.");
        } finally {
            setIsSavingLocation(false);
        }
    };

    // Handle Location Delete
    const handleDeleteLocation = async (locId, locName) => {
        if (window.confirm(`Are you sure you want to remove the location "${locName}"?`)) {
            try {
                await axiosInstance.delete(`/api/campus/locations/${locId}/`);
                setLocations(prev => prev.filter(l => l.id !== locId));
                alert(`Location "${locName}" has been removed.`);
            } catch (err) {
                console.error("Failed to delete location", err);
                alert("Error deleting location. Please check your admin privileges.");
            }
        }
    };

    const openEditLocation = (loc) => {
        setLocationForm({
            id: loc.id,
            name: loc.name || '',
            category: loc.category || 'DEPT',
            building: loc.building || '',
            floor: loc.floor || '',
            room_number: loc.room_number || '',
            description: loc.description || '',
            map_marker_icon: loc.map_marker_icon || 'bi-geo-alt',
            latitude: loc.latitude || '',
            longitude: loc.longitude || ''
        });
        setShowLocationModal(true);
    };

    const openAddLocation = () => {
        setLocationForm({
            id: null,
            name: '',
            category: 'DEPT',
            building: '',
            floor: '',
            room_number: '',
            description: '',
            map_marker_icon: 'bi-geo-alt',
            latitude: '',
            longitude: ''
        });
        setShowLocationModal(true);
    };

    const categories = [
        { key: 'ALL', label: 'All POIs', icon: 'bi-grid-fill' },
        { key: 'DEPT', label: 'Departments', icon: 'bi-laptop' },
        { key: 'LIBRARY', label: 'Library', icon: 'bi-book-half' },
        { key: 'ADMIN', label: 'Administration', icon: 'bi-building-gear' },
        { key: 'CAFETERIA', label: 'Food & Dining', icon: 'bi-cup-hot-fill' },
        { key: 'SPORTS', label: 'Sports Complex', icon: 'bi-dribbble' },
        { key: 'HOSTEL', label: 'Hostels', icon: 'bi-houses-fill' },
        { key: 'PARKING', label: 'Parking Lots', icon: 'bi-p-circle-fill' },
        { key: 'EMERGENCY_EXIT', label: 'Emergency Points', icon: 'bi-exclamation-triangle-fill' },
    ];

    const filteredLocations = locations.filter(loc => {
        const matchesCat = selectedCategory === 'ALL' || loc.category === selectedCategory;
        const query = searchTerm.toLowerCase();
        const matchesSearch = searchTerm === '' ||
            loc.name.toLowerCase().includes(query) ||
            loc.building.toLowerCase().includes(query) ||
            (loc.description && loc.description.toLowerCase().includes(query));
        return matchesCat && matchesSearch;
    });

    const getMapEmbedUrl = (rawEmbed) => {
        if (!rawEmbed) {
            return `https://maps.google.com/maps?q=${encodeURIComponent(profile?.address || 'LJ Institute of Engineering and Technology Ahmedabad')}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
        }
        if (typeof rawEmbed === 'string' && rawEmbed.includes('<iframe')) {
            const match = rawEmbed.match(/src=["']([^"']+)["']/i);
            if (match && match[1] && (match[1].startsWith('http://') || match[1].startsWith('https://'))) {
                return match[1];
            }
        }
        if (typeof rawEmbed === 'string' && (rawEmbed.startsWith('http://') || rawEmbed.startsWith('https://'))) {
            return rawEmbed;
        }
        return `https://maps.google.com/maps?q=${encodeURIComponent(profile?.address || 'LJ Institute of Engineering and Technology Ahmedabad')}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    };

    const openGoogleMaps = () => {
        if (profile?.google_maps_url) {
            window.open(profile.google_maps_url, '_blank', 'noopener,noreferrer');
        } else if (profile?.address) {
            window.open(`https://maps.google.com/?q=${encodeURIComponent(profile.address)}`, '_blank', 'noopener,noreferrer');
        } else {
            window.open('https://maps.google.com/?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad', '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="campus-master-view container-fluid px-3 px-md-4 py-4 position-relative">
            {/* Global Spotlight Layer (Dashboard Physics) */}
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
                .erp-card, .campus-card, .poi-card { 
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
                .erp-card:hover, .campus-card:hover, .poi-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.2) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .campus-card::before, .poi-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .campus-card:hover::before, .poi-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .campus-card > *, .poi-card > * { z-index: 1; position: relative; }

                /* Tab navigation glow & smooth state */
                .tab-nav-btn {
                    transition: all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
                    backdrop-filter: blur(10px);
                    border: 1px solid transparent;
                }
                .tab-nav-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
                }
                .tab-nav-btn.active-tab {
                    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important;
                    color: #ffffff !important;
                    box-shadow: 0 4px 18px rgba(37, 99, 235, 0.35) !important;
                }

                /* Selection glow highlight */
                .card-selected-glow {
                    box-shadow: 0 0 0 2px #2563eb, 0 12px 30px rgba(37, 99, 235, 0.22) !important;
                    border-color: #2563eb !important;
                }

                /* Category filter pills */
                .cat-pill {
                    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid rgba(109, 140, 190, 0.2);
                }
                .cat-pill:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }
                .cat-pill.active-pill {
                    background-color: #2563eb !important;
                    color: #ffffff !important;
                    border-color: #2563eb !important;
                    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3) !important;
                }

                /* Deep font contrast fix */
                .fw-bold, .fw-semibold, .fw-medium { color: #0f172a; }
                .text-muted { color: #475569 !important; }
            `}} />

            {/* Header / Admin Actions */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 gap-3 position-relative" style={{ zIndex: 1 }}>
                <div>
                    <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 shadow-2xs">
                        <i className="bi bi-mortarboard-fill text-warning"></i>
                        <span className="small fw-semibold">Institutional Governance, Academics & Campus POIs</span>
                    </div>
                    <h3 className="fw-bold mb-1 text-dark">
                        <i className="bi bi-building me-2 text-primary"></i>About The Institution
                    </h3>
                    <p className="text-muted small mb-0">Official institutional overview, campus navigation, policies, governance hierarchy, and privilege matrix.</p>
                </div>
                
                {isAdmin && (
                    <div className="d-flex align-items-center gap-2">
                        <button
                            onClick={() => { setProfileForm(profile); setShowProfileModal(true); }}
                            className="btn btn-outline-primary btn-sm rounded-pill fw-bold px-3 shadow-sm tab-nav-btn"
                        >
                            <i className="bi bi-pencil-square me-1"></i> Edit College Info
                        </button>
                        <button
                            onClick={openAddLocation}
                            className="btn btn-primary btn-sm rounded-pill fw-bold px-3 shadow-sm tab-nav-btn"
                        >
                            <i className="bi bi-plus-lg me-1"></i> Add POI Location
                        </button>
                    </div>
                )}
            </div>

            {/* Hero Institution Card with Glassmorphic Gradient */}
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-0 position-relative" style={{ zIndex: 1 }}>
                <div className="p-4 p-md-5 text-white" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)" }}>
                    <div className="row align-items-center g-4">
                        <div className="col-lg-8">
                            <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-25 text-white px-3 py-1 rounded-pill mb-3 border border-primary border-opacity-25 backdrop-blur">
                                <i className="bi bi-award-fill text-warning"></i>
                                <span className="small fw-semibold">AICTE Approved • GTU Affiliated • NAAC Accredited</span>
                            </div>
                            <h2 className="fw-bold mb-2 text-white">{profile.name}</h2>
                            {profile.tagline && (
                                <p className="lead text-light opacity-75 mb-4">{profile.tagline}</p>
                            )}

                            {/* Clickable Address / GPS Navigation Banner */}
                            <div
                                onClick={openGoogleMaps}
                                className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-10 border border-white border-opacity-15 mb-4 transition-all hover-glow cursor-pointer"
                                style={{ cursor: "pointer", backdropFilter: "blur(10px)" }}
                                title="Click to open interactive Google Maps GPS navigation"
                            >
                                <div className="bg-primary rounded-circle p-2 text-white d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                                    style={{ width: "44px", height: "44px" }}>
                                    <i className="bi bi-geo-alt-fill fs-5 text-warning"></i>
                                </div>
                                <div className="flex-grow-1 min-w-0">
                                    <span className="small text-warning fw-bold text-uppercase d-block mb-1">
                                        <i className="bi bi-cursor-fill me-1"></i> Campus Address & Navigation (Click to Map)
                                    </span>
                                    <p className="mb-0 text-white fw-medium small text-truncate">{profile.address}</p>
                                </div>
                                <div className="text-end d-none d-sm-block">
                                    <span className="btn btn-sm btn-light rounded-pill px-3 fw-bold text-dark shadow-sm tab-nav-btn">
                                        <i className="bi bi-map me-1 text-danger"></i> Open GPS Map
                                    </span>
                                </div>
                            </div>

                            {/* Quick Info Badges */}
                            <div className="d-flex flex-wrap gap-2">
                                {profile.contact_email && (
                                    <a href={`mailto:${profile.contact_email}`} className="text-light text-decoration-none small d-flex align-items-center gap-2 bg-white bg-opacity-10 px-3 py-2 rounded-pill border border-white border-opacity-10 tab-nav-btn">
                                        <i className="bi bi-envelope-at text-info"></i> {profile.contact_email}
                                    </a>
                                )}
                                {profile.contact_phone && (
                                    <a href={`tel:${profile.contact_phone}`} className="text-light text-decoration-none small d-flex align-items-center gap-2 bg-white bg-opacity-10 px-3 py-2 rounded-pill border border-white border-opacity-10 tab-nav-btn">
                                        <i className="bi bi-telephone text-success"></i> {profile.contact_phone}
                                    </a>
                                )}
                                {profile.website_url && (
                                    <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="text-light text-decoration-none small d-flex align-items-center gap-2 bg-white bg-opacity-10 px-3 py-2 rounded-pill border border-white border-opacity-10 tab-nav-btn">
                                        <i className="bi bi-globe text-warning"></i> Official Portal
                                    </a>
                                )}
                            </div>
                        </div>

                        <div className="col-lg-4 text-center">
                            <div className="bg-white bg-opacity-10 p-4 rounded-4 border border-white border-opacity-15 backdrop-blur shadow-sm">
                                <div className="display-4 fw-bold text-primary mb-1">
                                    {profile.short_name || 'LJIET'}
                                </div>
                                <p className="small text-light opacity-75 mb-3">Excellence in Engineering & Technology</p>
                                <hr className="border-white border-opacity-25" />
                                <div className="d-flex justify-content-around text-center mt-3">
                                    <div>
                                        <h5 className="fw-bold mb-0 text-white">7+</h5>
                                        <small className="text-white-50">Departments</small>
                                    </div>
                                    <div>
                                        <h5 className="fw-bold mb-0 text-white">15+</h5>
                                        <small className="text-white-50">Student Clubs</small>
                                    </div>
                                    <div>
                                        <h5 className="fw-bold mb-0 text-white">100%</h5>
                                        <small className="text-white-50">OBE Compliant</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs Bar with Dashboard Glassmorphism */}
            <div className="erp-card p-2 mb-4 d-flex flex-wrap gap-2 bg-white shadow-sm position-relative" style={{ zIndex: 1 }}>
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`btn btn-sm rounded-pill px-4 fw-bold tab-nav-btn ${activeTab === 'overview' ? 'active-tab' : 'btn-light text-secondary'}`}
                >
                    <i className="bi bi-info-circle me-1"></i> Vision & Philosophy
                </button>
                <button
                    onClick={() => setActiveTab('policies')}
                    className={`btn btn-sm rounded-pill px-4 fw-bold tab-nav-btn ${activeTab === 'policies' ? 'active-tab' : 'btn-light text-secondary'}`}
                >
                    <i className="bi bi-file-earmark-ruled me-1"></i> Rules & Code of Conduct
                </button>
                <button
                    onClick={() => setActiveTab('map')}
                    className={`btn btn-sm rounded-pill px-4 fw-bold tab-nav-btn ${activeTab === 'map' ? 'active-tab' : 'btn-light text-secondary'}`}
                >
                    <i className="bi bi-pin-map-fill me-1"></i> Campus POIs & Map
                </button>
                <button
                    onClick={() => setActiveTab('hierarchy')}
                    className={`btn btn-sm rounded-pill px-4 fw-bold tab-nav-btn ${activeTab === 'hierarchy' ? 'active-tab' : 'btn-light text-secondary'}`}
                >
                    <i className="bi bi-diagram-3-fill me-1"></i> Governance & Role Privileges
                </button>
            </div>

            {/* Tab Content 1: Overview */}
            {activeTab === 'overview' && (
                <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                    <div className="col-lg-6">
                        <div className="erp-card h-100 p-4 p-md-5 d-flex flex-column">
                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                    <i className="bi bi-eye-fill fs-3"></i>
                                </div>
                                <div>
                                    <h5 className="fw-bold mb-0 text-dark">Institutional Vision</h5>
                                    <p className="text-muted small mb-0">Our strategic aspirations and transformative impact.</p>
                                </div>
                            </div>
                            <p className="text-secondary leading-relaxed mb-4">
                                {profile.vision}
                            </p>

                            <div className="mt-auto pt-4 border-top">
                                <div className="d-flex align-items-center mb-3">
                                    <div className="bg-success bg-opacity-10 text-success rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                        <i className="bi bi-bullseye fs-3"></i>
                                    </div>
                                    <div>
                                        <h5 className="fw-bold mb-0 text-dark">Mission Statement</h5>
                                        <p className="text-muted small mb-0">Core operational pillars guiding pedagogical excellence.</p>
                                    </div>
                                </div>
                                <p className="text-secondary leading-relaxed mb-0">
                                    {profile.mission}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="erp-card h-100 p-4 p-md-5 d-flex flex-column">
                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-warning bg-opacity-10 text-warning rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                    <i className="bi bi-mortarboard-fill fs-3"></i>
                                </div>
                                <div>
                                    <h5 className="fw-bold mb-0 text-dark">Academic Philosophy & Pedagogy</h5>
                                    <p className="text-muted small mb-0">Outcome-Based Education (OBE) and experiential innovation.</p>
                                </div>
                            </div>
                            <p className="text-secondary leading-relaxed mb-4">
                                {profile.academic_philosophy}
                            </p>

                            {profile.history && (
                                <div className="mt-auto pt-4 border-top">
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="bg-info bg-opacity-10 text-info rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                            <i className="bi bi-clock-history fs-3"></i>
                                        </div>
                                        <div>
                                            <h5 className="fw-bold mb-0 text-dark">Our Legacy & Heritage</h5>
                                            <p className="text-muted small mb-0">Lok Jagruti Kendra (LJK) Trust Foundation.</p>
                                        </div>
                                    </div>
                                    <p className="text-secondary leading-relaxed mb-0">
                                        {profile.history}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content 2: Policies */}
            {activeTab === 'policies' && (
                <div className="row g-4 position-relative" style={{ zIndex: 1 }}>
                    <div className="col-lg-6">
                        <div className="erp-card h-100 p-4 p-md-5">
                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-danger bg-opacity-10 text-danger rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                    <i className="bi bi-shield-exclamation fs-3"></i>
                                </div>
                                <div>
                                    <h5 className="fw-bold mb-0 text-dark">Campus Code of Conduct</h5>
                                    <p className="text-muted small mb-0">Anti-ragging statutory mandates and zero-tolerance policies.</p>
                                </div>
                            </div>
                            <div className="alert alert-danger border-0 rounded-4 mb-4 shadow-sm">
                                <div className="d-flex align-items-center gap-2 fw-bold mb-1">
                                    <i className="bi bi-exclamation-octagon-fill"></i> Strict Anti-Ragging Mandate
                                </div>
                                <p className="small mb-0">Ragging in any form is strictly punishable under Supreme Court & AICTE directives. Immediate suspension and police FIR will be lodged.</p>
                            </div>
                            <p className="text-secondary leading-relaxed" style={{ whiteSpace: "pre-wrap" }}>
                                {profile.campus_code_of_conduct}
                            </p>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        <div className="erp-card h-100 p-4 p-md-5">
                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-3 me-3 flex-shrink-0 shadow-sm">
                                    <i className="bi bi-calendar-check fs-3"></i>
                                </div>
                                <div>
                                    <h5 className="fw-bold mb-0 text-dark">Attendance Norms & General Rules</h5>
                                    <p className="text-muted small mb-0">75% GTU mandatory examination eligibility.</p>
                                </div>
                            </div>

                            <h6 className="fw-bold text-dark mb-2">Attendance Policy:</h6>
                            <p className="text-secondary small leading-relaxed mb-4" style={{ whiteSpace: "pre-wrap" }}>
                                {profile.attendance_policies}
                            </p>

                            <h6 className="fw-bold text-dark mb-2">Campus Rules & Guidelines:</h6>
                            <div className="bg-white bg-opacity-60 p-3 rounded-4 small text-secondary border border-light shadow-2xs" style={{ whiteSpace: "pre-wrap" }}>
                                {profile.rules_and_regulations}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content 3: Campus Map & POIs */}
            {activeTab === 'map' && (
                <div className="position-relative" style={{ zIndex: 1 }}>
                    {/* Filter & Search Bar */}
                    <div className="erp-card p-3 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div className="position-relative" style={{ maxWidth: "320px", width: "100%" }}>
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control form-control-sm rounded-pill ps-5 bg-white bg-opacity-70 border shadow-none"
                                placeholder="Search campus buildings, POIs, labs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="d-flex flex-wrap gap-1">
                            {categories.map(cat => (
                                <button
                                    key={cat.key}
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={`btn btn-sm rounded-pill px-3 d-flex align-items-center gap-1 cat-pill ${selectedCategory === cat.key ? 'active-pill' : 'btn-light text-secondary'}`}
                                >
                                    <i className={`bi ${cat.icon}`}></i>
                                    <span>{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* POI Cards Grid */}
                    <div className="row g-3 mb-4">
                        {filteredLocations.length > 0 ? (
                            filteredLocations.map(loc => {
                                const isSelected = selectedPoi?.id === loc.id;
                                return (
                                    <div key={loc.id} className="col-lg-4 col-md-6">
                                        <div
                                            onClick={() => setSelectedPoi(loc)}
                                            className={`poi-card h-100 p-4 d-flex flex-column cursor-pointer ${isSelected ? 'card-selected-glow' : ''}`}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                                                <div className="d-flex align-items-start gap-3">
                                                    <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center p-2 flex-shrink-0 shadow-sm"
                                                        style={{ width: '46px', height: '46px' }}>
                                                        <i className={`bi ${loc.map_marker_icon || 'bi-geo-alt'} fs-4`}></i>
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold text-dark mb-1">{loc.name}</h6>
                                                        <div className="d-flex flex-wrap gap-1">
                                                            <span className="badge bg-secondary bg-opacity-10 text-secondary small">
                                                                {loc.building}
                                                            </span>
                                                            {loc.floor && (
                                                                <span className="badge bg-light text-dark border small">
                                                                    {loc.floor}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {isAdmin && (
                                                    <div className="btn-group">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); openEditLocation(loc); }}
                                                            className="btn btn-outline-secondary btn-sm p-1 px-2 rounded-start-3 tab-nav-btn"
                                                            title="Edit POI"
                                                        >
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteLocation(loc.id, loc.name); }}
                                                            className="btn btn-outline-danger btn-sm p-1 px-2 rounded-end-3 tab-nav-btn"
                                                            title="Delete POI"
                                                        >
                                                            <i className="bi bi-trash3"></i>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {loc.description && (
                                                <p className="text-secondary small mt-2 mb-3 flex-grow-1">
                                                    {loc.description}
                                                </p>
                                            )}

                                            <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                                                <span className="badge bg-primary bg-opacity-10 text-primary text-uppercase px-2 py-1" style={{ fontSize: '0.7rem' }}>
                                                    {loc.category}
                                                </span>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openGoogleMaps(); }}
                                                    className="btn btn-link btn-sm text-decoration-none p-0 text-primary fw-bold"
                                                >
                                                    Navigate <i className="bi bi-arrow-right-short"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-12">
                                <div className="erp-card text-center py-5">
                                    <i className="bi bi-pin-map display-6 text-muted mb-2 d-block"></i>
                                    <p className="mb-0 text-muted">No campus locations match your filter query.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Embedded Google Map Card */}
                    {getMapEmbedUrl(profile.interactive_map_embed) && (
                        <div className="erp-card p-0 overflow-hidden shadow-sm">
                            <div className="p-4 border-bottom d-flex justify-content-between align-items-center bg-white">
                                <div>
                                    <h5 className="fw-bold mb-0 text-dark">
                                        <i className="bi bi-map text-primary me-2"></i>Live Satellite & Campus Map
                                    </h5>
                                    <small className="text-muted">High-precision interactive geospatial map embed.</small>
                                </div>
                                <button
                                    onClick={openGoogleMaps}
                                    className="btn btn-outline-primary btn-sm rounded-pill fw-bold px-3 shadow-sm tab-nav-btn"
                                >
                                    <i className="bi bi-box-arrow-up-right me-1"></i> Fullscreen GPS Navigation
                                </button>
                            </div>
                            <div className="p-4" style={{ backgroundColor: "#f8fafc" }}>
                                <div className="rounded-4 overflow-hidden shadow-sm border" style={{ height: "460px" }}>
                                    <iframe
                                        src={getMapEmbedUrl(profile.interactive_map_embed)}
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0 }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title="LJIET Campus Map"
                                    ></iframe>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Tab Content 4: Organisational Tree & Role Privileges */}
            {activeTab === 'hierarchy' && (
                <OrgHierarchyChart />
            )}

            {/* ADMIN MODAL: Edit Institution Profile */}
            {showProfileModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-dark text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-pencil-square text-warning me-2"></i>Edit Institutional Information
                                    </h5>
                                    <p className="text-white-50 small mb-0">Update core college identity, contact coordinates, vision, and policies.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowProfileModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveProfile}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-md-8">
                                            <label className="form-label fw-bold small text-dark">College Full Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={profileForm.name}
                                                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Short Name / Acronym</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={profileForm.short_name}
                                                onChange={(e) => setProfileForm({ ...profileForm, short_name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Tagline / Motto</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={profileForm.tagline}
                                                onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Physical Address</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={profileForm.address}
                                                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Google Maps Navigation Link (Click-to-Map URL)</label>
                                            <input
                                                type="url"
                                                className="form-control rounded-3"
                                                value={profileForm.google_maps_url}
                                                onChange={(e) => setProfileForm({ ...profileForm, google_maps_url: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Interactive Map Embed URL (Google Maps Embed)</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="https://maps.google.com/maps?q=...&output=embed"
                                                value={profileForm.interactive_map_embed || ''}
                                                onChange={(e) => setProfileForm({ ...profileForm, interactive_map_embed: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Official Contact Email</label>
                                            <input
                                                type="email"
                                                className="form-control rounded-3"
                                                value={profileForm.contact_email}
                                                onChange={(e) => setProfileForm({ ...profileForm, contact_email: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Official Phone</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={profileForm.contact_phone}
                                                onChange={(e) => setProfileForm({ ...profileForm, contact_phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bold small text-dark">Official Website</label>
                                            <input
                                                type="url"
                                                className="form-control rounded-3"
                                                value={profileForm.website_url}
                                                onChange={(e) => setProfileForm({ ...profileForm, website_url: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Institutional Vision</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                value={profileForm.vision}
                                                onChange={(e) => setProfileForm({ ...profileForm, vision: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Mission Statement</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                value={profileForm.mission}
                                                onChange={(e) => setProfileForm({ ...profileForm, mission: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Academic Philosophy</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                value={profileForm.academic_philosophy}
                                                onChange={(e) => setProfileForm({ ...profileForm, academic_philosophy: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Campus Code of Conduct</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="3"
                                                value={profileForm.campus_code_of_conduct}
                                                onChange={(e) => setProfileForm({ ...profileForm, campus_code_of_conduct: e.target.value })}
                                            ></textarea>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Attendance Policies</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                value={profileForm.attendance_policies}
                                                onChange={(e) => setProfileForm({ ...profileForm, attendance_policies: e.target.value })}
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 tab-nav-btn"
                                        onClick={() => setShowProfileModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm tab-nav-btn"
                                        disabled={isSavingProfile}
                                    >
                                        {isSavingProfile ? 'Saving...' : 'Save Profile Changes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ADMIN MODAL: Add / Edit POI Location */}
            {showLocationModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(10px)' }}>
                    <div className="modal-dialog modal-md modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <div>
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-geo-alt-fill me-2"></i>
                                        {locationForm.id ? 'Edit POI Location' : 'Add New POI Location'}
                                    </h5>
                                    <p className="text-white-50 small mb-0">Configure campus landmark, building, category, and map icon.</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowLocationModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleSaveLocation}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Location Name</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Central Library, GPU Computing Lab"
                                                value={locationForm.name}
                                                onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Category</label>
                                            <select
                                                className="form-select rounded-3"
                                                value={locationForm.category}
                                                onChange={(e) => setLocationForm({ ...locationForm, category: e.target.value })}
                                            >
                                                <option value="DEPT">Academic Department</option>
                                                <option value="LIBRARY">Central Library</option>
                                                <option value="ADMIN">Administrative Office</option>
                                                <option value="CAFETERIA">Cafeteria / Dining</option>
                                                <option value="SPORTS">Sports Complex</option>
                                                <option value="HOSTEL">Hostel</option>
                                                <option value="PARKING">Parking Area</option>
                                                <option value="EMERGENCY_EXIT">Emergency Assembly Point</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Building / Block</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Block A, Workshop Complex"
                                                value={locationForm.building}
                                                onChange={(e) => setLocationForm({ ...locationForm, building: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Floor</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Ground Floor, 3rd Floor"
                                                value={locationForm.floor}
                                                onChange={(e) => setLocationForm({ ...locationForm, floor: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-bold small text-dark">Room / Lab Number</label>
                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                placeholder="e.g. Room 302, Lab 4"
                                                value={locationForm.room_number}
                                                onChange={(e) => setLocationForm({ ...locationForm, room_number: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-bold small text-dark">Description / Operational Hours</label>
                                            <textarea
                                                className="form-control rounded-3"
                                                rows="2"
                                                placeholder="Key functions, accessibility, and opening timings"
                                                value={locationForm.description}
                                                onChange={(e) => setLocationForm({ ...locationForm, description: e.target.value })}
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-secondary rounded-pill px-4 tab-nav-btn"
                                        onClick={() => setShowLocationModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm tab-nav-btn"
                                        disabled={isSavingLocation}
                                    >
                                        {isSavingLocation ? 'Saving...' : locationForm.id ? 'Update Location' : 'Create Location'}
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
