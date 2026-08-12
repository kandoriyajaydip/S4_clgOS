import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar({ user = { is_staff: false, is_superuser: false } }) {
    const location = useLocation();
    const path = location.pathname;
    const isVisitor = user?.role?.toLowerCase() === 'visitor';

    // Helper to evaluate if the current URL contains the target substring(s)
    const isActive = (keywords) => {
        if (Array.isArray(keywords)) {
            return keywords.some(k => path.includes(k));
        }
        return path === '/' && keywords === 'home' ? true : path.includes(keywords);
    };

    // Spatial UI Engine: Track pointer trajectory for dynamic light gradients
    useEffect(() => {
        const handleMouseMove = (e) => {
            document.querySelectorAll('.sidebar-link-item').forEach(el => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                el.style.setProperty('--mouse-x', `${x}px`);
                el.style.setProperty('--mouse-y', `${y}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div id="sidebar-wrapper">
            {/* Inline Dashboard Native Styles */}
            <style>{`
                #sidebar-wrapper {
                    position: sticky;
                    top: 0;
                    height: 100vh;
                    width: 265px; /* Enforce explicit structural block bypassing grid constraints */
                    z-index: 1050; /* Supercedes all TopNav overlaps preventing shadow/boundary clipping */
                    border-right: 5px solid transparent;
                    border-image: linear-gradient(180deg, rgba(30, 41, 59, 0.15) 0%, rgba(27, 104, 228, 0.63) 100%) 1;
                    /* Adjusted Sidebar glass override - lighter and neutral grey instead of heavy blue */
                    background: linear-gradient(145deg, rgba(220, 224, 232, 0.95), rgba(210, 215, 224, 0.85)) !important;
                    box-shadow: 
                        24px 0 50px -10px rgba(15, 23, 42, 0.25),
                        60px 0 100px -15px rgba(15, 23, 42, 0.15),
                        100px 0 160px -20px rgba(15, 23, 42, 0.08); /* Massively expanded deep right-side shadow bleed */
                    scrollbar-width: thin;
                    perspective: 1000px;
                }
                
                #sidebar-wrapper::-webkit-scrollbar {
                    display: none;
                }

                .sidebar-link-item {
                    font-weight: 500;
                    font-size: 16px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    padding: 12px 18px !important;
                    transition: transform 0.1s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.15s ease, background 0.15s ease, border 0.15s ease, color 0.15s ease, filter 0.15s ease !important;
                    border-radius: 16px !important;
                    margin-bottom: 10px !important;
                    margin-right: 14px !important; /* Bulletproof gap constraint separating from the right border */
                    margin-left: 14px !important;
                    position: relative;
                    z-index: 2;
                    border: none;
                    flex-shrink: 0 !important;
                    color: var(--text-secondary);
                    background: linear-gradient(270deg, rgba(182,205,229,0.25), rgba(206,218,231,0.15));
                    box-shadow: 0 2px 8px rgba(0,0,0,0.03);
                    transform-style: preserve-3d;
                    transform: translateY(0);
                }

                .sidebar-link-item:hover {
                    z-index: 999;
                }

                .sidebar-container {
                    overflow-y: auto !important;
                    overflow-x: hidden !important;
                    padding-right: 26px !important; /* Force physical gap between nodes and right boundary */
                    padding-left: 16px !important;
                    padding-bottom: 60px !important;
                    scrollbar-width: none; /* Firefox */
                    -ms-overflow-style: none; /* IE and Edge */
                }
                
                .sidebar-container::-webkit-scrollbar {
                    display: none; /* WebKit */
                }

                /* Ensure inner text stays above the light ray */
                .sidebar-link-item > * {
                    position: relative;
                    z-index: 2;
                    transition: all 0.15s ease;
                }

                /* Spatial Pointer Reflection Engines */
                .sidebar-link-item::before, .sidebar-link-item::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                    opacity: 0;
                    transition: opacity 0.15s ease, background 0.15s ease, mix-blend-mode 0.15s ease;
                    pointer-events: none;
                    z-index: 1;
                }

                /* Sharp precise reflection on pointer */
                .sidebar-link-item:hover::before {
                    opacity: 1;
                    background: radial-gradient(120px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 255, 255, 0.4), transparent 50%);
                    mix-blend-mode: overlay;
                }
                
                /* Broad ambient lighting on pointer */
                .sidebar-link-item:hover::after {
                    opacity: 1;
                    background: radial-gradient(280px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 255, 255, 0.15), transparent 60%);
                }

                /* Icon Engine */
                .sidebar-link-item i {
                    font-size: 20px;
                    display: inline-block;
                    transition: filter 0.15s ease;
                    margin-right: 12px;
                }

                /* Spatial Hover State */
                .sidebar-link-item:hover:not(.active) {
                    background: linear-gradient(270deg, #9eb8d2, #cedae7); 
                    transform: scale(1.06); /* Heavy Zoom-in per request */
                    box-shadow: 
                        0 8px 16px rgba(0,0,0,0.06), 
                        0 24px 40px rgba(0,0,0,0.12),
                        inset 0 1px 0 rgba(255,255,255,0.6), 
                        inset 0 -1px 0 rgba(0,0,0,0.05); /* stronger float shadow */
                    border: none;
                    color: white !important;
                    filter: brightness(1.03);
                }

                /* Hover State Icon Scaler */
                .sidebar-link-item:hover:not(.active) i {
                    filter: brightness(1.3);
                }

                /* Active State */
                .sidebar-link-item.active {
                    background: linear-gradient(270deg, #6d8cbe, #9eb8d2, #cedae7) !important;
                    color: white !important;
                    box-shadow: 0 8px 25px rgba(0,0,0,0.08) !important;
                    border: none;
                    flex-shrink: 0 !important;
                }
                
                /* Active State Icon Scaler */
                .sidebar-link-item.active i {
                    filter: brightness(1.4);
                    color: white !important; /* Force override for bright gradient */
                }

                .sidebar-active-text {
                    color: var(--action-primary);
                    font-weight: 600;
                }

                /* Accordion Engine */
                .collapse {
                    flex-shrink: 0 !important;
                }

                .collapse:not(.show) > div {
                    opacity: 0;
                    transform: translateY(-8px);
                }
                
                .collapse.show > div {
                    opacity: 1;
                    transform: translateY(0);
                }
                
                .collapsing {
                    transition: height 0.3s ease, opacity 0.3s ease, transform 0.3s ease !important;
                    will-change: transform, opacity;
                    overflow: hidden !important;
                }
                
                .collapsing > div {
                    opacity: 1;
                    transform: translateY(0);
                    transition: opacity 0.3s ease, transform 0.3s ease !important;
                    will-change: transform, opacity;
                }

                .collapse > div {
                    position: relative;
                    border-left: 2px solid #e5e7eb !important;
                    margin-left: 2rem !important; /* Shift away from icon */
                    padding-left: 0 !important;
                    transition: opacity 0.3s ease, transform 0.3s ease;
                    will-change: transform, opacity;
                }

                .sidebar-sublink {
                    font-size: 0.88rem;
                    transition: color 0.25s ease, background 0.25s ease;
                    padding-left: 1.25rem;
                    padding-top: 0.6rem;
                    padding-bottom: 0.6rem;
                    display: block;
                    position: relative;
                }
                
                .sidebar-sublink::before {
                    content: '';
                    position: absolute;
                    left: -5px; /* Rest on the border */
                    top: 50%;
                    margin-top: -4px; /* Optically replaces translateY(-50%) for perfect dimension stability */
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #e5e7eb;
                    border: 2px solid #ffffff;
                    transition: background 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease;
                    z-index: 10;
                }

                .sidebar-sublink:hover::before {
                    background: var(--primary-400, #9eb8d2);
                    filter: brightness(1.2);
                }

                /* Connect React Router Active State CSS to the Circle */
                .sidebar-sublink.text-primary::before {
                    background: var(--action-primary, #6d8cbe);
                    border: 2px solid #ffffff;
                    box-shadow: 0 0 0 2px rgba(109, 140, 190, 0.2);
                    filter: brightness(1.1);
                }

                .sidebar-sublink:hover {
                    color: var(--action-primary, #1e40af) !important;
                    background: rgba(109,140,190,0.03); /* subtle active feedback */
                    border-radius: 0 8px 8px 0;
                    filter: brightness(1.05); /* Optically enhance instead of scaling */
                }
            `}</style>

            <div className="sidebar-heading text-center py-4 fs-4 fw-bold d-flex align-items-center justify-content-center cdse-font-playfair"
                style={{ color: "var(--text-primary)", borderBottom: "1px solid var(--glass-border)", letterSpacing: "0.02em" }}>
                <i className="bi bi-layers-fill me-2" style={{ color: "var(--action-primary)" }}></i> <span>ClgOS</span>
            </div>

            <div className="list-group list-group-flush mt-2 sidebar-container" id="sidebarAccordion" style={{ height: "calc(100vh - 80px)" }}>

                {/* Dashboard */}
                {!isVisitor && (
                    <Link to="/dashboard"
                        className={`list-group-item list-group-item-action border-0 rounded my-1 sidebar-link-item ${path === '/dashboard' ? 'active text-white' : 'text-secondary'}`}>
                        <i className="bi bi-grid-1x2-fill me-3"></i><span>Dashboard</span>
                    </Link>
                )}

                {/* Profile */}
                <a href="#profileMenu" data-bs-toggle="collapse"
                    className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['my_profile', 'edit_profile', 'change_password']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                    <div><i className="bi bi-person-circle me-3"></i><span>Profile</span></div>
                    <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                </a>
                <div className={`collapse ${isActive(['my_profile', 'edit_profile', 'change_password']) ? 'show' : ''}`} id="profileMenu" data-bs-parent="#sidebarAccordion">
                    <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                        <Link to="/profile" className={`text-decoration-none d-block py-2 ${isActive('my_profile') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>
                            My Profile
                        </Link>
                        {!(user.is_staff || user.is_superuser) && (
                            <Link to="/change_password" className={`text-decoration-none d-block py-2 ${isActive('change_password') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>
                                Change Password
                            </Link>
                        )}
                    </div>
                </div>

                {/* Academics */}
                <a href="#academicsMenu" data-bs-toggle="collapse"
                    className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['calendar_management', 'academic_calendar', 'timetable_view', 'attendance_student', 'internal_marks', 'internalmarks-admin', 'timetable', 'calendar', 'attendance', 'academics']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                    <div><i className="bi bi-book-half me-3"></i><span>Academics</span></div>
                    <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                </a>
                <div className={`collapse ${isActive(['calendar_management', 'academic_calendar', 'timetable_view', 'attendance_student', 'internal_marks', 'internalmarks-admin', 'timetable', 'calendar', 'attendance', 'academics']) ? 'show' : ''}`} id="academicsMenu" data-bs-parent="#sidebarAccordion">
                    <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                        {(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) && (
                            <Link to="/calendar_management" className="text-decoration-none d-block py-2 fw-medium sidebar-sublink" style={{ color: "var(--primary-blue)" }}>
                                <i className="bi bi-shield-lock me-1"></i> Calendar Management
                            </Link>
                        )}
                        <Link to="/academic_calendar" className={`text-decoration-none d-block py-2 ${isActive('academic_calendar') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Academic Calendar</Link>
                        {!isVisitor && (
                            <>
                                <Link to="/timetable_view" className={`text-decoration-none d-block py-2 ${isActive('timetable_view') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Timetable</Link>
                                <Link to={(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) ? "/attendance-admin" : "/attendance"} className={`text-decoration-none d-block py-2 ${isActive(['attendance-admin', 'attendance_student', 'attendance']) ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Attendance</Link>
                                <Link to={(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) ? "/internalmarks-admin" : "/internal_marks"} className={`text-decoration-none d-block py-2 ${isActive(['internalmarks-admin', 'internal_marks']) ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Internal Marks</Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Study Hub */}
                {!isVisitor && (
                    <>
                        <a href="#studyMenu" data-bs-toggle="collapse"
                            className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['notes', 'question-bank', 'studyhub_student_qb', 'syllabus', 'books', 'admin-upload', 'student/ai-chat', 'pdf_viewer']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                            <div><i className="bi bi-journal-album me-3"></i><span>Study Hub</span></div>
                            <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                        </a>
                        <div className={`collapse ${isActive(['notes', 'question-bank', 'studyhub_student_qb', 'syllabus', 'books', 'admin-upload', 'student/ai-chat', 'pdf_viewer']) ? 'show' : ''}`} id="studyMenu" data-bs-parent="#sidebarAccordion">
                            <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                                {(user.is_staff || user.is_superuser) && (
                                    <Link to="/studyhub_admin_upload" className={`text-decoration-none d-block py-2 ${isActive('admin-upload') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>
                                        <i className="bi bi-cloud-arrow-up me-1 text-warning"></i>Upload Resource
                                    </Link>
                                )}
                                <Link to="/studyhub_student_notes" className={`text-decoration-none d-block py-2 ${isActive(['notes', 'student/ai-chat']) ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Notes</Link>
                                <Link to="/studyhub_student_qb" className={`text-decoration-none d-block py-2 ${isActive(['question-bank', 'studyhub_student_qb']) ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Question Bank</Link>
                                <Link to="/studyhub_student_syllabus" className={`text-decoration-none d-block py-2 ${isActive('syllabus') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Syllabus</Link>
                                <Link to="/studyhub_student_books" className={`text-decoration-none d-block py-2 ${isActive('books') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Books & Resources</Link>
                            </div>
                        </div>
                    </>
                )}

                {/* Campus Subsystem Array */}
                <a href="#campusMenu" data-bs-toggle="collapse"
                    className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['campus/about', 'campus/departments', 'campus/faculty', 'campus/facilities', 'campus/clubs']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                    <div><i className="bi bi-building me-3"></i><span>Campus</span></div>
                    <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                </a>
                <div className={`collapse ${isActive(['campus/about', 'campus/departments', 'campus/faculty', 'campus/facilities', 'campus/clubs']) ? 'show' : ''}`} id="campusMenu" data-bs-parent="#sidebarAccordion">
                    <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                        <Link to="/campus/about" className={`text-decoration-none d-block py-2 ${isActive('campus/about') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>About College</Link>
                        <Link to="/campus/departments" className={`text-decoration-none d-block py-2 ${isActive('campus/departments') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Departments</Link>
                        <Link to="/campus/faculty" className={`text-decoration-none d-block py-2 ${isActive('campus/faculty') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Faculty Directory</Link>
                        <Link to="/campus/facilities" className={`text-decoration-none d-block py-2 ${isActive('campus/facilities') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Campus Facilities</Link>
                        <Link to="/campus/clubs" className={`text-decoration-none d-block py-2 ${isActive('campus/clubs') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Clubs & Communities</Link>
                    </div>
                </div>

                {/* Notices */}
                {!isVisitor && (
                    <>
                        <a href="#noticesMenu" data-bs-toggle="collapse"
                            className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['notices', 'academic_notices', 'general_notices', 'circulars', 'admin/notices/create']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                            <div><i className="bi bi-megaphone me-3"></i><span>Notices</span></div>
                            <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                        </a>
                        <div className={`collapse ${isActive(['notices', 'academic_notices', 'general_notices', 'circulars', 'admin/notices/create']) ? 'show' : ''}`} id="noticesMenu" data-bs-parent="#sidebarAccordion">
                            <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                                {(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) && (
                                    <Link to="/admin/notices/create" className={`text-decoration-none d-block py-2 ${location.pathname === '/admin/notices/create' ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>
                                        <i className="bi bi-megaphone-fill me-2"></i> Broadcast Notice
                                    </Link>
                                )}
                                <Link to="/notices" className={`text-decoration-none d-block py-2 ${isActive('notices') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Notice Board</Link>
                                <Link to="/academic_notices" className={`text-decoration-none d-block py-2 ${isActive('academic_notices') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Academic Notices</Link>
                                <Link to="/general_notices" className={`text-decoration-none d-block py-2 ${isActive('general_notices') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>General Notices</Link>
                                <Link to="/circulars" className={`text-decoration-none d-block py-2 ${isActive('circulars') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Circulars</Link>
                            </div>
                        </div>

                        {/* Events */}
                        <a href="#eventsMenu" data-bs-toggle="collapse"
                            className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['upcoming_events', 'registered_events', 'certificates', 'event_gallery', 'admin/events/create', 'events/details']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                            <div><i className="bi bi-calendar-event me-3"></i><span>Events</span></div>
                            <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                        </a>
                        <div className={`collapse ${isActive(['upcoming_events', 'registered_events', 'certificates', 'event_gallery', 'admin/events/create', 'events/details']) ? 'show' : ''}`} id="eventsMenu" data-bs-parent="#sidebarAccordion">
                            <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                                {(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) && (
                                    <Link to="/admin/events/create" className={`text-decoration-none d-block py-2 ${location.pathname === '/admin/events/create' ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>
                                        <i className="bi bi-broadcast me-2"></i> Broadcast Event
                                    </Link>
                                )}
                                <Link to="/upcoming_events" className={`text-decoration-none d-block py-2 ${isActive('upcoming_events') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>Upcoming Events</Link>
                            </div>
                        </div>

                        {/* Projects */}
                        <a href="#projectsMenu" data-bs-toggle="collapse"
                            className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['my_projects', 'project_groups', 'project_submission', 'projects/admin', 'admin/projects/configure', 'projects/find_members', 'projects/submission']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                            <div><i className="bi bi-folder-fill me-3"></i><span>Projects</span></div>
                            <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                        </a>
                        <div className={`collapse ${isActive(['my_projects', 'project_groups', 'project_submission', 'projects/admin', 'admin/projects/configure', 'projects/find_members', 'projects/submission']) ? 'show' : ''}`} id="projectsMenu" data-bs-parent="#sidebarAccordion">
                            <ul className="list-unstyled fw-normal pb-1 small">
                                {(user.is_superuser || user.is_staff || (user.role && user.role.toLowerCase() === 'admin')) ? (
                                    <>
                                        <li>
                                            <Link to="/admin/projects/configure" className={`text-decoration-none d-block px-4 py-2 ${location.pathname === '/admin/projects/configure' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-bg-light'}`}>
                                                <i className="bi bi-diagram-3-fill me-2"></i> Configure Matrix
                                            </Link>
                                        </li>
                                        <li>
                                            <Link to="/projects/admin" className={`text-decoration-none d-block px-4 py-2 ${location.pathname === '/projects/admin' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-bg-light'}`}>
                                                Admin Console
                                            </Link>
                                        </li>
                                    </>
                                ) : (
                                    <>
                                        <li>
                                            <Link to="/project_groups" className={`text-decoration-none d-block px-4 py-2 ${location.pathname === '/project_groups' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-bg-light'}`}>
                                                My Groups
                                            </Link>
                                        </li>
                                        <li>
                                            <Link to="/projects/find_members" className={`text-decoration-none d-block px-4 py-2 ${location.pathname === '/projects/find_members' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-bg-light'}`}>
                                                Find Members <span className="badge bg-warning ms-1 text-dark">LFG</span>
                                            </Link>
                                        </li>
                                        <li>
                                            <Link to="/projects/submission" className={`text-decoration-none d-block px-4 py-2 ${location.pathname === '/projects/submission' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-bg-light'}`}>
                                                Project Submission
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </div>



                        {/* AI Hub */}
                        <a href="#aiMenu" data-bs-toggle="collapse"
                            className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['ai_assistant', 'ai_study', 'ai_summarizer', 'ai_questions', 'ai_interview', 'studyhub/ai_chat']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}
                            style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0 !important" }}>
                            <div><i className="bi bi-robot me-3 text-primary"></i><span className="text-dark fw-bold">AI Hub</span></div>
                            <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                        </a>
                        <div className={`collapse ${isActive(['ai_assistant', 'ai_study', 'ai_summarizer', 'ai_questions', 'ai_interview', 'studyhub/ai_chat']) ? 'show' : ''}`} id="aiMenu" data-bs-parent="#sidebarAccordion">
                            <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#cbd5e1 !important" }}>
                                <Link to="/ai_assistant" className={`text-decoration-none d-block py-2 ${isActive('ai_assistant') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>AI Assistant</Link>
                                <Link to="/ai_study" className={`text-decoration-none d-block py-2 ${isActive('ai_study') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>AI Study Helper</Link>
                                <Link to="/ai_summarizer" className={`text-decoration-none d-block py-2 ${isActive('ai_summarizer') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>AI Notes Summarizer</Link>
                                <Link to="/ai_questions" className={`text-decoration-none d-block py-2 ${isActive('ai_questions') ? 'text-primary fw-bold' : 'text-secondary'} sidebar-sublink`}>AI Question Generator</Link>
                            </div>
                        </div>

                        {/* Grievance Cell */}
                        <Link to="/complaints" className={`list-group-item list-group-item-action border-0 rounded my-1 sidebar-link-item d-flex align-items-center ${isActive('complaints') ? 'active text-white' : 'text-secondary'}`}>
                            <i className="bi bi-shield-lock me-3"></i>Grievance Cell
                        </Link>
                    </>
                )}

                {/* Settings */}
                <a href="#settingsMenu" data-bs-toggle="collapse"
                    className={`list-group-item list-group-item-action border-0 rounded my-1 ${isActive(['notification_settings', 'appearance', 'account_settings']) ? 'active text-white' : 'text-secondary'} sidebar-link-item d-flex justify-content-between align-items-center`}>
                    <div><i className="bi bi-gear me-3"></i>Settings</div>
                    <i className="bi bi-chevron-down opacity-50" style={{ fontSize: "0.75rem" }}></i>
                </a>
                <div className={`collapse ${isActive(['notification_settings', 'appearance', 'account_settings']) ? 'show' : ''}`} id="settingsMenu">
                    <div className="ms-4 ps-2 border-start my-1" style={{ borderColor: "#e5e7eb !important" }}>
                        <div className="d-flex align-items-center justify-content-between py-2 sidebar-sublink text-secondary">
                            <span className="fw-medium"><i className="bi bi-bell me-2"></i>Notifications</span>
                            <div className="form-check form-switch m-0">
                                <input className="form-check-input" type="checkbox" role="switch" id="sidebarNotifToggle" defaultChecked />
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div >
    );
}