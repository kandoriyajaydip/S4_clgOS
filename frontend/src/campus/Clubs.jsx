import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

export default function Clubs() {
    const { user } = useContext(AuthContext);
    const [clubs, setClubs] = useState([]);
    const [selectedClub, setSelectedClub] = useState(null);
    const [clubDetailData, setClubDetailData] = useState({
        events: [],
        announcements: [],
        documents: [],
        meetings: [],
        achievements: []
    });
    const [joinRequests, setJoinRequests] = useState([]);
    const [activeClubTab, setActiveClubTab] = useState('overview');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Spotlight Physics Engine Ref
    const spotlightRef = useRef(null);

    // Join Modal state
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [targetClubForJoin, setTargetClubForJoin] = useState(null);
    const [joinMessage, setJoinMessage] = useState('');
    const [isSubmittingJoin, setIsSubmittingJoin] = useState(false);

    // Voting state
    const [votingRemarks, setVotingRemarks] = useState({});
    const [isVoting, setIsVoting] = useState(false);

    const isAdmin = Boolean(user?.is_superuser || user?.is_staff || user?.role?.toLowerCase() === 'admin');

    // Load initial clubs and pending requests
    const fetchClubsAndRequests = async () => {
        setIsLoading(true);
        try {
            const [clubsRes, reqsRes] = await Promise.all([
                axiosInstance.get('/api/campus/clubs/'),
                axiosInstance.get('/api/campus/club-requests/').catch(() => ({ data: [] }))
            ]);
            setClubs(clubsRes.data || []);
            setJoinRequests(reqsRes.data || []);
        } catch (error) {
            console.error("Failed to load clubs ecosystem", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClubsAndRequests();
    }, []);

    // Dashboard-Grade Spotlight & Cursor Tracking
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.erp-card, .club-card, .quick-action-btn').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Load rich detail data when a specific club is selected
    useEffect(() => {
        if (!selectedClub) return;

        const fetchClubSubresources = async () => {
            try {
                const [eventsRes, annRes, docsRes, meetRes, achRes] = await Promise.all([
                    axiosInstance.get(`/api/campus/events/?club=${selectedClub.id}`).catch(() => ({ data: [] })),
                    axiosInstance.get(`/api/campus/announcements/?club=${selectedClub.id}`).catch(() => ({ data: [] })),
                    axiosInstance.get(`/api/campus/documents/?club=${selectedClub.id}`).catch(() => ({ data: [] })),
                    axiosInstance.get(`/api/campus/meetings/?club=${selectedClub.id}`).catch(() => ({ data: [] })),
                    axiosInstance.get(`/api/campus/achievements/?club=${selectedClub.id}`).catch(() => ({ data: [] })),
                ]);

                setClubDetailData({
                    events: eventsRes.data || [],
                    announcements: annRes.data || [],
                    documents: docsRes.data || [],
                    meetings: meetRes.data || [],
                    achievements: achRes.data || []
                });
            } catch (err) {
                console.error("Failed to load subresources for club", err);
            }
        };

        fetchClubSubresources();
    }, [selectedClub]);

    const categories = [
        { key: 'ALL', label: 'All Communities', icon: 'bi-grid' },
        { key: 'TECHNICAL', label: 'Technical & Coding', icon: 'bi-code-slash' },
        { key: 'CULTURAL', label: 'Cultural & Arts', icon: 'bi-palette' },
        { key: 'SPORTS', label: 'Sports & Athletics', icon: 'bi-trophy' },
        { key: 'SOCIAL', label: 'Social & NSS', icon: 'bi-heart' },
        { key: 'LITERARY', label: 'Literary & Debating', icon: 'bi-feather' },
        { key: 'ACADEMIC', label: 'Academic Chapters', icon: 'bi-book' },
    ];

    const filteredClubs = clubs.filter(c => {
        const matchesCategory = selectedCategory === 'ALL' || c.category === selectedCategory;
        const query = searchTerm.toLowerCase();
        const matchesSearch = searchTerm === '' ||
            c.name.toLowerCase().includes(query) ||
            (c.objectives && c.objectives.toLowerCase().includes(query)) ||
            (c.faculty_mentor_name && c.faculty_mentor_name.toLowerCase().includes(query));
        return matchesCategory && matchesSearch;
    });

    const handleOpenJoinModal = (club) => {
        setTargetClubForJoin(club);
        setJoinMessage('');
        setShowJoinModal(true);
    };

    const submitJoinRequest = async (e) => {
        e.preventDefault();
        if (!targetClubForJoin) return;
        setIsSubmittingJoin(true);

        try {
            await axiosInstance.post('/api/campus/club-requests/', {
                club_id: targetClubForJoin.id,
                message: joinMessage
            });
            alert(`Your join request for ${targetClubForJoin.name} has been broadcast to the club executive council!`);
            setShowJoinModal(false);
            fetchClubsAndRequests();
        } catch (error) {
            if (error.response?.data?.message) {
                alert(error.response.data.message);
            } else if (error.response?.status === 400) {
                alert("You already have an active request pending or are already a registered member.");
            } else {
                alert("Failed to submit request. Please ensure you are logged in.");
            }
        } finally {
            setIsSubmittingJoin(false);
        }
    };

    const handleCastVote = async (requestId, voteChoice) => {
        setIsVoting(true);
        try {
            const remarks = votingRemarks[requestId] || '';
            const resp = await axiosInstance.post(`/api/campus/club-requests/${requestId}/vote/`, {
                vote: voteChoice,
                remarks: remarks
            });

            alert(resp.data?.message || `Vote cast as ${voteChoice}`);
            // Refresh requests
            const reqsRes = await axiosInstance.get('/api/campus/club-requests/');
            setJoinRequests(reqsRes.data || []);
        } catch (error) {
            alert(error.response?.data?.error || "Failed to cast vote. You must be an elected leader for this club.");
        } finally {
            setIsVoting(false);
        }
    };

    // Check if the current user is a leader in any club to show the Governance Voting Center
    const isClubLeaderOrAdmin = isAdmin ||
        clubs.some(c => c.leaders?.some(l => l.user === user?.id || l.student_name === user?.username));

    if (isLoading && clubs.length === 0) {
        return (
            <div className="erp-card shadow-sm border-0 rounded-4 overflow-hidden mb-4 p-5 text-center bg-white">
                <div className="spinner-border text-primary mx-auto mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                <h5 className="fw-bold text-dark mb-1">Loading Student Communities & Quorums</h5>
                <p className="text-muted small mb-0">Synchronizing student bodies and council agendas...</p>
            </div>
        );
    }

    return (
        <div className="clubs-master-view container-fluid px-3 px-md-4 py-4 position-relative">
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
                .erp-card, .club-card { 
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
                .erp-card:hover, .club-card:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.02);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 18px 45px rgba(109, 140, 190, 0.2) !important;
                    transform: translateY(-4px) scale(1.015);
                    z-index: 5;
                }
                .erp-card::before, .club-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(37, 99, 235, 0.15), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.2s ease;
                    z-index: 0;
                }
                .erp-card:hover::before, .club-card:hover::before {
                    opacity: 1;
                }
                .erp-card > *, .club-card > * { z-index: 1; position: relative; }

                .club-pill-btn {
                    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
                    border: 1px solid rgba(109, 140, 190, 0.2);
                }
                .club-pill-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                }
                .club-pill-btn.active-pill {
                    background-color: #2563eb !important;
                    color: #ffffff !important;
                    border-color: #2563eb !important;
                    box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3) !important;
                }

                .fw-bold, .fw-semibold, .fw-medium { color: #0f172a; }
                .text-muted { color: #475569 !important; }
            `}} />

            {/* Main Header */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-2 gap-3 position-relative" style={{ zIndex: 1 }}>
                <div>
                    <div className="d-inline-flex align-items-center gap-2 bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-pill mb-2 border border-primary border-opacity-25 shadow-2xs">
                        <i className="bi bi-people-fill text-warning"></i>
                        <span className="small fw-semibold">Student Governance & Societies</span>
                    </div>
                    <h3 className="fw-bold mb-1 text-dark">
                        <i className="bi bi-people-fill me-2 text-primary"></i>Student Clubs & Communities
                    </h3>
                    <p className="text-muted small mb-0">Decentralized student-governed societies, technical hackathons, cultural festivals, and leadership quorum voting.</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    {isAdmin && (
                        <a
                            href="http://127.0.0.1:8000/admin/campus/club/add/"
                            className="btn btn-primary btn-sm rounded-pill fw-bold shadow-sm px-3 flex-shrink-0 club-pill-btn"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <i className="bi bi-plus-lg me-1"></i> Form Club
                        </a>
                    )}
                </div>
            </div>

            {/* If a club is selected, render the Club Hub Detail View */}
            {selectedClub ? (
                <div className="position-relative" style={{ zIndex: 1 }}>
                    {/* Club Header Card */}
                    <div className="erp-card overflow-hidden mb-4 p-4 p-md-5"
                        style={{
                            background: "linear-gradient(135deg, rgba(30, 58, 138, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)",
                            color: "#ffffff"
                        }}>
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-4">
                            <div>
                                <button
                                    onClick={() => setSelectedClub(null)}
                                    className="btn btn-outline-light btn-sm rounded-pill fw-bold mb-3 px-3 club-pill-btn"
                                >
                                    <i className="bi bi-arrow-left me-1"></i> Back to Directory
                                </button>
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <span className="badge bg-primary text-uppercase px-2 py-1 small">
                                        {selectedClub.category}
                                    </span>
                                    {selectedClub.founded_year && (
                                        <span className="badge bg-white bg-opacity-25 text-white small">
                                            Est. {selectedClub.founded_year}
                                        </span>
                                    )}
                                </div>
                                <h2 className="fw-bold text-white mb-2">{selectedClub.name}</h2>
                                {selectedClub.tagline && (
                                    <p className="lead text-light opacity-75 mb-3">{selectedClub.tagline}</p>
                                )}

                                <div className="d-flex flex-wrap gap-3 text-white-50 small">
                                    {selectedClub.faculty_mentor_name && (
                                        <span><i className="bi bi-person-badge text-warning me-1"></i> Mentor: <strong>{selectedClub.faculty_mentor_name}</strong></span>
                                    )}
                                    {selectedClub.meeting_schedule && (
                                        <span><i className="bi bi-calendar3 text-info me-1"></i> Meet: <strong>{selectedClub.meeting_schedule}</strong></span>
                                    )}
                                    {selectedClub.official_email && (
                                        <span><i className="bi bi-envelope text-light me-1"></i> {selectedClub.official_email}</span>
                                    )}
                                </div>
                            </div>

                            <div className="d-flex flex-column gap-2 flex-shrink-0">
                                <button
                                    onClick={() => handleOpenJoinModal(selectedClub)}
                                    className="btn btn-light text-primary fw-bold rounded-pill px-4 shadow-sm club-pill-btn"
                                >
                                    <i className="bi bi-send-plus-fill me-2"></i> Join Community
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sub Navigation */}
                    <div className="erp-card p-2 mb-4">
                        <ul className="nav nav-pills d-flex flex-wrap gap-2 border-0">
                            <li className="nav-item">
                                <button
                                    className={`nav-link rounded-pill fw-bold py-2 px-3 club-pill-btn ${activeClubTab === 'overview' ? 'active-pill' : 'text-secondary'}`}
                                    onClick={() => setActiveClubTab('overview')}
                                >
                                    <i className="bi bi-info-circle me-1"></i> Overview & Leadership
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link rounded-pill fw-bold py-2 px-3 club-pill-btn ${activeClubTab === 'announcements' ? 'active-pill' : 'text-secondary'}`}
                                    onClick={() => setActiveClubTab('announcements')}
                                >
                                    <i className="bi bi-megaphone me-1"></i> Announcements ({clubDetailData.announcements.length})
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link rounded-pill fw-bold py-2 px-3 club-pill-btn ${activeClubTab === 'events' ? 'active-pill' : 'text-secondary'}`}
                                    onClick={() => setActiveClubTab('events')}
                                >
                                    <i className="bi bi-calendar-event me-1"></i> Events ({clubDetailData.events.length})
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link rounded-pill fw-bold py-2 px-3 club-pill-btn ${activeClubTab === 'documents' ? 'active-pill' : 'text-secondary'}`}
                                    onClick={() => setActiveClubTab('documents')}
                                >
                                    <i className="bi bi-file-earmark-text me-1"></i> Documents ({clubDetailData.documents.length})
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link rounded-pill fw-bold py-2 px-3 club-pill-btn ${activeClubTab === 'achievements' ? 'active-pill' : 'text-secondary'}`}
                                    onClick={() => setActiveClubTab('achievements')}
                                >
                                    <i className="bi bi-trophy me-1"></i> Hall of Fame ({clubDetailData.achievements.length})
                                </button>
                            </li>
                        </ul>
                    </div>

                    {/* Tab 1: Overview & Leadership */}
                    {activeClubTab === 'overview' && (
                        <div className="row g-4">
                            <div className="col-lg-7">
                                <div className="erp-card p-4 mb-4">
                                    <h5 className="fw-bold text-dark mb-3">
                                        <i className="bi bi-bullseye text-primary me-2"></i>Mission & Objectives
                                    </h5>
                                    <p className="text-secondary leading-relaxed" style={{ whiteSpace: "pre-wrap" }}>
                                        {selectedClub.objectives || "Dedicated to empowering students through hands-on collaboration."}
                                    </p>
                                </div>

                                {selectedClub.membership_guidelines && (
                                    <div className="erp-card p-4">
                                        <h5 className="fw-bold text-dark mb-3">
                                            <i className="bi bi-check-circle-fill text-success me-2"></i>Membership Criteria & Code
                                        </h5>
                                        <div className="p-3 bg-white bg-opacity-70 rounded-3 text-secondary small border" style={{ whiteSpace: "pre-wrap" }}>
                                            {selectedClub.membership_guidelines}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="col-lg-5">
                                <div className="erp-card p-4">
                                    <h5 className="fw-bold text-dark mb-3">
                                        <i className="bi bi-people-fill text-primary me-2"></i>Executive Leadership Council
                                    </h5>
                                    <div className="d-flex flex-column gap-3">
                                        {selectedClub.leaders && selectedClub.leaders.length > 0 ? (
                                            selectedClub.leaders.map((leader, idx) => (
                                                <div key={idx} className="p-3 bg-white bg-opacity-70 rounded-3 d-flex align-items-center justify-content-between border">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                                                            style={{ width: '40px', height: '40px' }}>
                                                            {leader.student_name ? leader.student_name.charAt(0).toUpperCase() : 'L'}
                                                        </div>
                                                        <div>
                                                            <div className="fw-bold text-dark">{leader.student_name}</div>
                                                            <small className="badge bg-primary bg-opacity-10 text-primary">{leader.role_designation}</small>
                                                        </div>
                                                    </div>
                                                    {leader.can_approve_requests && (
                                                        <span className="badge bg-success bg-opacity-10 text-success small" title="Voting Quorum Member">
                                                            <i className="bi bi-shield-check me-1"></i> Quorum Member
                                                        </span>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-muted small mb-0">Leadership elections pending for this semester.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Announcements */}
                    {activeClubTab === 'announcements' && (
                        <div className="row g-3">
                            {clubDetailData.announcements.length > 0 ? (
                                clubDetailData.announcements.map(ann => (
                                    <div key={ann.id} className="col-12">
                                        <div className={`erp-card p-4 ${ann.is_pinned ? 'border-start border-warning border-4' : ''}`}>
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <div className="d-flex align-items-center gap-2">
                                                    {ann.is_pinned && (
                                                        <span className="badge bg-warning text-dark small"><i className="bi bi-pin-angle-fill me-1"></i> Pinned</span>
                                                    )}
                                                    <h5 className="fw-bold mb-0 text-dark">{ann.title}</h5>
                                                </div>
                                                <small className="text-muted">{new Date(ann.created_at).toLocaleDateString()}</small>
                                            </div>
                                            <p className="text-secondary mb-0 small" style={{ whiteSpace: "pre-wrap" }}>
                                                {ann.content}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <i className="bi bi-megaphone text-muted display-4 mb-2 d-block opacity-50"></i>
                                    <p className="text-muted">No announcements posted recently by this club.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 3: Events */}
                    {activeClubTab === 'events' && (
                        <div className="row g-4">
                            {clubDetailData.events.length > 0 ? (
                                clubDetailData.events.map(ev => (
                                    <div key={ev.id} className="col-lg-6">
                                        <div className="erp-card p-4 d-flex flex-column h-100">
                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                <h5 className="fw-bold text-dark mb-0">{ev.title}</h5>
                                                <span className="badge bg-primary bg-opacity-10 text-primary">{ev.event_type}</span>
                                            </div>
                                            <p className="text-secondary small mb-3 flex-grow-1" style={{ whiteSpace: "pre-wrap" }}>
                                                {ev.description}
                                            </p>
                                            <div className="p-3 bg-white bg-opacity-70 rounded-3 small mb-3 border">
                                                <div className="d-flex align-items-center gap-2 text-dark mb-1">
                                                    <i className="bi bi-calendar-event text-primary"></i>
                                                    <span>{new Date(ev.start_time).toLocaleString()}</span>
                                                </div>
                                                {ev.venue && (
                                                    <div className="d-flex align-items-center gap-2 text-dark">
                                                        <i className="bi bi-geo-alt text-danger"></i>
                                                        <span>{ev.venue}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {ev.registration_link && (
                                                <a href={ev.registration_link} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm rounded-pill fw-bold w-100 club-pill-btn">
                                                    Register Now <i className="bi bi-box-arrow-up-right ms-1"></i>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <i className="bi bi-calendar-x text-muted display-4 mb-2 d-block opacity-50"></i>
                                    <p className="text-muted">No scheduled upcoming events for this club at present.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 4: Documents */}
                    {activeClubTab === 'documents' && (
                        <div className="row g-3">
                            {clubDetailData.documents.length > 0 ? (
                                clubDetailData.documents.map(doc => (
                                    <div key={doc.id} className="col-lg-6">
                                        <div className="erp-card p-4 d-flex align-items-center justify-content-between">
                                            <div className="d-flex align-items-center gap-3">
                                                <i className="bi bi-file-earmark-pdf-fill text-danger fs-2"></i>
                                                <div>
                                                    <h6 className="fw-bold text-dark mb-0">{doc.title}</h6>
                                                    <small className="text-muted">{doc.document_type} • v{doc.version || '1.0'}</small>
                                                </div>
                                            </div>
                                            {doc.file_url ? (
                                                <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm rounded-pill fw-bold club-pill-btn">
                                                    <i className="bi bi-download me-1"></i> View
                                                </a>
                                            ) : (
                                                <span className="badge bg-secondary bg-opacity-10 text-secondary">Archived</span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <i className="bi bi-folder2-open text-muted display-4 mb-2 d-block opacity-50"></i>
                                    <p className="text-muted">No public documents or constitutions uploaded yet.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 5: Hall of Fame / Achievements */}
                    {activeClubTab === 'achievements' && (
                        <div className="row g-4">
                            {clubDetailData.achievements.length > 0 ? (
                                clubDetailData.achievements.map(ach => (
                                    <div key={ach.id} className="col-lg-6">
                                        <div className="erp-card p-4 h-100">
                                            <div className="d-flex align-items-center gap-3 mb-3">
                                                <div className="bg-warning bg-opacity-10 text-warning rounded-circle p-2 d-flex align-items-center justify-content-center"
                                                    style={{ width: '45px', height: '45px' }}>
                                                    <i className="bi bi-trophy-fill fs-4"></i>
                                                </div>
                                                <div>
                                                    <h5 className="fw-bold text-dark mb-0">{ach.title}</h5>
                                                    <small className="text-muted">{ach.achievement_date}</small>
                                                </div>
                                            </div>
                                            <p className="text-secondary small mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                                {ach.description}
                                            </p>
                                            {ach.awarding_body && (
                                                <div className="mt-3 small text-muted">
                                                    <strong>Awarded By:</strong> {ach.awarding_body}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <i className="bi bi-trophy text-muted display-4 mb-2 d-block opacity-50"></i>
                                    <p className="text-muted">No achievements recorded yet for this society.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="position-relative" style={{ zIndex: 1 }}>
                    {/* Club Directory Search & Categories */}
                    <div className="erp-card p-4 mb-4">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
                            <div className="position-relative flex-grow-1" style={{ maxWidth: "420px" }}>
                                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                                <input
                                    type="text"
                                    className="form-control rounded-pill ps-5 bg-white bg-opacity-70 border shadow-none"
                                    placeholder="Search clubs, coding societies, arts chapters..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="text-muted small">
                                Showing <strong>{filteredClubs.length}</strong> active clubs
                            </div>
                        </div>

                        {/* Category Filter Pills */}
                        <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                            {categories.map(cat => (
                                <button
                                    key={cat.key}
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={`btn btn-sm rounded-pill fw-semibold px-3 d-flex align-items-center gap-1 club-pill-btn ${selectedCategory === cat.key ? 'active-pill' : 'btn-light text-secondary'}`}
                                >
                                    <i className={`bi ${cat.icon}`}></i>
                                    <span>{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Clubs Grid */}
                    <div className="row g-4 mb-5">
                        {filteredClubs.length > 0 ? (
                            filteredClubs.map((club) => (
                                <div key={club.id} className="col-lg-4 col-md-6">
                                    <div className="club-card h-100 p-4 d-flex flex-column">
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center p-2 flex-shrink-0 shadow-sm"
                                                    style={{ width: "48px", height: "48px" }}>
                                                    <i className="bi bi-people fs-4"></i>
                                                </div>
                                                <div>
                                                    <h5 className="fw-bold mb-0 text-dark">{club.name}</h5>
                                                    <span className="badge bg-primary bg-opacity-10 text-primary text-uppercase px-2 py-1 mt-1" style={{ fontSize: '0.65rem' }}>
                                                        {club.category}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {club.tagline && (
                                            <p className="text-muted small fst-italic mb-2">{club.tagline}</p>
                                        )}

                                        {club.objectives && (
                                            <p className="text-secondary small mb-4 flex-grow-1" style={{ whiteSpace: 'pre-wrap' }}>
                                                {club.objectives.length > 140 ? `${club.objectives.substring(0, 140)}...` : club.objectives}
                                            </p>
                                        )}

                                        {/* Leaders Snippet */}
                                        {club.leaders && club.leaders.length > 0 && (
                                            <div className="p-2 px-3 bg-white bg-opacity-70 rounded-3 mb-3 small border">
                                                <span className="text-muted">Leadership: </span>
                                                <strong className="text-dark">
                                                    {club.leaders.map(l => `${l.student_name} (${l.role_designation})`).slice(0, 2).join(', ')}
                                                </strong>
                                            </div>
                                        )}

                                        <div className="d-flex gap-2 mt-auto pt-3 border-top">
                                            <button
                                                onClick={() => setSelectedClub(club)}
                                                className="btn btn-outline-primary btn-sm rounded-pill fw-bold flex-grow-1 club-pill-btn"
                                            >
                                                <i className="bi bi-door-open me-1"></i> Explore Hub
                                            </button>
                                            <button
                                                onClick={() => handleOpenJoinModal(club)}
                                                className="btn btn-primary btn-sm rounded-pill fw-bold px-3 shadow-sm club-pill-btn"
                                            >
                                                <i className="bi bi-send-fill me-1"></i> Join
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12">
                                <div className="erp-card text-center py-5">
                                    <i className="bi bi-inbox display-5 text-muted mb-2 d-block opacity-75"></i>
                                    <h5 className="fw-bold text-dark">No Communities Found</h5>
                                    <p className="mb-0 text-muted small">No student communities matched your search criteria.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Decentralized Governance & Leadership Quorum Voting Portal */}
                    {isClubLeaderOrAdmin && (
                        <div className="erp-card p-4 overflow-hidden mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                                <div>
                                    <h5 className="fw-bold mb-1 text-dark">
                                        <i className="bi bi-shield-lock-fill text-primary me-2"></i>Executive Leadership Quorum & Voting Portal
                                    </h5>
                                    <p className="text-muted small mb-0">Cast decentralized votes on applicant membership requests for your club societies.</p>
                                </div>
                                <span className="badge bg-primary rounded-pill px-3 py-2">
                                    {joinRequests.filter(r => r.status === 'PENDING').length} Pending Quorum Votes
                                </span>
                            </div>

                            {joinRequests.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light small text-uppercase">
                                            <tr>
                                                <th>Applicant</th>
                                                <th>Club Society</th>
                                                <th>Statement / Motivation</th>
                                                <th>Status</th>
                                                <th>Voting Tally</th>
                                                <th className="text-end">Cast Quorum Vote</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {joinRequests.map(req => (
                                                <tr key={req.id}>
                                                    <td>
                                                        <div className="fw-bold text-dark">{req.user_name}</div>
                                                        <small className="text-muted">{req.user_email || 'Student'}</small>
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-light text-dark border">{req.club_name}</span>
                                                    </td>
                                                    <td style={{ maxWidth: "250px" }}>
                                                        <small className="text-secondary text-truncate d-block" title={req.message}>
                                                            {req.message || "No motivation provided."}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${req.status === 'APPROVED' ? 'bg-success' : req.status === 'REJECTED' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <small className="text-muted">
                                                            {req.votes ? `${req.votes.filter(v => v.vote === 'APPROVE').length} Appr / ${req.votes.filter(v => v.vote === 'REJECT').length} Rej` : 'No votes yet'}
                                                        </small>
                                                    </td>
                                                    <td className="text-end">
                                                        {req.status === 'PENDING' ? (
                                                            <div className="d-inline-flex gap-2 align-items-center">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Remarks..."
                                                                    className="form-control form-control-sm rounded-pill"
                                                                    style={{ width: "120px" }}
                                                                    value={votingRemarks[req.id] || ''}
                                                                    onChange={(e) => setVotingRemarks({ ...votingRemarks, [req.id]: e.target.value })}
                                                                />
                                                                <button
                                                                    onClick={() => handleCastVote(req.id, 'APPROVE')}
                                                                    className="btn btn-success btn-sm rounded-pill px-3 fw-bold club-pill-btn"
                                                                    disabled={isVoting}
                                                                >
                                                                    <i className="bi bi-hand-thumbs-up me-1"></i> Approve
                                                                </button>
                                                                <button
                                                                    onClick={() => handleCastVote(req.id, 'REJECT')}
                                                                    className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold club-pill-btn"
                                                                    disabled={isVoting}
                                                                >
                                                                    <i className="bi bi-hand-thumbs-down me-1"></i> Reject
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-muted small">Quorum Concluded</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-4">
                                    <i className="bi bi-clipboard-check display-6 text-muted mb-2 d-block opacity-50"></i>
                                    <p className="text-muted mb-0">No active join requests requiring leadership quorum voting.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Modal for Joining a Club */}
            {showJoinModal && targetClubForJoin && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", backdropFilter: "blur(10px)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header bg-primary text-white p-4 border-0" style={{ background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)" }}>
                                <h5 className="modal-title fw-bold">
                                    Join {targetClubForJoin.name}
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowJoinModal(false)}></button>
                            </div>
                            <form onSubmit={submitJoinRequest}>
                                <div className="modal-body p-4" style={{ backgroundColor: "#f8fafc" }}>
                                    <p className="text-secondary small mb-3">
                                        Explain your interests, technical or creative skills, and why you want to contribute to <strong>{targetClubForJoin.name}</strong>.
                                    </p>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-dark">Statement of Interest / Motivation</label>
                                        <textarea
                                            className="form-control rounded-3"
                                            rows="4"
                                            placeholder="Write a brief statement (max 200 characters)..."
                                            maxLength={200}
                                            required
                                            value={joinMessage}
                                            onChange={(e) => setJoinMessage(e.target.value)}
                                        ></textarea>
                                        <div className="text-end text-muted small mt-1">{joinMessage.length}/200 chars</div>
                                    </div>
                                    <div className="alert alert-info border-0 rounded-3 small mb-0">
                                        <i className="bi bi-info-circle me-1"></i> Membership is subject to the constitutional quorum approval of the club's executive leaders.
                                    </div>
                                </div>
                                <div className="modal-footer bg-white p-3 border-top">
                                    <button type="button" className="btn btn-secondary rounded-pill px-4 club-pill-btn" onClick={() => setShowJoinModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm club-pill-btn" disabled={isSubmittingJoin}>
                                        {isSubmittingJoin ? 'Submitting...' : 'Submit Join Request'}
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
