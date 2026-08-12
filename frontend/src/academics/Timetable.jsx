import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axiosInstance from '../axiosInstance';

export default function Timetable() {
    const { division } = useParams();
    const [data, setData] = useState({
        target_div: "SY-1",
        all_divisions: ["SY-1", "SY-2", "SY-3", "SY-4"],
        active_timetable: { source_pdf: { url: "" }, preview_image: { url: "" } },
        user: { is_superuser: false, is_staff: false, groups: [] },
        overlays: [],
        is_timetable_admin: false,
        todays_changes: []
    });

    useEffect(() => {
        const url = division ? `/api/academics/timetable/division/${division}/` : '/api/academics/timetable/';
        axiosInstance.get(url)
            .then(res => {
                if (res.data) setData(res.data);
            })
            .catch(err => console.error("API Fetch Error: Could not resolve the academic schedules stream.", err));
    }, [division]);

    const { target_div, all_divisions, active_timetable, user, overlays, is_timetable_admin, todays_changes } = data;

    // Permission Verification Native React Node
    const canManageTimetable = user?.is_superuser || user?.is_staff || user?.groups?.includes('Admin') || user?.groups?.includes('Faculty');

    const [showOverlays, setShowOverlays] = useState(true);

    const toggleFullscreen = () => {
        let doc = window.document;
        let docEl = doc.documentElement;
        if (!doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
            if (docEl.requestFullscreen) docEl.requestFullscreen();
            else if (docEl.msRequestFullscreen) docEl.msRequestFullscreen();
            else if (docEl.mozRequestFullScreen) docEl.mozRequestFullScreen();
            else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen(); // Element.ALLOW_KEYBOARD_INPUT removed as deprecated Native
        } else {
            if (doc.exitFullscreen) doc.exitFullscreen();
            else if (doc.msExitFullscreen) doc.msExitFullscreen();
            else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
            else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        }
    };

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                .tt-header-card { background: #ffffff; border-radius: 16px; padding: 1.5rem; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02); display: flex; justify-content: space-between; align-items: center; border: 1px solid rgba(0, 0, 0, 0.05); }
                .hover-lift { transition: transform 0.2s ease; }
                .hover-lift:hover { transform: translateY(-2px); }
                .node-dot { width: 8px; height: 8px; background: #0dcaf0; border-radius: 50%; border: 2px solid #ffffff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3); cursor: context-menu; transition: transform 0.2s; transform: translate(-50%, -50%); }
                .node-dot:hover { transform: translate(-50%, -50%) scale(1.5); background: #0dcaf0; }
                #selectionHighlight { width: 25px; height: 25px; border: 3px solid #0d6efd; border-radius: 4px; background-color: rgba(13, 110, 253, 0.2); box-shadow: 0 0 10px rgba(13, 110, 253, 0.5); position: absolute; transform: translate(-50%, -50%); z-index: 99; pointer-events: none; display: none; }
                #fabUpdateSchedule { position: absolute; bottom: 20px; right: 20px; z-index: 105; box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2); }
                @keyframes slideUpNative { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                .animate-slide-up { animation: slideUpNative 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
            `}} />

            {/* Toolbar Controls */}
            <div className="tt-header-card animate-slide-up">
                <div className="d-flex align-items-center">
                    <div className="bg-primary text-white p-3 rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm"
                        style={{ width: "50px", height: "50px" }}>
                        <i className="bi bi-grid-3x3-gap-fill fs-4"></i>
                    </div>
                    <div>
                        <h4 className="fw-bold text-dark mb-0">Active Timetable</h4>
                        <span className="badge bg-light text-primary border mt-1 px-3 py-1">
                            {target_div}
                        </span>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                    {/* Download PDF Action */}
                    {active_timetable?.source_pdf_url && (
                        <a href={active_timetable.source_pdf_url} download className="btn btn-dark rounded-circle shadow hover-lift"
                            title="Download Source Calendar">
                            <div style={{ width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <i className="bi bi-cloud-arrow-down-fill fs-5"></i>
                            </div>
                        </a>
                    )}

                    {/* Full Screen Trigger */}
                    <button className="btn btn-outline-secondary rounded-circle shadow-sm" onClick={toggleFullscreen}
                        title="Toggle Fullscreen">
                        <div style={{ width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <i className="bi bi-arrows-fullscreen"></i>
                        </div>
                    </button>

                    {canManageTimetable && (
                        <Link to="/timetable_management"
                            className="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold me-2 text-dark hover-lift">
                            <i className="bi bi-gear-fill me-2 text-secondary"></i> Manage Timetable
                        </Link>
                    )}

                    <div className="dropdown ms-2">
                        <button className="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold dropdown-toggle"
                            type="button" id="ttDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-list-task me-2 text-primary"></i> Current Timetable
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end border-0 shadow py-2" aria-labelledby="ttDropdown"
                            style={{ borderRadius: "12px", minWidth: "200px" }}>
                            <li className="px-3 py-2 text-muted fw-bold" style={{ fontSize: "0.8rem", letterSpacing: "0.5px" }}>SWITCH DIVISION</li>
                            {all_divisions && all_divisions.length > 0 && all_divisions.map((division, idx) => (
                                <li key={idx}>
                                    <Link className={`dropdown-item fw-medium py-2 d-flex justify-content-between align-items-center ${division === target_div ? 'bg-primary text-white rounded mx-2 mb-1' : ''}`}
                                        to={`/timetable/${division}`}>
                                        <span>{division}</span>
                                        {division === target_div && <i className="bi bi-check-circle-fill"></i>}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="row mb-5 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                <div className="col-12">
                    <div className="bg-white rounded-4 shadow-sm border p-4 position-relative">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold text-dark mb-0"><i className="bi bi-image text-primary me-2"></i> Official Timetable Map</h5>

                            {overlays && overlays.length > 0 && (
                                <div className="form-check form-switch cursor-pointer">
                                    <input className="form-check-input" type="checkbox" id="toggleOverlays" checked={showOverlays} style={{ cursor: "pointer" }}
                                        onChange={(e) => setShowOverlays(e.target.checked)} />
                                    <label className="form-check-label text-muted fw-bold ms-1" htmlFor="toggleOverlays"
                                        style={{ cursor: "pointer", fontSize: "0.85rem", letterSpacing: "0.5px", textTransform: "uppercase" }}>Show Edits</label>
                                </div>
                            )}
                        </div>

                        <div className="position-relative w-100 bg-light rounded" style={{ overflow: "hidden", border: "1px solid #e5e7eb" }}
                            id="timetableWorkspace">
                            {active_timetable?.preview_image_url ? (
                                <div className="position-relative d-inline-block" id="overlayContainer"
                                    style={{ pointerEvents: is_timetable_admin ? "auto" : "none", maxWidth: "100%", userSelect: "none", display: showOverlays ? 'block' : 'none' }}
                                    onDragStart={() => false}>

                                    {/* Native base document img */}
                                    <img src={active_timetable.preview_image_url} className="w-100 h-auto" id="timetableImage"
                                        style={{ display: "block", objectFit: "contain", pointerEvents: "none", WebkitUserDrag: "none", userSelect: "none" }}
                                        draggable="false" alt="Timetable Map" />

                                    {/* 8px Dots natively pinned onto the image coordinate plane! */}
                                    {overlays && overlays.map((ov, index) => (
                                        <div key={index} className="node-dot position-absolute" style={{ zIndex: 10, left: `${ov.x_percent}%`, top: `${ov.y_percent}%` }}
                                            title={`Updated: ${ov.original_subject} -> ${ov.new_subject}`}>
                                            {/* Native hover popover tooltip placeholder for React implementation */}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-5 text-center my-5">
                                    <i className="bi bi-file-earmark-image fs-1 text-muted mb-3" style={{ opacity: 0.5 }}></i>
                                    <h5 className="fw-bold text-dark">Image Processing Pending</h5>
                                    <p className="text-muted">The high resolution PDF slice is generating. Please refresh shortly.</p>
                                </div>
                            )}

                            {/* Bottom Right Floating Action Button conditionally tied to Selection State */}
                            {is_timetable_admin && (
                                <button type="button" className="btn btn-primary btn-lg rounded-pill px-4 fw-bold"
                                    id="fabUpdateSchedule" onClick={() => console.log('Open Dialog Form Triggered natively')}
                                    style={{ position: "absolute", bottom: "20px", right: "20px", zIndex: 105, boxShadow: "0 5px 15px rgba(0,0,0,0.2)" }}>
                                    <i className="bi bi-pencil-square me-2"></i> Update Schedule
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* TODAY'S CHANGES DASHBOARD */}
            <div className="row mb-5 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                <div className="col-12">
                    {is_timetable_admin ? (
                        /* ADMIN VIEW */
                        <div className="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
                            <h5 className="fw-bold text-dark mb-4"><i className="bi bi-clock-history text-primary me-2"></i> Today's Changes</h5>
                            {todays_changes && todays_changes.length > 0 ? (
                                <div className="row">
                                    {todays_changes.map((change, idx) => (
                                        <div className="col-md-6 col-lg-4 mb-3" key={idx}>
                                            <div className="border rounded px-3 py-3 bg-light position-relative">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <h6 className="fw-bold text-dark mb-0 text-truncate" style={{ maxWidth: "250px" }}>
                                                        <span>{change.original_subject || "Current Lecture"}</span>
                                                        <i className="bi bi-arrow-right text-muted mx-1"></i>
                                                        <span className="text-primary">{change.new_subject}</span>
                                                    </h6>
                                                </div>
                                                <div className="text-muted small mb-2">
                                                    <strong>{change.new_faculty}</strong> • {change.new_room}<br />
                                                    {change.start_time} - {change.end_time}
                                                </div>
                                                <div className="text-secondary small mb-3 border-top pt-2">
                                                    Proxy Date: <strong className="text-dark">
                                                        <span>{change.proxy_date || "Permanent"}</span>
                                                    </strong><br />
                                                    Changed By: <strong>{change.created_by || "System Admin"}</strong><br />
                                                    Changed On: <strong>{change.created_at}</strong>
                                                </div>
                                                <div className="d-flex gap-2 mt-auto">
                                                    <button className="btn btn-sm btn-outline-primary flex-fill fw-bold">Edit</button>
                                                    <button className="btn btn-sm btn-outline-secondary flex-fill fw-bold">Undo</button>
                                                    <button className="btn btn-sm btn-danger flex-fill fw-bold">Delete</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted fw-medium mb-3">No change history found.</p>
                            )}
                        </div>
                    ) : (
                        /* STUDENT VIEW */
                        <div className="bg-white border rounded-4 pt-4 px-4 pb-3 shadow-sm">
                            <h5 className="fw-bold text-dark mb-4"><i className="bi bi-calendar-event text-success me-2"></i> Today's Updated Schedule</h5>
                            {todays_changes && todays_changes.length > 0 ? (
                                <div className="row">
                                    {todays_changes.map((change, idx) => (
                                        <div className="col-md-6 col-lg-4 mb-3" key={idx}>
                                            <div className="border rounded px-3 py-3 bg-light shadow-sm">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <h6 className="fw-bold text-dark mb-0 text-truncate" style={{ maxWidth: "200px" }}>
                                                        <span>{change.new_subject}</span>
                                                    </h6>
                                                    <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2 py-1">Updated Today</span>
                                                </div>
                                                <div className="text-muted small">
                                                    <i className="bi bi-person-fill me-1"></i> {change.new_faculty}<br />
                                                    <i className="bi bi-geo-alt-fill me-1"></i> {change.new_room}<br />
                                                    <i className="bi bi-clock-fill me-1"></i>
                                                    <span>{change.start_time}</span> - <span>{change.end_time}</span><br />
                                                    <i className="bi bi-calendar-event-fill me-1"></i> Date: <strong className="text-dark">
                                                        <span>{change.proxy_date}</span>
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted fw-medium mb-3">No schedule updates for today.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Overlay Generator Modal Architecture safely exported to independent child component rendering bounds dynamically */}
        </>
    );
}
