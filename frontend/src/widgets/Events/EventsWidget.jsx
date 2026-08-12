import React from 'react';
export default function EventsWidget({ events }) {
    return (
        <div>
            <h4 className="section-title mt-5">Upcoming Events</h4>
            {events && events.length > 0 ? (
                <div className="dashboard-card shadow-sm">
                    {events.map((e, i) => (
                        <div key={i} className="mb-3 p-3 border rounded shadow-sm d-flex justify-content-between align-items-center">
                            <div>
                                <h6 className="fw-bold mb-1">{e.title}</h6>
                                <small className="text-muted">{e.date}</small>
                            </div>
                            <span className="badge bg-primary rounded-pill">Info</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="dashboard-card d-flex align-items-center justify-content-center" style={{ minHeight: '150px' }}>
                    <div className="text-center">
                        <p className="text-muted mb-0">No upcoming events.</p>
                    </div>
                </div>
            )}
        </div>
    );
}