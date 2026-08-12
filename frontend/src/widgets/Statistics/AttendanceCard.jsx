import React from 'react';
export default function AttendanceCard({ percentage, hasAnalytics }) {
    return (
        <div className="dashboard-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="card-title-muted mb-0">Overall Attendance</div>
                <i className="bi bi-person-check text-muted fs-5"></i>
            </div>
            {hasAnalytics ? (
                <>
                    <div className={`card-value fs-2 fw-bold ${percentage >= 75 ? 'text-success' : 'text-danger'}`}>{percentage}%</div>
                    <div className="card-empty-state mt-2 bg-transparent text-muted p-0 border-0" style={{ fontSize: '0.8rem' }}>Snapshot Synchronized</div>
                </>
            ) : (
                <>
                    <div className="card-value text-muted">--</div>
                    <div className="card-empty-state">Analytics not published yet.</div>
                </>
            )}
        </div>
    );
}