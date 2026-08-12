import React, { useRef, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Cropper from 'react-easy-crop';

export default function MyProfile() {
    const { user } = useContext(AuthContext);
    const student = user && (user.role === 'Student' || user.role === 'student' || user.role === 'visitor') ? user : null;

    const fileInputRef = useRef(null);
    const formRef = useRef(null);
    const spotlightRef = useRef(null);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (spotlightRef.current) {
                const rect = spotlightRef.current.getBoundingClientRect();
                spotlightRef.current.style.setProperty('--global-mouse-x', `${e.clientX - rect.left}px`);
                spotlightRef.current.style.setProperty('--global-mouse-y', `${e.clientY - rect.top}px`);
            }
            document.querySelectorAll('.bg-light-glass').forEach(node => {
                const rect = node.getBoundingClientRect();
                node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        document.addEventListener('mousemove', handleMouseMove);
        return () => document.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const [isUploading, setIsUploading] = useState(false);

    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedPixels, setCroppedPixels] = useState(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setImageSrc(URL.createObjectURL(file));
        }
    };

    const handleCropAndUpload = async () => {
        setIsUploading(true);

        const image = new Image();
        image.src = imageSrc;
        await new Promise(r => image.onload = r);

        const canvas = document.createElement('canvas');
        canvas.width = croppedPixels.width;
        canvas.height = croppedPixels.height;
        const ctx = canvas.getContext('2d');

        ctx.drawImage(
            image,
            croppedPixels.x, croppedPixels.y,
            canvas.width, canvas.height,
            0, 0, canvas.width, canvas.height
        );

        canvas.toBlob(async (blob) => {
            const formData = new FormData();
            formData.append('profile_picture', blob, 'cropped.jpg');

            try {
                await api.post('profile/upload-picture/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                window.location.reload();
            } catch (err) {
                alert("Upload failed.");
                setIsUploading(false);
            }
        }, 'image/jpeg');
    };

    return (
        <div className="container-fluid position-relative cdse-p-3 cdse-animate-fade py-4" style={{ minHeight: "100vh" }}>
            <div className="dashboard-spotlight-layer" ref={spotlightRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }}></div>

            <style>{`
                .dashboard-spotlight-layer {
                    background: radial-gradient(circle 100px at var(--global-mouse-x, 50vw) var(--global-mouse-y, 50vh), rgba(20, 60, 110, 0.15), transparent 80%);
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
                @property --card-angle {
                    syntax: "<angle>";
                    initial-value: 0deg;
                    inherits: false;
                }
                @keyframes profileBorderTrace {
                    0% { --card-angle: 0deg; }
                    100% { --card-angle: 360deg; }
                }
                .bg-light-glass {
                    background: 
                        linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(206, 218, 231, 0.2)) padding-box,
                        conic-gradient(from var(--card-angle, 0deg), rgba(255, 255, 255, 0.7) 0%, rgba(109, 140, 190, 0.15) 30%, rgba(255, 255, 255, 0.7) 100%) border-box !important;
                    border: 1px solid transparent !important;
                    border-radius: 20px !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    box-shadow: 
                        inset 0 1px 2px rgba(255, 255, 255, 0.9),
                        inset 0 -1px 3px rgba(109, 140, 190, 0.1),
                        0 8px 30px rgba(109, 140, 190, 0.05) !important;
                    transition: all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
                    position: relative;
                    overflow: hidden;
                }
                .bg-light-glass:hover {
                    animation: profileBorderTrace 2.5s linear infinite;
                    filter: brightness(1.02) saturate(1.01);
                    box-shadow: 
                        inset 0 1px 3px rgba(255, 255, 255, 1),
                        0 16px 40px rgba(109, 140, 190, 0.15) !important;
                    transform: translateY(-2px);
                }
                .bg-light-glass::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 100%; height: 100%;
                    background: radial-gradient(circle 100px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(20, 40, 80, 0.25), transparent 80%);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.15s ease;
                    z-index: 0;
                }
                .bg-light-glass:hover::before {
                    opacity: 1;
                }
                .bg-light-glass > * { z-index: 1; position: relative; }
                .font-cativa {
                    font-family: 'Cativa', 'Caveat', 'Comic Sans MS', cursive;
                }
            `}</style>

            {/* Matrix Full Layout wrapper - No enclosing feature box */}
            <div className="row position-relative" style={{ zIndex: 1, height: "100%" }}>

                {/* Left Side: Unbound Profile Picture docked into Upper Left Matrix */}
                <div className="col-md-5 col-lg-4 text-center d-flex flex-column align-items-center pt-md-5">
                    <div className="position-relative d-inline-block shadow-lg rounded-circle mb-4" style={{ backgroundColor: "transparent" }}>
                        {student && student.profile_picture?.url ? (
                            <img src={student.profile_picture.url} className="rounded-circle shadow" alt="Profile"
                                style={{ width: "240px", height: "240px", objectFit: "cover", border: "8px solid rgba(255,255,255,0.7)" }} />
                        ) : (
                            <div className="rounded-circle shadow-lg d-flex align-items-center justify-content-center text-white mx-auto"
                                style={{ width: "240px", height: "240px", border: "8px solid rgba(255,255,255,0.7)", fontSize: "5rem", background: "linear-gradient(135deg, #1e40af, #60a5fa)" }}>
                                <i className="bi bi-person"></i>
                            </div>
                        )}

                        <button type="button"
                            className="btn btn-light border-0 rounded-circle shadow-lg position-absolute d-flex align-items-center justify-content-center transition-colors"
                            style={{ bottom: "10px", right: "20px", width: "55px", height: "55px", zIndex: 10, backgroundColor: "#ffffff" }}
                            onClick={handleUploadClick} title="Change Profile Picture">
                            <i className="bi bi-camera-fill text-primary" style={{ fontSize: "1.5rem" }}></i>
                        </button>

                        <div className="d-none" id="uploadForm">
                            <input type="file" name="profile_picture" id="profileUpload" accept="image/*"
                                ref={fileInputRef} onChange={handleFileChange} />
                        </div>
                    </div>

                    <h3 className="fw-bold mt-2 font-cativa text-primary" style={{ fontSize: "2.2rem", letterSpacing: "1px", textShadow: "0 2px 4px rgba(255,255,255,0.5)" }}>
                        {student ? (user.first_name || student.student_name || user.username) : (user?.first_name || user?.username || 'Administrator')}
                    </h3>
                    <span className="badge rounded-pill mt-2 border border-primary border-opacity-25 shadow-sm" style={{ backgroundColor: "rgba(255,255,255,0.85)", color: "#1e40af", padding: "12px 24px", fontWeight: "700", fontSize: "0.95rem" }}>
                        {student ? `${user.branch} • Div ${user.division}` : "Root Privileges"}
                    </span>
                </div>

                {/* Right Side: Staggered Zig-Zag Staircase Array */}
                <div className="col-md-7 col-lg-8 pt-md-4 d-flex flex-column px-4">

                    <div className="d-flex flex-column w-100 gap-3" style={{ maxWidth: "800px", alignSelf: "center" }}>

                        {student && (
                            <>
                                {/* Stair 1: End (Right) */}
                                <div className="bg-light-glass rounded-4 p-3 align-self-end w-75 position-relative">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Enrollment No.</span>
                                    <span className="text-dark fw-bold fs-4">{user.username || "N/A"}</span>
                                    <i className="bi bi-hash position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>

                                {/* Stair 2: Start (Left) */}
                                <div className="bg-light-glass rounded-4 p-3 align-self-start w-75 position-relative">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Roll Number</span>
                                    <span className="text-primary fw-bold font-cativa" style={{ fontSize: "1.8rem" }}>{user.roll_no || user.roll_number || "A-4"}</span>
                                    <i className="bi bi-tag position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>

                                {/* Stair 3: End (Right) */}
                                <div className="bg-light-glass rounded-4 p-3 align-self-end w-75 position-relative">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Academic Year</span>
                                    <span className="text-dark fw-bold fs-4">{user.semester || "SY-1"}</span>
                                    <i className="bi bi-mortarboard position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>

                                {/* Stair 4: Start (Left) */}
                                <div className="bg-light-glass rounded-4 p-3 align-self-start w-75 position-relative">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Bound Authenticator</span>
                                    <span className="text-dark fw-bold" style={{ fontSize: "1.2rem", wordBreak: "break-all" }}>{user?.email || student?.college_email || "Not Configured via Provider"}</span>
                                    <i className="bi bi-envelope-at position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>
                            </>
                        )}

                        {!student && (
                            <>
                                {/* Stair 1: End */}
                                <div className="bg-light-glass rounded-4 p-4 align-self-end w-75 position-relative mt-2">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Security Clearance</span>
                                    <span className="text-dark fw-bold fs-4">Administrative Root (Level 1)</span>
                                    <i className="bi bi-shield-lock position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>

                                {/* Stair 2: Start */}
                                <div className="bg-light-glass rounded-4 p-4 align-self-start w-75 position-relative mt-2">
                                    <span className="text-secondary small fw-bold text-uppercase d-block mb-1" style={{ letterSpacing: "1px" }}>Bound Authenticator</span>
                                    <span className="text-dark fw-bold" style={{ fontSize: "1.2rem", wordBreak: "break-all" }}>{user?.email || "Not Configured"}</span>
                                    <i className="bi bi-envelope-at position-absolute text-primary opacity-25" style={{ top: "15px", right: "20px", fontSize: "2rem" }}></i>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            </div>

            {imageSrc && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9999, background: 'rgba(0,0,0,0.85)' }}>
                    <div style={{ position: 'relative', width: '100%', height: '80%', marginTop: '2%' }}>
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={(area, pixels) => setCroppedPixels(pixels)}
                        />
                    </div>
                    <div className="text-center mt-3">
                        <button className="btn btn-light me-2" onClick={() => setImageSrc(null)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleCropAndUpload} disabled={isUploading}>
                            {isUploading ? "Uploading..." : "Confirm Crop & Upload"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
