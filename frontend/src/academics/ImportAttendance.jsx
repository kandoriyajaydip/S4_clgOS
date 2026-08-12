import React from 'react';
import { Link } from 'react-router-dom';

export default function ImportAttendance({ history = [] }) {
    return (
        <>
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h3 className="fw-bold" style={{ color: "var(--dark-bg)" }}><i
                                className="bi bi-file-earmark-pdf text-danger me-2"></i> Import Attendance PDF</h3>
                            <p className="text-muted">Upload compiled attendance PDFs to automatically bind metrics to student
                                dashboards.</p>
                        </div>
                        <Link to="/attendance_admin" className="btn btn-outline-primary fw-medium rounded-pill shadow-sm">View Attendance Panel</Link>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Upload Card */}
                <div className="col-lg-5 mb-4">
                    <div className="card feature-card border-0 p-4 shadow-sm h-100">
                        <h5 className="fw-bold mb-3">Upload Dashboard</h5>

                        <form method="POST" encType="multipart/form-data" action="/import_attendance">
                            <div className="mb-3">
                                <label className="form-label text-muted fw-semibold small text-uppercase">Academic Year</label>
                                <input type="text" className="form-control bg-light border-0 shadow-none py-2" name="academic_year"
                                    placeholder="e.g. 2026-2027" required />
                            </div>

                            <div className="row mb-3">
                                <div className="col-6">
                                    <label className="form-label text-muted fw-semibold small text-uppercase">Semester</label>
                                    <select className="form-select bg-light border-0 shadow-none py-2" name="semester" required defaultValue="">
                                        <option value="" disabled>Select...</option>
                                        <option value="Semester 1">Semester 1</option>
                                        <option value="Semester 2">Semester 2</option>
                                        <option value="Semester 3">Semester 3</option>
                                        <option value="Semester 4">Semester 4</option>
                                        <option value="Semester 5">Semester 5</option>
                                        <option value="Semester 6">Semester 6</option>
                                        <option value="Semester 7">Semester 7</option>
                                        <option value="Semester 8">Semester 8</option>
                                    </select>
                                </div>
                                <div className="col-6">
                                    <label className="form-label text-muted fw-semibold small text-uppercase">Week</label>
                                    <input type="number" className="form-control bg-light border-0 shadow-none py-2" name="week_number"
                                        min="1" max="25" placeholder="e.g. 7" required />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label text-muted fw-semibold small text-uppercase"
                                    style={{ letterSpacing: "0.5px" }}>Select Official Document</label>
                                <input className="form-control bg-light border-0 shadow-none py-2" type="file" id="pdf_file"
                                    name="pdf_file" accept=".pdf" required />
                                <div className="form-text mt-2 small text-muted">Intelligent extraction active. ClgOS will isolate
                                    dynamic subjects and global percentages automatically.</div>
                            </div>

                            <div className="d-grid mt-3">
                                <button type="submit"
                                    className="btn btn-primary py-2 fw-medium rounded-pill shadow-sm transition-colors"
                                    style={{ backgroundColor: "var(--primary-blue)" }} id="uploadBtn">
                                    <span className="normal-state"><i className="bi bi-cloud-upload me-2"></i> Start Extraction
                                        Process</span>
                                    <span className="loading-state d-none">
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Extracting...
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* History Card */}
                <div className="col-lg-7 mb-4">
                    <div className="card feature-card border-0 p-4 shadow-sm h-100">
                        <h5 className="fw-bold mb-3">Recent Attendance Imports</h5>

                        {history && history.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="text-muted small">
                                        <tr>
                                            <th>Upload Date</th>
                                            <th>Target Scope</th>
                                            <th className="text-center">Records</th>
                                        </tr>
                                    </thead>
                                    <tbody className="small fw-medium" style={{ color: "var(--dark-bg)" }}>
                                        {history.map((item, index) => (
                                            <tr key={index}>
                                                {/* Representing the Django date filter naturally */}
                                                <td>{item.uploaded_at}</td>
                                                <td>
                                                    <i className="bi bi-calendar-range text-primary me-1"></i> Week {item.week_number}
                                                    ({item.semester})<br />
                                                    <span className="text-muted" style={{ fontSize: "0.75rem" }}>{item.academic_year}</span>
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-success rounded-pill shadow-sm px-2 py-1">{item.count}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-5">
                                <i className="bi bi-clock-history mb-3" style={{ fontSize: "3rem", color: "#E2E8F0" }}></i>
                                <p className="mt-2 text-muted fw-medium fs-5">No import records found.</p>
                                <p className="text-muted small">Extracted metrics and history will map here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
