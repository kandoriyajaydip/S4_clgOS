import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';

export default function Management() {
    const [fileName, setFileName] = useState("Drag & Drop PDF or Click to Browse");
    const [calendar, setCalendar] = useState(null);

    // Actively hydrate calendar metadata directly avoiding SSR props context dependency
    useEffect(() => {
        axiosInstance.get('/api/academics/calendar/')
            .then(response => {
                if (response.data.calendar) {
                    setCalendar(response.data.calendar);
                }
            }).catch(e => console.error("Cal Fetch", e));
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileName(e.target.files[0].name);
        }
    };

    const submitUploadForm = async (e) => {
        if (e) e.preventDefault();
        const formElement = document.getElementById('uploadForm');
        if (!formElement) return;

        const formData = new FormData(formElement);
        try {
            await axiosInstance.post('/api/academics/management/upload/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            window.location.reload();
        } catch (error) {
            console.error('Upload Error', error);
            alert("Execution Failed: The PDF constraint was physically rejected by the network layer.");
        }
    };

    const handleDelete = async (e) => {
        if (e) e.preventDefault();
        try {
            await axiosInstance.delete('/api/academics/management/delete/');
            window.location.reload();
        } catch (error) {
            console.error('Delete Error', error);
            alert("Execution Failed: Network pipeline was interrupted.");
        }
    };

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                .admin-card { background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05); padding: 2rem; height: 100%; }
                .file-drop-area { border: 2px dashed #cbd5e1; border-radius: 12px; padding: 3rem 2rem; text-align: center; background: #f8fafc; transition: all 0.2s ease; cursor: pointer; }
                .file-drop-area:hover { background: #eff6ff; border-color: var(--primary-blue, #2563eb); }
                .file-input { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
                .metadata-row { display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px dashed #e2e8f0; }
            `}} />

            <div className="row">
                {/* Active Document Status */}
                <div className="col-lg-5 mb-4">
                    <div className="admin-card">
                        <h5 className="fw-bold text-dark mb-4"><i className="bi bi-info-circle text-primary me-2"></i> Active Calendar Details</h5>

                        {calendar ? (
                            <>
                                <div className="bg-light rounded p-3 mb-4 d-flex align-items-center">
                                    <i className="bi bi-file-earmark-pdf-fill text-danger fs-1 me-3"></i>
                                    <div>
                                        <h6 className="fw-bold mb-1">Current Academic Calendar</h6>
                                        <small className="text-muted">Globally Active for all Students & Visitors</small>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <div className="metadata-row">
                                        <span className="text-muted fw-bold" style={{ fontSize: "0.85rem" }}>SEMESTER</span>
                                        <strong className="text-dark">{calendar.semester}</strong>
                                    </div>
                                    <div className="metadata-row">
                                        <span className="text-muted fw-bold" style={{ fontSize: "0.85rem" }}>ACADEMIC YEAR</span>
                                        <strong className="text-dark">{calendar.academic_year}</strong>
                                    </div>
                                    <div className="metadata-row">
                                        <span className="text-muted fw-bold" style={{ fontSize: "0.85rem" }}>UPLOADED BY</span>
                                        <strong className="text-dark">
                                            {calendar.uploaded_by || "System"}
                                        </strong>
                                    </div>
                                    <div className="metadata-row">
                                        <span className="text-muted fw-bold" style={{ fontSize: "0.85rem" }}>UPLOAD DATE</span>
                                        <strong className="text-dark">{calendar.uploaded_at}</strong>
                                    </div>
                                    <div className="metadata-row align-items-center border-0">
                                        <span className="text-muted fw-bold" style={{ fontSize: "0.85rem" }}>STATUS</span>
                                        <span className="badge bg-success rounded-pill px-3">{calendar.status}</span>
                                    </div>
                                </div>

                                {/* Management Actions */}
                                <div className="d-flex gap-2">
                                    <a href={calendar.calendar_pdf_url || "#"} target="_blank" rel="noreferrer"
                                        className="btn btn-outline-primary fw-medium w-100"><i className="bi bi-zoom-in me-1"></i> Preview</a>
                                    <a href={calendar.calendar_pdf_url || "#"} download className="btn btn-dark fw-medium w-100"><i
                                        className="bi bi-download me-1"></i> Download</a>
                                </div>

                                <button className="btn btn-danger w-100 fw-medium mt-2" data-bs-toggle="modal" data-bs-target="#deleteModal"><i
                                    className="bi bi-trash3 me-1"></i> Delete Calendar</button>
                            </>
                        ) : (
                            <div className="text-center py-5 text-muted">
                                <div
                                    style={{ width: "80px", height: "80px", background: "#f8fafc", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                                    <i className="bi bi-slash-circle fs-2"></i>
                                </div>
                                <h6>No Calendar Active</h6>
                                <small>Upload a new academic calendar to populate the frontend.</small>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upload/Replace Document Panel */}
                <div className="col-lg-7 mb-4">
                    <div className="admin-card">
                        <h5 className="fw-bold text-dark mb-4">
                            <i className="bi bi-cloud-arrow-up text-primary me-2"></i>
                            {calendar ? "Replace Existing Calendar" : "Upload New Calendar"}
                        </h5>

                        <form id="uploadForm" onSubmit={e => e.preventDefault()}>
                            <div className="row gx-3 mb-4">
                                <div className="col-md-6">
                                    <label className="form-label fw-bold text-muted" style={{ fontSize: "0.8rem" }}>ACADEMIC YEAR</label>
                                    <input type="text" name="academic_year" className="form-control" placeholder="e.g. 2026-2027"
                                        required />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-bold text-muted" style={{ fontSize: "0.8rem" }}>SEMESTER</label>
                                    <input type="text" name="semester" className="form-control" placeholder="e.g. Odd Semester / Sem 5"
                                        required />
                                </div>
                            </div>

                            <div className="position-relative file-drop-area mb-4">
                                <input type="file" name="calendar_pdf" className="file-input" id="pdfInput" accept="application/pdf"
                                    required onChange={handleFileChange} />
                                <i className="bi bi-file-earmark-pdf fs-1 text-secondary mb-2 d-block"></i>
                                <h6 className="fw-bold text-dark mb-1" id="fileNameDisplay">
                                    {fileName !== "Drag & Drop PDF or Click to Browse" ? (
                                        <span className="text-primary"><i className="bi bi-file-check-fill me-1"></i> {fileName}</span>
                                    ) : (
                                        fileName
                                    )}
                                </h6>
                                <small className="text-muted">Maximum file size: 10MB</small>
                            </div>

                            {calendar ? (
                                /* Trigger Confirmation Modal for Replacement */
                                <button type="button" className="btn btn-warning w-100 py-3 fw-bold rounded-pill text-dark shadow-sm"
                                    data-bs-toggle="modal" data-bs-target="#replaceModal">
                                    <i className="bi bi-arrow-repeat me-2"></i> Replace Target Calendar
                                </button>
                            ) : (
                                <button type="submit" className="btn btn-primary w-100 py-3 fw-bold rounded-pill shadow-sm">
                                    <i className="bi bi-cloud-upload me-2"></i> Upload to OS Base
                                </button>
                            )}

                            {/* Replace Confirmation Modal */}
                            <div className="modal fade" id="replaceModal" tabIndex="-1" aria-hidden="true">
                                <div className="modal-dialog modal-dialog-centered">
                                    <div class="modal-content border-0 shadow-lg" style={{ borderRadius: "16px" }}>
                                        <div className="modal-header border-bottom-0 pb-0">
                                            <h5 className="modal-title fw-bold">Replace Global Calendar?</h5>
                                            <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                                        </div>
                                        <div className="modal-body py-4">
                                            <p className="text-muted mb-0">By uploading this new document, you will completely override
                                                the existing <strong>{calendar?.academic_year}</strong> calendar. This action
                                                will immediately reflect across all student and visitor dashboards globally.</p>
                                        </div>
                                        <div className="modal-footer border-top-0 pt-0">
                                            <button type="button" className="btn btn-light rounded-pill px-4"
                                                data-bs-dismiss="modal">Cancel</button>
                                            <button type="button" className="btn btn-warning rounded-pill px-4 fw-bold"
                                                onClick={submitUploadForm}>Confirm
                                                Replacement</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {calendar && (
                <div className="modal fade" id="deleteModal" tabIndex="-1" aria-hidden="true">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "16px" }}>
                            <div className="modal-header border-bottom-0 pb-0">
                                <h5 className="modal-title fw-bold text-danger"><i className="bi bi-exclamation-triangle-fill me-2"></i>
                                    Critical Action Warning</h5>
                                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div className="modal-body py-4">
                                <p className="text-muted mb-0">You are about to permanently delete the active Academic Calendar. Students
                                    and Visitors will immediately be redirected to the "Empty State" layout until a new calendar is
                                    uploaded. This cannot be undone.</p>
                            </div>
                            <div className="modal-footer border-top-0 pt-0">
                                <button type="button" className="btn btn-light rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
                                <button type="button" onClick={handleDelete} className="btn btn-danger rounded-pill px-4 fw-bold">Force Delete</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
