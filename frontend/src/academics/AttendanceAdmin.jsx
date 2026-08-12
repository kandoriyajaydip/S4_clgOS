import React, { useState } from 'react';
import axiosInstance from '../axiosInstance';

export default function AttendanceAdmin() {
    const [currentSY, setCurrentSY] = useState(null);
    const [currentDiv, setCurrentDiv] = useState(null);
    const [divisions, setDivisions] = useState([]);
    const [students, setStudents] = useState([]);

    // UI Loaders & Form Data
    const [loadingDivs, setLoadingDivs] = useState(false);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState('');
    const [currentMode, setCurrentMode] = useState('present'); // 'present' or 'absent'
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLec, setSelectedLec] = useState('');
    const [selectedSub, setSelectedSub] = useState('');

    const handleSYSelect = (sy) => {
        setCurrentSY(sy);
        setCurrentDiv(null);
        setStudents([]);
        setLoadingDivs(true);
        axiosInstance.get(`/api/academics/attendance/divisions/${sy}/`)
            .then(res => {
                if (res.data && res.data.status === 'success') {
                    setDivisions(res.data.divisions || []);
                }
            })
            .catch(err => console.error("Error loading divisions:", err))
            .finally(() => setLoadingDivs(false));
    };

    const handleDivSelect = (div) => {
        setCurrentDiv(div);
        loadStudents(currentSY, div, selectedLec);
    };

    const handleLecChange = (e) => {
        const val = e.target.value;
        setSelectedLec(val);
        if (currentSY && currentDiv) {
            loadStudents(currentSY, currentDiv, val);
        }
    };

    const loadStudents = (sy, div, lectureParam) => {
        setLoadingStudents(true);
        let url = `/api/academics/attendance/students/${sy}/${div}/`;
        if (lectureParam) url += `?lecture=${lectureParam}`;

        axiosInstance.get(url)
            .then(res => {
                if (res.data && res.data.status === 'success') {
                    const normalized = (res.data.students || []).map(st => ({
                        ...st,
                        status: st.status === true ? '1' : st.status === false ? '0' : '-1'
                    }));
                    setStudents(normalized);
                }
            })
            .catch(err => console.error("Error fetching students:", err))
            .finally(() => setLoadingStudents(false));
    };

    const toggleStudentNode = (idx) => {
        const updated = [...students];
        const cs = updated[idx].status;
        if (currentMode === 'present') {
            updated[idx].status = cs === '1' ? '0' : '1';
        } else {
            updated[idx].status = cs === '0' ? '1' : '0';
        }
        setStudents(updated);
    };

    const handleMassMark = (statusVal) => {
        const updated = students.map(st => ({ ...st, status: statusVal }));
        setStudents(updated);
    };

    const handleSave = () => {
        if (!selectedLec || !selectedSub) {
            alert("Please select a precise Lecture Number and Subject using the dropdown menus first.");
            return;
        }

        const payloadRecords = students
            .filter(st => st.status === '1' || st.status === '0')
            .map(st => ({ enrollment: st.enrollment, status: st.status === '1' }));

        setSaving(true);
        axiosInstance.post('/api/academics/attendance/save/', {
            sy: currentSY,
            division: currentDiv,
            lecture_number: selectedLec,
            subject: selectedSub,
            faculty: "Manual Control", // Extracted dynamically if natively bonded
            records: payloadRecords
        })
            .then(() => {
                setSaveStatus("Saved!");
                setTimeout(() => { setSaveStatus(""); setSaving(false); }, 2000);
            })
            .catch(err => {
                alert('Error saving physical block matrix. Check logs.');
                setSaving(false);
            });
    };

    const filteredStudents = students.filter(st => {
        const term = searchTerm.trim().toLowerCase();
        return (st.name || "").toLowerCase().includes(term) || (st.roll || "").toLowerCase().includes(term);
    });

    const countPresent = students.filter(s => s.status === '1').length;
    const countAbsent = students.filter(s => s.status === '0').length;

    return (
        <div className="container-fluid p-4">
            {/* Advanced Header & Action Map */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold text-dark mb-1">
                        <i className="bi bi-clipboard-check text-primary me-2"></i>Live Attendance Tracker
                    </h4>
                    <p className="text-muted small mb-0">Record and synchronize daily presence universally.</p>
                </div>
                <div className={`d-flex align-items-center gap-2 ${students.length > 0 ? '' : 'd-none'}`}>
                    <select className="form-select form-select-sm rounded-pill fw-bold border-primary text-primary shadow-sm"
                        value={selectedLec} onChange={handleLecChange} style={{ width: "auto" }}>
                        <option value="" disabled>Select Lec</option>
                        <option value="1">Lecture 1</option>
                        <option value="2">Lecture 2</option>
                        <option value="3">Lecture 3</option>
                        <option value="4">Lecture 4</option>
                        <option value="5">Lecture 5</option>
                    </select>
                    <select className="form-select form-select-sm rounded-pill fw-bold border-primary text-primary shadow-sm"
                        value={selectedSub} onChange={(e) => setSelectedSub(e.target.value)} style={{ width: "auto" }}>
                        <option value="" disabled>Select Subject</option>
                        <option value="DM">DM</option>
                        <option value="TOC">TOC</option>
                        <option value="Python-II">Python-II</option>
                        <option value="FSD-II">FSD-II</option>
                        <option value="COA">COA</option>
                    </select>
                </div>
            </div>

            {/* Matrix Vector SY Selector */}
            <div className="card border-0 shadow-sm rounded-4 mb-3">
                <div className="card-body p-3">
                    <h6 className="fw-bold text-muted small text-uppercase mb-3">Select Academic Year</h6>
                    <div className="d-flex flex-wrap gap-2">
                        {['SY-1', 'SY-2', 'SY-3', 'SY-4'].map(sy => (
                            <button key={sy} onClick={() => handleSYSelect(sy)}
                                className={`btn px-4 rounded-pill fw-bold ${currentSY === sy ? 'btn-primary active' : 'btn-outline-primary'}`}>
                                {sy}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Division Container Engine */}
            {(currentSY || loadingDivs) && (
                <div className="card border-0 shadow-sm rounded-4 mb-4">
                    <div className="card-body p-3">
                        <h6 className="fw-bold text-muted small text-uppercase mb-3">Select Division</h6>
                        {loadingDivs ? (
                            <div><div className="spinner-border text-primary spinner-border-sm" role="status"></div><span className="ms-2 text-muted small">Loading divisions...</span></div>
                        ) : divisions.length === 0 ? (
                            <span className="text-muted small">No divisions initialized yet.</span>
                        ) : (
                            <div className="d-flex overflow-auto gap-2 pb-2" style={{ whiteSpace: "nowrap" }}>
                                {divisions.map(div => (
                                    <button key={div} onClick={() => handleDivSelect(div)}
                                        className={`btn px-4 rounded-pill fw-bold ${currentDiv === div ? 'btn-secondary text-white active' : 'btn-outline-secondary'}`}>
                                        {div}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Tracker Matrix Framework Grid */}
            {currentDiv && (
                <div className="card border-0 shadow-sm rounded-4 mb-5">
                    {/* Toolbar Layer */}
                    <div className="card-header bg-white border-bottom p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div className="d-flex align-items-center flex-grow-1" style={{ maxWidth: "300px" }}>
                            <div className="input-group">
                                <span className="input-group-text bg-light border-end-0 rounded-start-pill text-muted">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input type="text" className="form-control border-start-0 rounded-end-pill bg-light"
                                    placeholder="Search by Roll/Name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                            </div>
                        </div>

                        {/* Modality Vector Configs */}
                        <div className="btn-group shadow-sm rounded-pill" role="group">
                            <input type="radio" className="btn-check" id="modePresent" checked={currentMode === 'present'} onChange={() => setCurrentMode('present')} />
                            <label className={`btn px-4 fw-bold ${currentMode === 'present' ? 'btn-outline-primary active text-dark' : 'btn-outline-primary'}`} htmlFor="modePresent"><i className="bi bi-check-circle me-1"></i> Mode: Present</label>

                            <input type="radio" className="btn-check" id="modeAbsent" checked={currentMode === 'absent'} onChange={() => setCurrentMode('absent')} />
                            <label className={`btn px-4 fw-bold ${currentMode === 'absent' ? 'btn-outline-danger active text-dark' : 'btn-outline-danger'}`} htmlFor="modeAbsent"><i className="bi bi-x-circle me-1"></i> Mode: Absent</label>
                        </div>

                        <div className="btn-group shadow-sm rounded-pill" role="group">
                            <button className="btn btn-primary fw-bold px-3" onClick={() => handleMassMark('1')}><i className="bi bi-check-all me-1"></i> All Present</button>
                            <button className="btn btn-danger fw-bold px-3" onClick={() => handleMassMark('0')}><i className="bi bi-x me-1"></i> All Absent</button>
                        </div>
                    </div>

                    {/* Rendering Engine Payload Mapper */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light text-muted small">
                                <tr>
                                    <th className="ps-4">ROLL</th>
                                    <th>ENROLLMENT NUMBER</th>
                                    <th>STUDENT NAME</th>
                                    <th className="text-end pe-5">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loadingStudents ? (
                                    <tr><td colSpan="4" className="text-center py-5"><div className="spinner-border text-primary spinner-border" role="status"></div></td></tr>
                                ) : students.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-5 text-muted">No students currently registered across this physical division node.</td></tr>
                                ) : filteredStudents.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-5 text-muted">No students parsed matching `{searchTerm}`</td></tr>
                                ) : (
                                    filteredStudents.map((st, i) => (
                                        <tr key={i} style={{ cursor: "pointer" }} onClick={() => toggleStudentNode(students.findIndex(s => s.enrollment === st.enrollment))}>
                                            <td className="ps-4 fw-bold text-dark">{st.roll || '-'}</td>
                                            <td className="text-muted"><i className="bi bi-person-badge me-2 text-secondary"></i>{st.enrollment}</td>
                                            <td className="fw-bold text-dark">{st.name}</td>
                                            <td className="text-end pe-5">
                                                {st.status === '1' ? (
                                                    <span className="badge bg-success px-3 py-2 fs-6 rounded-pill shadow-sm"><i className="bi bi-check2"></i> Present</span>
                                                ) : st.status === '0' ? (
                                                    <span className="badge bg-danger px-3 py-2 fs-6 rounded-pill shadow-sm"><i className="bi bi-x-lg"></i> Absent</span>
                                                ) : (
                                                    <span className="badge bg-light text-muted border px-3 py-2 fs-6 rounded-pill"><i className="bi bi-dash"></i></span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Persistent Secure State Injection Footer Layer */}
            {currentDiv && (
                <div className="position-fixed bottom-0 start-0 w-100 bg-white border-top shadow-lg p-3 d-flex align-items-center justify-content-end"
                    style={{ zIndex: 1050 }}>
                    <div className="me-4 text-muted small">
                        <span className="fw-bold text-dark">{countPresent}</span> Present
                        &nbsp;&bull;&nbsp;
                        <span className="fw-bold text-dark">{countAbsent}</span> Absent
                    </div>
                    <button className={`btn ${saveStatus ? 'btn-dark' : 'btn-success'} fw-bold px-5 rounded-pill shadow-sm`}
                        onClick={handleSave} disabled={saving || !!saveStatus}>
                        {saveStatus ? (
                            <><i className="bi bi-check-circle-fill me-2"></i>{saveStatus}</>
                        ) : saving ? (
                            <><div className="spinner-border spinner-border-sm me-2" role="status"></div>Saving...</>
                        ) : (
                            <><i className="bi bi-cloud-arrow-up-fill me-2"></i>Save Attendance</>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
