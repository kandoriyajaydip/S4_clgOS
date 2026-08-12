import React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * AuthLayout wrapper replaces base_auth.html.
 * In React, global styles are usually moved to index.css or index.html,
 * but container-specific layouts (like centering the auth forms) are handled here.
 */
export default function AuthLayout({ children, messages = [] }) {
    return (
        <div style={{ backgroundColor: 'var(--light-gray, #f8f9fa)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container py-5">
                {/* Global Auth Messages / Django Alerts Mapping */}
                {messages && messages.length > 0 && (
                    <div className="row justify-content-center">
                        <div className="col-md-7 col-lg-5 col-xl-4 mb-3">
                            {messages.map((message, idx) => (
                                <div key={idx} className={`alert alert-${message.tags || 'info'} alert-dismissible fade show shadow-sm`} role="alert">
                                    {message.text || message}
                                    <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Django {% block content %}{% endblock %} Replacement */}
                {/* We render `{children}` if passed as a wrapper, or `<Outlet />` if used in a nested Route! */}
                {children ? children : <Outlet />}
            </div>
        </div>
    );
}
