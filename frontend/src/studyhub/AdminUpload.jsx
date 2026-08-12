import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function AdminUpload({
    messages = [],
    recent_uploads = []
}) {
    const spotlightRef = useRef(null);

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
    }, []);

    return (
        <div className="container-fluid px-0 position-relative py-4 animate__animated animate__fadeIn" style={{ minHeight: "85vh", zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>
            <div className="px-5" style={{ maxWidth: "1600px", margin: "0 auto", position: "relative", zIndex: 1 }}>

                <style dangerouslySetInnerHTML={{
                    __html: `
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 5vw) var(--global-mouse-y, 5vh), rgba(20, 60, 110, 0.2), transparent 80%);
                    transition: background 0.1s ease;
                }
                @property --card-angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
                @keyframes profileBorderTrace { 0% { --card-angle: 0deg; } 100% { --card-angle: 360deg; } }
                .cdse-glass-notice { 
                    background: linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(240, 245, 250, 0.6)) padding-box,
                                conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb, 13, 110, 253), 0.4) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.9), 0 8px 30px rgba(var(--theme-rgb, 13, 110, 253), 0.05) !important;
                    transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative; overflow: hidden; z-index: 1;
                }
                .cdse-glass-notice:hover { 
                    animation: profileBorderTrace 2.5s linear infinite;
                    box-shadow: inset 0 1px 4px rgba(255, 255, 255, 1), 0 15px 40px rgba(var(--theme-rgb, 13, 110, 253), 0.15) !important;
                    transform: translateY(-4px) scale(1.01) !important; z-index: 10 !important;
                }
                .cdse-glass-notice::before {
                    content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb, 13, 110, 253), 0.1), transparent 80%);
                    opacity: 0; pointer-events: none; transition: opacity 0.25s ease; z-index: 0;
                }
                .cdse-glass-notice:hover::before { opacity: 1; }
                .cdse-glass-notice > * { z-index: 1; position: relative; }
            `}} />

                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-5">
                    <div>
                        <h3 className="fw-bolder text-dark mb-1" style={{ letterSpacing: "-1px" }}>
                            <i className="bi bi-cloud-arrow-up-fill text-primary me-2 drop-shadow"></i>Study Hub Management
                        </h3>
                        <p className="text-secondary fw-bolder small mb-0">Directly ingest resources into the AI-Powered Study Hub database index.</p>
                    </div>
                </div>

                {/* Alert Messaging */}
                {messages && messages.length > 0 && (
                    <div className="mb-4">
                        {messages.map((message, idx) => (
                            <div key={idx} className="cdse-glass-notice p-3 border-0" style={{ '--theme-rgb': message.tags === 'danger' ? '220, 53, 69' : '13, 110, 253' }}>
                                <div className="fw-bolder d-flex align-items-center">
                                    <i className="bi bi-exclamation-circle-fill me-2 fs-5"></i>
                                    {message.text || message}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="row g-4 mb-5">
                    {/* Upload Form */}
                    <div className="col-lg-8">
                        <div className="cdse-glass-notice h-100" style={{ '--theme-rgb': '13, 110, 253' }}>
                            <div className="card-body p-5">
                                <h5 className="fw-bolder text-dark mb-4 pb-2 border-bottom" style={{ letterSpacing: "-0.5px" }}>Ingest New Resource</h5>
                                <form action="/studyhub_admin_upload" method="POST" encType="multipart/form-data">

                                    <h6 className="fw-bolder bg-light bg-opacity-75 py-2 px-3 rounded-pill text-primary mb-4 mt-2 d-inline-block border shadow-sm"><i className="bi bi-geo-alt-fill me-2"></i>Academic Routing Hierarchy</h6>
                                    <div className="row g-4 mb-5 px-2">
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Academic Year</label>
                                            <select className="form-select rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="sy" defaultValue="" required>
                                                <option value="" disabled>-- Select --</option>
                                                <option value="FY">FY</option>
                                                <option value="SY-1">SY-1</option>
                                                <option value="SY-2">SY-2</option>
                                                <option value="SY-3">SY-3</option>
                                                <option value="SY-4">SY-4</option>
                                                <option value="TY">TY</option>
                                                <option value="LY">LY</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Semester</label>
                                            <select className="form-select rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="semester" defaultValue="" required>
                                                <option value="" disabled>-- Select --</option>
                                                <option value="SEM-1">SEM-1</option>
                                                <option value="SEM-2">SEM-2</option>
                                                <option value="SEM-3">SEM-3</option>
                                                <option value="SEM-4">SEM-4</option>
                                                <option value="SEM-5">SEM-5</option>
                                                <option value="SEM-6">SEM-6</option>
                                                <option value="SEM-7">SEM-7</option>
                                                <option value="SEM-8">SEM-8</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Branch</label>
                                            <select className="form-select rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="branch" defaultValue="" required>
                                                <option value="" disabled>-- Select --</option>
                                                <option value="CE">CE</option>
                                                <option value="CSE">CSE</option>
                                                <option value="IT">IT</option>
                                            </select>
                                        </div>
                                    </div>

                                    <h6 className="fw-bolder bg-light bg-opacity-75 py-2 px-3 rounded-pill text-danger mb-4 mt-4 d-inline-block border shadow-sm"><i className="bi bi-journal-bookmark-fill me-2"></i>Module Classification</h6>
                                    <div className="row g-4 mb-5 px-2">
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Subject</label>
                                            <input type="text" className="form-control rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="subject"
                                                placeholder="e.g. COA" required />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Faculty Name</label>
                                            <input type="text" className="form-control rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="faculty"
                                                placeholder="e.g. J. Doe" required />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Resource Type</label>
                                            <select className="form-select rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="resource_type" defaultValue="" required>
                                                <option value="" disabled>-- Select Type --</option>
                                                <option value="notes">Notes</option>
                                                <option value="question_bank">Question Bank</option>
                                                <option value="books">Books & Resources</option>
                                                <option value="syllabus">Syllabus</option>
                                            </select>
                                        </div>
                                    </div>

                                    <h6 className="fw-bolder bg-light bg-opacity-75 py-2 px-3 rounded-pill text-success mb-4 mt-4 d-inline-block border shadow-sm"><i className="bi bi-tags-fill me-2"></i>Resource Metadata & Upload Context</h6>
                                    <div className="row g-4 mb-4 px-2">
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Chapter (Opt)</label>
                                            <input type="text" className="form-control rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="chapter"
                                                placeholder="Optional" />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Unit (Required)</label>
                                            <select className="form-select rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="unit" defaultValue="" required>
                                                <option value="" disabled>-- Select Unit --</option>
                                                <option value="Unit 1">Unit 1</option>
                                                <option value="Unit 2">Unit 2</option>
                                                <option value="Unit 3">Unit 3</option>
                                                <option value="Unit 4">Unit 4</option>
                                                <option value="Unit 5">Unit 5</option>
                                                <option value="Global">Global / Complete</option>
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Test / Scope</label>
                                            <input type="text" className="form-control rounded-4 bg-white border fw-bold text-dark py-2 shadow-sm" name="test"
                                                placeholder="Optional" />
                                        </div>

                                        <div className="col-md-12 mt-4 pt-3 border-top">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Resource Title</label>
                                            <input type="text" className="form-control rounded-4 bg-white border fw-bolder fs-6 text-dark py-3 shadow-sm" name="title"
                                                placeholder="Explicit title describing resource" required />
                                        </div>
                                        <div className="col-md-12">
                                            <label className="form-label fw-bolder text-secondary small text-uppercase" style={{ letterSpacing: "1px" }}>Short Description (Optional)</label>
                                            <textarea className="form-control rounded-4 bg-white border fw-bold px-3 text-dark py-2 shadow-sm" name="description"
                                                rows="2" placeholder="Provide context..."></textarea>
                                        </div>
                                        <div className="col-md-12 mt-4">
                                            <div className="p-4 bg-light bg-opacity-50 border rounded-4 shadow-sm text-center">
                                                <i className="bi bi-cloud-arrow-up-fill text-primary mb-2 d-block" style={{ fontSize: "2rem" }}></i>
                                                <h6 className="fw-bolder text-dark mb-3">Target PDF Ingestion</h6>
                                                <input className="form-control rounded-4 bg-white border fw-bold py-2 shadow-sm w-75 mx-auto" type="file"
                                                    name="file" accept="application/pdf" required />
                                                <small className="text-secondary fw-bolder d-block mt-3 bg-white p-2 border rounded-pill shadow-sm d-inline-block px-4"><i className="bi bi-info-circle-fill me-2 text-primary"></i>File will be aggressively indexed dynamically bypassing old folder structures.</small>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 text-end">
                                        <button type="submit" className="btn btn-primary fw-bolder px-5 rounded-pill py-3 shadow-sm" style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)", letterSpacing: "1px", transform: "scale(1.05)" }}>
                                            <i className="bi bi-database-add me-2 fs-5"></i>Save into AI Index
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Info Sidebar */}
                    <div className="col-lg-4">
                        <div className="cdse-glass-notice h-100" style={{ '--theme-rgb': '25, 135, 84' }}>
                            <div className="card-body p-4 text-white h-100" style={{ background: "linear-gradient(135deg, rgba(25, 135, 84, 0.9) 0%, rgba(32, 201, 151, 0.9) 100%)" }}>
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h5 className="fw-bolder mb-0 text-white" style={{ letterSpacing: "-0.5px" }}>Hub Indexing Architecture</h5>
                                    <div className="bg-white bg-opacity-25 rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                                        style={{ width: "48px", height: "48px" }}>
                                        <i className="bi bi-diagram-3-fill fs-4 text-white"></i>
                                    </div>
                                </div>
                                <p className="fw-bolder" style={{ opacity: 0.95, fontSize: "0.95rem" }}>
                                    This module bypasses all legacy folder constraints (like Google Drive). Materials uploaded here are
                                    forcefully mapped into the global AI-Ready relational database allowing immediate cross-platform discovery.
                                </p>

                                <div className="mt-4 p-4 bg-white rounded-4 shadow-sm text-dark">
                                    <h6 className="fw-bolder mb-2"><i className="bi bi-clock-history text-warning me-2"></i>Real-Time Propagation</h6>
                                    <p className="small mb-0 text-secondary fw-bold">
                                        Once ingested, students actively logged into the matched SY and Semester instantly acquire access locally inside their personalized Hub dashboards.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* History Table */}
                <div className="cdse-glass-notice" style={{ '--theme-rgb': '108, 117, 125' }}>
                    <div className="card-header bg-transparent border-bottom p-4">
                        <h5 className="fw-bolder text-dark mb-0" style={{ letterSpacing: "-0.5px" }}><i className="bi bi-server me-2 text-primary drop-shadow"></i>Global Upload Index</h5>
                    </div>
                    <div className="card-body p-0 bg-transparent">
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0 bg-transparent">
                                <thead className="text-secondary small text-uppercase fw-bolder" style={{ background: "rgba(0,0,0,0.02)", letterSpacing: "1px" }}>
                                    <tr>
                                        <th className="ps-4 py-3 bg-transparent border-bottom">Timestamp</th>
                                        <th className="py-3 bg-transparent border-bottom">Type</th>
                                        <th className="py-3 bg-transparent border-bottom">Title</th>
                                        <th className="py-3 bg-transparent border-bottom">Subject</th>
                                        <th className="py-3 bg-transparent border-bottom">Author</th>
                                        <th className="text-end py-3 bg-transparent border-bottom">Metrics</th>
                                        <th className="text-end pe-4 py-3 bg-transparent border-bottom">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recent_uploads && recent_uploads.length > 0 ? recent_uploads.map((item, index) => (
                                        <tr key={index} className="bg-transparent border-bottom">
                                            <td className="ps-4 bg-transparent border-0">
                                                <span className="fw-bolder text-dark">{item.uploaded_at_date}</span><br />
                                                <span className="text-secondary fw-bold small">{item.uploaded_at_time}</span>
                                            </td>
                                            <td className="bg-transparent border-0">
                                                <span className="badge text-white rounded-pill px-3 py-2 text-capitalize fw-bold shadow-sm" style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)", letterSpacing: "0.5px" }}>
                                                    {item.resource_type === 'question_bank' ? 'Question Bank' : item.resource_type}
                                                </span>
                                            </td>
                                            <td className="bg-transparent border-0">
                                                <span className="fw-bolder text-dark fs-6 d-block mb-1">{item.title}</span>
                                                <span className="fw-bold text-secondary small bg-light px-2 py-1 rounded shadow-sm border">{item.sy} · {item.semester}</span>
                                            </td>
                                            <td className="fw-bolder text-dark bg-transparent border-0" style={{ letterSpacing: "-0.5px" }}>{item.subject}</td>
                                            <td className="text-secondary fw-bold bg-transparent border-0">{item.faculty}</td>
                                            <td className="text-end text-secondary fw-bolder small bg-transparent border-0">
                                                <span className="d-block mb-1"><i className="bi bi-eye-fill me-1 text-primary"></i>{item.views}</span>
                                                <span><i className="bi bi-download me-1 text-success"></i>{item.downloads}</span>
                                            </td>
                                            <td className="text-end pe-4 bg-transparent border-0">
                                                <form action={`/studyhub_admin_delete/${item.id}`} method="POST" className="d-inline"
                                                    onSubmit={(e) => {
                                                        if (!window.confirm('WARNING: Are you absolutely guaranteed you want to securely eradicate this document out of the physical OS architecture permanently?')) {
                                                            e.preventDefault();
                                                        }
                                                    }}>
                                                    <button type="submit" className="btn btn-sm btn-white text-danger border shadow-sm rounded-circle hover-lift" style={{ width: "36px", height: "36px" }}>
                                                        <i className="bi bi-trash3-fill"></i>
                                                    </button>
                                                </form>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-5 text-muted bg-transparent border-0">
                                                <i className="bi bi-box-seam fs-2 d-block mb-3 opacity-25"></i>
                                                <span className="fw-bolder">No materials indexed inside the database.</span>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
