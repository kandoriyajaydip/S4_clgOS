document.addEventListener('DOMContentLoaded', function () {

    // ----------------------------------------------------
    // 1. Administration Engine (attendance_admin.html)
    // ----------------------------------------------------
    const syBtns = document.querySelectorAll('.btn-sy');
    if (syBtns.length > 0) {
        let currentSY = null;
        let currentDiv = null;
        let currentLecture = {};
        let currentMode = 'present'; // 'present' or 'absent'

        const divCard = document.getElementById('divContainerCard');
        const divContainer = document.getElementById('divContainer');
        const gridCard = document.getElementById('attendanceGridCard');
        const tbody = document.getElementById('studentBody');
        const activeLecCard = document.getElementById('activeLectureCard');
        const saveBar = document.getElementById('saveBar');
        const searchInput = document.getElementById('searchStudent');

        // Fetch securely embedded CSRF token natively from meta headers
        const metaCsrf = document.querySelector('meta[name="csrf-token"]');
        const csrfTokenStr = metaCsrf ? metaCsrf.getAttribute('content') : '';

        // SY Selection
        syBtns.forEach(btn => btn.addEventListener('click', function () {
            syBtns.forEach(b => { b.classList.remove('active', 'btn-primary'); b.classList.add('btn-outline-primary'); });
            this.classList.add('active', 'btn-primary');
            this.classList.remove('btn-outline-primary');
            currentSY = this.dataset.sy;

            // Hide grid
            gridCard.classList.add('d-none');
            saveBar.classList.remove('d-flex');
            saveBar.classList.add('d-none');
            activeLecCard.classList.remove('d-flex');
            activeLecCard.classList.add('d-none');

            loadDivisions(currentSY);
        }));

        function loadDivisions(sy) {
            divContainer.innerHTML = '<div class="spinner-border text-primary spinner-border-sm" role="status"></div><span class="ms-2 text-muted small">Loading divisions...</span>';
            divCard.classList.remove('d-none');

            fetch(`/academics/api/attendance/divisions/${sy}/`)
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') {
                        divContainer.innerHTML = '';
                        if (data.divisions.length === 0) {
                            divContainer.innerHTML = '<span class="text-muted small">No divisions found for this year.</span>';
                            return;
                        }
                        data.divisions.forEach(div => {
                            let btn = document.createElement('button');
                            btn.className = 'btn btn-outline-secondary px-4 rounded-pill fw-bold btn-div';
                            btn.textContent = div;
                            btn.dataset.div = div;
                            btn.addEventListener('click', function () {
                                document.querySelectorAll('.btn-div').forEach(b => { b.classList.remove('active', 'btn-secondary', 'text-white'); b.classList.add('btn-outline-secondary'); });
                                this.classList.add('active', 'btn-secondary', 'text-white');
                                this.classList.remove('btn-outline-secondary');
                                currentDiv = this.dataset.div;
                                loadStudents(currentSY, currentDiv);
                            });
                            divContainer.appendChild(btn);
                        });
                    }
                });
        }

        const dropdownLecNum = document.getElementById('dropdownLecNum');
        if (dropdownLecNum) {
            dropdownLecNum.addEventListener('change', function () {
                if (currentSY && currentDiv) {
                    loadStudents(currentSY, currentDiv);
                }
            });
        }

        function loadStudents(sy, div) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center py-5"><div class="spinner-border text-primary spinner-border" role="status"></div></td></tr>';
            gridCard.classList.remove('d-none');
            saveBar.classList.add('d-flex');
            saveBar.classList.remove('d-none');

            let selectedLec = document.getElementById('dropdownLecNum').value;
            let url = `/academics/api/attendance/students/${sy}/${div}/`;
            if (selectedLec) {
                url += `?lecture=${selectedLec}`;
            }

            fetch(url)
                .then(res => res.json())
                .then(data => {
                    tbody.innerHTML = '';
                    if (data.status === 'success') {
                        currentLecture = data.lecture;

                        activeLecCard.classList.remove('d-none');
                        activeLecCard.classList.add('d-flex');

                        if (data.students.length === 0) {
                            tbody.innerHTML = '<tr><td colspan="4" class="text-center py-5 text-muted">No students registered in this division.</td></tr>';
                            return;
                        }

                        data.students.forEach(st => {
                            let tr = document.createElement('tr');
                            tr.className = 'student-row';
                            tr.style.cursor = 'pointer';
                            tr.dataset.enrollment = st.enrollment;
                            tr.dataset.name = st.name.toLowerCase();
                            tr.dataset.roll = (st.roll || "").toLowerCase();

                            let statHtml = '<span class="badge bg-light text-muted border px-3 py-2 fs-6 rounded-pill stat-badge"><i class="bi bi-dash"></i></span>';
                            if (st.status === true) {
                                tr.dataset.status = '1';
                                statHtml = '<span class="badge bg-success px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm"><i class="bi bi-check2"></i> Present</span>';
                            } else if (st.status === false) {
                                tr.dataset.status = '0';
                                statHtml = '<span class="badge bg-danger px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm"><i class="bi bi-x-lg"></i> Absent</span>';
                            } else {
                                tr.dataset.status = '-1';
                            }

                            tr.innerHTML = `
                            <td class="ps-4 fw-bold text-dark">${st.roll || '-'}</td>
                            <td class="text-muted"><i class="bi bi-person-badge me-2 text-secondary"></i>${st.enrollment}</td>
                            <td class="fw-bold text-dark">${st.name}</td>
                            <td class="text-end pe-5 stat-cell">${statHtml}</td>
                        `;

                            tr.addEventListener('click', function () {
                                toggleStudentNode(this);
                            });
                            tbody.appendChild(tr);
                        });
                        updateCounts();
                    }
                });
        }

        document.querySelectorAll('.mode-btn').forEach(node => {
            node.addEventListener('change', function () {
                currentMode = this.id === 'modePresent' ? 'present' : 'absent';
            });
        });

        function toggleStudentNode(row) {
            let cs = row.dataset.status;
            let badge = row.querySelector('.stat-badge');

            if (currentMode === 'present') {
                if (cs === '1') {
                    row.dataset.status = '0';
                    badge.className = 'badge bg-danger px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-x-lg"></i> Absent';
                } else {
                    row.dataset.status = '1';
                    badge.className = 'badge bg-success px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-check2"></i> Present';
                }
            } else {
                if (cs === '0') {
                    row.dataset.status = '1';
                    badge.className = 'badge bg-success px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-check2"></i> Present';
                } else {
                    row.dataset.status = '0';
                    badge.className = 'badge bg-danger px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-x-lg"></i> Absent';
                }
            }
            updateCounts();
        }

        const btnMarkAllPresent = document.getElementById('btnMarkAllPresent');
        if (btnMarkAllPresent) {
            btnMarkAllPresent.addEventListener('click', function () {
                document.querySelectorAll('.student-row').forEach(row => {
                    row.dataset.status = '1';
                    let badge = row.querySelector('.stat-badge');
                    badge.className = 'badge bg-success px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-check2"></i> Present';
                });
                updateCounts();
            });
        }

        const btnMarkAllAbsent = document.getElementById('btnMarkAllAbsent');
        if (btnMarkAllAbsent) {
            btnMarkAllAbsent.addEventListener('click', function () {
                document.querySelectorAll('.student-row').forEach(row => {
                    row.dataset.status = '0';
                    let badge = row.querySelector('.stat-badge');
                    badge.className = 'badge bg-danger px-3 py-2 fs-6 rounded-pill stat-badge shadow-sm';
                    badge.innerHTML = '<i class="bi bi-x-lg"></i> Absent';
                });
                updateCounts();
            });
        }

        function updateCounts() {
            let p = 0, a = 0;
            document.querySelectorAll('.student-row').forEach(row => {
                if (row.dataset.status === '1') p++;
                else if (row.dataset.status === '0') a++;
            });
            document.getElementById('countPresent').textContent = p;
            document.getElementById('countAbsent').textContent = a;
        }

        if (searchInput) {
            searchInput.addEventListener('input', function () {
                let term = this.value.toLowerCase().trim();
                document.querySelectorAll('.student-row').forEach(row => {
                    if (row.dataset.name.includes(term) || row.dataset.roll.includes(term)) row.classList.remove('d-none');
                    else row.classList.add('d-none');
                });
            });
        }

        const btnSaveAttendance = document.getElementById('btnSaveAttendance');
        if (btnSaveAttendance) {
            btnSaveAttendance.addEventListener('click', function () {
                let selectedLec = document.getElementById('dropdownLecNum').value;
                let selectedSub = document.getElementById('dropdownSubject').value;

                if (!selectedLec || !selectedSub) {
                    alert("Please select a precise Lecture Number and Subject using the dropdown menus first.");
                    return;
                }

                let records = [];
                document.querySelectorAll('.student-row').forEach(row => {
                    let s = row.dataset.status;
                    if (s === '1' || s === '0') {
                        records.push({
                            enrollment: row.dataset.enrollment,
                            status: s === '1'
                        });
                    }
                });

                let originalText = this.innerHTML;
                this.innerHTML = '<div class="spinner-border spinner-border-sm me-2" role="status"></div>Saving...';
                this.disabled = true;

                fetch('/academics/api/attendance/save/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': csrfTokenStr
                    },
                    body: JSON.stringify({
                        sy: currentSY,
                        division: currentDiv,
                        lecture_number: selectedLec,
                        subject: selectedSub,
                        faculty: "Manual Control",
                        records: records
                    })
                }).then(res => res.json()).then(data => {
                    this.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Saved!';
                    this.classList.remove('btn-success');
                    this.classList.add('btn-dark');
                    setTimeout(() => {
                        this.innerHTML = originalText;
                        this.classList.add('btn-success');
                        this.classList.remove('btn-dark');
                        this.disabled = false;
                    }, 2000);
                }).catch(err => {
                    alert('Error saving data');
                    this.innerHTML = originalText;
                    this.disabled = false;
                });
            });
        }
    }


    // ----------------------------------------------------
    // 2. Student Analytics Engine (attendance_student.html)
    // ----------------------------------------------------
    const payloadNode = document.getElementById('historyData');
    if (payloadNode) {
        const historyPayload = JSON.parse(payloadNode.textContent || "[]");

        // Group records by distinct date
        const dateMap = {};
        historyPayload.forEach(r => {
            let isPresent = r.status;
            if (!dateMap[r.date]) {
                dateMap[r.date] = { count: 0, presence: 0 };
            }
            dateMap[r.date].count++;
            if (isPresent) dateMap[r.date].presence++;
        });

        const root = document.getElementById('calendarRoot');
        if (root) {
            const today = new Date();
            const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

            const numToDate = (num) => {
                let m = today.getMonth() + 1;
                m = m < 10 ? '0' + m : m;
                let d = num < 10 ? '0' + num : num;
                return `${today.getFullYear()}-${m}-${d}`;
            };

            for (let i = 1; i <= daysInMonth; i++) {
                let dateStr = numToDate(i);

                let box = document.createElement('div');
                box.className = 'border rounded-3 d-flex flex-column align-items-center justify-content-center position-relative overflow-hidden shadow-sm';
                box.style.width = '60px';
                box.style.height = '60px';
                box.style.cursor = 'default';

                let innerContent = `<span class="fw-bold small text-muted z-1" style="z-index: 2;">${i}</span>`;
                if (dateMap[dateStr]) {
                    let metric = dateMap[dateStr];
                    let percent = (metric.presence / metric.count);

                    if (percent === 1) {
                        box.classList.remove('border');
                        box.classList.add('bg-success', 'text-white', 'border-0');
                        innerContent = `<span class="fw-bold small z-1 text-white">${i} <i class="bi bi-check2"></i></span>`;
                    } else if (percent === 0) {
                        box.classList.remove('border');
                        box.classList.add('bg-danger', 'text-white', 'border-0');
                        innerContent = `<span class="fw-bold small z-1 text-white">${i} <i class="bi bi-x"></i></span>`;
                    } else {
                        box.classList.remove('border');
                        box.classList.add('bg-warning', 'text-dark', 'border-0');
                        innerContent = `<span class="fw-bold small z-1 text-dark">${i} &bull;</span>`;
                    }
                }

                box.innerHTML = innerContent;
                let logicalDate = new Date(today.getFullYear(), today.getMonth(), i);
                if (logicalDate.getDay() === 0 && !dateMap[dateStr]) {
                    box.classList.add('bg-light');
                    box.innerHTML = `<span class="fw-bold small text-muted opacity-50 text-uppercase d-flex align-items-center" style="font-size: 0.65rem;">Sun</span>`;
                }

                root.appendChild(box);
            }
        }
    }
});
