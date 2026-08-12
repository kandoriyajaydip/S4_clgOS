import React, { useState, useEffect, useRef, useCallback } from 'react';
import axiosInstance from '../axiosInstance';
import { AuthContext } from '../context/AuthContext';

/* ─────────────────────────────────────────────
   Grade colour helper
───────────────────────────────────────────── */
function gradeColor(grade) {
    if (!grade) return { bg: '#f1f5f9', text: '#64748b' };
    const g = grade.toUpperCase();
    if (g === 'A+' || g === 'A')  return { bg: '#dcfce7', text: '#166534' };
    if (g === 'B+' || g === 'B')  return { bg: '#dbeafe', text: '#1d4ed8' };
    if (g === 'C+' || g === 'C')  return { bg: '#fef9c3', text: '#854d0e' };
    if (g === 'D')                 return { bg: '#ffedd5', text: '#9a3412' };
    if (g === 'F')                 return { bg: '#fee2e2', text: '#991b1b' };
    return { bg: '#f1f5f9', text: '#334155' };
}

function gradeBadge(grade) {
    const { bg, text } = gradeColor(grade);
    return (
        <span
            style={{
                background: bg,
                color: text,
                padding: '3px 12px',
                borderRadius: '99px',
                fontWeight: 700,
                fontSize: '0.82rem',
                letterSpacing: '0.5px',
                display: 'inline-block',
            }}
        >
            {grade || '—'}
        </span>
    );
}

/* ─────────────────────────────────────────────
   Loading skeleton
───────────────────────────────────────────── */
function Skeleton({ h = 20, w = '100%', radius = 8, className = '' }) {
    return (
        <div
            className={className}
            style={{
                height: h,
                width: w,
                borderRadius: radius,
                background: 'linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%)',
                backgroundSize: '400% 100%',
                animation: 'smSkeletonShimmer 1.5s ease-in-out infinite',
            }}
        />
    );
}

/* ─────────────────────────────────────────────
   Print / Transcript Modal
───────────────────────────────────────────── */
function TranscriptModal({ show, onClose, data }) {
    const today = new Date().toLocaleDateString('en-IN', {
        day: '2-digit', month: 'long', year: 'numeric',
    });

    if (!show) return null;

    return (
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            style={{ backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 10500 }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div
                className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable"
                style={{ maxWidth: 860 }}
                role="document"
            >
                <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">

                    {/* Modal toolbar */}
                    <div
                        className="d-flex justify-content-between align-items-center px-4 py-3"
                        style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', color: '#fff' }}
                    >
                        <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-file-earmark-text-fill fs-5" />
                            <span className="fw-bold fs-6">Academic Transcript — Preview</span>
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-sm btn-light fw-bold px-3"
                                onClick={() => window.print()}
                            >
                                <i className="bi bi-printer-fill me-2" />Print
                            </button>
                            <button className="btn btn-sm btn-outline-light" onClick={onClose}>
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>
                    </div>

                    {/* Transcript body */}
                    <div className="modal-body p-0" id="sm-print-area">
                        <div className="p-4 p-md-5" style={{ background: '#fff', color: '#0f172a' }}>

                            {/* Letter-head */}
                            <div className="text-center mb-4">
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 64, height: 64,
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg,#1e3a8a,#2563eb)',
                                        marginBottom: 12,
                                    }}
                                >
                                    <i className="bi bi-mortarboard-fill text-white fs-3" />
                                </div>
                                <h4
                                    className="fw-bold mb-1"
                                    style={{ color: '#1e3a8a', letterSpacing: '1px', fontSize: '1.25rem' }}
                                >
                                    COLLEGE OS UNIVERSITY
                                </h4>
                                <p className="text-muted small mb-0">Department of Academic Affairs &amp; Examination</p>
                                <p className="text-muted small mb-0">City, State — 000 000 | examinations@clgos.edu.in</p>
                                <hr
                                    style={{
                                        border: 'none',
                                        borderTop: '3px double #2563eb',
                                        margin: '14px auto',
                                        width: 120,
                                    }}
                                />
                                <h5
                                    className="fw-bold text-uppercase"
                                    style={{ letterSpacing: '2px', color: '#1e3a8a', fontSize: '1rem' }}
                                >
                                    Semester Marksheet / Academic Transcript
                                </h5>
                            </div>

                            {/* Student info grid */}
                            <div
                                className="rounded-3 p-3 mb-4"
                                style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
                            >
                                <div className="row g-2">
                                    {[
                                        ['Student Name',    data?.student_name    || '—'],
                                        ['Enrollment No.',  data?.enrollment      || '—'],
                                        ['Branch',          data?.branch          || '—'],
                                        ['Division',        data?.division        || '—'],
                                        ['Semester',        data?.current_semester ? `Semester ${data.current_semester}` : '—'],
                                        ['Date of Issue',   today],
                                    ].map(([label, value]) => (
                                        <div className="col-6 col-md-4" key={label}>
                                            <p className="mb-1 text-muted" style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
                                            <p className="mb-0 fw-bold" style={{ fontSize: '0.9rem', color: '#0f172a' }}>{value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Marks table */}
                            <h6
                                className="fw-bold text-uppercase mb-2"
                                style={{ fontSize: '0.75rem', letterSpacing: '1.5px', color: '#475569' }}
                            >
                                Subject-wise Marks
                            </h6>
                            <div className="table-responsive mb-4">
                                <table className="table table-bordered table-sm align-middle mb-0" style={{ fontSize: '0.82rem' }}>
                                    <thead>
                                        <tr style={{ background: '#1e3a8a', color: '#fff' }}>
                                            <th className="px-2 py-2" style={{ background: '#1e3a8a', color: '#fff' }}>Subject</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>Code</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>Cr.</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>T1</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>T2</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>T3</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>T4</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>Total</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>Max</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>%</th>
                                            <th className="px-2 py-2 text-center" style={{ background: '#1e3a8a', color: '#fff' }}>Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(data?.subjects || []).map((s, idx) => {
                                            const { bg, text } = gradeColor(s.grade);
                                            return (
                                                <tr key={idx} style={{ background: idx % 2 === 0 ? '#fff' : '#f8fafc' }}>
                                                    <td className="px-2 py-1 fw-semibold">{s.name}</td>
                                                    <td className="px-2 py-1 text-center text-muted">{s.code}</td>
                                                    <td className="px-2 py-1 text-center">{s.credits}</td>
                                                    <td className="px-2 py-1 text-center">{s.T1 ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center">{s.T2 ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center">{s.T3 ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center">{s.T4 ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center fw-bold">{s.total_obtained ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center">{s.max_total ?? '—'}</td>
                                                    <td className="px-2 py-1 text-center">{s.percentage != null ? `${parseFloat(s.percentage).toFixed(1)}%` : '—'}</td>
                                                    <td className="px-2 py-1 text-center">
                                                        <span
                                                            style={{
                                                                background: bg,
                                                                color: text,
                                                                padding: '2px 8px',
                                                                borderRadius: 6,
                                                                fontWeight: 700,
                                                                fontSize: '0.78rem',
                                                            }}
                                                        >
                                                            {s.grade || '—'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Summary row */}
                            <div
                                className="rounded-3 p-3 mb-5"
                                style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}
                            >
                                <div className="row g-3 text-center">
                                    {[
                                        ['SGPA',             data?.sgpa ?? '—'],
                                        ['Overall %',        data?.overall_percentage != null ? `${parseFloat(data.overall_percentage).toFixed(2)}%` : '—'],
                                        ['Total Credits',    data?.total_credits ?? '—'],
                                        ['Overall Grade',    data?.overall_grade ?? '—'],
                                    ].map(([label, value]) => (
                                        <div className="col-6 col-md-3" key={label}>
                                            <p className="mb-1 text-muted" style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
                                            <p className="mb-0 fw-bold" style={{ fontSize: '1.2rem', color: '#1e3a8a' }}>{value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Footer */}
                            <div
                                style={{
                                    borderTop: '2px solid #e2e8f0',
                                    paddingTop: 16,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-end',
                                    flexWrap: 'wrap',
                                    gap: 12,
                                }}
                            >
                                <div>
                                    <p className="mb-1 fw-bold" style={{ fontSize: '0.78rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Controller of Examinations
                                    </p>
                                    <p className="mb-0 text-muted" style={{ fontSize: '0.72rem' }}>
                                        College OS University · Academic Year 2024–25
                                    </p>
                                    <p className="mb-0 text-muted" style={{ fontSize: '0.7rem', fontStyle: 'italic' }}>
                                        This is a computer-generated transcript. No signature required.
                                    </p>
                                </div>
                                <div className="text-end">
                                    <p className="mb-0 text-muted" style={{ fontSize: '0.72rem' }}>Generated on: {today}</p>
                                    <p className="mb-0 fw-bold" style={{ color: '#2563eb', fontSize: '0.75rem' }}>
                                        clgos.edu.in
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export default function SemesterMarksheet() {
    const [data,           setData]           = useState(null);
    const [loading,        setLoading]        = useState(true);
    const [error,          setError]          = useState(null);
    const [showTranscript, setShowTranscript] = useState(false);

    const cardZoneRef = useRef(null);

    /* ── fetch ── */
    const fetchData = useCallback(() => {
        setLoading(true);
        setError(null);
        axiosInstance.get('/api/academics/marksheet/')
            .then(res => setData(res.data))
            .catch(err => {
                const msg =
                    err?.response?.data?.message ||
                    err?.response?.data?.detail  ||
                    err?.message                 ||
                    'Failed to load marksheet data.';
                setError(msg);
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    /* ── spotlight physics ── */
    useEffect(() => {
        const handleMouseMove = (e) => {
            document.querySelectorAll('.sm-stat-card').forEach(card => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    /* ── injected styles ── */
    const styles = `
        @keyframes smSkeletonShimmer {
            0%   { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        @keyframes smFadeUp {
            from { opacity:0; transform:translateY(18px); }
            to   { opacity:1; transform:translateY(0); }
        }
        @property --card-angle {
            syntax: "<angle>";
            inherits: true;
            initial-value: 0turn;
        }
        @keyframes smBorderTrace {
            0%   { --card-angle: 0turn; }
            100% { --card-angle: 1turn; }
        }

        .sm-wrapper { animation: smFadeUp 0.5s ease both; }

        .sm-stat-card {
            background:
                linear-gradient(145deg, rgba(255,255,255,0.60), rgba(206,218,231,0.22)) padding-box,
                conic-gradient(from var(--card-angle), rgba(255,255,255,0.75) 0%, rgba(109,140,190,0.18) 35%, rgba(255,255,255,0.75) 100%) border-box !important;
            border: 1px solid transparent !important;
            border-radius: 20px !important;
            backdrop-filter: blur(20px) !important;
            -webkit-backdrop-filter: blur(20px) !important;
            box-shadow:
                inset 0 1px 2px rgba(255,255,255,0.9),
                inset 0 -1px 3px rgba(109,140,190,0.1),
                0 8px 30px rgba(109,140,190,0.08) !important;
            transition: all 0.4s cubic-bezier(0.2,0.8,0.2,1) !important;
            position: relative;
            overflow: hidden;
        }
        .sm-stat-card:hover {
            animation: smBorderTrace 2.5s linear infinite;
            box-shadow:
                inset 0 1px 3px rgba(255,255,255,1),
                0 16px 40px rgba(109,140,190,0.18) !important;
            transform: translateY(-3px);
        }
        .sm-stat-card::before {
            content: "";
            position: absolute; top:0; left:0; width:100%; height:100%;
            background: radial-gradient(circle 110px at var(--mouse-x,50%) var(--mouse-y,50%), rgba(37,99,235,0.18), transparent 75%);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.15s ease;
            z-index: 0;
        }
        .sm-stat-card:hover::before { opacity: 1; }
        .sm-stat-card > * { position: relative; z-index: 1; }

        .sm-table th { background: #1e3a8a !important; color: #fff; font-size:0.78rem; letter-spacing:0.3px; }
        .sm-table td { vertical-align: middle; font-size: 0.85rem; }
        .sm-table tbody tr:hover { background: rgba(37,99,235,0.04) !important; }

        .sm-banner {
            background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
            border-radius: 20px;
            position: relative;
            overflow: hidden;
        }
        .sm-banner::after {
            content: '';
            position: absolute;
            top:-60px; right:-60px;
            width:260px; height:260px;
            border-radius:50%;
            background: rgba(255,255,255,0.04);
            pointer-events:none;
        }

        @media print {
            body > *:not(#sm-print-area) { display:none !important; }
            #sm-print-area { display:block !important; }
            .modal-dialog { max-width:100% !important; margin:0 !important; }
            .modal-content { box-shadow:none !important; border:none !important; }
        }
    `;

    /* ── loading state ── */
    if (loading) {
        return (
            <div className="container-fluid p-4">
                <style dangerouslySetInnerHTML={{ __html: styles }} />
                <Skeleton h={110} radius={20} className="mb-4" />
                <div className="row g-3 mb-4">
                    {[...Array(4)].map((_, i) => (
                        <div className="col-6 col-md-3" key={i}>
                            <Skeleton h={110} radius={20} />
                        </div>
                    ))}
                </div>
                <Skeleton h={38} radius={10} className="mb-2" />
                {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} h={46} radius={6} className="mb-2" />
                ))}
            </div>
        );
    }

    /* ── error state ── */
    if (error) {
        return (
            <div className="container-fluid p-4">
                <style dangerouslySetInnerHTML={{ __html: styles }} />
                <div
                    className="rounded-4 p-5 text-center mx-auto"
                    style={{ maxWidth: 500, background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(16px)', border: '1px solid #fee2e2' }}
                >
                    <div
                        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                        style={{ width: 72, height: 72, background: '#fee2e2' }}
                    >
                        <i className="bi bi-exclamation-triangle-fill text-danger fs-2" />
                    </div>
                    <h5 className="fw-bold text-dark mb-2">Unable to Load Marksheet</h5>
                    <p className="text-muted small mb-4">{error}</p>
                    <button
                        className="btn btn-primary rounded-pill px-4 fw-bold"
                        onClick={fetchData}
                    >
                        <i className="bi bi-arrow-clockwise me-2" />Retry
                    </button>
                </div>
            </div>
        );
    }

    const subjects          = data?.subjects          || [];
    const sgpa              = data?.sgpa              ?? '—';
    const overallPercentage = data?.overall_percentage;
    const totalCredits      = data?.total_credits     ?? '—';
    const overallGrade      = data?.overall_grade     ?? '—';

    const statCards = [
        {
            icon:   'bi-stars',
            label:  'SGPA',
            value:  sgpa,
            accent: '#2563eb',
            iconBg: '#dbeafe',
        },
        {
            icon:   'bi-percent',
            label:  'Overall %',
            value:  overallPercentage != null ? `${parseFloat(overallPercentage).toFixed(2)}%` : '—',
            accent: '#10b981',
            iconBg: '#d1fae5',
        },
        {
            icon:   'bi-book-fill',
            label:  'Total Credits',
            value:  totalCredits,
            accent: '#f59e0b',
            iconBg: '#fef3c7',
        },
        {
            icon:   'bi-award-fill',
            label:  'Overall Grade',
            value:  overallGrade,
            accent: gradeColor(overallGrade).text,
            iconBg: gradeColor(overallGrade).bg,
        },
    ];

    return (
        <div className="container-fluid p-4 sm-wrapper">
            <style dangerouslySetInnerHTML={{ __html: styles }} />

            {/* ── Banner ── */}
            <div className="sm-banner p-4 mb-4 text-white">
                <div className="row align-items-center g-3">
                    <div className="col-auto">
                        <div
                            style={{
                                width: 60, height: 60, borderRadius: '50%',
                                background: 'rgba(255,255,255,0.15)',
                                backdropFilter: 'blur(8px)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.6rem',
                            }}
                        >
                            <i className="bi bi-mortarboard-fill" />
                        </div>
                    </div>
                    <div className="col">
                        <h4 className="fw-bold mb-1" style={{ letterSpacing: '0.3px' }}>
                            {data?.student_name || 'Student'}
                        </h4>
                        <div className="d-flex flex-wrap gap-3 align-items-center opacity-90" style={{ fontSize: '0.85rem' }}>
                            <span><i className="bi bi-hash me-1 opacity-75" />{data?.enrollment || '—'}</span>
                            <span style={{ opacity: 0.5 }}>|</span>
                            <span><i className="bi bi-building me-1 opacity-75" />{data?.branch || '—'}</span>
                            <span style={{ opacity: 0.5 }}>|</span>
                            <span>
                                <i className="bi bi-calendar3 me-1 opacity-75" />
                                Semester {data?.current_semester || '—'}
                            </span>
                            {data?.division && (
                                <>
                                    <span style={{ opacity: 0.5 }}>|</span>
                                    <span><i className="bi bi-people-fill me-1 opacity-75" />Division {data.division}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="col-auto d-none d-md-block">
                        <div
                            style={{
                                background: 'rgba(255,255,255,0.12)',
                                borderRadius: 12,
                                padding: '8px 18px',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                fontSize: '0.75rem',
                                textAlign: 'center',
                                letterSpacing: '0.5px',
                            }}
                        >
                            <div className="opacity-75 text-uppercase fw-bold mb-1">Academic Record</div>
                            <div className="fw-bold" style={{ fontSize: '1rem' }}>
                                {new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className="row g-3 mb-4" ref={cardZoneRef}>
                {statCards.map((card, idx) => (
                    <div className="col-6 col-md-3" key={idx}>
                        <div className="sm-stat-card p-3 h-100">
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div
                                    style={{
                                        width: 42, height: 42,
                                        borderRadius: 12,
                                        background: card.iconBg,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}
                                >
                                    <i className={`bi ${card.icon} fs-5`} style={{ color: card.accent }} />
                                </div>
                            </div>
                            <div className="fw-bold" style={{ fontSize: '1.6rem', color: '#0f172a', lineHeight: 1.1 }}>
                                {card.value}
                            </div>
                            <div className="mt-1 fw-semibold" style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                {card.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Subject Table ── */}
            <div
                className="rounded-4 mb-4"
                style={{
                    background: 'rgba(255,255,255,0.75)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(226,232,240,0.8)',
                    boxShadow: '0 4px 24px rgba(109,140,190,0.08)',
                    overflow: 'hidden',
                }}
            >
                <div className="d-flex justify-content-between align-items-center px-4 pt-4 pb-3">
                    <div>
                        <h5 className="fw-bold mb-0" style={{ color: '#0f172a' }}>
                            <i className="bi bi-table me-2 text-primary" />Subject-wise Performance
                        </h5>
                        <p className="text-muted small mb-0 mt-1">
                            {subjects.length} subject{subjects.length !== 1 ? 's' : ''} enrolled this semester
                        </p>
                    </div>
                    <button
                        className="btn fw-bold px-4 rounded-pill"
                        style={{
                            background: 'linear-gradient(135deg,#1e3a8a,#2563eb)',
                            color: '#fff',
                            boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
                            border: 'none',
                        }}
                        onClick={() => setShowTranscript(true)}
                    >
                        <i className="bi bi-file-earmark-text-fill me-2" />Print Transcript
                    </button>
                </div>

                {subjects.length === 0 ? (
                    <div className="text-center py-5">
                        <div
                            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                            style={{ width: 72, height: 72, background: '#f1f5f9' }}
                        >
                            <i className="bi bi-clipboard-x fs-2 text-muted" />
                        </div>
                        <h6 className="fw-bold text-dark mb-1">No Subject Records</h6>
                        <p className="text-muted small mb-0">
                            Marksheet data has not been published yet for this semester.
                        </p>
                    </div>
                ) : (
                    <div className="table-responsive px-4 pb-4">
                        <table className="table sm-table align-middle mb-0" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                            <thead>
                                <tr>
                                    {['Subject', 'Code', 'Credits', 'T1', 'T2', 'T3', 'T4', 'Total', 'Max', '%', 'Grade', 'Grade Pts'].map((col) => (
                                        <th
                                            key={col}
                                            className={`px-3 py-3 fw-bold ${col === 'Subject' ? 'text-start' : 'text-center'}`}
                                            style={{ whiteSpace: 'nowrap' }}
                                        >
                                            {col}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {subjects.map((s, idx) => {
                                    const pct = s.percentage != null ? parseFloat(s.percentage) : null;
                                    return (
                                        <tr key={idx}>
                                            <td className="px-3 py-2">
                                                <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{s.name}</div>
                                            </td>
                                            <td className="px-3 py-2 text-center text-muted" style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{s.code || '—'}</td>
                                            <td className="px-3 py-2 text-center">
                                                <span className="badge rounded-pill" style={{ background: '#eff6ff', color: '#2563eb', fontWeight: 700 }}>
                                                    {s.credits ?? '—'}
                                                </span>
                                            </td>
                                            {['T1','T2','T3','T4'].map(t => (
                                                <td key={t} className="px-3 py-2 text-center">
                                                    {s[t] != null ? (
                                                        <span style={{ fontWeight: 600 }}>{s[t]}</span>
                                                    ) : (
                                                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>—</span>
                                                    )}
                                                    {s.max_each != null && (
                                                        <span className="text-muted" style={{ fontSize: '0.7rem' }}>/{s.max_each}</span>
                                                    )}
                                                </td>
                                            ))}
                                            <td className="px-3 py-2 text-center fw-bold" style={{ color: '#0f172a' }}>
                                                {s.total_obtained ?? '—'}
                                            </td>
                                            <td className="px-3 py-2 text-center text-muted">
                                                {s.max_total ?? '—'}
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                {pct != null ? (
                                                    <span
                                                        className="fw-bold"
                                                        style={{
                                                            color: pct >= 75 ? '#166534' : pct >= 50 ? '#1d4ed8' : '#991b1b',
                                                        }}
                                                    >
                                                        {pct.toFixed(1)}%
                                                    </span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                {gradeBadge(s.grade)}
                                            </td>
                                            <td className="px-3 py-2 text-center fw-semibold" style={{ color: '#334155' }}>
                                                {s.grade_points ?? '—'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>

                            {subjects.length > 0 && (
                                <tfoot>
                                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                                        <td colSpan={2} className="px-3 py-3 fw-bold text-dark">Semester Summary</td>
                                        <td className="px-3 py-3 text-center fw-bold" style={{ color: '#2563eb' }}>
                                            {totalCredits}
                                        </td>
                                        <td colSpan={4} />
                                        <td colSpan={2} className="px-3 py-3 text-center fw-bold text-dark">
                                            SGPA: {sgpa}
                                        </td>
                                        <td className="px-3 py-3 text-center fw-bold" style={{ color: overallPercentage >= 75 ? '#166534' : '#991b1b' }}>
                                            {overallPercentage != null ? `${parseFloat(overallPercentage).toFixed(2)}%` : '—'}
                                        </td>
                                        <td className="px-3 py-3 text-center" colSpan={2}>
                                            {gradeBadge(overallGrade)}
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                )}
            </div>

            {/* ── Grade Legend ── */}
            <div className="d-flex flex-wrap gap-2 mb-2">
                <span className="text-muted small fw-semibold me-2" style={{ lineHeight: '26px' }}>Grade Key:</span>
                {[
                    ['A+/A', '#dcfce7', '#166534'],
                    ['B+/B', '#dbeafe', '#1d4ed8'],
                    ['C+/C', '#fef9c3', '#854d0e'],
                    ['D',    '#ffedd5', '#9a3412'],
                    ['F',    '#fee2e2', '#991b1b'],
                ].map(([g, bg, color]) => (
                    <span
                        key={g}
                        style={{
                            background: bg, color, borderRadius: 99,
                            padding: '3px 12px', fontSize: '0.76rem', fontWeight: 700,
                        }}
                    >
                        {g}
                    </span>
                ))}
            </div>

            {/* ── Transcript Modal ── */}
            <TranscriptModal
                show={showTranscript}
                onClose={() => setShowTranscript(false)}
                data={data}
            />
            {showTranscript && (
                <div className="modal-backdrop fade show" style={{ zIndex: 10499 }} />
            )}
        </div>
    );
}
