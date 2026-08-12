import React, { useState, useEffect, useContext, useRef } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

function fmtDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusColor(status) {
    const s = (status || '').toLowerCase();
    if (s === 'confirmed' || s === 'approved') return '#10b981';
    if (s === 'pending')   return '#f59e0b';
    if (s === 'cancelled') return '#ef4444';
    if (s === 'attended')  return '#2563eb';
    return '#6b7280';
}

function typeAccent(type) {
    const t = (type || '').toLowerCase();
    if (t === 'technical')  return 'linear-gradient(135deg,#2563eb,#06b6d4)';
    if (t === 'cultural')   return 'linear-gradient(135deg,#f59e0b,#ef4444)';
    if (t === 'sports')     return 'linear-gradient(135deg,#10b981,#2563eb)';
    if (t === 'workshop')   return 'linear-gradient(135deg,#8b5cf6,#2563eb)';
    if (t === 'seminar')    return 'linear-gradient(135deg,#06b6d4,#10b981)';
    return 'linear-gradient(135deg,#2563eb,#7c3aed)';
}

function QRPlaceholder({ value }) {
    return (
        <div style={{
            width: 120, height: 120,
            background: '#fff',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            padding: 8,
            position: 'relative',
            overflow: 'hidden',
        }}>
            <svg width="104" height="104" viewBox="0 0 104 104" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="2" width="30" height="30" rx="4" fill="#0f172a"/>
                <rect x="8" y="8" width="18" height="18" rx="2" fill="#fff"/>
                <rect x="12" y="12" width="10" height="10" rx="1" fill="#0f172a"/>
                <rect x="72" y="2" width="30" height="30" rx="4" fill="#0f172a"/>
                <rect x="78" y="8" width="18" height="18" rx="2" fill="#fff"/>
                <rect x="82" y="12" width="10" height="10" rx="1" fill="#0f172a"/>
                <rect x="2" y="72" width="30" height="30" rx="4" fill="#0f172a"/>
                <rect x="8" y="78" width="18" height="18" rx="2" fill="#fff"/>
                <rect x="12" y="82" width="10" height="10" rx="1" fill="#0f172a"/>
                <rect x="38" y="38" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="50" y="38" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="62" y="44" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="44" y="50" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="56" y="50" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="38" y="56" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="62" y="56" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="50" y="62" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="44" y="68" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="2" y="44" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="2" y="56" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="2" y="62" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="98" y="38" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="98" y="50" width="4" height="4" rx="1" fill="#0f172a"/>
                <rect x="98" y="62" width="4" height="4" rx="1" fill="#0f172a"/>
            </svg>
            <span style={{
                position: 'absolute', bottom: 4, fontSize: 7,
                color: '#64748b', letterSpacing: 1, fontFamily: 'monospace'
            }}>{(value || '').slice(-8).toUpperCase()}</span>
        </div>
    );
}

function EntryPassModal({ event, studentName, onClose }) {
    const accent = typeAccent(event.event_type);
    const overlayRef = useRef(null);

    const handleOverlay = (e) => {
        if (e.target === overlayRef.current) onClose();
    };

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    return (
        <div
            ref={overlayRef}
            onClick={handleOverlay}
            style={{
                position: 'fixed', inset: 0,
                background: 'rgba(10,15,30,0.72)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                zIndex: 1050,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '1rem',
                animation: 'fadeInOverlay 0.2s ease',
            }}
        >
            <div style={{
                background: '#fff',
                borderRadius: 24,
                width: '100%', maxWidth: 420,
                overflow: 'hidden',
                boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
                animation: 'slideUpModal 0.28s cubic-bezier(0.34,1.56,0.64,1)',
                position: 'relative',
            }}>
                <div style={{
                    background: accent,
                    padding: '28px 28px 20px',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    <div style={{
                        position: 'absolute', top: -30, right: -30,
                        width: 120, height: 120, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                    }}/>
                    <div style={{
                        position: 'absolute', bottom: -20, left: -20,
                        width: 80, height: 80, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.08)',
                    }}/>
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: 12, right: 12,
                            background: 'rgba(255,255,255,0.2)', border: 'none',
                            borderRadius: '50%', width: 32, height: 32,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', color: '#fff', fontSize: 16,
                        }}
                    >
                        <i className="bi bi-x-lg"/>
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <div style={{
                            background: 'rgba(255,255,255,0.25)',
                            borderRadius: 8, padding: '4px 10px',
                            fontSize: 11, color: '#fff', fontWeight: 700,
                            letterSpacing: 1.5, textTransform: 'uppercase',
                        }}>
                            {event.event_type || 'Event'} Entry Pass
                        </div>
                    </div>
                    <h4 style={{
                        color: '#fff', fontWeight: 800,
                        fontSize: 20, margin: 0, lineHeight: 1.3,
                        textShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}>{event.event_name}</h4>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', position: 'relative', margin: '0 -1px' }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#f1f5f9', flexShrink: 0, marginLeft: -1, border: '1px solid #e2e8f0' }}/>
                    <div style={{ flex: 1, borderTop: '2px dashed #e2e8f0', margin: '0 4px' }}/>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#f1f5f9', flexShrink: 0, marginRight: -1, border: '1px solid #e2e8f0' }}/>
                </div>

                <div style={{ padding: '20px 28px 0' }}>
                    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 20 }}>
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.2, margin: '0 0 2px' }}>Attendee</p>
                            <p style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 16px' }}>{studentName || 'Student'}</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 8px' }}>
                                <div>
                                    <p style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 2px' }}>Date</p>
                                    <p style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', margin: 0 }}>{fmtDate(event.event_date)}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 2px' }}>Venue</p>
                                    <p style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>{event.venue || '-'}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 2px' }}>Reg. ID</p>
                                    <p style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', margin: 0, fontFamily: 'monospace' }}>{event.registration_id || '-'}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 2px' }}>Status</p>
                                    <span style={{
                                        display: 'inline-block',
                                        background: statusColor(event.status) + '1a',
                                        color: statusColor(event.status),
                                        borderRadius: 20, padding: '2px 10px',
                                        fontSize: 11, fontWeight: 700, textTransform: 'capitalize',
                                        border: `1px solid ${statusColor(event.status)}40`,
                                    }}>{event.status || 'Confirmed'}</span>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                            <QRPlaceholder value={event.ticket_number || event.registration_id}/>
                            <p style={{ fontSize: 10, color: '#94a3b8', margin: 0, textAlign: 'center', fontFamily: 'monospace' }}>#{event.ticket_number || '-'}</p>
                        </div>
                    </div>
                    <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="bi bi-person-badge-fill" style={{ color: '#64748b', fontSize: 14 }}/>
                        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Organizer:</span>
                        <span style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }}>{event.organizer || '-'}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', position: 'relative', margin: '16px -1px 0' }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#f1f5f9', flexShrink: 0, marginLeft: -1, border: '1px solid #e2e8f0' }}/>
                    <div style={{ flex: 1, borderTop: '2px dashed #e2e8f0', margin: '0 4px' }}/>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#f1f5f9', flexShrink: 0, marginRight: -1, border: '1px solid #e2e8f0' }}/>
                </div>

                <div style={{ padding: '14px 28px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <i className="bi bi-shield-check-fill" style={{ color: '#10b981', fontSize: 14 }}/>
                        <p style={{ fontSize: 12, color: '#64748b', margin: 0, fontWeight: 600, fontStyle: 'italic' }}>
                            Present this pass at the entry gate for verification
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 8 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)' }}/>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#2563eb', letterSpacing: 1 }}>ClgOS Verified Pass</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function EventCard({ event, onViewPass }) {
    const accent = typeAccent(event.event_type);
    const [hovered, setHovered] = useState(false);

    return (
        <div
            className="col-sm-6 col-lg-4"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <div
                onClick={() => onViewPass(event)}
                style={{
                    background: '#fff',
                    borderRadius: 20,
                    overflow: 'hidden',
                    boxShadow: hovered ? '0 20px 50px rgba(37,99,235,0.15)' : '0 4px 20px rgba(0,0,0,0.07)',
                    transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
                    transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                    cursor: 'pointer',
                    border: '1px solid rgba(226,232,240,0.8)',
                    height: '100%',
                    display: 'flex', flexDirection: 'column',
                }}
            >
                <div style={{
                    background: accent,
                    padding: '20px 20px 16px',
                    position: 'relative',
                    overflow: 'hidden',
                    minHeight: 90,
                }}>
                    <div style={{
                        position: 'absolute', top: -20, right: -20,
                        width: 80, height: 80, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.12)',
                    }}/>
                    <span style={{
                        display: 'inline-block',
                        background: 'rgba(255,255,255,0.22)',
                        color: '#fff',
                        borderRadius: 20, padding: '3px 10px',
                        fontSize: 10, fontWeight: 700,
                        letterSpacing: 1.2, textTransform: 'uppercase',
                        marginBottom: 8,
                    }}>
                        <i className="bi bi-star-fill me-1" style={{ fontSize: 8 }}/>
                        {event.event_type || 'Event'}
                    </span>
                    <h6 style={{
                        color: '#fff', fontWeight: 800, fontSize: 15,
                        margin: 0, lineHeight: 1.35,
                        textShadow: '0 2px 6px rgba(0,0,0,0.15)',
                    }}>{event.event_name}</h6>
                </div>

                <div style={{ padding: '16px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                            background: '#eff6ff', borderRadius: 10,
                            padding: '6px 12px',
                            display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                            <i className="bi bi-calendar-event-fill" style={{ color: '#2563eb', fontSize: 13 }}/>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#1e40af' }}>{fmtDate(event.event_date)}</span>
                        </div>
                        <span style={{
                            marginLeft: 'auto',
                            background: statusColor(event.status) + '18',
                            color: statusColor(event.status),
                            borderRadius: 20, padding: '4px 12px',
                            fontSize: 11, fontWeight: 700,
                            textTransform: 'capitalize',
                            border: `1px solid ${statusColor(event.status)}30`,
                        }}>{event.status || 'Confirmed'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="bi bi-geo-alt-fill" style={{ color: '#94a3b8', fontSize: 13 }}/>
                        <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{event.venue || '-'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="bi bi-person-fill" style={{ color: '#94a3b8', fontSize: 13 }}/>
                        <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{event.organizer || '-'}</span>
                    </div>

                    <button
                        onClick={(e) => { e.stopPropagation(); onViewPass(event); }}
                        style={{
                            marginTop: 'auto',
                            background: hovered ? accent : 'transparent',
                            border: `2px solid ${hovered ? 'transparent' : '#e2e8f0'}`,
                            borderRadius: 12,
                            padding: '10px 16px',
                            fontSize: 13, fontWeight: 700,
                            color: hovered ? '#fff' : '#475569',
                            cursor: 'pointer',
                            transition: 'all 0.25s ease',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        }}
                    >
                        <i className="bi bi-ticket-perforated-fill"/>
                        View Entry Pass
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function RegisteredEvents() {
    const { user } = useContext(AuthContext);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const studentName = user
        ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'Student'
        : 'Student';

    useEffect(() => {
        axiosInstance.get('/api/events/registered/')
            .then(res => setEvents(res.data.registered_events || []))
            .catch(err => setError(err.response?.data?.error || 'Failed to load registered events.'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <style>{`
                @keyframes fadeInOverlay { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideUpModal {
                    from { opacity: 0; transform: translateY(40px) scale(0.96); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes spin { to { transform: rotate(360deg); } }
                .reg-events-page { min-height: 100vh; background: #f8fafc; }
                .reg-hero {
                    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #2563eb 100%);
                    padding: 56px 0 44px;
                    position: relative;
                    overflow: hidden;
                }
                .reg-hero::before {
                    content: '';
                    position: absolute; top: -60px; right: -60px;
                    width: 300px; height: 300px;
                    background: radial-gradient(circle, rgba(37,99,235,0.35) 0%, transparent 70%);
                    border-radius: 50%;
                }
                .reg-hero::after {
                    content: '';
                    position: absolute; bottom: -80px; left: 10%;
                    width: 250px; height: 250px;
                    background: radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%);
                    border-radius: 50%;
                }
                .stat-pill {
                    background: rgba(255,255,255,0.12);
                    border: 1px solid rgba(255,255,255,0.2);
                    border-radius: 30px; padding: 8px 20px;
                    color: #fff; font-size: 13px; font-weight: 600;
                    display: inline-flex; align-items: center; gap: 8px;
                    backdrop-filter: blur(8px);
                }
            `}</style>

            <div className="reg-events-page">
                <div className="reg-hero">
                    <div className="container position-relative" style={{ zIndex: 2 }}>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div style={{
                                background: 'rgba(255,255,255,0.15)',
                                borderRadius: 16, width: 52, height: 52,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                border: '1px solid rgba(255,255,255,0.25)',
                                backdropFilter: 'blur(8px)',
                            }}>
                                <i className="bi bi-ticket-perforated-fill text-white fs-4"/>
                            </div>
                            <div>
                                <h2 style={{ color: '#fff', fontWeight: 900, margin: 0, fontSize: 'clamp(1.4rem,3vw,2rem)', letterSpacing: -0.5 }}>
                                    My Registered Events
                                </h2>
                                <p style={{ color: 'rgba(255,255,255,0.65)', margin: 0, fontSize: 14 }}>
                                    Access your digital entry passes and event details
                                </p>
                            </div>
                        </div>
                        {!loading && !error && (
                            <div className="d-flex flex-wrap gap-2 mt-3">
                                <span className="stat-pill">
                                    <i className="bi bi-calendar-check-fill" style={{ color: '#86efac' }}/>
                                    {events.length} Event{events.length !== 1 ? 's' : ''} Registered
                                </span>
                                <span className="stat-pill">
                                    <i className="bi bi-patch-check-fill" style={{ color: '#fde68a' }}/>
                                    {events.filter(e => (e.status || '').toLowerCase() === 'confirmed').length} Confirmed
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="container py-5">
                    {loading && (
                        <div className="text-center py-5">
                            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                                <div style={{
                                    width: 56, height: 56,
                                    border: '4px solid #e2e8f0',
                                    borderTopColor: '#2563eb',
                                    borderRadius: '50%',
                                    animation: 'spin 0.8s linear infinite',
                                }}/>
                                <p style={{ color: '#64748b', fontWeight: 600, margin: 0 }}>Loading your events...</p>
                            </div>
                        </div>
                    )}

                    {!loading && error && (
                        <div style={{
                            background: '#fef2f2', border: '1px solid #fecaca',
                            borderRadius: 16, padding: '20px 24px',
                            display: 'flex', alignItems: 'center', gap: 12,
                            maxWidth: 520, margin: '0 auto',
                        }}>
                            <i className="bi bi-exclamation-circle-fill" style={{ color: '#ef4444', fontSize: 22 }}/>
                            <div>
                                <p style={{ fontWeight: 700, color: '#991b1b', margin: 0 }}>Failed to load events</p>
                                <p style={{ color: '#b91c1c', margin: 0, fontSize: 13 }}>{error}</p>
                            </div>
                        </div>
                    )}

                    {!loading && !error && events.length === 0 && (
                        <div className="text-center py-5">
                            <div style={{
                                width: 96, height: 96,
                                background: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
                                borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 20px',
                            }}>
                                <i className="bi bi-calendar-x-fill" style={{ color: '#93c5fd', fontSize: 42 }}/>
                            </div>
                            <h4 style={{ fontWeight: 800, color: '#0f172a' }}>No Events Registered</h4>
                            <p style={{ color: '#64748b', maxWidth: 360, margin: '0 auto' }}>
                                You have not registered for any events yet. Check the events portal to discover upcoming events.
                            </p>
                        </div>
                    )}

                    {!loading && !error && events.length > 0 && (
                        <div className="row g-4">
                            {events.map((event) => (
                                <EventCard key={event.id} event={event} onViewPass={setSelectedEvent}/>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {selectedEvent && (
                <EntryPassModal
                    event={selectedEvent}
                    studentName={studentName}
                    onClose={() => setSelectedEvent(null)}
                />
            )}
        </>
    );
}
