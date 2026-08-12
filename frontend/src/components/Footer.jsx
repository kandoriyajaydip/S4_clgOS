import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer style={{ backgroundColor: 'var(--dark-bg, #212529)', color: 'var(--white, #ffffff)' }} className="pt-5 pb-4 mt-auto">
            <div className="container px-4">
                <div className="row g-4 mb-4">
                    {/* Brand & Copyright */}
                    <div className="col-lg-5 mb-4 mb-lg-0">
                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-layers-fill fs-4 text-primary me-2"></i>
                            <span className="fs-4 fw-bold">ClgOS</span>
                        </div>
                        <p className="text-white-50 mb-3" style={{ maxWidth: '300px' }}>
                            Modern academic operating system designed to elevate learning, engagement, and administration.
                        </p>
                        <div className="d-flex gap-3">
                            <a href="#" className="text-white-50 text-white-hover transition-colors fs-5">
                                <i className="bi bi-twitter-x"></i>
                            </a>
                            <a href="#" className="text-white-50 text-white-hover transition-colors fs-5">
                                <i className="bi bi-github"></i>
                            </a>
                            <a href="#" className="text-white-50 text-white-hover transition-colors fs-5">
                                <i className="bi bi-linkedin"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-3 col-md-6">
                        <h6 className="fw-bold mb-3 ls-wide text-uppercase" style={{ letterSpacing: '1px' }}>Quick Links</h6>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                            <li>
                                <Link to="/" className="text-white-50 text-decoration-none text-white-hover transition-colors">
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-white-50 text-decoration-none text-white-hover transition-colors">
                                    About Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="col-lg-4 col-md-6">
                        <h6 className="fw-bold mb-3 ls-wide text-uppercase" style={{ letterSpacing: '1px' }}>Contact</h6>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-2 text-white-50">
                            <li className="d-flex align-items-center">
                                <i className="bi bi-envelope me-3"></i>
                                <a href="mailto:info@ljiet.edu.in" className="text-white-50 text-decoration-none text-white-hover">info@ljiet.edu.in</a>
                            </li>
                            <li className="d-flex align-items-center">
                                <i className="bi bi-telephone me-3"></i>
                                <a href="tel:+917926850000" className="text-white-50 text-decoration-none text-white-hover">+91 79 2685 0000</a>
                            </li>
                            <li className="d-flex align-items-start mt-2">
                                <i className="bi bi-geo-alt me-3 mt-1 text-danger"></i>
                                <a href="https://maps.google.com/?q=Near+Sarkhej+Sanand+Cross+Road,+S.G.+Highway,+Ahmedabad,+Gujarat+382210" target="_blank" rel="noopener noreferrer" className="text-white-50 text-decoration-none text-white-hover" title="Open in Google Maps">
                                    Near Sarkhej Sanand Cross Road,<br />S.G. Highway, Ahmedabad,<br />Gujarat 382210
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="pt-4 border-top border-secondary text-center text-white-50 mt-2">
                    <small>&copy; 2026 ClgOS. All rights reserved.</small>
                </div>
            </div>
        </footer>
    );
}