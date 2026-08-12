import React from 'react';

export default function ImportStudents({
    history = []
}) {
    return (
        <>
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h3 className="fw-bold" style={{ color: "var(--dark-bg)" }}>
                                <i className="bi bi-file-earmark-pdf text-danger me-2"></i> Import Master Students
                            </h3>
                            <p className="text-muted">Upload official student lists via PDF format to populate the master database.</p>
                        </div>
                        {/* Connecting backward to the generic Django Admin or any frontend admin route */}
                        <a href="http://127.0.0.1:8000/admin/core/masterstudent/" className="btn btn-outline-primary fw-medium rounded-pill shadow-sm" target="_blank" rel="noreferrer">
                            View in Admin
                        </a>
                    </div>
                </div>
            </div>

            <div className="row">
                {/* Upload Card */}
                <div className="col-lg-5 mb-4">
                    <div className="card feature-card border-0 p-4 shadow-sm h-100">
                        <h5 className="fw-bold mb-3">Upload Dashboard</h5>

                        <form method="POST" encType="multipart/form-data" action="/import_students">
                            <div className="mb-4">
                                <label className="form-label text-muted fw-semibold small text-uppercase" style={{ letterSpacing: "0.5px" }}>
                                    Select Official Document
                                </label>
                                <input className="form-control bg-light border-0 shadow-none py-2" type="file" id="pdf_file" name="pdf_file" accept=".pdf" required />
                                <div className="form-text mt-2 small text-muted">
                                    Intelligent extraction active. ClgOS will isolate names and enrollments automatically, ignoring marks and unrelated data.
                                </div>
                            </div>

                            <div className="d-flex flex-column flex-md-row gap-3 mt-3">
                                <button type="submit" className="btn btn-primary flex-grow-1 py-2 fw-medium rounded-pill shadow-sm transition-colors"
                                    style={{ backgroundColor: "var(--primary-blue)" }}>
                                    <i className="bi bi-cloud-upload me-2 d-inline-block"></i> Start Extraction Process
                                </button>
                                {/* Trigger Modal */}
                                <button type="button" className="btn btn-danger py-2 px-md-4 fw-medium rounded-pill shadow-sm transition-colors"
                                    data-bs-toggle="modal" data-bs-target="#clearDatabaseModal">
                                    <i className="bi bi-trash3-fill"></i> DB Clean
                                </button>
                            </div>
                        </form>

                        <div className="mt-4 p-3 rounded" style={{ backgroundColor: "var(--hover-bg)", border: "1px solid var(--border-color)" }}>
                            <div className="d-flex align-items-start text-primary">
                                <i className="bi bi-info-circle-fill pe-2 fs-5"></i>
                                <p className="small fw-medium mb-0">
                                    Duplicates are skipped natively utilizing SQLite unique-field constraints. A PDF upload will never overwrite existing valid enrollments.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* History Card */}
                <div className="col-lg-7 mb-4">
                    <div className="card feature-card border-0 p-4 shadow-sm h-100">
                        <h5 className="fw-bold mb-3">Recent Imports</h5>
                        {history && history.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="text-muted small">
                                        <tr>
                                            <th>Date & Time</th>
                                            <th>Filename</th>
                                            <th className="text-center">Found</th>
                                            <th className="text-success text-center">Inserted</th>
                                            <th className="text-warning text-center">Skipped</th>
                                            <th className="text-danger text-center">Failed</th>
                                        </tr>
                                    </thead>
                                    <tbody className="small fw-medium" style={{ color: "var(--dark-bg)" }}>
                                        {history.map((item, index) => (
                                            <tr key={index}>
                                                <td>{item.created_at}</td>
                                                <td className="text-truncate" style={{ maxWidth: "150px" }} title={item.filename}>
                                                    <i className="bi bi-file-pdf-fill text-danger me-1"></i> {item.filename}
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-secondary rounded-pill shadow-sm px-2 py-1">{item.total_found}</span>
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-success rounded-pill shadow-sm px-2 py-1">{item.inserted}</span>
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-warning rounded-pill text-dark shadow-sm px-2 py-1">{item.skipped}</span>
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-danger rounded-pill shadow-sm px-2 py-1">{item.failed}</span>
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

            {/* Clear Database Modal */}
            <div className="modal fade" id="clearDatabaseModal" tabIndex="-1" aria-labelledby="clearDatabaseModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow-lg rounded-4">
                        <div className="modal-header border-bottom-0 pb-0">
                            <h5 className="modal-title fw-bold" id="clearDatabaseModalLabel" style={{ color: "var(--dark-bg)" }}>
                                <i className="bi bi-exclamation-triangle-fill text-danger me-2"></i> Delete Master Student Database
                            </h5>
                            <button type="button" className="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body py-4">
                            <p className="text-secondary fw-medium fs-6">Are you sure you want to permanently delete all imported Master Student records and Import History?</p>
                            <div className="alert alert-danger bg-danger bg-opacity-10 py-2 px-3 small border-0 fw-medium">
                                This operation cannot be undone.
                            </div>

                            <p className="mb-1 text-muted small fw-bold">This will NOT delete:</p>
                            <ul className="text-muted small ps-3 mb-0">
                                <li>Admin accounts</li>
                                <li>User accounts</li>
                                <li>Django migrations</li>
                                <li>Project configuration</li>
                            </ul>
                            <p className="mt-3 mb-0 text-secondary small fw-medium">Only the imported student database and import history will be cleared.</p>
                        </div>
                        <div className="modal-footer border-top-0 pt-0 pb-4">
                            <button type="button" className="btn btn-light fw-medium rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
                            <form method="POST" action="/clear_database" id="clearDatabaseForm">
                                <input type="hidden" name="target_db" value="master_student" />
                                <button type="submit" className="btn btn-danger fw-medium rounded-pill px-4 shadow-sm" id="confirmDeleteBtn">
                                    <span className="normal-state"><i className="bi bi-trash3-fill me-1"></i> Delete Database</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
