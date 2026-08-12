import React from 'react';
export default function ScheduleWidget({ lectures }) {
    return (
        <div>
            <h4 className="section-title">Today's Schedule</h4>
            {lectures && lectures.length > 0 ? (
                <div className="dashboard-card mb-4">
                    {lectures.map((l, i) => (
                        <div key={i} className="mb-2 p-2 border-bottom">
                            <strong>{l.new_subject || l.subject}</strong> ({l.start || l.start_time} - {l.end || l.end_time})
                        </div>
                    ))}
                </div>
            ) : (
                <div className="dashboard-card d-flex align-items-center justify-content-center mb-4" style={{ minHeight: '300px' }}>
                    <div className="text-center">
                        <div className="bg-light rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '64px', height: '64px' }}>
                            <i className="bi bi-calendar-x fs-3 text-muted"></i>
                        </div>
                        <h5 className="fw-medium text-dark">No classes today</h5>
                        <p className="text-muted">No timetable has been published.</p>
                    </div>
                </div>
            )}
        </div>
    ); 
}