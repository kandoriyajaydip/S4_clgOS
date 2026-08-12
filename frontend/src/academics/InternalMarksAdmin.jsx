import React from 'react';

export default function InternalMarksAdmin({
    messages = [],
    uploads = []
}) {
    return (
        <div className="container-fluid p-4">
            {/* Secure CSRF Token for External API bindings */}
            <meta name="csrf-token" content="" />

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold text-dark mb-1">
                        <i className="bi bi-file-earmark-bar-graph text-primary me-2"></i>Internal Marks Import
                    </h4>
                    <p className="text-muted small mb-0">Upload and synchronize PDF results unconditionally to student profiles.</p>
                </div>
            </div>

            {/* Alert Messaging */}
            {messages && messages.length > 0 && (
                <div className="mb-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`alert alert-${msg.tags || 'info'} alert-dismissible fade show rounded-3 shadow-sm border-0`} role="alert">
                            {msg.text || msg}
                            <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    ))}
                </div>
            )}

            <div className="row g-4 mb-4">
                {/* Upload Form */}
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4">
                            <h5 className="fw-bold text-dark mb-4">Upload Results PDF</h5>
                            <form action="/internal_marks_router" method="POST" encType="multipart/form-data">
                                <div className="mb-3">
                                    <label className="form-label fw-bold text-muted small">Select Test</label>
                                    <select className="form-select rounded-3 bg-light border-0 py-2" name="test_type" required defaultValue="">
                                        <option value="" disabled>-- Choose Test --</option>
                                        <option value="T1">T1 (Test 1)</option>
                                        <option value="T2">T2 (Test 2)</option>
                                        <option value="T3">T3 (Test 3)</option>
                                        <option value="T4">T4 (Test 4)</option>
                                    </select>
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-bold text-muted small">Select Subject</label>
                                    <select className="form-select rounded-3 bg-light border-0 py-2" name="subject" required defaultValue="">
                                        <option value="" disabled>-- Choose Subject --</option>
                                        <option value="DM">DM</option>
                                        <option value="TOC">TOC</option>
                                        <option value="Python-II">Python-II</option>
                                        <option value="FSD-II">FSD-II</option>
                                        <option value="COA">COA</option>
                                    </select>
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-bold text-muted small">Upload PDF File</label>
                                    <input className="form-control rounded-3 bg-light border-0 py-2 pt-1" type="file"
                                        name="pdf_file" accept="application/pdf" required />
                                </div>
                                <button type="submit" className="btn btn-primary fw-bold w-100 rounded-pill py-2 shadow-sm">
                                    <i className="bi bi-cloud-arrow-up me-2"></i>Import Marks
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* System Statistics */}
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm rounded-4 h-100 pb-3"
                        style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)" }}>
                        <div className="card-body p-4 text-white">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold mb-0">System Architecture</h5>
                                <div className="bg-white bg-opacity-25 rounded-circle p-2 d-flex align-items-center justify-content-center"
                                    style={{ width: "48px", height: "48px" }}>
                                    <i className="bi bi-cpu fs-4 text-white"></i>
                                </div>
                            </div>
                            <p style={{ opacity: "0.9", fontSize: "0.95rem" }}>Upload a generated GTU/Standard Internal Marks PDF
                                directly. The core backend pipeline iterates rows strictly extracting Student Enrollment Numbers
                                locking marks to their isolated profiles.</p>

                            <div className="mt-4 p-3 bg-white bg-opacity-10 rounded-3">
                                <h6 className="fw-bold mb-2"><i
                                    className="bi bi-lightning-charge-fill text-warning me-2"></i>Auto-Duplicate Avoidance</h6>
                                <p className="small mb-0 opacity-75">Existing data dynamically updates. No duplicate rows will be
                                    forced upon accidental re-uploads.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom p-4">
                    <h5 className="fw-bold text-dark mb-0"><i className="bi bi-clock-history me-2 text-primary"></i>Upload History</h5>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light text-muted small text-uppercase">
                                <tr>
                                    <th className="ps-4 py-3">Timestamp</th>
                                    <th className="py-3">Test</th>
                                    <th className="py-3">Subject</th>
                                    <th className="py-3">Uploaded By</th>
                                    <th className="py-3 text-end pe-4">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {uploads && uploads.length > 0 ? uploads.map((upload, index) => (
                                    <tr key={index}>
                                        <td className="ps-4">
                                            <span className="fw-medium text-dark">{upload.date}</span><br />
                                            <span className="text-muted small">{upload.time}</span>
                                        </td>
                                        <td>
                                            <span className="badge bg-primary text-white rounded-pill px-3 py-2">
                                                {upload.test_type}
                                            </span>
                                        </td>
                                        <td className="fw-medium text-dark">{upload.subject}</td>
                                        <td className="text-secondary">{upload.uploaded_by || "System"}</td>
                                        <td className="text-end pe-4">
                                            <span className="badge bg-success fw-medium"><i
                                                className="bi bi-check-circle me-1"></i>Imported</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            <i className="bi bi-inbox fs-2 d-block mb-3 opacity-50"></i>
                                            No uploads recorded yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
