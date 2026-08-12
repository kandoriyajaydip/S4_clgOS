import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';
import { Link } from 'react-router-dom';

export default function AdminProjectDashboard() {
    const [data, setData] = useState([]);
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDashboard = () => {
        setLoading(true);
        axiosInstance.get('/api/projects/admin-dashboard/')
            .then(res => {
                setData(res.data.data || []);
                setConfig(res.data.config || null);
            })
            .catch(err => setError(err.response?.data?.error || "Fatal Admin Execution Error"))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleDeleteConfig = (configId) => {
        if (!window.confirm('WARNING: This will completely shatter all active Project Configurations and release structural locks natively. Proceed?')) return;
        axiosInstance.post(`/api/projects/admin-delete-config/${configId}/`)
            .then(res => {
                alert(res.data.message);
                fetchDashboard();
            })
            .catch(err => alert(err.response?.data?.error || 'Failed to shatter config!'));
    };

    const handleDisbandGroup = (groupId, groupIdx) => {
        if (!window.confirm(`Strictly shatter Group ${groupIdx} forcibly detaching all bindings?`)) return;
        axiosInstance.post(`/api/projects/admin-remove-group/${groupId}/`)
            .then(res => {
                alert(res.data.message);
                fetchDashboard();
            })
            .catch(err => alert(err.response?.data?.error || 'Failed to disband Group!'));
    };

    const handleBlastOrphans = (division) => {
        if (!window.confirm(`Deploy localized warning blasts strictly to orphaned IDs inside ${division}?`)) return;
        axiosInstance.post(`/api/projects/admin-alert-orphans/${division}/`)
            .then(res => {
                alert(res.data.message);
            })
            .catch(err => alert(err.response?.data?.error || 'Failed to blast orphans!'));
    };

    if (error) return <div className="p-5 text-center text-danger fw-bold fs-4">{error}</div>;
    if (loading) return <div className="p-5 text-center"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container py-4 animate__animated animate__fadeIn">
            {/* Header Area exactly mimicking HTML template */}
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <h4 className="fw-bold mb-0 text-dark">
                    <i className="bi bi-hdd-network-fill text-primary me-2"></i> Global Division Tracking
                </h4>
                <div className="d-flex align-items-center gap-2">
                    {config && config.id && (
                        <button type="button" className="btn btn-outline-danger btn-sm rounded-pill fw-medium px-4 m-0"
                            onClick={() => handleDeleteConfig(config.id)}>
                            <i className="bi bi-trash-fill me-1"></i> Purge Config
                        </button>
                    )}
                    <Link to="/admin/projects/configure" className="btn btn-primary btn-sm rounded-pill fw-medium px-4 shadow-sm">
                        <i className="bi bi-sliders me-1"></i> Initialize Bounds
                    </Link>
                </div>
            </div>

            <div className="accordion shadow-sm rounded-4 border-0" id="syAccordion">
                {data.length > 0 ? (
                    data.map((syData, syIdx) => {
                        const sySlug = syData.semester.replace(/\s+/g, '-').toLowerCase();

                        return (
                            <div className="accordion-item border-0 border-bottom" key={syIdx}>
                                <h2 className="accordion-header" id={`syHeading_${sySlug}`}>
                                    <button className={`accordion-button ${syIdx !== 0 ? 'collapsed' : ''} fw-bold fs-5 text-dark`}
                                        type="button" data-bs-toggle="collapse" data-bs-target={`#syCollapse_${sySlug}`}>
                                        <i className="bi bi-layers-fill text-primary me-2"></i>
                                        <span>{syData.semester.toUpperCase()}</span>
                                        <span className="ms-1">Academic Year</span>
                                    </button>
                                </h2>
                                <div id={`syCollapse_${sySlug}`} className={`accordion-collapse collapse ${syIdx === 0 ? 'show' : ''}`} data-bs-parent="#syAccordion">
                                    <div className="accordion-body bg-light">

                                        <div className="accordion" id={`divAccordion_${sySlug}`}>
                                            {syData.divisions.map((stat, statIdx) => {
                                                const divSlug = stat.division.replace(/\s+/g, '-').toLowerCase();

                                                return (
                                                    <div className="accordion-item mb-3 border border-secondary border-opacity-25 rounded-3 shadow-sm overflow-hidden" key={statIdx}>
                                                        <h2 className="accordion-header" id={`divHeading_${sySlug}_${divSlug}`}>
                                                            <button className="accordion-button collapsed px-4 py-3" type="button"
                                                                data-bs-toggle="collapse" data-bs-target={`#divCollapse_${sySlug}_${divSlug}`}>
                                                                <div className="d-flex justify-content-between align-items-center w-100 pe-3">
                                                                    <div className="fw-bold fs-6 text-dark d-flex align-items-center">
                                                                        <span className="badge bg-primary rounded-circle p-2 me-2 shadow-sm d-inline-flex align-items-center justify-content-center"
                                                                            style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}>
                                                                            <span>{stat.division.slice(0, 1)}</span>
                                                                        </span>
                                                                        <span>Division</span>
                                                                        <span className="ms-1">{stat.division}</span>
                                                                    </div>
                                                                    <div>
                                                                        {stat.remaining > 0 ? (
                                                                            <span className="badge bg-warning text-dark rounded-pill px-3 py-1 border border-warning-subtle shadow-sm">
                                                                                <span>{stat.remaining}</span>
                                                                                <span className="ms-1">Remaining Students</span>
                                                                            </span>
                                                                        ) : (
                                                                            <span className="badge bg-success rounded-pill px-3 py-1 shadow-sm">100% Saturation</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </button>
                                                        </h2>
                                                        <div id={`divCollapse_${sySlug}_${divSlug}`} className="accordion-collapse collapse"
                                                            data-bs-parent={`#divAccordion_${sySlug}`}>
                                                            <div className="accordion-body p-0">

                                                                <div className="table-responsive" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                                                    <table className="table table-hover table-borderless align-middle mb-0 bg-white">
                                                                        <thead className="table-light sticky-top shadow-sm" style={{ zIndex: 1 }}>
                                                                            <tr>
                                                                                <th className="ps-4">Group ID</th>
                                                                                <th>Project Definition</th>
                                                                                <th>Bound Identities</th>
                                                                                <th>Diversity Flags</th>
                                                                                <th className="text-end pe-4">System Actions</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {stat.groups && stat.groups.length > 0 ? (
                                                                                stat.groups.map((grp, grpIdx) => (
                                                                                    <tr key={grpIdx}>
                                                                                        <td className="ps-4 align-top pt-3">
                                                                                            <span className="fw-bold text-secondary fs-6">
                                                                                                Grp-<span>{grp.group_number}</span>
                                                                                            </span><br />
                                                                                            <small className="text-muted">
                                                                                                <i className="bi bi-clock me-1"></i>
                                                                                                <span>{grp.created_at}</span>
                                                                                            </small>
                                                                                        </td>
                                                                                        <td className="align-top pt-3">
                                                                                            <span className="fw-bold text-dark d-block text-wrap" style={{ maxWidth: '200px' }}>
                                                                                                <span>{grp.title.toUpperCase()}</span>
                                                                                            </span>
                                                                                            <span className="badge bg-light text-primary border border-primary mt-2 shadow-sm rounded-pill px-3">
                                                                                                <span>{grp.project_type}</span>
                                                                                            </span>
                                                                                        </td>
                                                                                        <td className="pt-3">
                                                                                            <div className="d-flex flex-column gap-2 mb-2">
                                                                                                {grp.members.map((member, memIdx) => (
                                                                                                    <div key={memIdx} className="bg-light p-2 rounded d-flex align-items-center shadow-sm"
                                                                                                        style={{ maxWidth: '280px' }}>
                                                                                                        <i className="bi bi-check-circle-fill text-success fs-6 me-2"></i>
                                                                                                        <div>
                                                                                                            <div className="fw-semibold text-dark lh-1" style={{ fontSize: '0.85rem' }}>
                                                                                                                <span>{member.student_name}</span>
                                                                                                            </div>
                                                                                                            <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                                                                                                <span>{member.enrollment_number}</span>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                ))}
                                                                                            </div>
                                                                                        </td>
                                                                                        <td className="align-top pt-3">
                                                                                            <div className="d-flex gap-2">
                                                                                                {grp.is_gender_diverse && (
                                                                                                    <div className="badge bg-success bg-opacity-10 text-success border border-success px-2 py-1" title="Gender Diversity Authenticated">
                                                                                                        <i className="bi bi-gender-ambiguous me-1"></i> Gender
                                                                                                    </div>
                                                                                                )}
                                                                                                {grp.is_region_diverse && (
                                                                                                    <div className="badge bg-primary bg-opacity-10 text-primary border border-primary px-2 py-1" title="Region Diversity Authenticated">
                                                                                                        <i className="bi bi-globe-americas me-1"></i> Geography
                                                                                                    </div>
                                                                                                )}
                                                                                                {!grp.is_gender_diverse && !grp.is_region_diverse && (
                                                                                                    <div className="badge bg-light text-muted border px-2 py-1">Standard Matrix</div>
                                                                                                )}
                                                                                            </div>
                                                                                        </td>
                                                                                        <td className="text-end pe-4 align-top pt-3">
                                                                                            <button type="button" className="btn btn-sm btn-outline-danger shadow-sm px-3 rounded-pill"
                                                                                                title="Disband Matrix completely"
                                                                                                onClick={() => handleDisbandGroup(grp.id, grp.group_number)}>
                                                                                                <i className="bi bi-trash3-fill me-1"></i> Disband
                                                                                            </button>
                                                                                        </td>
                                                                                    </tr>
                                                                                ))
                                                                            ) : (
                                                                                <tr>
                                                                                    <td colSpan="5" className="text-center py-5 bg-light">
                                                                                        <i className="bi bi-hdd-network text-muted opacity-25" style={{ fontSize: '3rem' }}></i>
                                                                                        <p className="text-muted mt-3 mb-0 fs-5 fw-medium">No physical matrices actively linked yet.</p>
                                                                                    </td>
                                                                                </tr>
                                                                            )}
                                                                        </tbody>
                                                                    </table>
                                                                </div>

                                                                {stat.orphaned_students && stat.orphaned_students.length > 0 && (
                                                                    <div className="bg-warning bg-opacity-10 border-top p-4">
                                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                                            <h6 className="fw-bold text-dark mb-0"><i className="bi bi-exclamation-triangle-fill text-warning me-2 fs-5"></i>Remaining Students (Awaiting Submission)</h6>
                                                                            <button type="button" className="btn btn-sm btn-warning fw-bold shadow-sm rounded-pill px-4 text-dark m-0"
                                                                                onClick={() => handleBlastOrphans(stat.division)}>
                                                                                <i className="bi bi-send-fill me-1"></i> Blast Warnings
                                                                            </button>
                                                                        </div>
                                                                        <div className="d-flex flex-wrap gap-2">
                                                                            {stat.orphaned_students.map((orphan, ox) => (
                                                                                <div key={ox} className="badge border border-warning text-dark bg-white shadow-sm px-3 py-2 rounded-pill d-flex align-items-center">
                                                                                    <i className="bi bi-person-fill text-secondary me-2"></i>
                                                                                    <span>{orphan.enrollment_number}</span>
                                                                                    <span className="opacity-75 ms-2 fw-medium border-start ps-2">
                                                                                        <span>{orphan.student_name.substring(0, 15)}{orphan.student_name.length > 15 ? '...' : ''}</span>
                                                                                    </span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                <div className="card-footer bg-white border-top py-3 px-4">
                                                                    <div className="d-flex justify-content-between align-items-center w-100">
                                                                        <span className="text-muted fw-semibold">
                                                                            <i className="bi bi-calculator me-2"></i>
                                                                            <span>{stat.assigned}</span>
                                                                            <span className="ms-1">Bound /</span>
                                                                            <span className="mx-1">{stat.total_students}</span>
                                                                            <span>Global Capacity</span>
                                                                        </span>
                                                                    </div>
                                                                </div>

                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-5 bg-white rounded-4 border">
                        <i className="bi bi-shield-x text-muted opacity-25" style={{ fontSize: '4rem' }}></i>
                        <h5 className="mt-3 text-secondary">No Divisions Detected</h5>
                        <p className="text-muted small">No global student identities exist inside the matrices.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
