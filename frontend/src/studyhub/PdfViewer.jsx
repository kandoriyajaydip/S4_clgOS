import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function PdfViewer({ material: propMaterial }) {
    const location = useLocation();
    const material = propMaterial || location.state?.material;

    // Distraction-Free View State Overlay
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Boot Failsafe
    if (!material) {
        return (
            <div className="container-fluid p-0 bg-light chat-container border-0 m-0 d-flex flex-column">
                <div className="flex-grow-1 d-flex justify-content-center align-items-center position-relative">
                    <div className="text-center">
                        <i className="bi bi-file-earmark-x text-muted opacity-50 mb-3" style={{ fontSize: "4rem" }}></i>
                        <h5 className="mt-3 text-danger fw-bold">Document Context Missing</h5>
                        <p className="text-muted small">Please open this PDF directly from your Study Hub Grid.</p>
                        <Link to="/studyhub" className="btn btn-primary rounded-pill px-4 mt-2 fw-bold shadow-sm">Go to Study Hub</Link>
                    </div>
                </div>
            </div>
        );
    }

    // Blob URL mapping against the Django proxy
    // Force absolute binding direct to Django backend wrapper generating explicit Headers
    // Explicitly inject ?inline=true to assert rendering constraints locally instead of triggering native OS file writes
    let pdfUrl = material.id ? `http://127.0.0.1:8000/studyhub/api/download/${material.id}/?inline=true` : null;

    return (
        <div
            className={`container-fluid p-0 bg-light border-0 m-0 d-flex flex-column transition-all duration-300 ${isFullscreen ? 'position-fixed top-0 start-0 w-100 h-100 bg-white' : 'chat-container'}`}
            style={isFullscreen ? { zIndex: 1050 } : {}}>

            {/* ClgOS Premium Overlay Header */}
            <nav className={`navbar navbar-light bg-white border-bottom shadow-sm px-4 d-flex justify-content-between flex-shrink-0 ${isFullscreen ? 'py-2' : 'py-3'}`} style={{ zIndex: 10 }}>
                <div className="d-flex align-items-center">
                    {!isFullscreen && (
                        <Link to="/studyhub" className="btn btn-light rounded-circle shadow-sm me-3 d-flex justify-content-center align-items-center"
                            style={{ width: "40px", height: "40px" }}>
                            <i className="bi bi-arrow-left"></i>
                        </Link>
                    )}
                    <h5 className="fw-bold text-dark mb-0 text-truncate" style={{ maxWidth: "500px", fontSize: "1.1rem" }}>
                        <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                        {material.title}
                    </h5>
                    {isFullscreen && (
                        <span className="badge bg-primary bg-opacity-10 text-primary ms-3 rounded-pill">Distraction-Free Mode</span>
                    )}
                </div>

                <div className="d-flex align-items-center gap-3">
                    {/* Native Fullscreen Eclipse Trigger */}
                    <button onClick={() => setIsFullscreen(!isFullscreen)}
                        className={`btn shadow-sm fw-bold px-3 d-flex align-items-center ${isFullscreen ? 'btn-dark' : 'btn-light text-dark'}`}>
                        <i className={`bi ${isFullscreen ? 'bi-fullscreen-exit text-warning' : 'bi-arrows-fullscreen text-primary'} me-2`}></i>
                        {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    </button>

                    {!isFullscreen && (
                        <>
                            <div className="vr bg-secondary opacity-25 mx-1" style={{ height: "24px" }}></div>

                            <button className="btn btn-outline-warning fw-bold shadow-sm px-3">
                                <i className="bi bi-bookmark me-1"></i>Bookmark
                            </button>

                            {pdfUrl && (
                                <a href={pdfUrl} download={`${material.title}.pdf`} className="btn btn-primary fw-bold shadow-sm px-3">
                                    <i className="bi bi-download me-1"></i>Download
                                </a>
                            )}
                        </>
                    )}
                </div>
            </nav>

            {/* Native Browser PDF Engine Binding */}
            <div className="flex-grow-1 w-100 bg-secondary bg-opacity-10 position-relative">
                {pdfUrl ? (
                    <iframe
                        // Suffix enforces Chromium internal UI params: Enable toolbar, enable scrollbar
                        src={`${pdfUrl}#toolbar=1&navpanes=0&scrollbar=1&view=FitH`}
                        className="w-100 h-100 border-0"
                        title={material.title}
                        allowFullScreen
                        style={{ display: "block" }}
                    />
                ) : (
                    <div className="position-absolute top-50 start-50 translate-middle text-center text-muted">
                        <i className="bi bi-file-earmark-break text-muted opacity-50 mb-3" style={{ fontSize: "4rem" }}></i>
                        <h6 className="fw-bold text-dark">Invalid Document Source</h6>
                        <p className="small">The URL mapping for this file is corrupted or empty.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
