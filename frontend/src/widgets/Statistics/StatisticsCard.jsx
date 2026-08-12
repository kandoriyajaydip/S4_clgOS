import React from 'react';
export default function StatisticsCard({ title, icon, value, subtext }) {
    return (
        <div className="dashboard-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="card-title-muted mb-0">{title}</div>
                <i className={`bi ${icon} text-muted fs-5`}></i>
            </div>
            {value !== undefined ? (
                <>
                    <div className="card-value fs-2 fw-bold text-dark">{value}</div>
                    <div className="card-empty-state mt-2 bg-transparent text-muted p-0 border-0" style={{ fontSize: '0.8rem' }}>{subtext}</div>
                </>
            ) : (
                <div className="card-empty-state mt-2">{subtext}</div>
            )}
        </div>
    );
}