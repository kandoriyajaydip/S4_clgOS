import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import Footer from './Footer';

/**
 * Layout replaces the legacy base.html wrapper.
 * Everything inside here sits within the authenticated shell of the application.
 */
export default function Layout({ page_title, messages = [], hideFooter = false, noPadding = false, children }) {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    const footerPaths = ['/dashboard', '/about', '/about_college', '/about-college', '/aboutcollege', '/campus/about', '/'];
    const showFooter = footerPaths.includes(location.pathname) || location.pathname.startsWith('/dashboard/');

    return (
        <div className={`d-flex ${noPadding ? 'chat-page' : ''}`} id="wrapper">
            {/* Sidebar Injection */}
            <Sidebar user={user || { is_staff: false, is_superuser: false }} />

            {/* Page Content Framework */}
            <div id="page-content-wrapper" className={`w-100 d-flex flex-column ${noPadding ? 'chat-layout' : 'min-vh-100'}`} style={{ backgroundColor: 'var(--light-gray, #f8f9fa)' }}>
                {/* Navbar Component */}
                <TopNavbar user={user} />

                {/* Main Content Node */}
                <div className={`container-fluid ${noPadding ? 'p-0 flex-grow-1 chat-container' : 'p-4 mb-auto'}`} style={noPadding ? { minHeight: 0 } : {}}>

                    {/* Native Breadcrumbs Component mapped optionally if page_title exist */}
                    {page_title && (
                        <nav aria-label="breadcrumb" className="mb-4 d-none d-md-block">
                            <ol className="breadcrumb mb-0" style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                                <li className="breadcrumb-item">
                                    <Link to="/" className="text-decoration-none text-muted transition-colors hover-primary">
                                        <i className="bi bi-house-door me-1"></i> Dashboard
                                    </Link>
                                </li>
                                <li className="breadcrumb-item active text-dark fw-bold" aria-current="page">{page_title}</li>
                            </ol>
                        </nav>
                    )}

                    {/* Global System Messages / Django Alerts Array Parsing */}
                    {messages && messages.length > 0 && (
                        <div className="row mb-4">
                            <div className="col-12">
                                {messages.map((message, idx) => (
                                    <div key={idx} className={`alert alert-${message.tags || 'primary'} alert-dismissible fade show shadow-sm`} role="alert">
                                        {message.text || message}
                                        <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* React Router Output Node -> Where the specific page actually renders! */}
                    {children ? children : <Outlet />}
                </div>

                {/* Footer Component Injection */}
                {(!hideFooter && showFooter) && <Footer />}
            </div>
        </div>
    );
}