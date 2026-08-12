import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

/* -------------------------------------------------
   Feature card data
------------------------------------------------- */
const CAREER_TOOLS = [
    {
        id: 'resume',
        icon: 'bi-file-earmark-person',
        title: 'Resume Analyzer',
        desc: 'AI-powered resume review with actionable feedback and improvement tips.',
        gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
        glow: 'rgba(37,99,235,0.25)',
        badge: 'AI Powered',
        badgeColor: '#2563eb',
    },
    {
        id: 'github',
        icon: 'bi-github',
        title: 'GitHub Profile Analyzer',
        desc: 'Evaluate your GitHub activity, contributions, and project quality score.',
        gradient: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        glow: 'rgba(30,41,59,0.3)',
        badge: 'Dev Tools',
        badgeColor: '#475569',
    },
    {
        id: 'linkedin',
        icon: 'bi-linkedin',
        title: 'LinkedIn Analyzer',
        desc: 'Audit your LinkedIn profile for completeness, keywords and recruiter appeal.',
        gradient: 'linear-gradient(135deg, #0077b5 0%, #005f99 100%)',
        glow: 'rgba(0,119,181,0.25)',
        badge: 'Profile Boost',
        badgeColor: '#0077b5',
    },
    {
        id: 'ats',
        icon: 'bi-clipboard2-check',
        title: 'ATS Resume Score',
        desc: 'Check how well your resume passes Applicant Tracking Systems automatically.',
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        glow: 'rgba(245,158,11,0.25)',
        badge: 'Smart Score',
        badgeColor: '#d97706',
    },
    {
        id: 'skillgap',
        icon: 'bi-bar-chart-steps',
        title: 'Skill Gap Analysis',
        desc: 'Compare your skills against top job roles and get a personalised upskill plan.',
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        glow: 'rgba(16,185,129,0.25)',
        badge: 'Growth Path',
        badgeColor: '#059669',
    },
    {
        id: 'roadmap',
        icon: 'bi-map',
        title: 'Career Roadmap',
        desc: 'Get a visual step-by-step roadmap tailored to your chosen career track.',
        gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        glow: 'rgba(139,92,246,0.25)',
        badge: 'Personalized',
        badgeColor: '#7c3aed',
    },
];

const RESOURCES = [
    {
        icon: 'bi-chat-square-quote',
        title: 'Interview Preparation',
        desc: 'Curated question banks, mock interview tips, and behavioural frameworks.',
        color: '#2563eb',
        bg: 'rgba(37,99,235,0.06)',
        border: 'rgba(37,99,235,0.15)',
    },
    {
        icon: 'bi-graph-up-arrow',
        title: 'Industry Reports',
        desc: 'Latest trends, salary benchmarks, and hiring insights across top sectors.',
        color: '#10b981',
        bg: 'rgba(16,185,129,0.06)',
        border: 'rgba(16,185,129,0.15)',
    },
];

/* -------------------------------------------------
   Modal Component
------------------------------------------------- */
function ComingSoonModal({ tool, onClose }) {
    if (!tool) return null;
    return (
        <>
            {/* Backdrop */}
            <div
                className="ch-modal-backdrop"
                onClick={onClose}
            />
            {/* Modal */}
            <div className="ch-modal-wrap" role="dialog" aria-modal="true" aria-label="Coming Soon">
                <div className="ch-modal">
                    {/* Close button */}
                    <button className="ch-modal-close" onClick={onClose} aria-label="Close">
                        <i className="bi bi-x-lg" />
                    </button>

                    {/* Icon bubble */}
                    <div className="ch-modal-icon-wrap" style={{ background: tool.gradient }}>
                        <i className={`bi ${tool.icon}`} />
                    </div>

                    {/* Sparkle decoration */}
                    <div className="ch-modal-sparkle">
                        <i className="bi bi-stars" />
                    </div>

                    <div className="ch-modal-badge">Coming Soon</div>

                    <h2 className="ch-modal-title">{tool.title}</h2>
                    <p className="ch-modal-desc">
                        This tool is currently in development by the ClgOS team. We are crafting an intelligent,
                        student-first experience to help you level up your career.
                    </p>

                    <div className="ch-modal-timeline">
                        <div className="ch-modal-timeline-icon">
                            <i className="bi bi-clock-history" />
                        </div>
                        <div>
                            <div className="ch-modal-timeline-label">Estimated Availability</div>
                            <div className="ch-modal-timeline-val">Available Soon</div>
                        </div>
                    </div>

                    <div className="ch-modal-tips">
                        <div className="ch-modal-tip">
                            <i className="bi bi-bell" style={{ color: '#f59e0b' }} />
                            <span>Check back regularly — features drop frequently!</span>
                        </div>
                        <div className="ch-modal-tip">
                            <i className="bi bi-lightbulb" style={{ color: '#10b981' }} />
                            <span>Use Career Resources below to prepare in the meantime.</span>
                        </div>
                    </div>

                    <button className="ch-modal-cta" onClick={onClose}>
                        <i className="bi bi-arrow-left-circle" />
                        Got it, I'll check back soon
                    </button>
                </div>
            </div>
        </>
    );
}

/* -------------------------------------------------
   Main Component
------------------------------------------------- */
export default function CareerHub() {
    const { user } = useContext(AuthContext);
    const [activeTool, setActiveTool] = useState(null);

    const displayName = user
        ? (`${user.first_name || ''} ${user.last_name || ''}`).trim() || user.username
        : 'Student';

    return (
        <div className="container-fluid py-3 px-0 px-md-2">
            <style>{`
                /* ── General ── */
                .ch-page { max-width: 1100px; margin: 0 auto; }

                /* ── Hero Banner ── */
                .ch-hero {
                    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 45%, #312e81 100%);
                    border-radius: 22px; padding: 3rem 2.5rem;
                    position: relative; overflow: hidden; margin-bottom: 2.5rem;
                    box-shadow: 0 10px 40px rgba(15,23,42,0.35);
                }
                .ch-hero::before {
                    content: ''; position: absolute;
                    top: -80px; right: -80px;
                    width: 300px; height: 300px;
                    background: conic-gradient(from 0deg, #f59e0b22, #2563eb22, #8b5cf644, transparent 70%);
                    border-radius: 50%; pointer-events: none;
                }
                .ch-hero::after {
                    content: ''; position: absolute;
                    bottom: -60px; left: 30%;
                    width: 180px; height: 180px;
                    background: radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%);
                    pointer-events: none;
                }
                .ch-hero-eyebrow {
                    display: inline-flex; align-items: center; gap: 0.4rem;
                    background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3);
                    color: #f59e0b; border-radius: 20px; padding: 0.3rem 0.9rem;
                    font-size: 0.78rem; font-weight: 700; letter-spacing: 0.5px;
                    text-transform: uppercase; margin-bottom: 1rem;
                }
                .ch-hero-title {
                    font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 800;
                    color: #fff; letter-spacing: -1px; margin-bottom: 0.75rem; line-height: 1.2;
                }
                .ch-hero-title span { color: #f59e0b; }
                .ch-hero-sub {
                    font-size: 1rem; color: rgba(255,255,255,0.65);
                    max-width: 520px; line-height: 1.6; margin-bottom: 1.5rem;
                }
                .ch-hero-pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }
                .ch-hero-pill {
                    background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
                    color: rgba(255,255,255,0.7); border-radius: 20px;
                    padding: 0.3rem 0.85rem; font-size: 0.78rem; font-weight: 600;
                    display: flex; align-items: center; gap: 0.35rem;
                }
                .ch-hero-graphic {
                    position: absolute; right: 2rem; top: 50%; transform: translateY(-50%);
                    font-size: 7rem; opacity: 0.06; color: #fff; pointer-events: none;
                    display: none;
                }
                @media (min-width: 768px) { .ch-hero-graphic { display: block; } }

                /* ── Section heading ── */
                .ch-section-head {
                    display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 1.5rem;
                }
                .ch-section-title {
                    font-size: 1.2rem; font-weight: 800; color: #1e293b; letter-spacing: -0.3px;
                }
                .ch-section-count {
                    font-size: 0.78rem; font-weight: 700; color: #94a3b8;
                    background: rgba(148,163,184,0.12); border-radius: 20px; padding: 0.2rem 0.6rem;
                }

                /* ── Tool Cards Grid ── */
                .ch-tools-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
                    gap: 1.25rem; margin-bottom: 3rem;
                }

                /* ── Individual Tool Card ── */
                .ch-tool-card {
                    background: rgba(255,255,255,0.9);
                    backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
                    border: 1px solid rgba(255,255,255,0.7); border-radius: 18px;
                    overflow: hidden; position: relative;
                    transition: transform 0.25s ease, box-shadow 0.25s ease;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.06);
                    display: flex; flex-direction: column;
                }
                .ch-tool-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 16px 40px rgba(0,0,0,0.12);
                }
                .ch-tool-card-accent {
                    height: 4px; width: 100%;
                }
                .ch-tool-card-body {
                    padding: 1.5rem; flex: 1; display: flex; flex-direction: column;
                }
                .ch-tool-icon-wrap {
                    width: 52px; height: 52px; border-radius: 14px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.45rem; color: #fff; margin-bottom: 1rem; flex-shrink: 0;
                    box-shadow: 0 6px 20px var(--glow, rgba(0,0,0,0.2));
                }
                .ch-tool-badge {
                    display: inline-block; font-size: 0.68rem; font-weight: 700;
                    padding: 0.2em 0.6em; border-radius: 6px;
                    text-transform: uppercase; letter-spacing: 0.5px;
                    margin-bottom: 0.6rem;
                }
                .ch-tool-title {
                    font-size: 1.05rem; font-weight: 800; color: #1e293b; margin-bottom: 0.5rem;
                }
                .ch-tool-desc {
                    font-size: 0.84rem; color: #64748b; line-height: 1.55; flex: 1;
                    margin-bottom: 1.25rem;
                }
                .ch-tool-btn {
                    display: flex; align-items: center; justify-content: center; gap: 0.45rem;
                    width: 100%; padding: 0.65rem 1rem; border-radius: 11px; border: none;
                    font-size: 0.85rem; font-weight: 700; cursor: pointer;
                    transition: all 0.2s ease; color: #fff;
                }
                .ch-tool-btn:hover {
                    filter: brightness(1.08);
                    transform: translateY(-1px);
                    box-shadow: 0 6px 18px rgba(0,0,0,0.18);
                }

                /* ── Modal ── */
                .ch-modal-backdrop {
                    position: fixed; inset: 0; z-index: 1050;
                    background: rgba(15,23,42,0.65);
                    backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
                    animation: bdFade 0.2s ease;
                }
                @keyframes bdFade { from { opacity: 0; } to { opacity: 1; } }

                .ch-modal-wrap {
                    position: fixed; inset: 0; z-index: 1060;
                    display: flex; align-items: center; justify-content: center;
                    padding: 1rem;
                }
                .ch-modal {
                    background: rgba(255,255,255,0.97);
                    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
                    border-radius: 24px; padding: 2.5rem 2rem 2rem;
                    width: 100%; max-width: 440px; position: relative;
                    box-shadow: 0 24px 64px rgba(15,23,42,0.25);
                    border: 1px solid rgba(255,255,255,0.7);
                    animation: modalPop 0.28s cubic-bezier(.34,1.56,.64,1);
                    text-align: center;
                }
                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.88) translateY(20px); }
                    to   { opacity: 1; transform: scale(1)    translateY(0);    }
                }
                .ch-modal-close {
                    position: absolute; top: 1rem; right: 1rem;
                    width: 32px; height: 32px; border-radius: 8px; border: none;
                    background: rgba(241,245,249,0.9); color: #475569;
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer; font-size: 0.85rem; transition: all 0.2s;
                }
                .ch-modal-close:hover { background: #fee2e2; color: #dc2626; }

                .ch-modal-icon-wrap {
                    width: 72px; height: 72px; border-radius: 20px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 2rem; color: #fff; margin: 0 auto 1.25rem;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.18);
                }
                .ch-modal-sparkle {
                    font-size: 1.4rem; color: #f59e0b; margin-bottom: 0.5rem;
                    animation: sparkle 1.8s ease-in-out infinite;
                }
                @keyframes sparkle {
                    0%,100% { transform: scale(1)   rotate(-5deg); opacity: 1; }
                    50%      { transform: scale(1.15) rotate(5deg);  opacity: 0.8; }
                }
                .ch-modal-badge {
                    display: inline-block; font-size: 0.72rem; font-weight: 800;
                    padding: 0.3em 0.9em; border-radius: 20px;
                    background: linear-gradient(90deg, #f59e0b22, #fde68a44);
                    color: #d97706; border: 1px solid #fde68a;
                    letter-spacing: 1px; text-transform: uppercase; margin-bottom: 0.85rem;
                }
                .ch-modal-title {
                    font-size: 1.4rem; font-weight: 800; color: #1e293b;
                    margin-bottom: 0.75rem; letter-spacing: -0.3px;
                }
                .ch-modal-desc {
                    font-size: 0.88rem; color: #64748b; line-height: 1.65; margin-bottom: 1.25rem;
                }
                .ch-modal-timeline {
                    display: flex; align-items: center; gap: 0.75rem;
                    background: rgba(37,99,235,0.06); border: 1px solid rgba(37,99,235,0.14);
                    border-radius: 12px; padding: 0.85rem 1rem; margin-bottom: 1.25rem; text-align: left;
                }
                .ch-modal-timeline-icon {
                    width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
                    background: rgba(37,99,235,0.1);
                    display: flex; align-items: center; justify-content: center;
                    color: #2563eb; font-size: 1rem;
                }
                .ch-modal-timeline-label { font-size: 0.72rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
                .ch-modal-timeline-val   { font-size: 0.92rem; font-weight: 700; color: #1e293b; margin-top: 0.15rem; }

                .ch-modal-tips { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem; text-align: left; }
                .ch-modal-tip  {
                    display: flex; align-items: flex-start; gap: 0.6rem;
                    background: rgba(248,250,252,0.8); border-radius: 10px; padding: 0.6rem 0.75rem;
                    font-size: 0.82rem; color: #475569; font-weight: 500;
                    border: 1px solid rgba(226,232,240,0.7);
                }
                .ch-modal-tip i { margin-top: 1px; flex-shrink: 0; }

                .ch-modal-cta {
                    display: flex; align-items: center; justify-content: center; gap: 0.5rem;
                    width: 100%; padding: 0.75rem 1rem; border-radius: 12px; border: none;
                    background: linear-gradient(135deg, #2563eb, #1d4ed8);
                    color: #fff; font-size: 0.9rem; font-weight: 700;
                    cursor: pointer; transition: all 0.2s ease;
                    box-shadow: 0 4px 14px rgba(37,99,235,0.3);
                }
                .ch-modal-cta:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(37,99,235,0.4); }

                /* ── Career Resources ── */
                .ch-resources-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
                .ch-resource-card {
                    display: flex; align-items: flex-start; gap: 1rem;
                    border-radius: 16px; padding: 1.25rem 1.4rem;
                    border: 1.5px solid;
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                    cursor: default;
                }
                .ch-resource-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.08); }
                .ch-resource-icon {
                    width: 46px; height: 46px; border-radius: 12px; flex-shrink: 0;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.2rem;
                }
                .ch-resource-title { font-size: 0.95rem; font-weight: 700; margin-bottom: 0.3rem; }
                .ch-resource-desc  { font-size: 0.82rem; color: #64748b; line-height: 1.5; }
                .ch-resource-link  {
                    display: inline-flex; align-items: center; gap: 0.3rem;
                    font-size: 0.8rem; font-weight: 700; text-decoration: none;
                    margin-top: 0.6rem; transition: gap 0.15s;
                }
                .ch-resource-link:hover { gap: 0.55rem; }

                /* ── Footer note ── */
                .ch-footer-note {
                    text-align: center; margin-top: 2.5rem; padding: 1.5rem;
                    background: rgba(255,255,255,0.6); border-radius: 16px;
                    border: 1px solid rgba(226,232,240,0.7);
                    font-size: 0.85rem; color: #64748b;
                }
                .ch-footer-note strong { color: #2563eb; }
            `}</style>

            <div className="ch-page">

                {/* ── Hero Banner ── */}
                <div className="ch-hero mb-4">
                    <div className="ch-hero-graphic">
                        <i className="bi bi-briefcase-fill" />
                    </div>
                    <div className="ch-hero-eyebrow">
                        <i className="bi bi-stars" /> Career Intelligence Platform
                    </div>
                    <h1 className="ch-hero-title">
                        Career <span>Hub</span>
                    </h1>
                    <p className="ch-hero-sub">
                        Your personalised launchpad for career growth — powered by AI tools, data-driven insights,
                        and industry-grade resources designed for {displayName}.
                    </p>
                    <div className="ch-hero-pills">
                        {['AI Resume Tools', 'Profile Analyzers', 'ATS Scoring', 'Skill Mapping', 'Career Roadmaps'].map(p => (
                            <div key={p} className="ch-hero-pill">
                                <i className="bi bi-check2" />
                                {p}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Tool Cards ── */}
                <div className="ch-section-head">
                    <div className="ch-section-title">Career Tools</div>
                    <div className="ch-section-count">{CAREER_TOOLS.length} Tools</div>
                </div>

                <div className="ch-tools-grid">
                    {CAREER_TOOLS.map(tool => (
                        <div key={tool.id} className="ch-tool-card">
                            {/* Accent bar */}
                            <div className="ch-tool-card-accent" style={{ background: tool.gradient }} />

                            <div className="ch-tool-card-body">
                                {/* Icon */}
                                <div
                                    className="ch-tool-icon-wrap"
                                    style={{ background: tool.gradient, '--glow': tool.glow }}
                                >
                                    <i className={`bi ${tool.icon}`} />
                                </div>

                                {/* Badge */}
                                <div
                                    className="ch-tool-badge"
                                    style={{
                                        background: `${tool.badgeColor}18`,
                                        color: tool.badgeColor,
                                        border: `1px solid ${tool.badgeColor}33`,
                                    }}
                                >
                                    {tool.badge}
                                </div>

                                <div className="ch-tool-title">{tool.title}</div>
                                <div className="ch-tool-desc">{tool.desc}</div>

                                {/* Launch button */}
                                <button
                                    className="ch-tool-btn"
                                    style={{ background: tool.gradient }}
                                    onClick={() => setActiveTool(tool)}
                                >
                                    <i className="bi bi-rocket-takeoff" />
                                    Launch Tool
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Career Resources ── */}
                <div className="ch-section-head">
                    <div className="ch-section-title">Career Resources</div>
                    <div className="ch-section-count">{RESOURCES.length} Resources</div>
                </div>

                <div className="ch-resources-grid mb-4">
                    {RESOURCES.map(res => (
                        <div
                            key={res.title}
                            className="ch-resource-card"
                            style={{
                                background: res.bg,
                                borderColor: res.border,
                            }}
                        >
                            <div
                                className="ch-resource-icon"
                                style={{
                                    background: `${res.color}18`,
                                    color: res.color,
                                }}
                            >
                                <i className={`bi ${res.icon}`} />
                            </div>
                            <div>
                                <div className="ch-resource-title" style={{ color: res.color }}>{res.title}</div>
                                <div className="ch-resource-desc">{res.desc}</div>
                                <span
                                    className="ch-resource-link"
                                    style={{ color: res.color }}
                                    onClick={() => {}}
                                >
                                    Coming Soon <i className="bi bi-arrow-right" />
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Footer Note ── */}
                <div className="ch-footer-note">
                    <i className="bi bi-info-circle me-1" />
                    All Career Hub tools are under active development by the <strong>ClgOS Team</strong>.
                    Features are rolled out in phases — check back soon for new launches!
                    Got suggestions? Reach out to your college coordinator.
                </div>

            </div>

            {/* ── Coming Soon Modal ── */}
            <ComingSoonModal
                tool={activeTool}
                onClose={() => setActiveTool(null)}
            />
        </div>
    );
}
