import React from 'react';

export default function TimetableManagement({
    divisions = ["SY-1", "SY-2", "SY-3", "SY-4"],
    timetables = {}
}) {
    // Note: timetables structure expects an object mapping division strings to timetable objects.
    // Example: { "SY-1": { id: 1, uploaded_at: "Oct 12, 2026", uploaded_by: { first_name: "Admin" } } }

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                .tt-admin-card { background: white; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); border: 1px solid rgba(0, 0, 0, 0.05); padding: 2rem; height: 100%; transition: transform 0.3s ease, box-shadow 0.3s ease; position: relative; overflow: hidden; }
                .tt-admin-card:hover { transform: translateY(-5px); box-shadow: 0 12px 25px rgba(0, 0, 0, 0.05); }
                .status-active { background-color: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
                .status-missing { background-color: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
                .file-input { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
                .metadata-row { display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; font-size: 0.9rem; }
                @keyframes slideUpNative { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                .animate-slide-up { animation: slideUpNative 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
            ` }} />

            <div className="row gx-4 gy-4">
                {divisions && divisions.length > 0 && divisions.map((div, index) => {
                    const tt_obj = timetables[div];

                    return (
                        <div key={index} className="col-md-6 col-xl-3 animate-slide-up" style={{ animationDelay: `0.${index + 1}s` }}>
                            <div className="tt-admin-card d-flex flex-column">
                                {/* Header */}
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div>
                                        <h4 className="fw-bold text-dark mb-0">{div}</h4>
                                        <span className="text-muted fw-medium" style={{ fontSize: "0.85rem" }}>
                                            {div === 'SY-1' ? 'Division A' : div === 'SY-2' ? 'Division B' : div === 'SY-3' ? 'Division C' : 'Division D'}
                                        </span>
                                    </div>
                                    {/* Status Badge */}
                                    {tt_obj ? (
                                        <div className="badge rounded-pill status-active px-3 py-2"><i className="bi bi-check-circle-fill me-1"></i> Active</div>
                                    ) : (
                                        <div className="badge rounded-pill status-missing px-3 py-2"><i className="bi bi-x-circle-fill me-1"></i> Missing</div>
                                    )}
                                </div>

                                {/* Content Area */}
                                {tt_obj ? (
                                    <div className="flex-grow-1">
                                        <div className="d-flex justify-content-between metadata-row">
                                            <span className="text-muted fw-medium">Upload Date</span>
                                            <strong className="text-dark">{tt_obj.uploaded_at}</strong>
                                        </div>
                                        <div className="d-flex justify-content-between metadata-row border-bottom mb-3 pb-2">
                                            <span className="text-muted fw-medium">Uploaded By</span>
                                            <strong className="text-dark">
                                                {tt_obj.uploaded_by?.first_name || tt_obj.uploaded_by?.username || 'System'}
                                            </strong>
                                        </div>

                                        {/* Actions */}
                                        <form action="/timetable_upload" method="POST" encType="multipart/form-data"
                                            className="mb-2 position-relative btn btn-outline-primary border w-100 rounded-pill fw-medium d-flex align-items-center justify-content-center">
                                            <input type="hidden" name="division" value={div} />
                                            <input type="file" name="pdf_file" className="file-input" accept="application/pdf"
                                                onChange={(e) => { if (e.target.form) e.target.form.submit(); }} required />
                                            <i className="bi bi-arrow-repeat me-2"></i> Replace Target PDF
                                        </form>
                                        <form action={`/timetable_delete/${tt_obj.id || ''}`} method="POST">
                                            <button type="submit" className="btn btn-danger w-100 rounded-pill fw-medium"
                                                onClick={(e) => {
                                                    if (!window.confirm(`Delete the timetable for ${div}?`)) {
                                                        e.preventDefault();
                                                    }
                                                }}>
                                                <i className="bi bi-trash3 me-1"></i> Delete Timetable
                                            </button>
                                        </form>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex-grow-1 d-flex flex-column justify-content-center text-center py-4">
                                            <div className="text-muted mb-3"><i className="bi bi-clock-history"
                                                style={{ fontSize: "2.5rem", opacity: "0.3" }}></i></div>
                                            <p className="text-muted" style={{ fontSize: "0.9rem" }}>No operational grid mapped to this division currently.</p>
                                        </div>

                                        <form action="/timetable_upload" method="POST" encType="multipart/form-data"
                                            className="mt-auto position-relative btn btn-primary w-100 rounded-pill fw-bold shadow-sm py-2">
                                            <input type="hidden" name="division" value={div} />
                                            <input type="file" name="pdf_file" className="file-input" accept="application/pdf"
                                                onChange={(e) => { if (e.target.form) e.target.form.submit(); }} required />
                                            <i className="bi bi-cloud-upload-fill me-2"></i> Upload PDF Source
                                        </form>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}
