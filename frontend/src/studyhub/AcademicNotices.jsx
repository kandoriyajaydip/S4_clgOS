import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';

export default function AcademicNotices() {
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosInstance.get('/api/dashboard/notices/')
            .then(res => {
                if (res.data && res.data.notices) {
                    setNotices(res.data.notices);
                }
            })
            .catch(err => console.error("Error fetching global notices", err))
            .finally(() => setLoading(false));
    }, []);

    // Filter categories explicitly for mapping visual labels
    const getBadgeStyle = (category) => {
        category = (category || 'info').toLowerCase();
        if (category === 'alert') return 'bg-danger';
        if (category === 'event') return 'bg-primary';
        return 'bg-info text-dark';
    };

    const getIcon = (category) => {
        category = (category || 'info').toLowerCase();
        if (category === 'alert') return 'bi-exclamation-triangle-fill';
        if (category === 'event') return 'bi-calendar-event-fill';
        return 'bi-info-circle-fill';
    };

    return (
        <div className="container-fluid px-0 animate__animated animate__fadeIn">
            <style dangerouslySetInnerHTML={{
                __html: `
                .notice-card { background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); border: 1px solid rgba(0, 0, 0, 0.04); transition: transform 0.2s ease, box-shadow 0.2s ease; overflow: hidden; margin-bottom: 2rem; position: relative;}
                .notice-card:hover { transform: translateY(-3px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04); }
                .notice-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background-color: var(--primary-blue, #2563eb); }
                .notice-card.alert-type::before { background-color: #ef4444; }
                .notice-card.event-type::before { background-color: #3b82f6; }
                .notice-card.info-type::before { background-color: #0ea5e9; }
                .empty-state-wrapper { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 50vh; background: white; border-radius: 16px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02); padding: 4rem; text-align: center; }
            `}} />

            <div className="row align-items-center mb-5 mt-2 px-lg-4">
                <div className="col-12">
                    <h2 className="fw-bold text-dark mb-2">
                        <i className="bi bi-broadcast me-3 text-primary"></i>Global Notices & Circulars
                    </h2>
                    <p className="text-muted fs-5">Official academic announcements and broadcast alerts from the administrative panel.</p>
                </div>
            </div>

            <div className="row px-lg-4">
                {loading ? (
                    <div className="col-12 py-5 text-center">
                        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                            <span className="visually-hidden">Loading notifications...</span>
                        </div>
                    </div>
                ) : notices.length > 0 ? (
                    <div className="col-lg-10">
                        {notices.map((notice, idx) => {
                            const nType = (notice.type || 'info').toLowerCase();
                            const cardClass = nType === 'alert' ? 'alert-type' : nType === 'event' ? 'event-type' : 'info-type';
                            return (
                                <div key={idx} className={`notice-card ${cardClass} p-4`}>
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <span className={`badge ${getBadgeStyle(notice.type)} rounded-pill px-3 py-2 fw-medium mb-3 shadow-sm`}>
                                                <i className={`bi ${getIcon(notice.type)} me-2`}></i>
                                                {notice.type.toUpperCase()}
                                            </span>
                                            <h4 className="fw-bold text-dark mb-2">{notice.title}</h4>
                                        </div>
                                        <small className="text-muted fw-bold p-2 bg-light rounded shadow-sm border">
                                            <i className="bi bi-clock me-2 text-primary"></i>{notice.time}
                                        </small>
                                    </div>
                                    <p className="text-secondary fs-6" style={{ lineHeight: '1.7' }}>
                                        {notice.message}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="col-12">
                        <div className="empty-state-wrapper animate__animated animate__fadeInUp">
                            <div style={{ width: "120px", height: "120px", background: "#f8fafc", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem" }}>
                                <i className="bi bi-envelope-paper-heart fs-1 text-primary"></i>
                            </div>
                            <h3 className="fw-bold text-dark mb-3">No Active Broadcasts</h3>
                            <p className="text-muted mb-4" style={{ maxWidth: "500px", fontSize: "1.1rem" }}>
                                The Notice Board currently has zero standing alerts or administrative circulars dynamically transmitted.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
