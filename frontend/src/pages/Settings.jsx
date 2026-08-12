import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/* -------------------------------------------------
   Helpers
------------------------------------------------- */
const LS_KEY = 'clgos_settings';

function loadFromLS() {
    try {
        const raw = localStorage.getItem(LS_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveToLS(data) {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
}

/* -------------------------------------------------
   Toggle Switch Sub-component
------------------------------------------------- */
function ToggleSwitch({ label, subLabel, value, onChange, accent }) {
    return (
        <div className="settings-toggle-row d-flex align-items-center justify-content-between py-3">
            <div>
                <div className="toggle-label">{label}</div>
                {subLabel && <div className="toggle-sublabel">{subLabel}</div>}
            </div>
            <div
                className="toggle-track"
                style={{ background: value ? accent : '#cbd5e1' }}
                onClick={() => onChange(!value)}
                role="switch"
                aria-checked={value}
                tabIndex={0}
                onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && onChange(!value)}
            >
                <div className={`toggle-thumb ${value ? 'on' : ''}`} />
            </div>
        </div>
    );
}

/* -------------------------------------------------
   Main Component
------------------------------------------------- */
export default function Settings() {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('account');
    const [saved, setSaved] = useState(false);

    const defaults = {
        emailNotifs: true,
        smsAlerts: true,
        eventReminders: true,
        gradeUpdates: true,
        theme: 'Auto',
        fontSize: 'Medium',
        showSidebar: true,
    };

    const [prefs, setPrefs] = useState(() => ({ ...defaults, ...loadFromLS() }));

    useEffect(() => {
        saveToLS(prefs);
    }, [prefs]);

    const setPref = (key, val) => setPrefs(prev => ({ ...prev, [key]: val }));

    const handleSave = () => {
        saveToLS(prefs);
        setSaved(true);
        setTimeout(() => setSaved(false), 2200);
    };

    const displayName = user
        ? (`${user.first_name || ''} ${user.last_name || ''}`).trim() || user.username
        : 'User';
    const displayEmail = user?.email || '-';
    const displayRole = user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : user?.is_staff ? 'Staff' : 'Student';

    const tabs = [
        { id: 'account',       label: 'Account',       icon: 'bi-person-circle' },
        { id: 'notifications', label: 'Notifications', icon: 'bi-bell'          },
        { id: 'appearance',    label: 'Appearance',    icon: 'bi-palette'       },
    ];

    const themeOptions = [
        { key: 'Light', icon: 'bi-sun',         desc: 'Always light interface'  },
        { key: 'Dark',  icon: 'bi-moon-stars',  desc: 'Always dark interface'   },
        { key: 'Auto',  icon: 'bi-circle-half', desc: 'Follows system setting'  },
    ];

    const fontOptions = ['Small', 'Medium', 'Large'];

    return (
        <div className="container-fluid py-3 px-0 px-md-2">
            <style>{`
                .settings-page { max-width: 900px; margin: 0 auto; }

                /* Hero */
                .settings-hero {
                    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #2563eb 100%);
                    border-radius: 20px; padding: 2.2rem 2rem; margin-bottom: 2rem;
                    position: relative; overflow: hidden;
                    box-shadow: 0 8px 32px rgba(37,99,235,0.18);
                }
                .settings-hero::before {
                    content: ''; position: absolute; top: -60px; right: -60px;
                    width: 220px; height: 220px;
                    background: conic-gradient(from 0deg, #f59e0b33, #2563eb33, transparent 60%);
                    border-radius: 50%; pointer-events: none;
                }
                .settings-hero-title { font-size: 1.75rem; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin: 0; }
                .settings-hero-sub   { color: rgba(255,255,255,0.6); font-size: 0.9rem; margin-top: 0.3rem; }
                .settings-hero-icon  {
                    width: 52px; height: 52px;
                    background: rgba(255,255,255,0.12); border-radius: 14px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.5rem; color: #fff;
                    border: 1px solid rgba(255,255,255,0.2);
                }

                /* Tab nav */
                .settings-tabs {
                    display: flex; gap: 0.4rem;
                    background: rgba(255,255,255,0.07); backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border: 1px solid rgba(255,255,255,0.12); border-radius: 14px;
                    padding: 0.4rem; margin-bottom: 1.75rem;
                }
                .settings-tab-btn {
                    flex: 1; display: flex; align-items: center; justify-content: center;
                    gap: 0.5rem; padding: 0.65rem 0.5rem; border: none;
                    background: transparent; border-radius: 10px;
                    font-size: 0.88rem; font-weight: 600; color: #64748b;
                    cursor: pointer; transition: all 0.22s ease; white-space: nowrap;
                }
                .settings-tab-btn.active {
                    background: #2563eb; color: #fff;
                    box-shadow: 0 4px 14px rgba(37,99,235,0.35);
                }
                .settings-tab-btn:not(.active):hover {
                    background: rgba(37,99,235,0.08); color: #2563eb;
                }

                /* Glass card */
                .s-card {
                    background: rgba(255,255,255,0.88);
                    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255,255,255,0.6); border-radius: 18px;
                    padding: 1.75rem; box-shadow: 0 4px 24px rgba(0,0,0,0.06);
                    margin-bottom: 1.25rem; transition: box-shadow 0.2s ease;
                }
                .s-card:hover { box-shadow: 0 8px 32px rgba(37,99,235,0.08); }
                .s-card-title {
                    font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
                    letter-spacing: 1px; color: #94a3b8; margin-bottom: 1.25rem;
                }

                /* Profile */
                .profile-avatar {
                    width: 64px; height: 64px;
                    background: linear-gradient(135deg, #2563eb, #1d4ed8);
                    border-radius: 50%; display: flex; align-items: center; justify-content: center;
                    font-size: 1.6rem; font-weight: 700; color: #fff; flex-shrink: 0;
                    box-shadow: 0 4px 14px rgba(37,99,235,0.3);
                }
                .profile-name  { font-size: 1.15rem; font-weight: 700; color: #1e293b; line-height: 1.3; }
                .profile-email { font-size: 0.87rem; color: #64748b; }
                .profile-badge {
                    display: inline-block; font-size: 0.72rem; font-weight: 700;
                    padding: 0.25em 0.7em; border-radius: 6px;
                    background: rgba(37,99,235,0.1); color: #2563eb;
                    letter-spacing: 0.5px; text-transform: uppercase; margin-top: 0.3rem;
                }

                /* Info grid */
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
                .info-cell {
                    background: rgba(241,245,249,0.8); border-radius: 12px;
                    padding: 0.85rem 1rem; border: 1px solid rgba(226,232,240,0.8);
                }
                .info-cell-label { font-size: 0.72rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
                .info-cell-val   { font-size: 0.95rem; font-weight: 600; color: #1e293b; margin-top: 0.2rem; word-break: break-word; }

                /* Buttons */
                .s-btn-primary {
                    background: linear-gradient(135deg, #2563eb, #1d4ed8);
                    color: #fff; border: none; border-radius: 10px;
                    padding: 0.6rem 1.4rem; font-size: 0.88rem; font-weight: 600;
                    cursor: pointer; transition: all 0.2s ease;
                    display: inline-flex; align-items: center; gap: 0.4rem;
                    box-shadow: 0 4px 12px rgba(37,99,235,0.25);
                }
                .s-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(37,99,235,0.35); }
                .s-btn-outline {
                    background: transparent; color: #475569;
                    border: 1.5px solid rgba(203,213,225,0.9); border-radius: 10px;
                    padding: 0.6rem 1.4rem; font-size: 0.88rem; font-weight: 600;
                    cursor: pointer; transition: all 0.2s ease;
                    display: inline-flex; align-items: center; gap: 0.4rem;
                }
                .s-btn-outline:hover { background: rgba(241,245,249,0.9); border-color: #94a3b8; transform: translateY(-1px); }

                /* Toggle */
                .settings-toggle-row { border-bottom: 1px solid rgba(226,232,240,0.6); }
                .settings-toggle-row:last-child { border-bottom: none; }
                .toggle-label    { font-size: 0.93rem; font-weight: 600; color: #1e293b; }
                .toggle-sublabel { font-size: 0.8rem; color: #94a3b8; margin-top: 0.15rem; }
                .toggle-track {
                    width: 48px; height: 26px; border-radius: 13px; position: relative;
                    cursor: pointer; transition: background 0.25s ease; flex-shrink: 0;
                }
                .toggle-track:focus-visible { outline: 2px solid #2563eb; outline-offset: 3px; }
                .toggle-thumb {
                    position: absolute; top: 3px; left: 3px;
                    width: 20px; height: 20px; border-radius: 50%; background: #fff;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
                    transition: transform 0.25s cubic-bezier(.4,0,.2,1);
                }
                .toggle-thumb.on { transform: translateX(22px); }

                /* Theme cards */
                .theme-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 0.75rem; }
                .theme-card {
                    border: 2px solid rgba(226,232,240,0.8); border-radius: 14px;
                    padding: 1.1rem 0.75rem; text-align: center; cursor: pointer;
                    transition: all 0.2s ease; background: rgba(248,250,252,0.6);
                }
                .theme-card.selected {
                    border-color: #2563eb; background: rgba(37,99,235,0.06);
                    box-shadow: 0 0 0 3px rgba(37,99,235,0.12);
                }
                .theme-card:hover:not(.selected) { border-color: #94a3b8; background: rgba(241,245,249,0.8); transform: translateY(-2px); }
                .theme-icon { font-size: 1.6rem; color: #475569; margin-bottom: 0.4rem; }
                .theme-card.selected .theme-icon { color: #2563eb; }
                .theme-name { font-size: 0.82rem; font-weight: 700; color: #475569; }
                .theme-card.selected .theme-name { color: #2563eb; }
                .theme-desc { font-size: 0.72rem; color: #94a3b8; margin-top: 0.15rem; line-height: 1.3; }

                /* Font pills */
                .font-options { display: flex; gap: 0.5rem; }
                .font-pill {
                    flex: 1; text-align: center; padding: 0.55rem 0.5rem; border-radius: 10px;
                    border: 1.5px solid rgba(203,213,225,0.9); font-weight: 600; cursor: pointer;
                    transition: all 0.2s ease; background: rgba(248,250,252,0.6); color: #64748b;
                }
                .font-pill.selected { background: #2563eb; color: #fff; border-color: #2563eb; box-shadow: 0 4px 12px rgba(37,99,235,0.25); }
                .font-pill:hover:not(.selected) { background: rgba(241,245,249,0.9); color: #2563eb; border-color: #93c5fd; }
                .font-pill.Small  { font-size: 0.75rem; }
                .font-pill.Medium { font-size: 0.88rem; }
                .font-pill.Large  { font-size: 1.02rem; }

                .setting-section-label {
                    font-size: 0.82rem; font-weight: 700; color: #64748b;
                    text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 0.65rem;
                }

                /* Toast */
                .save-toast {
                    position: fixed; bottom: 1.75rem; right: 1.75rem; z-index: 9999;
                    background: #10b981; color: #fff; border-radius: 12px; padding: 0.75rem 1.4rem;
                    font-weight: 700; font-size: 0.9rem;
                    display: flex; align-items: center; gap: 0.5rem;
                    box-shadow: 0 8px 24px rgba(16,185,129,0.35);
                    animation: slideUp 0.3s ease, fadeOut 0.3s 1.8s ease forwards;
                }
                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to   { transform: translateY(0);    opacity: 1; }
                }
                @keyframes fadeOut {
                    to { opacity: 0; transform: translateY(10px); }
                }

                .tab-panel { animation: tabFade 0.25s ease; }
                @keyframes tabFade {
                    from { opacity: 0; transform: translateY(8px); }
                    to   { opacity: 1; transform: translateY(0);   }
                }

                @media (max-width: 576px) {
                    .info-grid { grid-template-columns: 1fr; }
                    .theme-grid { grid-template-columns: 1fr; }
                    .settings-tab-btn span { display: none; }
                }
            `}</style>

            <div className="settings-page">

                {/* Hero Banner */}
                <div className="settings-hero mb-4">
                    <div className="d-flex align-items-center gap-3">
                        <div className="settings-hero-icon">
                            <i className="bi bi-gear-fill" />
                        </div>
                        <div>
                            <h1 className="settings-hero-title">Settings</h1>
                            <div className="settings-hero-sub">Manage your account, preferences &amp; notifications</div>
                        </div>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="settings-tabs">
                    {tabs.map(t => (
                        <button
                            key={t.id}
                            className={`settings-tab-btn ${activeTab === t.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(t.id)}
                        >
                            <i className={`bi ${t.icon}`} />
                            <span>{t.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── ACCOUNT TAB ── */}
                {activeTab === 'account' && (
                    <div className="tab-panel">
                        <div className="s-card">
                            <div className="s-card-title">Profile Overview</div>
                            <div className="d-flex align-items-center gap-3 mb-4">
                                <div className="profile-avatar">
                                    {displayName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="profile-name">{displayName}</div>
                                    <div className="profile-email">{displayEmail}</div>
                                    <div className="profile-badge">{displayRole}</div>
                                </div>
                            </div>

                            <div className="info-grid mb-4">
                                <div className="info-cell">
                                    <div className="info-cell-label">Full Name</div>
                                    <div className="info-cell-val">{displayName || '-'}</div>
                                </div>
                                <div className="info-cell">
                                    <div className="info-cell-label">Email Address</div>
                                    <div className="info-cell-val">{displayEmail}</div>
                                </div>
                                <div className="info-cell">
                                    <div className="info-cell-label">Username</div>
                                    <div className="info-cell-val">{user?.username || '-'}</div>
                                </div>
                                <div className="info-cell">
                                    <div className="info-cell-label">Role</div>
                                    <div className="info-cell-val">{displayRole}</div>
                                </div>
                            </div>

                            <div className="d-flex flex-wrap gap-2">
                                <button className="s-btn-primary" onClick={() => navigate('/profile')}>
                                    <i className="bi bi-pencil-square" />
                                    Edit Profile
                                </button>
                                <button className="s-btn-outline" onClick={() => navigate('/change_password')}>
                                    <i className="bi bi-shield-lock" />
                                    Change Password
                                </button>
                            </div>
                        </div>

                        <div className="s-card">
                            <div className="s-card-title">Account Security</div>
                            <div className="d-flex align-items-center gap-3 p-3"
                                style={{
                                    background: 'rgba(16,185,129,0.06)', borderRadius: 12,
                                    border: '1px solid rgba(16,185,129,0.15)',
                                }}>
                                <div style={{
                                    width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                                    background: 'rgba(16,185,129,0.12)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#10b981', fontSize: '1.15rem',
                                }}>
                                    <i className="bi bi-shield-check" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.93rem' }}>
                                        Account Protected
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>
                                        Your account is secured with ClgOS authentication. Use Change Password to update credentials.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── NOTIFICATIONS TAB ── */}
                {activeTab === 'notifications' && (
                    <div className="tab-panel">
                        <div className="s-card">
                            <div className="s-card-title">Notification Preferences</div>
                            <ToggleSwitch
                                label="Email Notifications"
                                subLabel="Receive important updates via email"
                                value={prefs.emailNotifs}
                                onChange={v => setPref('emailNotifs', v)}
                                accent="#2563eb"
                            />
                            <ToggleSwitch
                                label="SMS Alerts"
                                subLabel="Get urgent alerts delivered as SMS"
                                value={prefs.smsAlerts}
                                onChange={v => setPref('smsAlerts', v)}
                                accent="#f59e0b"
                            />
                            <ToggleSwitch
                                label="Event Reminders"
                                subLabel="Reminders before college events and exams"
                                value={prefs.eventReminders}
                                onChange={v => setPref('eventReminders', v)}
                                accent="#10b981"
                            />
                            <ToggleSwitch
                                label="Grade Updates"
                                subLabel="Notify when new grades are published"
                                value={prefs.gradeUpdates}
                                onChange={v => setPref('gradeUpdates', v)}
                                accent="#8b5cf6"
                            />
                        </div>

                        <div className="s-card">
                            <div className="s-card-title">Active Channels</div>
                            <div className="d-flex flex-wrap gap-2">
                                {[
                                    { key: 'emailNotifs',   label: 'Email',  icon: 'bi-envelope',       color: '#2563eb' },
                                    { key: 'smsAlerts',     label: 'SMS',    icon: 'bi-chat-dots',      color: '#f59e0b' },
                                    { key: 'eventReminders',label: 'Events', icon: 'bi-calendar-event', color: '#10b981' },
                                    { key: 'gradeUpdates',  label: 'Grades', icon: 'bi-mortarboard',    color: '#8b5cf6' },
                                ].map(ch => (
                                    <div key={ch.key}
                                        className="d-flex align-items-center gap-2 px-3 py-2"
                                        style={{
                                            borderRadius: 10,
                                            background: prefs[ch.key] ? `${ch.color}14` : 'rgba(241,245,249,0.8)',
                                            border: `1.5px solid ${prefs[ch.key] ? ch.color + '33' : 'rgba(203,213,225,0.8)'}`,
                                            transition: 'all 0.2s',
                                        }}>
                                        <i className={`bi ${ch.icon}`}
                                            style={{ color: prefs[ch.key] ? ch.color : '#94a3b8', fontSize: '0.9rem' }} />
                                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: prefs[ch.key] ? ch.color : '#94a3b8' }}>
                                            {ch.label}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 600, color: prefs[ch.key] ? ch.color : '#cbd5e1' }}>
                                            {prefs[ch.key] ? 'ON' : 'OFF'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="d-flex justify-content-end">
                            <button className="s-btn-primary" onClick={handleSave}>
                                <i className="bi bi-check2-circle" />
                                Save Preferences
                            </button>
                        </div>
                    </div>
                )}

                {/* ── APPEARANCE TAB ── */}
                {activeTab === 'appearance' && (
                    <div className="tab-panel">

                        <div className="s-card">
                            <div className="s-card-title">Theme</div>
                            <div className="theme-grid">
                                {themeOptions.map(t => (
                                    <div
                                        key={t.key}
                                        className={`theme-card ${prefs.theme === t.key ? 'selected' : ''}`}
                                        onClick={() => setPref('theme', t.key)}
                                    >
                                        <div className="theme-icon"><i className={`bi ${t.icon}`} /></div>
                                        <div className="theme-name">{t.key}</div>
                                        <div className="theme-desc">{t.desc}</div>
                                        {prefs.theme === t.key && (
                                            <div className="mt-2">
                                                <i className="bi bi-check-circle-fill" style={{ color: '#2563eb', fontSize: '0.85rem' }} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="s-card">
                            <div className="s-card-title">Font Size</div>
                            <div className="setting-section-label">Interface Text Size</div>
                            <div className="font-options">
                                {fontOptions.map(f => (
                                    <button
                                        key={f}
                                        className={`font-pill ${f} ${prefs.fontSize === f ? 'selected' : ''}`}
                                        onClick={() => setPref('fontSize', f)}
                                    >
                                        <i className={`bi ${f === 'Large' ? 'bi-type-h1' : 'bi-type'} me-1`} />
                                        {f}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-3 px-3 py-2"
                                style={{ background: 'rgba(241,245,249,0.8)', borderRadius: 10, border: '1px solid rgba(226,232,240,0.8)' }}>
                                <span style={{
                                    fontSize: prefs.fontSize === 'Small' ? '0.78rem' : prefs.fontSize === 'Large' ? '1.05rem' : '0.9rem',
                                    color: '#475569', fontWeight: 500,
                                }}>
                                    Preview: The quick brown fox jumps over the lazy dog.
                                </span>
                            </div>
                        </div>

                        <div className="s-card">
                            <div className="s-card-title">Layout</div>
                            <ToggleSwitch
                                label="Show Sidebar"
                                subLabel="Keep the navigation sidebar visible by default"
                                value={prefs.showSidebar}
                                onChange={v => setPref('showSidebar', v)}
                                accent="#2563eb"
                            />
                            <div className="mt-3 p-3 d-flex align-items-center gap-2"
                                style={{
                                    background: 'rgba(241,245,249,0.6)', borderRadius: 10,
                                    border: '1px solid rgba(226,232,240,0.8)',
                                    fontSize: '0.8rem', color: '#64748b',
                                }}>
                                <i className="bi bi-info-circle" style={{ color: '#2563eb' }} />
                                Layout changes will apply on the next page load.
                            </div>
                        </div>

                        <div className="d-flex justify-content-end">
                            <button className="s-btn-primary" onClick={handleSave}>
                                <i className="bi bi-check2-circle" />
                                Save Appearance
                            </button>
                        </div>
                    </div>
                )}

            </div>

            {/* Save Toast */}
            {saved && (
                <div className="save-toast">
                    <i className="bi bi-check-circle-fill" />
                    Settings saved!
                </div>
            )}
        </div>
    );
}
