import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { useParams, Link } from 'react-router-dom';

export default function StudentEventDetail() {
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const spotlightRef = React.useRef(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await axiosInstance.get(`/api/events/details/${eventId}/`);
                setEvent(res.data.event);
                setImages(res.data.gallery_images);
            } catch (err) {
                setError("Unable to locate Event Trace Route.");
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();

        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, [eventId]);

    const openLightbox = (idx = 0) => {
        setCurrentImageIndex(idx);
        setIsLightboxOpen(true);
    };

    const handleNext = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrev = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5 mt-5">
                <div className="spinner-border text-primary" role="status"></div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="container py-5 mt-5 text-center">
                <h3 className="text-secondary">{error || "Event Not Found"}</h3>
                <Link to="/upcoming_events" className="btn btn-outline-primary mt-3 px-4 rounded-pill">Return to Hub</Link>
            </div>
        );
    }

    return (
        <div className="container py-5 animate__animated animate__fadeIn position-relative" style={{ zIndex: 1 }}>

            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <style>{`
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.2), transparent 80%);
                    transition: background 0.1s ease;
                }
                
                @keyframes auroraShift {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes floatGrid {
                    0% { transform: translateY(0) rotate(0deg); opacity: 0.1; }
                    50% { transform: translateY(-20px) rotate(180deg); opacity: 0.3; }
                    100% { transform: translateY(0) rotate(360deg); opacity: 0.1; }
                }
                .event-hero {
                    position: relative;
                    background: linear-gradient(120deg, #0f172a, #1e3a8a, #3b82f6, #0f172a);
                    background-size: 300% 300%;
                    animation: auroraShift 12s ease infinite;
                    color: white;
                    border-radius: 24px;
                    padding: 4rem 3rem;
                    box-shadow: 
                        0 20px 50px rgba(13, 110, 253, 0.2),
                        inset 0 1px 1px rgba(255, 255, 255, 0.3) !important;
                    overflow: hidden;
                }
                .event-hero::before {
                    content: "";
                    position: absolute;
                    top: -50%; left: -50%; width: 200%; height: 200%;
                    background: radial-gradient(circle at center, rgba(255,255,255,0.1) 0, transparent 40%);
                    pointer-events: none;
                    animation: floatGrid 20s linear infinite;
                }
                .event-hero-geometric {
                    position: absolute;
                    width: 15rem;
                    height: 15rem;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 30%;
                    backdrop-filter: blur(10px);
                    z-index: 1;
                    animation: floatGrid 15s linear infinite reverse;
                    right: -2rem;
                    top: -4rem;
                }
                .event-title-fx {
                    font-size: 3.5rem;
                    font-weight: 900;
                    letter-spacing: -1px;
                    background: linear-gradient(to right, #ffffff, #93c5fd);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    text-shadow: 0 10px 30px rgba(0,0,0,0.5);
                }

                .content-box {
                    line-height: 1.7;
                    font-size: 1.05rem;
                    color: #4b5563;
                }
                .gallery-grid {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 3rem;
                    margin-top: 2rem;
                }
                .gallery-set-wrapper {
                    width: 260px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
                .insta-stack {
                    position: relative;
                    width: 240px;
                    height: 320px;
                    cursor: pointer;
                    perspective: 1000px;
                    margin-top: 1rem;
                }
                .insta-card {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    border-radius: 24px;
                    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
                    background: #fff;
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
                    transform-origin: center bottom;
                }
                .insta-card img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.3s ease;
                }
                .insta-card.layer-1 { z-index: 4; transform: scale(1) translateY(0) rotate(0); }
                .insta-card.layer-2 { z-index: 3; transform: scale(0.92) translateY(-15px) rotate(-3deg); opacity: 0.9; }
                .insta-card.layer-3 { z-index: 2; transform: scale(0.85) translateY(-30px) rotate(4deg); opacity: 0.75; }
                .insta-card.layer-4 { z-index: 1; transform: scale(0.78) translateY(-45px) rotate(-5deg); opacity: 0.6; }

                .insta-stack:hover .insta-card.layer-1 { transform: translateY(-10px) scale(1.02); }
                .insta-stack:hover .insta-card.layer-2 { transform: scale(0.95) translateY(-5px) rotate(-5deg) translateX(-15px); }
                .insta-stack:hover .insta-card.layer-3 { transform: scale(0.88) translateY(0px) rotate(5deg) translateX(15px); }

                .photo-badge {
                    position: absolute;
                    bottom: 20px;
                    right: 20px;
                    background: rgba(0, 0, 0, 0.7);
                    backdrop-filter: blur(8px);
                    color: white;
                    font-weight: 700;
                    font-size: 0.8rem;
                    padding: 6px 14px;
                    border-radius: 30px;
                    z-index: 10;
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
                }

                .react-lightbox {
                    position: fixed;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.95);
                    z-index: 9999;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
            `}</style>

            <div className="mb-4 position-relative" style={{ zIndex: 1 }}>
                <Link to="/upcoming_events" className="btn btn-light rounded-pill border fw-medium px-4 shadow-sm hover-lift">
                    <i className="bi bi-arrow-left me-1"></i> Back to Hub
                </Link>
            </div>

            <div className="event-hero mb-5 position-relative" style={{ zIndex: 1 }}>
                <div className="event-hero-geometric"></div>
                <div className="position-absolute opacity-10" style={{ right: '5%', bottom: '-10%', zIndex: 1 }}>
                    <i className="bi bi-broadcast text-white" style={{ fontSize: '15rem', transform: 'rotate(-15deg)', filter: 'blur(4px)' }}></i>
                </div>
                <h1 className="event-title-fx mb-4 position-relative z-2">{event.title}</h1>
                <div className="d-flex flex-wrap gap-3 position-relative z-2">
                    <div className="bg-white bg-opacity-10 rounded-pill px-4 py-2 border shadow-sm d-flex align-items-center" style={{ backdropFilter: 'blur(10px)', borderColor: 'rgba(255,255,255,0.2) !important' }}>
                        <i className="bi bi-calendar-event text-info me-2 fs-5"></i>
                        <span className="fw-bold fs-6 text-white">{new Date(event.event_start_date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    {event.registration_link && (
                        <a href={event.registration_link} target="_blank" rel="noreferrer" className="btn btn-info rounded-pill fw-bold shadow-sm px-4 d-flex align-items-center hover-lift" style={{ background: 'linear-gradient(135deg, #0dcaf0, #087990)', border: 'none', color: '#fff' }}>
                            <i className="bi bi-link-45deg me-1 fs-5"></i> Execute Registration Protocol
                        </a>
                    )}
                </div>
            </div>

            <div className="row g-5 align-items-start">
                <div className="col-lg-8">
                    <h4 className="fw-bold text-dark border-bottom pb-2 mb-4">Event Briefing</h4>
                    <div className="content-box bg-white p-4 p-md-5 rounded-4 shadow-sm" dangerouslySetInnerHTML={{ __html: event.description }}></div>

                    {images && images.length > 0 && (
                        <>
                            <h4 className="fw-bold text-dark border-bottom pb-2 mt-5 mb-4"><i className="bi bi-images text-primary me-2"></i> Physical Media Galleries</h4>
                            <div className="gallery-grid pb-5">
                                <div className="gallery-set-wrapper">
                                    <div className="insta-stack" onClick={() => openLightbox(0)}>
                                        {images.slice(0, 4).map((img, idx) => (
                                            <div key={img.id} className={`insta-card layer-${idx + 1}`}>
                                                <img src={img.url} alt="Gallery item" />
                                            </div>
                                        ))}

                                        {images.length > 4 ? (
                                            <div className="photo-badge">+<span>{images.length - 4}</span> Images</div>
                                        ) : (
                                            <div className="photo-badge"><span>{images.length}</span> Images</div>
                                        )}
                                    </div>
                                    <div className="fw-bold text-dark mt-3 text-center fs-5"><span>Event Memories</span></div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="col-lg-4">
                    <div className="bg-white rounded-4 shadow-sm border p-4 sticky-top" style={{ top: "100px" }}>
                        <h5 className="fw-bold text-dark mb-4 border-bottom pb-2">Timeline Restrictions</h5>

                        <div className="mb-4 d-flex justify-content-between align-items-end">
                            <div>
                                <small className="text-secondary fw-semibold text-uppercase d-block mb-1">Registration Bridge</small>
                                <div className="fs-5 text-dark fw-bold">
                                    <span>{new Date(event.submission_start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span> — <span>{new Date(event.submission_end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                </div>
                            </div>
                            {event.has_certificate && event.certificate_template_url && (
                                <div>
                                    <a href={event.certificate_template_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-success rounded-pill fw-bold shadow-sm px-3 py-2">
                                        <i className="bi bi-patch-check-fill me-1"></i> Format
                                    </a>
                                </div>
                            )}
                        </div>

                        {event.audition_date && (
                            <div className="mb-4">
                                <small className="text-secondary fw-semibold text-uppercase d-block mb-1">Live Audition Loop</small>
                                <div className="fs-5 text-dark fw-bold text-danger"><span>{new Date(event.audition_date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
                            </div>
                        )}

                        {event.info_pdf_url && (
                            <a href={event.info_pdf_url} target="_blank" rel="noreferrer" className="btn btn-outline-dark w-100 rounded-pill fw-medium shadow-sm mb-3 mt-3">
                                <i className="bi bi-file-earmark-pdf-fill text-danger me-2"></i> Retrieve Info Brochure
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Native React Lightbox */}
            {isLightboxOpen && (
                <div className="react-lightbox animate__animated animate__fadeIn animate__faster">
                    <button type="button" className="btn-close btn-close-white position-absolute top-0 end-0 m-4 fs-4 shadow-none" onClick={() => setIsLightboxOpen(false)} aria-label="Close"></button>
                    <div className="text-white position-absolute top-0 start-0 m-4 ms-5 fs-4 fw-bold">Event Memories</div>

                    <button className="btn btn-link text-white position-absolute start-0 ms-3 p-3 shadow-none opacity-75 hover-opacity-100" onClick={handlePrev}>
                        <i className="bi bi-chevron-left bg-dark bg-opacity-50 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "50px", height: "50px", fontSize: "1.5rem" }}></i>
                    </button>

                    <div className="d-flex align-items-center justify-content-center" style={{ height: "100%", width: "80%" }}>
                        <img src={images[currentImageIndex]?.url} className="img-fluid" style={{ maxHeight: '90vh', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }} alt="..." />
                    </div>

                    <button className="btn btn-link text-white position-absolute end-0 me-3 p-3 shadow-none opacity-75 hover-opacity-100" onClick={handleNext}>
                        <i className="bi bi-chevron-right bg-dark bg-opacity-50 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "50px", height: "50px", fontSize: "1.5rem" }}></i>
                    </button>
                </div>
            )}
        </div>
    );
}
