# dashboard/schedule_constants.py
# Baseline Schedule matrix since the PDF/Image is not actively OCR'd in DB space.

TIMETABLE_MATRIX = {
    'A1': {
        0: [ # Monday
            {'subject': 'Theory of Computation', 'short': 'TOC', 'start': '08:45', 'end': '10:45', 'faculty': 'DPP'},
            {'subject': 'Full Stack Dev', 'short': 'FSD-2', 'start': '11:30', 'end': '13:30', 'faculty': 'DPB'},
        ],
        1: [ # Tuesday
            {'subject': 'Discrete Math', 'short': 'DM', 'start': '08:45', 'end': '10:45', 'faculty': 'PSK'},
            {'subject': 'Python Programming', 'short': 'PYTHON-I', 'start': '11:30', 'end': '13:30', 'faculty': 'DVP'},
        ],
        2: [ # Wednesday
            {'subject': 'Discrete Math', 'short': 'DM', 'start': '08:45', 'end': '09:45', 'faculty': 'PSK'},
            {'subject': 'Computer Org', 'short': 'COA', 'start': '09:45', 'end': '10:45', 'faculty': 'SSD'},
            {'subject': 'Full Stack Dev', 'short': 'FSD-2', 'start': '11:30', 'end': '13:30', 'faculty': 'DPB'},
            {'subject': 'Computer Org', 'short': 'COA', 'start': '13:45', 'end': '14:45', 'faculty': 'SSD'},
        ]
    },
    'A2': {
        2: [ # Wednesday
            {'subject': 'Python Programming', 'short': 'PYTHON-II', 'start': '08:45', 'end': '10:45', 'faculty': 'MVP'},
            {'subject': 'Computer Org', 'short': 'COA', 'start': '11:30', 'end': '13:30', 'faculty': 'UMS'},
        ]
    },
    'A3': {
        2: [ # Wednesday
            {'subject': 'Python Programming', 'short': 'PYTHON-II', 'start': '08:45', 'end': '10:45', 'faculty': 'KMS'},
            {'subject': 'Discrete Math', 'short': 'DM', 'start': '11:30', 'end': '13:30', 'faculty': 'PSK'},
        ]
    },
    'A4': {
        2: [ # Wednesday
            {'subject': 'Computer Org', 'short': 'COA', 'start': '08:45', 'end': '10:45', 'faculty': 'UMS'},
            {'subject': 'Python Programming', 'short': 'PYTHON-II', 'start': '11:30', 'end': '13:30', 'faculty': 'MVP'},
            {'subject': 'Theory of Computation', 'short': 'TOC', 'start': '13:45', 'end': '14:45', 'faculty': 'SDK'},
        ]
    }
}
