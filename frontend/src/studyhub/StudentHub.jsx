import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MaterialCard from './components/MaterialCard';
import axiosInstance from '../axiosInstance';

export default function StudentHub({
    page_title = "Study Hub Database",
    resource_type = "books",
    initialSearchQuery = ""
}) {
    const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
    const [grouped_books, setGroupedBooks] = useState({});
    const [newest_materials, setNewestMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const spotlightRef = useRef(null);

    useEffect(() => {
        setLoading(true);
        let endpoint = `/studyhub/student/${resource_type}/`;
        if (resource_type === 'question_bank') endpoint = '/studyhub/student/question-bank/';

        axiosInstance.get(endpoint)
            .then(res => {
                if (res.data && res.data.status === 'success') {
                    setGroupedBooks(res.data.grouped_data || {});
                    setNewestMaterials(res.data.newest_materials || []);
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));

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
    }, [resource_type]);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`?q=${encodeURIComponent(searchQuery)}`);
    };

    return (
        <div className="container-fluid px-0 position-relative py-4 animate__animated animate__fadeIn" style={{ minHeight: "85vh", zIndex: 1 }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>
            <div className="px-5" style={{ maxWidth: "1600px", margin: "0 auto", position: "relative", zIndex: 1 }}>

                <style dangerouslySetInnerHTML={{
                    __html: `
                    .dashboard-spotlight-layer {
                        background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.2), transparent 80%);
                        transition: background 0.1s ease;
                    }
                    @property --card-angle {
                        syntax: "<angle>";
                        initial-value: 0deg;
                        inherits: false;
                    }
                    @keyframes profileBorderTrace {
                        0% { --card-angle: 0deg; }
                        100% { --card-angle: 360deg; }
                    }
                    .cdse-glass-notice { 
                        background: 
                            linear-gradient(145deg, rgba(255, 255, 255, 0.8), rgba(240, 245, 250, 0.6)) padding-box,
                            conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.8) 0%, rgba(var(--theme-rgb, 13, 110, 253), 0.4) 30%, rgba(255, 255, 255, 0.8) 100%) border-box !important;
                        border: 1px solid transparent !important;
                        border-radius: 20px !important;
                        backdrop-filter: blur(20px) !important;
                        -webkit-backdrop-filter: blur(20px) !important;
                        box-shadow: 
                            inset 0 1px 3px rgba(255, 255, 255, 0.9),
                            inset 0 -1px 4px rgba(var(--theme-rgb, 13, 110, 253), 0.1),
                            0 8px 30px rgba(var(--theme-rgb, 13, 110, 253), 0.05) !important;
                        transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                        position: relative;
                        z-index: 1;
                    }
                    .cdse-glass-notice:hover { 
                        animation: profileBorderTrace 2.5s linear infinite;
                        box-shadow: 
                            inset 0 1px 4px rgba(255, 255, 255, 1),
                            0 15px 40px rgba(var(--theme-rgb, 13, 110, 253), 0.12) !important;
                        transform: translateY(-4px) scale(1.02) !important;
                        z-index: 5 !important;
                    }
                    .cdse-glass-notice::before {
                        content: "";
                        position: absolute;
                        top: 0; left: 0; width: 100%; height: 100%;
                        background: radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(var(--theme-rgb, 13, 110, 253), 0.1), transparent 80%);
                        opacity: 0;
                        pointer-events: none;
                        transition: opacity 0.25s ease;
                        z-index: 0;
                        border-radius: 20px;
                    }
                    .cdse-glass-notice:hover::before { opacity: 1; }
                    .cdse-glass-notice > * { z-index: 1; position: relative; }
                `}} />

                {/* Hub Header & Global Search */}
                <div className="row align-items-center mb-5">
                    <div className="col-lg-6">
                        <h3 className="fw-bolder text-dark mb-1" style={{ letterSpacing: "-1px" }}>
                            <i className="bi bi-stack text-primary me-2"></i>
                            {page_title}
                        </h3>
                        <p className="text-secondary fw-bolder small mb-0">
                            AI-Driven Contextual Retrieval tailored accurately for your active Division bounds.
                        </p>
                    </div>
                    <div className="col-lg-6 mt-4 mt-lg-0">
                        <form onSubmit={handleSearch}>
                            <div className="input-group input-group-lg shadow-sm rounded-pill overflow-hidden cdse-glass-notice" style={{ transform: "none" }}>
                                <span className="input-group-text bg-transparent border-0 ps-4">
                                    <i className="bi bi-search text-secondary"></i>
                                </span>
                                <input type="text" name="q" className="form-control border-0 px-3 fs-6 bg-transparent fw-bolder text-dark"
                                    placeholder="Discover Subjects, Chapters, Keywords..."
                                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                                <button type="submit" className="btn btn-primary px-5 fw-bolder fs-6" style={{ background: "linear-gradient(135deg, var(--bs-primary) 0%, #3a7bd5 100%)", zIndex: 10 }}>Global Search</button>
                            </div>
                        </form>
                    </div>
                </div>

                {Object.keys(grouped_books).length > 0 ? (
                    Object.entries(grouped_books).map(([subject, units]) => (
                        <div key={subject} className="mb-5 cdse-glass-notice p-4" style={{ '--theme-rgb': '108, 117, 125' }}>
                            <h4 className="fw-bolder text-dark border-bottom pb-3 mb-4 d-flex justify-content-between align-items-center" style={{ letterSpacing: "-1px" }}>
                                <span><i className="bi bi-journal-bookmark-fill text-primary me-2 drop-shadow"></i>{subject}</span>
                                <span className="badge bg-light text-secondary border shadow-sm rounded-pill fw-bold fs-6 px-3">{Object.keys(units).length} Units Resolved</span>
                            </h4>

                            {Object.entries(units).map(([unit, data]) => (
                                <div key={unit} className="mb-5 px-3">
                                    <h5 className="fw-bolder text-primary mb-3">
                                        <i className="bi bi-diagram-3 me-2"></i>{unit}
                                    </h5>

                                    {resource_type === 'books' && data.recommendations && data.recommendations.length > 0 && (
                                        <>
                                            <h6 className="text-secondary fw-bolder mt-4 mb-3 text-uppercase" style={{ fontSize: "0.85rem", letterSpacing: "1px" }}>
                                                <i className="bi bi-robot text-danger me-2"></i>AI Curated Top Resources
                                            </h6>
                                            <div className="list-group list-group-flush mb-4 rounded-4 shadow-sm cdse-glass-notice p-0" style={{ '--theme-rgb': '220, 53, 69' }}>
                                                {data.recommendations.map((rec, rIdx) => (
                                                    <a key={rIdx} href={rec.url} target="_blank" rel="noreferrer"
                                                        className="list-group-item list-group-item-action d-flex align-items-center gap-4 py-3 px-4 text-decoration-none bg-transparent hover-lift">
                                                        <div className="d-flex align-items-center justify-content-center border rounded-circle flex-shrink-0 bg-white shadow-sm"
                                                            style={{ width: "48px", height: "48px" }}>
                                                            {rec.resource_type === 'video' ? (
                                                                <i className="bi bi-youtube text-danger fs-5"></i>
                                                            ) : (
                                                                <i className="bi bi-book-half text-primary fs-5"></i>
                                                            )}
                                                        </div>
                                                        <div className="overflow-hidden flex-grow-1">
                                                            <h6 className="fw-bolder text-dark mb-0 text-truncate" style={{ fontSize: "1rem" }}>
                                                                {rec.title}
                                                            </h6>
                                                            <small className="text-secondary text-truncate d-block fw-bold" style={{ fontSize: "0.8rem" }}>
                                                                {rec.description}
                                                            </small>
                                                        </div>
                                                        <div>
                                                            <span className="badge rounded-pill bg-white text-secondary border shadow-sm px-3 py-2 fw-bolder">
                                                                <i className="bi bi-box-arrow-up-right me-1"></i>View
                                                            </span>
                                                        </div>
                                                    </a>
                                                ))}
                                            </div>
                                        </>
                                    )}

                                    {data.materials && data.materials.length > 0 && (
                                        <>
                                            <h6 className="text-secondary fw-bolder mb-3 text-uppercase mt-4" style={{ fontSize: "0.85rem", letterSpacing: "1px" }}>
                                                <i className="bi bi-cloud-arrow-down-fill text-success me-2"></i>Uploaded Faculty Books
                                            </h6>
                                            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-4 g-4 pt-1">
                                                {data.materials.map((mat, mIdx) => (
                                                    <div className="col" key={mIdx}>
                                                        <MaterialCard mat={mat} />
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))
                ) : (
                    <>
                        {/* Generic Newest Materials Grid */}
                        <div className="d-flex justify-content-between align-items-end mb-4 mt-4 px-2">
                            <h4 className="fw-bolder text-dark mb-0 text-capitalize pb-2 border-bottom border-dark border-opacity-10 w-100" style={{ letterSpacing: "-1px" }}>
                                Latest {page_title}
                                <button className="btn btn-sm btn-white border fw-bold text-secondary px-4 float-end rounded-pill shadow-sm">
                                    <i className="bi bi-filter me-1"></i>Filter
                                </button>
                            </h4>
                        </div>

                        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-4 g-4 mb-5">
                            {newest_materials && newest_materials.length > 0 ? (
                                newest_materials.map((mat, idx) => (
                                    <div className="col" key={idx}>
                                        <MaterialCard mat={mat} />
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 w-100">
                                    <div className="cdse-glass-notice text-center py-5" style={{ '--theme-rgb': '108, 117, 125' }}>
                                        <i className="bi bi-journal-x text-muted opacity-50 mb-3" style={{ fontSize: "3rem" }}></i>
                                        <h5 className="fw-bolder text-dark">No {page_title} available yet</h5>
                                        <p className="text-secondary fw-bold mb-0">Check back later when faculty upload new materials.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
