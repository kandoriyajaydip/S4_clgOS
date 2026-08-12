import React from 'react';

export default function Placeholder({
    page_title = "Module Offline",
    page_description = "The requested module is not physically bound in the current workspace context.",
    page_icon = "bi-tools",
    features_list = [],
    page_future = "This module is currently under development."
}) {
    return (
        <div className="row w-100 mx-0 mt-3">

            {/* Inline JSX CSS Mappings to preserve exact vanilla constraints */}
            <style>{`
                .placeholder-card {
                    background: #ffffff;
                    border-radius: 16px;
                    border: 1px solid rgba(0, 0, 0, 0.05);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
                    padding: 3rem 2rem;
                    text-align: center;
                    max-width: 800px;
                    margin: 2rem auto;
                }
                .placeholder-icon-wrapper {
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background-color: #f3f4f6;
                    color: var(--primary-blue, #2563eb);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
                }
                .placeholder-title {
                    font-size: 1.75rem;
                    font-weight: 700;
                    color: var(--dark-bg, #1f2937);
                    margin-bottom: 0.75rem;
                    letter-spacing: -0.5px;
                }
                .placeholder-description {
                    font-size: 1.05rem;
                    color: var(--text-muted, #6c757d);
                    margin-bottom: 2rem;
                    max-width: 500px;
                    margin-left: auto;
                    margin-right: auto;
                }
                .placeholder-features {
                    text-align: left;
                    background: #fdfdfd;
                    border: 1px solid #f3f4f6;
                    padding: 1.5rem;
                    border-radius: 12px;
                    margin-bottom: 2rem;
                }
                .placeholder-features-title {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #4b5563;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 1rem;
                }
                .feature-list {
                    list-style: none;
                    padding-left: 0;
                    margin-bottom: 0;
                }
                .feature-list li {
                    font-size: 0.95rem;
                    color: #374151;
                    margin-bottom: 0.5rem;
                    display: flex;
                    align-items: center;
                }
                .feature-list li i {
                    color: #10b981;
                    margin-right: 0.75rem;
                    font-size: 1.1rem;
                }
                .placeholder-footer {
                    background-color: #f8fafc;
                    border-radius: 8px;
                    padding: 1rem;
                    font-size: 0.9rem;
                    color: #64748b;
                    display: inline-block;
                    border: 1px dashed #cbd5e1;
                }
            `}</style>

            <div className="col-12 px-0">
                <div className="placeholder-card">
                    <div className="placeholder-icon-wrapper">
                        <i className={`bi ${page_icon} fs-1`}></i>
                    </div>

                    <h2 className="placeholder-title">{page_title}</h2>
                    <p className="placeholder-description">{page_description}</p>

                    {features_list && features_list.length > 0 && (
                        <div className="placeholder-features">
                            <div className="placeholder-features-title">Analyze your profile to receive:</div>
                            <ul className="feature-list">
                                {features_list.map((feature, idx) => (
                                    <li key={idx}>
                                        <i className="bi bi-check-circle-fill"></i> {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="placeholder-footer">
                        <i className="bi bi-cone-striped me-2"></i> <strong>Under Development:</strong>{' '}
                        {page_future}
                    </div>
                </div>
            </div>
        </div>
    );
}
