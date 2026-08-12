import React from 'react';
import { Link } from 'react-router-dom';

export default function MaterialCard({ mat }) {
    if (!mat) return null; // Failsafe if data is missing

    return (
        <div className="cdse-glass-notice h-100 d-flex flex-column border-0" style={{ '--theme-rgb': '13, 110, 253' }}>
            <div className="position-relative bg-light bg-opacity-25 border-bottom d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                style={{ height: "160px" }}>
                {mat.thumbnail?.url ? (
                    <img src={mat.thumbnail.url} className="img-fluid w-100 h-100 object-fit-cover" alt="Thumbnail" />
                ) : (
                    <div className="text-center">
                        <i className="bi bi-file-earmark-text text-primary" style={{ fontSize: "4rem" }}></i>
                        <div className="mt-2 fw-bold text-primary opacity-75 small text-uppercase">PDF DOCUMENT</div>
                    </div>
                )}

                {/* Action Overlay */}
                <div className="position-absolute top-0 end-0 p-2 d-flex flex-column gap-2" style={{ zIndex: 10 }}>
                    <button className="btn btn-sm btn-white text-danger rounded-circle shadow-sm hover-lift" style={{ width: "32px", height: "32px", background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(5px)' }}
                        title="Favorite">
                        <i className="bi bi-heart"></i>
                    </button>
                    <button className="btn btn-sm btn-white text-secondary rounded-circle shadow-sm hover-lift"
                        style={{ width: "32px", height: "32px", background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(5px)' }} title="Bookmark">
                        <i className="bi bi-bookmark"></i>
                    </button>
                </div>

                {/* Type Badge */}
                <div className="position-absolute bottom-0 start-0 p-2" style={{ zIndex: 10 }}>
                    <span className="badge bg-dark bg-opacity-75 rounded-pill px-2 py-1 shadow-sm">
                        <i className="bi bi-star-fill text-warning me-1 small"></i>Featured
                    </span>
                </div>
            </div>

            <div className="card-body p-4 flex-grow-1 bg-transparent">
                <div className="d-flex justify-content-between mb-2">
                    <span className="text-primary fw-bolder" style={{ fontSize: "0.75rem", letterSpacing: "1px" }}>
                        <i className="bi bi-folder2-open me-1"></i> {mat.subject}
                    </span>
                    <span className="text-secondary fw-bolder" style={{ fontSize: "0.75rem" }}>
                        {mat.uploaded_at}
                    </span>
                </div>
                <h5 className="fw-bolder text-dark mb-1 text-truncate" title={mat.title}>
                    {mat.title}
                </h5>
                <p className="text-muted small mb-3 fw-bold flex-grow-1">
                    <i className="bi bi-person me-1 fs-6"></i>
                    {mat.faculty || "System Global"}
                </p>

                {/* Metrics Row */}
                <div className="d-flex align-items-center text-muted mb-0 fw-bolder" style={{ fontSize: "0.75rem" }}>
                    <span className="d-flex align-items-center me-3" title="Views">
                        <i className="bi bi-eye text-primary me-1 fs-6"></i> {mat.views || 0}
                    </span>
                    <span className="d-flex align-items-center me-3" title="Downloads">
                        <i className="bi bi-download text-primary me-1 fs-6"></i> {mat.downloads || 0}
                    </span>
                    <span className="d-flex align-items-center" title="File Size">
                        <i className="bi bi-file-earmark-pdf text-danger me-1 fs-6"></i>
                        {mat.file_size_formatted || "PDF"}
                    </span>
                </div>
            </div>

            {/* Action Footer */}
            <div className="p-4 pt-1 mt-auto bg-transparent border-0 flex-shrink-0">
                <div className="row g-2">
                    <div className="col-5">
                        <Link to={`/studyhub/pdf_viewer/${mat.id}`} state={{ material: mat }}
                            className="btn btn-primary w-100 fw-bold rounded-pill shadow-sm px-0" style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)" }}>
                            <i className="bi bi-book-half me-1"></i>Read
                        </Link>
                    </div>
                    <div className="col-5">
                        <Link to={`/studyhub/ai_chat/${mat.id}`}
                            className="btn btn-dark w-100 fw-bold rounded-pill shadow-sm px-0 text-truncate">
                            <i className="bi bi-robot text-warning"></i> AI
                        </Link>
                    </div>
                    <div className="col-2">
                        {(mat.url || mat.file?.url) && (
                            <a href={`http://127.0.0.1:8000/studyhub/api/download/${mat.id}/?download=true`} download={`${mat.title}.pdf`}
                                className="btn btn-white w-100 fw-bold rounded-pill text-dark px-0 text-center shadow-sm">
                                <i className="bi bi-cloud-arrow-down"></i>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
