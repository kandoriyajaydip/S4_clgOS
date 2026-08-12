import React from 'react';
import { Link } from 'react-router-dom';

export default function TimetableEmpty({
    user = {
        is_superuser: false,
        is_staff: false,
        groups: []
    },
    all_divisions = ["A", "B", "C", "D"],
    target_div = ""
}) {
    // Replicating the Django User Permission block in React JS natively
    const canManageTimetable = user?.is_superuser || user?.is_staff || user?.groups?.includes('Admin') || user?.groups?.includes('Faculty');

    return (
        <>
            {/* Top Header with Dropdown */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="fw-bold text-dark mb-0">Class Timetables</h3>

                <div className="d-flex align-items-center gap-3">
                    {canManageTimetable && (
                        <Link to="/timetable_management"
                            className="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold text-dark hover-lift">
                            <i className="bi bi-gear-fill me-2 text-secondary"></i> Manage Timetable
                        </Link>
                    )}

                    <div className="dropdown">
                        <button className="btn btn-light bg-white border rounded-pill shadow-sm px-4 fw-semibold dropdown-toggle"
                            type="button" id="ttDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-list-task me-2 text-primary"></i> Current Timetable
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end border-0 shadow py-2" aria-labelledby="ttDropdown"
                            style={{ borderRadius: "12px", minWidth: "200px" }}>
                            <li className="px-3 py-2 text-muted fw-bold" style={{ fontSize: "0.8rem", letterSpacing: "0.5px" }}>SELECT
                                DIVISION
                            </li>

                            {all_divisions && all_divisions.length > 0 && all_divisions.map((division, index) => (
                                <li key={index}>
                                    <Link className={`dropdown-item fw-medium py-2 d-flex justify-content-between align-items-center ${division === target_div ? 'bg-primary text-white rounded mx-2 mb-1' : ''}`}
                                        to={`/timetable/${division}`}>
                                        <span>{division}</span>
                                        {division === target_div && (
                                            <i className="bi bi-check-circle-fill"></i>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="row w-100 mx-0">
                <div className="col-12 px-0">
                    <div className="d-flex flex-column align-items-center justify-content-center bg-white"
                        style={{ minHeight: "60vh", borderRadius: "16px", boxShadow: "0 4px 15px rgba(0, 0, 0, 0.02)", padding: "4rem", textAlign: "center" }}>
                        <div
                            style={{ width: "140px", height: "140px", background: "#f8fafc", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem" }}>
                            <i className="bi bi-clock-history fs-1 text-primary" style={{ opacity: "0.8" }}></i>
                        </div>
                        <h2 className="fw-bold text-dark mb-3">Timetable Not Available</h2>
                        <p className="text-muted mb-4" style={{ maxWidth: "500px", fontSize: "1.1rem", lineHeight: "1.6" }}>
                            The timetable for this division has not been uploaded yet. Please check back later or contact your
                            department.
                        </p>
                        <Link to="/" className="btn btn-primary px-5 py-3 rounded-pill shadow-sm fw-bold fs-6">
                            <i className="bi bi-arrow-left me-2"></i> Return to Dashboard
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
