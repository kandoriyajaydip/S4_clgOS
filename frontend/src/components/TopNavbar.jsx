import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

const SEARCH_INDEX = [
    { title: "Dashboard", path: "/dashboard", icon: "bi-house-door", tags: "home main" },
    { title: "My Profile", path: "/profile", icon: "bi-person", tags: "settings account" },
    { title: "Academic Calendar", path: "/academic_calendar", icon: "bi-calendar3", tags: "holidays dates exams" },
    { title: "Timetable / Schedule", path: "/timetable_view", icon: "bi-table", tags: "schedule lectures" },
    { title: "Attendance Analytics", path: "/attendance", icon: "bi-person-check", tags: "absent present leaves" },
    { title: "Internal Marks", path: "/internal_marks", icon: "bi-123", tags: "t1 t2 scores results" },
    { title: "Lecture Notes", path: "/studyhub_student_notes", icon: "bi-journal-text", tags: "pdfs materials study" },
    { title: "Question Bank", path: "/studyhub_student_xb", icon: "bi-patch-question", tags: "past papers mock tests" },
    { title: "Syllabus Tracker", path: "/studyhub_student_syllabus", icon: "bi-list-check", tags: "progress curriculum" },
    { title: "Books & Resources", path: "/studyhub_student_books", icon: "bi-book-half", tags: "library pdf" },
    { title: "About College", path: "/about_college", icon: "bi-bank", tags: "history building tour" },
    { title: "Academic Departments", path: "/departments", icon: "bi-diagram-3", tags: "labs branches" },
    { title: "Faculty Directory", path: "/faculty", icon: "bi-people", tags: "teachers professors contact" },
    { title: "Campus Facilities", path: "/facilities", icon: "bi-building", tags: "hostel canteen bus" },
    { title: "Clubs & Communities", path: "/clubs", icon: "bi-controller", tags: "sports cultural tech" },
    { title: "Academic Notices", path: "/academic_notices", icon: "bi-bell", tags: "announcements fees exams" },
    { title: "General Notices", path: "/general_notices", icon: "bi-megaphone", tags: "holidays campus" },
    { title: "Official Circulars", path: "/circulars", icon: "bi-file-earmark-text", tags: "rules regulations document" },
    { title: "Anonymous Complaints Cell", path: "/complaints", icon: "bi-incognito", tags: "report issue grievance grievance" },
    { title: "Upcoming Events", path: "/upcoming_events", icon: "bi-calendar-event", tags: "fests workshops registers" },
    { title: "My Projects", path: "/projects/my_groups", icon: "bi-folder", tags: "capstone tracker" },
    { title: "Project Groups", path: "/project_groups", icon: "bi-people-fill", tags: "team formation members" },
    { title: "Project Submission", path: "/projects/submission", icon: "bi-cloud-arrow-up", tags: "upload report form" },
    { title: "AI Campus Assistant", path: "/ai_assistant", icon: "bi-robot", tags: "chat bot help" }
];

export default function TopNavbar({
    user = { is_authenticated: true, username: 'admin', first_name: 'System', last_name: 'Admin', is_staff: true, groups: [] },
    show_welcome = true,
    welcome_name = "System Admin",
}) {
    const navigate = useNavigate();

    // Local State for Notification Engine
    const [recentNotifications, setRecentNotifications] = useState([]);
    const [hasUnread, setHasUnread] = useState(false);

    // Local State for Search Engine
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const searchInputRef = useRef(null);

    const filteredSearch = SEARCH_INDEX.filter(item =>
        (item.title + ' ' + item.tags).toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5); // display max 5 matches

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSearchKeyDown = (e) => {
        if (!showSearchDropdown || filteredSearch.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setFocusedIndex(prev => (prev < filteredSearch.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setFocusedIndex(prev => (prev > 0 ? prev - 1 : filteredSearch.length - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const index = focusedIndex >= 0 ? focusedIndex : 0;
            if (filteredSearch[index]) {
                navigate(filteredSearch[index].path);
                setShowSearchDropdown(false);
                setSearchQuery("");
                setFocusedIndex(-1);
                searchInputRef.current?.blur();
            }
        } else if (e.key === 'Escape') {
            setShowSearchDropdown(false);
            searchInputRef.current?.blur();
        }
    };

    useEffect(() => {
        if (user && user.is_authenticated) {
            axiosInstance.get('/api/dashboard/notifications/')
                .then(res => {
                    const dismissed = JSON.parse(localStorage.getItem('dismissedNotifs') || '[]');
                    const notifs = (res.data?.notifications || []).filter(n => !dismissed.includes(n.id));
                    setRecentNotifications(notifs);
                    setHasUnread(notifs.some(n => !n.is_read));
                })
                .catch(err => console.error("Notification sync failed", err));
        }
    }, [user]);

    const handleDismiss = (e, notifId) => {
        e.stopPropagation();
        if (!notifId) return;
        const dismissed = JSON.parse(localStorage.getItem('dismissedNotifs') || '[]');
        if (!dismissed.includes(notifId)) {
            dismissed.push(notifId);
            localStorage.setItem('dismissedNotifs', JSON.stringify(dismissed));
        }
        setRecentNotifications(prev => {
            const filtered = prev.filter(n => n.id !== notifId);
            setHasUnread(filtered.some(n => !n.is_read));
            return filtered;
        });
    };

    const markNotificationsRead = () => {
        setHasUnread(false);
        // Corrected Backend Mapping for marking notifications as read
        axiosInstance.post('/core/os/notifications/read/')
            .catch(e => console.error("Notification read-state sync failed", e));
    };

    // Derived User Name / Initials Engine
    const firstInitial = user?.first_name ? user.first_name[0].toUpperCase() : user?.username?.[0]?.toUpperCase();
    const displayName = user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user?.username;

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes cdseBellBounce {
                    0% { transform: rotate(0); }
                    25% { transform: rotate(25deg) scale(1.15); }
                    50% { transform: rotate(-20deg) scale(1.15); }
                    75% { transform: rotate(15deg) scale(1.05); }
                    100% { transform: rotate(0) scale(1); }
                }

                @keyframes cdseProfileReveal {
                    0% { opacity: 0; filter: blur(12px); transform: scale(0.9) rotate(-3deg); }
                    60% { filter: blur(2px); transform: scale(1.02) rotate(1deg); }
                    100% { opacity: 1; filter: blur(0); transform: scale(1) rotate(0); }
                }

                .cdse-glass-nav {
                    background: rgba(220, 224, 232, 0.9) !important; /* Lighter neutral slate grey bounds separating off Dashboard */
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border-bottom: 2px solid rgba(255, 255, 255, 0.3);
                    box-shadow: 
                        0 24px 50px -10px rgba(15, 23, 42, 0.20),
                        0 60px 100px -15px rgba(15, 23, 42, 0.10),
                        0 100px 160px -20px rgba(15, 23, 42, 0.05); /* Massive ambient downward spread echoing lateral sidebar bleed */
                }

                .cdse-search-glass input {
                    background: rgba(255, 255, 255, 0.3) !important;
                    backdrop-filter: blur(12px);
                    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.8), 0 4px 12px rgba(0,0,0,0.03);
                    border: 1px solid rgba(255, 255, 255, 0.4) !important;
                    transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
                }
                
                .cdse-search-glass input:focus, .cdse-search-glass input:hover {
                    background: rgba(255, 255, 255, 0.7) !important;
                    box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.9), 0 10px 20px rgba(109, 140, 190, 0.15);
                    transform: translateY(-2px);
                }

                .cdse-bell-btn {
                    background: rgba(255, 255, 255, 0.5) !important;
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255, 255, 255, 0.7) !important;
                    box-shadow: inset 2px 2px 4px rgba(255, 255, 255, 0.8), 0 4px 12px rgba(0,0,0,0.06);
                    transition: all 0.3s ease;
                }

                .cdse-bell-btn:hover {
                    box-shadow: inset 2px 2px 6px rgba(255, 255, 255, 1), 0 10px 24px rgba(109, 140, 190, 0.2);
                    background: rgba(255, 255, 255, 0.9) !important;
                    transform: translateY(-2px);
                }

                .cdse-bell-btn:hover i {
                    animation: cdseBellBounce 300ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    display: inline-block;
                }

                .dropdown-menu.show {
                    animation: cdseProfileReveal 450ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards !important;
                    background: linear-gradient(135deg, rgba(255,255,255,0.85), rgba(255,255,255,0.5)) !important;
                    backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(255,255,255,0.7) !important;
                    box-shadow: 0 20px 50px rgba(109, 140, 190, 0.2), inset 0 2px 6px rgba(255,255,255,0.8) !important;
                    transform-origin: top right;
                }
                
                .cdse-glass-search-dropdown {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(245, 250, 255, 0.85)) !important;
                    backdrop-filter: blur(25px);
                    -webkit-backdrop-filter: blur(25px);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 20px 50px rgba(13, 110, 253, 0.15), inset 0 2px 4px rgba(255, 255, 255, 0.9) !important;
                    transform-origin: top center;
                    animation: searchReveal 200ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
                }
                
                @keyframes searchReveal {
                    0% { opacity: 0; transform: translateY(-10px) scale(0.98); filter: blur(4px); }
                    100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
                }

                .search-result-item {
                    background: transparent !important;
                    transition: all 0.2s ease;
                    border-bottom: 1px solid rgba(0,0,0,0.04) !important;
                }
                .search-result-item:hover, .active-search-item {
                    background: linear-gradient(90deg, rgba(13, 110, 253, 0.08), transparent) !important;
                    padding-left: 1.75rem !important;
                }
                .search-result-item:last-child {
                    border-bottom: none !important;
                }
            `}} />
            <nav className="navbar navbar-expand-lg py-1 sticky-top cdse-glass-nav">
                <div className="container-fluid px-lg-4">
                    <button className="btn btn-light me-3 d-lg-none" id="menu-toggle"
                        style={{ color: "var(--dark-bg)", borderColor: "var(--border-color)" }}>
                        <i className="bi bi-list fs-5"></i>
                    </button>

                    <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse"
                        data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false"
                        aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarSupportedContent">

                        {/* Dynamic Welcome Animation Injection */}
                        {show_welcome && (
                            <div className="d-none d-lg-flex flex-grow-1 justify-content-center position-relative">
                                <style>{`
                                    @keyframes navbarWelcomeFade {
                                        0% { opacity: 0; transform: translateY(-8px); filter: blur(2px); }
                                        15% { opacity: 1; transform: translateY(0); filter: blur(0); }
                                        85% { opacity: 1; transform: translateY(0); filter: blur(0); }
                                        100% { opacity: 0; transform: translateY(-4px); filter: blur(1px); visibility: hidden; }
                                    }
                                    .nav-welcome-anim {
                                        animation: navbarWelcomeFade 2.5s cubic-bezier(0.2, 0.4, 0.4, 1) forwards;
                                        white-space: nowrap;
                                        pointer-events: none;
                                    }
                                `}</style>
                                <div className="nav-welcome-anim fw-medium" style={{ color: "var(--text-muted)", fontSize: "1.05rem" }}>
                                    Welcome, <span style={{ color: "var(--dark-bg)", fontWeight: 600 }}>{welcome_name}</span>
                                </div>
                            </div>
                        )}

                        <ul className="navbar-nav mx-auto mt-2 mt-lg-0 align-items-lg-center" style={{ marginLeft: "20px", flex: 1 }}>
                            {user?.is_authenticated && (
                                <li className="nav-item w-100 me-2 cdse-search-glass position-relative" style={{ maxWidth: "400px" }}>
                                    <div className="position-relative d-flex align-items-center">
                                        <i className="bi bi-search position-absolute text-muted ms-3"></i>
                                        <input type="text" className="form-control rounded-pill bg-light border-0 ps-5 pe-5 py-2"
                                            ref={searchInputRef}
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setShowSearchDropdown(true);
                                                setFocusedIndex(-1);
                                            }}
                                            onFocus={() => setShowSearchDropdown(true)}
                                            onBlur={() => setTimeout(() => setShowSearchDropdown(false), 200)}
                                            onKeyDown={handleSearchKeyDown}
                                            placeholder="Search anything..." style={{ fontSize: "0.95rem", boxShadow: "none" }} />
                                        <div className="position-absolute end-0 me-2 d-none d-md-flex align-items-center justify-content-center border rounded bg-white text-muted"
                                            style={{ height: "24px", padding: "0 6px", fontSize: "0.7rem", fontWeight: 500, pointerEvents: "none" }}>
                                            Ctrl + K
                                        </div>
                                    </div>

                                    {showSearchDropdown && searchQuery && (
                                        <div className="position-absolute top-100 start-0 w-100 mt-2 rounded-4 shadow-lg overflow-hidden cdse-glass-search-dropdown z-3">
                                            {filteredSearch.length > 0 ? (
                                                <div className="list-group list-group-flush">
                                                    {filteredSearch.map((item, idx) => (
                                                        <button
                                                            key={idx}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            onClick={() => {
                                                                navigate(item.path);
                                                                setShowSearchDropdown(false);
                                                                setSearchQuery("");
                                                                setFocusedIndex(-1);
                                                            }}
                                                            className={`list-group-item list-group-item-action py-3 px-4 d-flex align-items-center border-0 search-result-item ${idx === focusedIndex ? 'active-search-item' : ''}`}
                                                        >
                                                            <div className="bg-primary bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center text-primary me-3 flex-shrink-0" style={{ width: "36px", height: "36px" }}>
                                                                <i className={`bi ${item.icon} fs-5`}></i>
                                                            </div>
                                                            <div className="flex-grow-1 overflow-hidden">
                                                                <h6 className="mb-0 fw-bold text-dark text-truncate" style={{ fontSize: "0.95rem" }}>
                                                                    {item.title}
                                                                </h6>
                                                                <small className="text-muted text-truncate d-block" style={{ fontSize: "0.75rem", transform: "translateY(-1px)" }}>{item.path}</small>
                                                            </div>
                                                            <i className="bi bi-arrow-right-short fs-4 text-primary opacity-50 ms-2"></i>
                                                        </button>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-4 text-center text-muted">
                                                    <i className="bi bi-search fs-3 text-secondary opacity-25 mb-2 d-block"></i>
                                                    <p className="mb-0 fw-medium small text-dark">No modules found for "{searchQuery}"</p>
                                                    <p className="small mt-1 opacity-50">Try searching for keywords instead</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </li>
                            )}
                        </ul>

                        <ul className="navbar-nav ms-auto mt-2 mt-lg-0 align-items-lg-center">
                            {user?.is_authenticated ? (
                                <>
                                    <li className="nav-item mx-1">
                                        <Link className="nav-link fw-medium" to="/" style={{ color: "var(--dark-bg)" }}>Dashboard</Link>
                                    </li>

                                    {/* Notifications Center Trigger */}
                                    <li className="nav-item d-flex align-items-center ms-lg-3 mt-3 mt-lg-0">
                                        <button className="cdse-bell-btn position-relative rounded-circle d-flex align-items-center justify-content-center"
                                            type="button" data-bs-toggle="offcanvas" data-bs-target="#notificationDrawer"
                                            aria-controls="notificationDrawer" style={{ width: "42px", height: "42px" }}
                                            onClick={markNotificationsRead}>
                                            <i className="bi bi-bell text-secondary"></i>
                                            {hasUnread && (
                                                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"
                                                    style={{ width: "10px", height: "10px" }}>
                                                    <span className="visually-hidden">New alerts</span>
                                                </span>
                                            )}
                                        </button>
                                    </li>

                                    {/* Profile Node Injection */}
                                    <li className="nav-item dropdown ms-lg-3 mt-3 mt-lg-0">
                                        <a className="nav-link dropdown-toggle d-flex align-items-center rounded-pill px-2 py-1"
                                            href="#" id="profileDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false"
                                            style={{ background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.6)", boxShadow: "0 4px 10px rgba(0,0,0,0.03)", backdropFilter: "blur(8px)" }}>
                                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                                                style={{ width: "38px", height: "38px", fontSize: "1rem" }}>
                                                {firstInitial}
                                            </div>
                                        </a>
                                        <ul className="dropdown-menu dropdown-menu-end mt-3 p-2"
                                            aria-labelledby="profileDropdown"
                                            style={{ width: "320px", borderRadius: "16px" }}>
                                            <li className="px-3 py-2 border-bottom mb-2">
                                                <div className="d-flex align-items-center mb-2">
                                                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm text-uppercase flex-shrink-0"
                                                        style={{ width: "48px", height: "48px", fontSize: "1.25rem", fontWeight: 600 }}>
                                                        {firstInitial}
                                                    </div>
                                                    <div style={{ lineHeight: 1.3 }} className="overflow-hidden">
                                                        <h6 className="mb-1 fw-bold text-truncate" style={{ color: "var(--dark-bg)" }}>
                                                            {displayName}
                                                        </h6>
                                                        {user.is_staff ? (
                                                            <small className="text-muted d-block text-truncate" style={{ fontSize: "0.8rem" }}>Administrator</small>
                                                        ) : user.groups && user.groups.length > 0 ? (
                                                            user.groups.map((group, idx) => (
                                                                <small key={idx} className="text-primary d-block fw-medium" style={{ fontSize: "0.75rem" }}>
                                                                    {group.name || group}
                                                                </small>
                                                            ))
                                                        ) : (
                                                            <small className="text-primary d-block fw-medium" style={{ fontSize: "0.75rem" }}>Student</small>
                                                        )}
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <Link className="dropdown-item rounded-3 py-2 text-muted fw-medium transition-colors" to="/profile">
                                                    <i className="bi bi-person me-2"></i> My Profile
                                                </Link>
                                            </li>
                                            <li>
                                                <Link className="dropdown-item rounded-3 py-2 text-muted fw-medium transition-colors" to="/settings">
                                                    <i className="bi bi-gear me-2"></i> Settings
                                                </Link>
                                            </li>
                                            <li><hr className="dropdown-divider my-2" /></li>
                                            <li>
                                                <Link className="dropdown-item rounded-3 py-2 fw-medium transition-colors text-danger hover-bg-danger" to="/logout">
                                                    <i className="bi bi-box-arrow-right me-2"></i> Logout
                                                </Link>
                                            </li>
                                        </ul>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li className="nav-item mx-1"><Link className="nav-link" to="/signup">Signup</Link></li>
                                    <li className="nav-item ms-lg-3 mt-3 mt-lg-0">
                                        <Link className="btn btn-primary px-4 fw-medium rounded-pill shadow-sm" to="/login"
                                            style={{ backgroundColor: "var(--primary-blue)", borderColor: "var(--primary-blue)" }}>
                                            Login
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            </nav>

            {/* Notification Offcanvas Drawer globally exposed */}
            <div className="offcanvas offcanvas-end border-start-0" tabIndex="-1" id="notificationDrawer"
                aria-labelledby="notificationDrawerLabel" style={{ width: "380px", boxShadow: "-8px 0 30px rgba(0,0,0,0.04)" }}>
                <div className="offcanvas-header border-bottom py-3">
                    <h6 id="notificationDrawerLabel" className="fw-bold mb-0 text-dark" style={{ fontSize: "1.05rem" }}>
                        <i className="bi bi-bell-fill text-muted me-2"></i>Notification Center
                    </h6>
                    <button type="button" className="btn-close text-reset shadow-none" data-bs-dismiss="offcanvas" aria-label="Close"
                        style={{ fontSize: "0.75rem" }}></button>
                </div>
                <div className="offcanvas-body p-0 bg-light">
                    {recentNotifications && recentNotifications.length > 0 ? (
                        <div className="list-group list-group-flush">
                            {recentNotifications.map((notif, idx) => {
                                // Dynamic category styling matching exact global styling
                                const styleMap = {
                                    'alert': { color: 'danger', bg: '#fee2e2', text: '#b91c1c', icon: 'bi-exclamation-triangle-fill' }, // Red
                                    'event': { color: 'primary', bg: '#e0e7ff', text: '#4338ca', icon: 'bi-calendar-date-fill' },  // Indigo
                                    'info': { color: 'info', bg: '#e0f2fe', text: '#0369a1', icon: 'bi-info-circle-fill' },     // Sky Blue
                                    'general notice': { color: 'success', bg: '#dcfce7', text: '#15803d', icon: 'bi-megaphone-fill' }
                                };
                                const s = styleMap[notif.type?.toLowerCase()] || { color: 'success', bg: '#dcfce7', text: '#15803d', icon: 'bi-megaphone-fill' };

                                return (
                                    <div key={idx} className={`list-group-item list-group-item-action py-3 px-3 border-bottom position-relative ${!notif.is_read ? 'bg-white' : 'bg-light'}`}
                                        style={{ borderLeft: `4px solid ${s.text}` }}>

                                        {/* Dismiss Cross Button */}
                                        <button className="btn btn-sm btn-link text-muted position-absolute top-0 end-0 mt-2 me-2 shadow-none hover-danger p-1"
                                            onClick={(e) => handleDismiss(e, notif.id)} style={{ lineHeight: 1 }}>
                                            <i className="bi bi-x fs-6"></i>
                                        </button>

                                        <div className="d-flex w-100 justify-content-between align-items-center mb-2 pe-4">
                                            <span className="badge rounded-pill fw-bold" style={{ backgroundColor: s.bg, color: s.text, fontSize: "0.65rem", padding: "0.4rem 0.6rem" }}>
                                                {notif.category_name}
                                            </span>
                                            <small className="text-muted fw-medium" style={{ fontSize: "0.7rem" }}>{notif.time}</small>
                                        </div>
                                        <h6 className="mb-1 fw-bold text-dark pe-4" style={{ fontSize: "0.95rem" }}>
                                            <i className={`bi ${s.icon} me-2`} style={{ color: s.text }}></i>{notif.title}
                                        </h6>
                                        {notif.message && (
                                            <p className="mb-0 text-muted mt-2 pe-2" style={{ fontSize: "0.85rem", lineHeight: "1.4" }}>
                                                {notif.message}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-4 text-center mt-5 text-muted d-flex flex-column align-items-center justify-content-center h-100"
                            style={{ paddingTop: "5rem !important" }}>
                            <div className="bg-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm border"
                                style={{ width: "72px", height: "72px" }}>
                                <i className="bi bi-bell-slash fs-3 text-secondary"></i>
                            </div>
                            <h6 className="fw-bold text-dark mb-1">No notifications available</h6>
                            <p className="small text-muted mb-0">You're all caught up for today!</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}