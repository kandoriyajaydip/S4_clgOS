from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta

from campus.models import (
    InstitutionProfile, CampusLocation, Department, FacultyProfile,
    CampusFacility, Club, ClubPosition, ClubAnnouncement, ClubEvent,
    ClubDocument, ClubMeeting, ClubAchievement,
    GovernanceNode, RolePrivilege, GovernanceWorkflow
)

class Command(BaseCommand):
    help = "Populates official institutional data, academic departments, faculty directory, facilities, locations, and clubs for LJIET."

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Populating LJIET Campus Module Data..."))

        # 1. Institution Profile
        inst, created = InstitutionProfile.objects.update_or_create(
            id=1,
            defaults={
                'name': "L.J. Institute of Engineering & Technology (LJIET)",
                'short_name': "LJIET",
                'tagline': "Excellence in Engineering, Innovation & Character Building",
                'address': "Near Sarkhej-Sanand Cross Road, S.G. Highway, Ahmedabad, Gujarat 382210",
                'google_maps_url': "https://maps.google.com/?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad",
                'contact_email': "info@ljiet.edu.in",
                'contact_phone': "+91 79 2685 0000",
                'website_url': "https://www.ljiet.edu.in",
                'vision': (
                    "To develop into a premier technical institute committed to providing state-of-the-art "
                    "engineering education, fostering interdisciplinary research, entrepreneurial spirit, "
                    "and ethical professionalism for global societal advancement."
                ),
                'mission': (
                    "1. To deliver rigorous, outcome-based academic curricula aligned with global technological benchmarks.\n"
                    "2. To establish modern laboratories and innovation hubs promoting hands-on problem solving and technical mastery.\n"
                    "3. To nurture leadership, environmental consciousness, and ethical integrity through extracurricular and community engagements.\n"
                    "4. To cultivate university-industry partnerships for high-impact translational research, patenting, and student entrepreneurship."
                ),
                'history': (
                    "Established in 2007 under the visionary aegis of Lok Jagruti Kendra (LJK) Trust, "
                    "L.J. Institute of Engineering and Technology (LJIET) has grown from a humble technical college "
                    "into one of Gujarat's most respected engineering hubs. Affiliated with Gujarat Technological University (GTU) "
                    "and approved by AICTE, LJIET spans a lush 35-acre state-of-the-art campus in Ahmedabad, offering top-tier "
                    "undergraduate, postgraduate, and doctoral engineering programs with an emphasis on experiential learning."
                ),
                'academic_philosophy': (
                    "LJIET embraces an experiential, industry-collaborative pedagogy. We believe that true engineering excellence "
                    "arises from bridging theoretical rigor with tactile problem-solving. Through continuous evaluation, project-based "
                    "learning, open-source hackathons, and corporate mentorships, our students transform into industry-ready leaders."
                ),
                'rules_and_regulations': (
                    "1. Identity Cards: Every student must wear their official RFID Identity Card visibly at all times within the campus premises.\n"
                    "2. Punctuality: Students are required to be present in lecture halls and laboratories at least five minutes before scheduled sessions.\n"
                    "3. Dress Code: Formal/smart-casual attire is mandatory. Laboratory safety gear (aprons, safety shoes) must be worn during practical sessions.\n"
                    "4. Anti-Ragging: Ragging in any form is strictly banned under GTU/UGC regulations and is a punishable offense under Indian law.\n"
                    "5. Electronic Devices: Mobile phones must be switched to silent mode inside academic blocks, libraries, and examination halls.\n"
                    "6. Campus Cleanliness: Littering and property damage will attract stringent disciplinary penalties."
                ),
                'campus_code_of_conduct': (
                    "The LJIET Code of Conduct fosters mutual respect, academic integrity, inclusivity, and professional decorum. "
                    "Students are expected to uphold the highest ethical standards in examinations, laboratory research, and digital communications. "
                    "Any instance of plagiarism, unauthorized equipment tampering, harassment, or defamatory conduct will result in swift disciplinary review."
                ),
                'attendance_policies': (
                    "1. Mandatory Attendance: As per GTU guidelines, a minimum aggregate attendance of 75% across all theoretical and practical courses is strictly mandatory.\n"
                    "2. Leave Applications: Planned medical or emergency leaves must be submitted via the Academic Portal within 48 hours accompanied by certified documentation.\n"
                    "3. Shortage Action: Students with attendance below 75% will be detained from appearing in end-semester external examinations.\n"
                    "4. Real-time Monitoring: Daily attendance records are synced onto the College OS portal for transparent student and guardian access."
                ),
                'examination_guidelines': (
                    "1. Mid-Semester Examinations: Mandatory internal evaluations conducted mid-way through each semester contributing to internal assessment scores.\n"
                    "2. Hall Ticket: Students must carry their official Examination Hall Ticket and Institute ID Card to each examination session.\n"
                    "3. Prohibited Items: Smart watches, programmable calculators, smartphones, and unauthorized reference material are strictly prohibited inside examination centers.\n"
                    "4. Remedial Evaluations: Remedial and re-assessment examinations are scheduled for eligible candidates according to academic calendar regulations."
                ),
                'disciplinary_procedures': (
                    "Any violation of institute regulations will be adjudicated by the Central Disciplinary Committee (CDC). "
                    "The process includes: (a) Issuance of formal show-cause notice, (b) Committee inquiry hearing with the student and guardian, "
                    "(c) Proportional disciplinary action ranging from formal written reprimand, academic suspension, to expulsion in grave circumstances."
                ),
                'general_expectations': (
                    "Students are encouraged to actively participate in student clubs, technical symposiums, research publication endeavors, "
                    "and community outreach initiatives. Building a holistic professional portfolio while contributing positively to the campus community "
                    "is the hallmark of an LJIET engineer."
                ),
                'organisational_structure': (
                    "Board of Trustees (Lok Jagruti Kendra)\n"
                    "  └── President / Managing Trustee (LJK)\n"
                    "      └── Principal & Director (LJIET)\n"
                    "          ├── Vice Principal & Dean of Academics\n"
                    "          │   ├── Head of Department - Computer Engineering (CE)\n"
                    "          │   ├── Head of Department - Information Technology (IT)\n"
                    "          │   ├── Head of Department - Computer Science & Engineering (CSE)\n"
                    "          │   ├── Head of Department - Artificial Intelligence & Data Science (AIDS)\n"
                    "          │   ├── Head of Department - Electronics & Communication (EC)\n"
                    "          │   ├── Head of Department - Mechanical Engineering (ME)\n"
                    "          │   └── Head of Department - Civil Engineering (CE)\n"
                    "          ├── Dean of Student Welfare & Clubs\n"
                    "          ├── Head of Training & Placement Cell (T&P)\n"
                    "          ├── Chief Administrative Officer & Registrar\n"
                    "          └── Chief Librarian & Infrastructure In-Charge"
                ),
                'interactive_map_embed': "https://maps.google.com/maps?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad&t=&z=16&ie=UTF8&iwloc=&output=embed"
            }
        )
        self.stdout.write(self.style.SUCCESS("[OK] Institution Profile configured."))

        # 2. Campus Map POIs (CampusLocation)
        locations_data = [
            {'name': 'Central Library & Digital Hub', 'category': 'LIBRARY', 'building': 'Block A', 'floor': '1st Floor', 'description': 'Houses over 60,000 engineering volumes, IEEE digital access, and quiet reading zones.', 'map_marker_icon': 'bi-book'},
            {'name': 'Principal & Administrative Directorate', 'category': 'ADMIN', 'building': 'Block A', 'floor': 'Ground Floor', 'description': 'Office of the Principal, Registrar, Student Admissions, and Fee Accounts.', 'map_marker_icon': 'bi-building-gear'},
            {'name': 'Department of Computer Engineering', 'category': 'DEPT', 'building': 'Block B', 'floor': 'Ground & 1st Floor', 'description': 'Advanced software development labs, cloud computing clusters, and faculty chambers.', 'map_marker_icon': 'bi-laptop'},
            {'name': 'Department of Information Technology', 'category': 'DEPT', 'building': 'Block B', 'floor': '3rd Floor', 'description': 'Cybersecurity labs, web systems center, and student project incubators.', 'map_marker_icon': 'bi-hdd-network'},
            {'name': 'Department of CSE & AI-DS', 'category': 'DEPT', 'building': 'Block B', 'floor': '2nd Floor', 'description': 'High-performance GPU cluster, Machine Learning workstation lab, and Deep Learning research unit.', 'map_marker_icon': 'bi-cpu'},
            {'name': 'Department of Electronics & Communication', 'category': 'DEPT', 'building': 'Block C', 'floor': '1st & 2nd Floor', 'description': 'VLSI design suite, Embedded Systems & IoT lab, Signal processing unit.', 'map_marker_icon': 'bi-broadcast'},
            {'name': 'Department of Mechanical Engineering & Workshops', 'category': 'DEPT', 'building': 'Block D', 'floor': 'Ground Floor', 'description': 'CNC machining center, Thermal engineering lab, Fluid dynamics and CAD/CAM center.', 'map_marker_icon': 'bi-gear-wide-connected'},
            {'name': 'Department of Civil Engineering', 'category': 'DEPT', 'building': 'Block E', 'floor': 'Ground Floor', 'description': 'Structural testing rig, Soil mechanics, Surveying lab, and Environmental testing unit.', 'map_marker_icon': 'bi-hammer'},
            {'name': 'Main Central Auditorium (1200 Seats)', 'category': 'AMENITY', 'building': 'Central Plaza', 'floor': 'Ground Floor', 'description': 'Acoustically treated mega-auditorium hosting international symposiums, cultural fests, and convocations.', 'map_marker_icon': 'bi-projector'},
            {'name': 'Multicuisine Food Court & Cafeteria', 'category': 'CAFETERIA', 'building': 'Amenities Block', 'floor': 'Ground Floor', 'description': 'Hygienic vegetarian dining, coffee kiosks, snacks, and outdoor seating.', 'map_marker_icon': 'bi-cup-hot'},
            {'name': 'Sports Complex & Athletic Grounds', 'category': 'SPORTS', 'building': 'Sports Arena', 'floor': 'Ground Area', 'description': 'Full-size cricket pitch, football ground, basketball courts, and indoor badminton arena.', 'map_marker_icon': 'bi-dribbble'},
            {'name': 'LJIET Boys Hostel', 'category': 'HOSTEL', 'building': 'Hostel Complex North', 'floor': 'All Floors', 'description': 'Air-conditioned and standard twin-sharing rooms with 24/7 security and Wi-Fi.', 'map_marker_icon': 'bi-houses'},
            {'name': 'LJIET Girls Hostel', 'category': 'HOSTEL', 'building': 'Hostel Complex South', 'floor': 'All Floors', 'description': 'Secure residential suites with biometric access control, mess, and recreation room.', 'map_marker_icon': 'bi-houses-fill'},
            {'name': 'North Gate Student & Staff Parking (Lot A)', 'category': 'PARKING', 'building': 'North Gate', 'floor': 'Ground Level', 'description': 'Covered two-wheeler and four-wheeler multi-bay parking lot with EV charging points.', 'map_marker_icon': 'bi-p-circle'},
            {'name': 'Central Athletic Ground (Emergency Assembly Point 1)', 'category': 'EMERGENCY_EXIT', 'building': 'Central Oval Ground', 'floor': 'Open Ground', 'description': 'Designated primary assembly zone during fire alarms and campus emergencies.', 'map_marker_icon': 'bi-exclamation-triangle'},
        ]

        for loc in locations_data:
            CampusLocation.objects.update_or_create(
                name=loc['name'],
                defaults=loc
            )
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(locations_data)} Campus Locations & POIs populated."))

        # 3. Academic Departments
        dept_data = [
            {
                'name': 'Computer Engineering',
                'code': 'CE',
                'introduction': 'The Department of Computer Engineering at LJIET is dedicated to producing visionary computer engineers equipped with algorithmic excellence, software engineering mastery, and modern systems architecture skills.',
                'objectives': '1. To provide deep theoretical and practical foundations in computing.\n2. To inculcate software architectural discipline, cloud mastery, and full-stack development expertise.\n3. To foster competitive programming and open-source contributions.',
                'programs': '• B.Tech in Computer Engineering (4 Years - 240 Seats)\n• M.Tech in Computer Engineering (2 Years - 18 Seats)\n• Ph.D. in Computer Science & Engineering',
                'labs_info': '• Advanced Software Engineering Lab (60 Core i7 Workstations)\n• Cloud & Distributed Systems Lab\n• Operating Systems & Linux Kernel Lab\n• Database Architecture & Big Data Hub',
                'research_areas': 'Distributed Systems, Cloud Computing, High Performance Computing, Scalable Web Architectures, Microservices.',
                'hod_name': 'Dr. Vipul Dabhi',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.ce@ljiet.edu.in',
                'hod_message': 'Welcome to the Department of Computer Engineering. Our mission is to transform students into impactful software leaders who solve real-world problems through elegant engineering.',
                'achievements': 'Ranked top in GTU university results for 5 consecutive years; over 150+ hackathon victories nationally; 95%+ campus placement record.',
                'contact_email': 'ce@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0011',
                'office_location': 'Block B, Ground Floor, Room B-101'
            },
            {
                'name': 'Information Technology',
                'code': 'IT',
                'introduction': 'The Department of Information Technology emphasizes modern enterprise computing, cybersecurity, web applications, cloud systems, and data engineering.',
                'objectives': '1. To cultivate expertise in network security, cloud infrastructures, and mobile computing.\n2. To prepare students for modern DevOps, enterprise IT architectures, and ethical hacking.',
                'programs': '• B.Tech in Information Technology (4 Years - 180 Seats)\n• M.Tech in Information Technology (2 Years - 18 Seats)',
                'labs_info': '• Cyber Security & Ethical Hacking Lab\n• Mobile Application Development Lab\n• Network Simulation & Cisco Networking Lab\n• Web Engineering & UI/UX Lab',
                'research_areas': 'Cyber Security, Cryptography, Blockchain Technology, Network Protocols, Cloud Security.',
                'hod_name': 'Dr. Ketan Kotecha',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.it@ljiet.edu.in',
                'hod_message': 'Our department focuses on agile engineering, proactive cybersecurity, and enterprise systems that power the digital world.',
                'achievements': 'State-level Cyber Shield Hackathon Champions; Published 40+ research papers in Scopus/SCI journals in 2025.',
                'contact_email': 'it@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0012',
                'office_location': 'Block B, 3rd Floor, Room B-301'
            },
            {
                'name': 'Computer Science & Engineering',
                'code': 'CSE',
                'introduction': 'The Department of CSE integrates fundamental computer science theory with emergent software paradigms, quantum computing fundamentals, and systems programming.',
                'objectives': '1. To impart cutting-edge computer science education with rigorous mathematical foundations.\n2. To nurture innovative software creators and researchers.',
                'programs': '• B.Tech in Computer Science & Engineering (4 Years - 180 Seats)\n• Ph.D. in Computer Science',
                'labs_info': '• Advanced Algorithms & Competitive Programming Center\n• Systems Programming & Compilers Lab\n• Distributed Ledger & Blockchain Lab',
                'research_areas': 'Algorithm Design, Quantum Computing, Formal Verification, Database Internals, Compiler Design.',
                'hod_name': 'Dr. Snehal Patel',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.cse@ljiet.edu.in',
                'hod_message': 'We equip computer scientists with the mathematical precision and engineering rigor needed to build transformative software.',
                'achievements': 'Over 80 students qualified GATE in top percentiles; 3 patented software algorithms.',
                'contact_email': 'cse@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0013',
                'office_location': 'Block B, 1st Floor, Room B-201'
            },
            {
                'name': 'Artificial Intelligence & Data Science',
                'code': 'AIDS',
                'introduction': 'Specialized program established to lead research and applications in Deep Learning, Large Language Models, Computer Vision, and Predictive Big Data Analytics.',
                'objectives': '1. To provide in-depth training in modern machine learning frameworks and GPU acceleration.\n2. To empower students to build ethical, state-of-the-art AI solutions for healthcare, finance, and robotics.',
                'programs': '• B.Tech in AI & Data Science (4 Years - 120 Seats)\n• PG Diploma in Applied Generative AI',
                'labs_info': '• NVIDIA High-Performance GPU Deep Learning Lab (RTX 4090 / A100 Workstations)\n• Natural Language Processing & LLM Hub\n• Computer Vision & Augmented Reality Lab',
                'research_areas': 'Generative AI, Large Language Models, Computer Vision, Reinforcement Learning, Autonomous Systems.',
                'hod_name': 'Dr. Mehul Raval',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.aids@ljiet.edu.in',
                'hod_message': 'AI is reshaping civilization. At LJIET AIDS, we train our students not just to consume AI models, but to invent the next generation of intelligent systems.',
                'achievements': 'Recipient of DST-SERB AI Research Grant; 5 AI startups incubated by students in 2025-2026.',
                'contact_email': 'aids@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0014',
                'office_location': 'Block B, 2nd Floor, Room B-210'
            },
            {
                'name': 'Electronics & Communication Engineering',
                'code': 'EC',
                'introduction': 'The EC Department provides comprehensive education in semiconductor VLSI design, Embedded IoT, 5G/6G Wireless Telecommunications, and Signal Processing.',
                'objectives': '1. To excel in microelectronics, semiconductor fabrication basics, and embedded firmware.\n2. To foster innovation in robotics, drone electronics, and RF communications.',
                'programs': '• B.Tech in Electronics & Communication (4 Years - 120 Seats)\n• M.Tech in VLSI & Embedded Systems (2 Years - 18 Seats)',
                'labs_info': '• Cadence VLSI & Semiconductor Design Lab\n• Embedded Systems & ARM Cortex Innovation Lab\n• Microwave & RF Communications Center\n• Robotics & Drone Avionics Lab',
                'research_areas': 'VLSI Chip Design, 5G/6G Wireless Communications, Edge AI IoT, Biomedical Signal Processing.',
                'hod_name': 'Dr. Chirag Sharma',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.ec@ljiet.edu.in',
                'hod_message': 'With India emerging as a global semiconductor powerhouse, our department delivers the precise skills demanded by leading chip designers and telecom giants.',
                'achievements': 'Cadence Academic Design Excellence Award; 100% placement for VLSI postgraduates in top multinational semiconductor companies.',
                'contact_email': 'ec@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0015',
                'office_location': 'Block C, 1st Floor, Room C-101'
            },
            {
                'name': 'Mechanical Engineering',
                'code': 'ME',
                'introduction': 'The Mechanical Engineering department blends traditional thermo-mechanical principles with smart manufacturing, Electric Vehicles (EV), robotics, and 3D additive manufacturing.',
                'objectives': '1. To master mechanics, thermodynamics, and computer-integrated manufacturing.\n2. To develop innovative solutions in renewable energy and electric mobility.',
                'programs': '• B.Tech in Mechanical Engineering (4 Years - 120 Seats)\n• M.Tech in Thermal Engineering (2 Years - 18 Seats)\n• M.Tech in CAD/CAM (2 Years - 18 Seats)',
                'labs_info': '• CNC Machining & Additive Manufacturing Center\n• Automobile & EV Powertrain Research Lab\n• Heat Transfer & Fluid Dynamics Laboratory\n• Industrial Robotics & Automation Cell',
                'research_areas': 'Electric Vehicle Technology, Smart Manufacturing, Renewable Energy Systems, Computational Fluid Dynamics (CFD).',
                'hod_name': 'Dr. Rajesh Patel',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.me@ljiet.edu.in',
                'hod_message': 'Mechanical engineers shape the physical universe. We emphasize precision design, sustainable energy, and automated manufacturing.',
                'achievements': 'Formula Student BAJA team secured All India Rank 4; 8 energy efficiency patents granted.',
                'contact_email': 'me@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0016',
                'office_location': 'Block D, Ground Floor, Room D-101'
            },
            {
                'name': 'Civil Engineering',
                'code': 'CIVIL',
                'introduction': 'The Department of Civil Engineering trains students in sustainable infrastructure design, smart cities planning, geotechnical engineering, and transportation logistics.',
                'objectives': '1. To equip engineers with structural design, geospatial surveying, and seismic engineering expertise.\n2. To lead sustainable green building and smart city infrastructure development.',
                'programs': '• B.Tech in Civil Engineering (4 Years - 60 Seats)\n• M.Tech in Structural Engineering (2 Years - 18 Seats)',
                'labs_info': '• Heavy Structures & Earthquake Engineering Lab\n• Soil Mechanics & Geotechnical Testing Lab\n• Total Station & GIS Surveying Hub\n• Environmental & Water Quality Testing Center',
                'research_areas': 'Smart Materials, Earthquake-Resistant Structures, Green Concrete, GIS-based Urban Planning.',
                'hod_name': 'Dr. Amit Vora',
                'hod_designation': 'Professor & Head of Department',
                'hod_email': 'hod.civil@ljiet.edu.in',
                'hod_message': 'Civil Engineering is the backbone of civilization. We take pride in cultivating engineers who build enduring and eco-conscious infrastructure.',
                'achievements': 'Consultancy provider for government infrastructure projects in Gujarat; State excellence award for sustainable concrete research.',
                'contact_email': 'civil@ljiet.edu.in',
                'contact_phone': '+91 79 2685 0017',
                'office_location': 'Block E, Ground Floor, Room E-101'
            }
        ]

        dept_objs = {}
        for d in dept_data:
            dept, _ = Department.objects.update_or_create(
                name=d['name'],
                defaults=d
            )
            dept_objs[d['code']] = dept
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(dept_data)} Academic Departments configured."))

        # 4. Faculty Profiles
        faculty_roster = [
            # CE Faculty
            {'name': 'Dr. Vipul Dabhi', 'designation': 'Professor & HOD', 'dept_code': 'CE', 'qualifications': 'Ph.D. in Computer Engineering, M.Tech (CSE)', 'teaching_subjects': 'Operating Systems, Advanced Computer Architecture', 'years_of_experience': 22, 'research_interests': 'Parallel Computing, Kernel Engineering', 'email': 'vipul.dabhi@ljiet.edu.in', 'office_location': 'Block B, Room B-101', 'office_hours': 'Mon-Fri 3:00 PM - 5:00 PM'},
            {'name': 'Prof. Ankit Shah', 'designation': 'Associate Professor', 'dept_code': 'CE', 'qualifications': 'Ph.D. (Pursuing), M.E. (CE)', 'teaching_subjects': 'Database Management Systems, Cloud Computing', 'years_of_experience': 14, 'research_interests': 'Distributed Databases, Microservices', 'email': 'ankit.shah@ljiet.edu.in', 'office_location': 'Block B, Room B-105', 'office_hours': 'Mon-Wed 2:00 PM - 4:00 PM'},
            {'name': 'Prof. Neha Trivedi', 'designation': 'Assistant Professor', 'dept_code': 'CE', 'qualifications': 'M.Tech (Computer Engineering)', 'teaching_subjects': 'Design & Analysis of Algorithms, Data Structures', 'years_of_experience': 8, 'research_interests': 'Algorithm Optimization, Graph Theory', 'email': 'neha.trivedi@ljiet.edu.in', 'office_location': 'Block B, Room B-108', 'office_hours': 'Tue-Thu 11:00 AM - 1:00 PM'},
            {'name': 'Prof. Hardik Dave', 'designation': 'Assistant Professor', 'dept_code': 'CE', 'qualifications': 'M.Tech (Software Engineering)', 'teaching_subjects': 'Object Oriented Programming, Python & Django', 'years_of_experience': 6, 'research_interests': 'Web Architectures, Backend Systems', 'email': 'hardik.dave@ljiet.edu.in', 'office_location': 'Block B, Room B-110', 'office_hours': 'Mon-Fri 10:00 AM - 12:00 PM'},

            # IT Faculty
            {'name': 'Dr. Ketan Kotecha', 'designation': 'Professor & HOD', 'dept_code': 'IT', 'qualifications': 'Ph.D. in Information Technology, M.Tech', 'teaching_subjects': 'Computer Networks, Network Security', 'years_of_experience': 20, 'research_interests': 'Cybersecurity, Cryptography, Blockchain', 'email': 'ketan.kotecha@ljiet.edu.in', 'office_location': 'Block B, Room B-301', 'office_hours': 'Mon-Fri 2:00 PM - 4:00 PM'},
            {'name': 'Prof. Priya Mehta', 'designation': 'Associate Professor', 'dept_code': 'IT', 'qualifications': 'Ph.D. (IT), M.E. (IT)', 'teaching_subjects': 'Web Application Development, Mobile App Dev', 'years_of_experience': 12, 'research_interests': 'Full-Stack Frameworks, Progressive Web Apps', 'email': 'priya.mehta@ljiet.edu.in', 'office_location': 'Block B, Room B-304', 'office_hours': 'Tue-Fri 3:00 PM - 5:00 PM'},
            {'name': 'Prof. Jaydeep Patel', 'designation': 'Assistant Professor', 'dept_code': 'IT', 'qualifications': 'M.Tech in Cyber Security', 'teaching_subjects': 'Information & Network Security, Ethical Hacking', 'years_of_experience': 7, 'research_interests': 'Penetration Testing, Zero-Trust Architecture', 'email': 'jaydeep.patel@ljiet.edu.in', 'office_location': 'Block B, Room B-308', 'office_hours': 'Mon-Wed 10:00 AM - 12:00 PM'},

            # CSE Faculty
            {'name': 'Dr. Snehal Patel', 'designation': 'Professor & HOD', 'dept_code': 'CSE', 'qualifications': 'Ph.D. in Computer Science', 'teaching_subjects': 'Theory of Computation, Compiler Design', 'years_of_experience': 19, 'research_interests': 'Automata Theory, Programming Languages', 'email': 'snehal.patel@ljiet.edu.in', 'office_location': 'Block B, Room B-201', 'office_hours': 'Mon-Fri 1:00 PM - 3:00 PM'},
            {'name': 'Prof. Rahul Joshi', 'designation': 'Associate Professor', 'dept_code': 'CSE', 'qualifications': 'M.Tech (CSE), Ph.D. Pursuing', 'teaching_subjects': 'Software Engineering, DevOps Practices', 'years_of_experience': 11, 'research_interests': 'CI/CD Pipelines, Software Quality Assurance', 'email': 'rahul.joshi@ljiet.edu.in', 'office_location': 'Block B, Room B-206', 'office_hours': 'Tue-Thu 2:00 PM - 4:00 PM'},

            # AIDS Faculty
            {'name': 'Dr. Mehul Raval', 'designation': 'Professor & HOD', 'dept_code': 'AIDS', 'qualifications': 'Ph.D. in Artificial Intelligence, M.Tech', 'teaching_subjects': 'Machine Learning, Deep Learning, Generative AI', 'years_of_experience': 21, 'research_interests': 'Computer Vision, Generative Models, Medical Image Analysis', 'email': 'mehul.raval@ljiet.edu.in', 'office_location': 'Block B, Room B-210', 'office_hours': 'Mon-Fri 3:00 PM - 5:00 PM'},
            {'name': 'Prof. Riddhi Thakkar', 'designation': 'Associate Professor', 'dept_code': 'AIDS', 'qualifications': 'Ph.D. (AI), M.E.', 'teaching_subjects': 'Natural Language Processing, Large Language Models', 'years_of_experience': 10, 'research_interests': 'Transformers, Conversational AI', 'email': 'riddhi.thakkar@ljiet.edu.in', 'office_location': 'Block B, Room B-214', 'office_hours': 'Mon-Wed 11:00 AM - 1:00 PM'},
            {'name': 'Prof. Shailesh Parmar', 'designation': 'Assistant Professor', 'dept_code': 'AIDS', 'qualifications': 'M.Tech in Data Science', 'teaching_subjects': 'Big Data Analytics, Data Mining', 'years_of_experience': 6, 'research_interests': 'Feature Engineering, Real-Time Stream Analytics', 'email': 'shailesh.parmar@ljiet.edu.in', 'office_location': 'Block B, Room B-218', 'office_hours': 'Thu-Fri 2:00 PM - 4:00 PM'},

            # EC Faculty
            {'name': 'Dr. Chirag Sharma', 'designation': 'Professor & HOD', 'dept_code': 'EC', 'qualifications': 'Ph.D. in VLSI Design, M.Tech (EC)', 'teaching_subjects': 'VLSI Technology, CMOS Digital Circuit Design', 'years_of_experience': 23, 'research_interests': 'Semiconductor Fabrication, Low-Power Chip Design', 'email': 'chirag.sharma@ljiet.edu.in', 'office_location': 'Block C, Room C-101', 'office_hours': 'Mon-Fri 2:00 PM - 4:00 PM'},
            {'name': 'Prof. Bhavin Vaghela', 'designation': 'Associate Professor', 'dept_code': 'EC', 'qualifications': 'M.E. in Embedded Systems', 'teaching_subjects': 'Microcontrollers & Embedded C, IoT Architectures', 'years_of_experience': 13, 'research_interests': 'Edge Computing, Robotics Telemetry', 'email': 'bhavin.vaghela@ljiet.edu.in', 'office_location': 'Block C, Room C-104', 'office_hours': 'Tue-Thu 10:00 AM - 12:00 PM'},

            # ME Faculty
            {'name': 'Dr. Rajesh Patel', 'designation': 'Professor & HOD', 'dept_code': 'ME', 'qualifications': 'Ph.D. in Thermal Engineering, M.E.', 'teaching_subjects': 'Thermodynamics, Heat Transfer, Renewable Energy', 'years_of_experience': 25, 'research_interests': 'Thermal Storage, Solar Collectors', 'email': 'rajesh.patel@ljiet.edu.in', 'office_location': 'Block D, Room D-101', 'office_hours': 'Mon-Fri 1:00 PM - 3:00 PM'},
            {'name': 'Prof. Kunal Prajapati', 'designation': 'Associate Professor', 'dept_code': 'ME', 'qualifications': 'M.Tech in CAD/CAM', 'teaching_subjects': 'CAD/CAM, Finite Element Analysis (FEA)', 'years_of_experience': 11, 'research_interests': 'Additive Manufacturing, Structural Topology', 'email': 'kunal.prajapati@ljiet.edu.in', 'office_location': 'Block D, Room D-106', 'office_hours': 'Mon-Wed 3:00 PM - 5:00 PM'},

            # Civil Faculty
            {'name': 'Dr. Amit Vora', 'designation': 'Professor & HOD', 'dept_code': 'CIVIL', 'qualifications': 'Ph.D. in Structural Engineering', 'teaching_subjects': 'Structural Analysis, Earthquake Resistant Design', 'years_of_experience': 24, 'research_interests': 'Seismic Isolation, High-Performance Concrete', 'email': 'amit.vora@ljiet.edu.in', 'office_location': 'Block E, Room E-101', 'office_hours': 'Mon-Fri 2:00 PM - 4:00 PM'},
            {'name': 'Prof. Mitesh Panchal', 'designation': 'Assistant Professor', 'dept_code': 'CIVIL', 'qualifications': 'M.Tech in Geotechnical Engineering', 'teaching_subjects': 'Soil Mechanics, Foundation Engineering', 'years_of_experience': 8, 'research_interests': 'Deep Foundations, Soil Stabilization', 'email': 'mitesh.panchal@ljiet.edu.in', 'office_location': 'Block E, Room E-105', 'office_hours': 'Tue-Thu 11:00 AM - 1:00 PM'}
        ]

        faculty_objs = {}
        for f in faculty_roster:
            dept = dept_objs.get(f['dept_code'])
            if dept:
                fac, _ = FacultyProfile.objects.update_or_create(
                    name=f['name'],
                    department=dept,
                    defaults={
                        'designation': f['designation'],
                        'qualifications': f['qualifications'],
                        'teaching_subjects': f['teaching_subjects'],
                        'years_of_experience': f['years_of_experience'],
                        'research_interests': f['research_interests'],
                        'email': f['email'],
                        'office_location': f['office_location'],
                        'office_hours': f['office_hours'],
                        'contact_phone': '+91 79 2685 0000'
                    }
                )
                faculty_objs[f['name']] = fac
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(faculty_roster)} Faculty Profiles populated."))

        # 5. Campus Facilities
        facilities_data = [
            {
                'name': 'Central Library & Digital Information Center',
                'facility_type': 'LIBRARY',
                'description': 'A multi-story academic library housing 65,000+ print volumes, 200+ national and international journal subscriptions, and 24/7 digital access to IEEE Xplore, ScienceDirect, and SpringerLink.',
                'operating_hours': 'Monday to Saturday: 8:00 AM - 8:00 PM (Extended till 11:00 PM during exam weeks)',
                'usage_policies': 'RFID card required for entry and automated book checkouts. Maintain absolute silence in the Central Reading Hall.',
                'available_services': 'Book Circulation, Digital E-Library terminals, Quiet Study Cubicles, Inter-Library Loan, Plagiarism Checking (Turnitin), Xerox & Scanning.',
                'contact_details': 'library@ljiet.edu.in | +91 79 2685 0020',
                'location_building': 'Block A, 1st & 2nd Floor'
            },
            {
                'name': 'High-Performance Supercomputing Lab',
                'facility_type': 'COMPUTER_LAB',
                'description': 'Advanced computing center equipped with 180 high-end workstation systems, dual Xeon servers, high-speed fibre intranet, and licensed enterprise software (MATLAB, AutoCAD, Oracle, Adobe CC).',
                'operating_hours': 'Monday to Saturday: 8:30 AM - 6:30 PM',
                'usage_policies': 'Users must login using student institutional credentials. External USB media must be virus-scanned before connection.',
                'available_services': 'High-Performance Simulation, Cloud VM Access, Data Processing, Software Testing.',
                'contact_details': 'cc.admin@ljiet.edu.in | Block B, 2nd Floor',
                'location_building': 'Block B, 2nd Floor'
            },
            {
                'name': 'LJIET Sports Arena & Fitness Complex',
                'facility_type': 'SPORTS',
                'description': 'Comprehensive athletic facility featuring a floodlit cricket ground, FIFA-standard football turf, synthetic basketball and volleyball courts, 4 badminton courts, and modern gymnasium.',
                'operating_hours': 'Daily: 6:00 AM - 9:00 AM & 4:30 PM - 8:30 PM',
                'usage_policies': 'Proper sports attire and non-marking shoes mandatory for indoor arena. Sports equipment can be checked out using student ID cards.',
                'available_services': 'Inter-college coaching, Fitness training, Annual Sports League, Sports equipment loaning.',
                'contact_details': 'sports@ljiet.edu.in | Gym In-Charge: Coach Rana',
                'location_building': 'Sports Complex, South Ground'
            },
            {
                'name': 'Student Hostels (Shanti & Maitri Bhavans)',
                'facility_type': 'HOSTEL',
                'description': 'Dedicated residential accommodation for boys and girls with fully furnished air-conditioned and non-AC rooms, 24/7 security, solar water heating, laundry, and hygienic dining mess.',
                'operating_hours': '24/7 Residential (Curfew: 9:30 PM)',
                'usage_policies': 'Biometric attendance check at night. Visitors allowed in reception foyer between 4:00 PM and 7:00 PM.',
                'available_services': 'Nutritious Veg Meals, High-speed Wi-Fi, Recreation Room (TV/Table Tennis), 24/7 Wardens & Ambulance on standby.',
                'contact_details': 'hostel.warden@ljiet.edu.in | +91 79 2685 0030',
                'location_building': 'Hostel Complex North & South'
            },
            {
                'name': 'Central Food Court & Green Cafeteria',
                'facility_type': 'CAFETERIA',
                'description': 'Lush, airy campus food court serving fresh, hygienic breakfast, lunch, hot beverages, juices, and snacks from leading food brands at subsidized student prices.',
                'operating_hours': 'Monday to Saturday: 7:30 AM - 7:00 PM',
                'usage_policies': 'Digital payments (UPI) preferred. Self-service tray return mandatory.',
                'available_services': 'Full Thali Lunch, Fast Food & Sandwiches, Fresh Juices & Shakes, Tea/Coffee Bar, Outdoor seating.',
                'contact_details': 'cafeteria@ljiet.edu.in',
                'location_building': 'Central Amenities Quadrangle'
            },
            {
                'name': 'Campus Transit & Bus Fleet Services',
                'facility_type': 'TRANSPORT',
                'description': 'Institute operates a modern fleet of 45+ GPS-tracked AC and non-AC buses connecting all prime areas across Ahmedabad, Gandhinagar, and Sanand.',
                'operating_hours': 'Morning pick-up (6:45 AM - 8:15 AM) & Evening departure (5:15 PM)',
                'usage_policies': 'Bus pass badge must be scanned when boarding. Seat discipline and decorum are enforced by student bus marshals.',
                'available_services': 'Daily Transit, Emergency Shuttle, Industrial Visit and Hackathon transport.',
                'contact_details': 'transport@ljiet.edu.in | Transport Officer: +91 98250 11223',
                'location_building': 'Transit Depot, North Gate'
            },
            {
                'name': 'Campus Medical Emergency Center',
                'facility_type': 'MEDICAL',
                'description': 'On-campus primary healthcare center staffed with a registered medical practitioner, nursing staff, emergency observation beds, and basic medical supplies.',
                'operating_hours': 'Monday to Saturday: 8:30 AM - 6:00 PM (Emergency on-call 24/7 for hostellers)',
                'usage_policies': 'Free consultations and basic first-aid for all enrolled students and faculty.',
                'available_services': 'First-Aid, Vital Checks, Emergency Oxygen & Wheelchair, Physician Consultation, Tie-up with tertiary multi-speciality hospital.',
                'contact_details': 'medical@ljiet.edu.in | Ext: 108',
                'location_building': 'Block A, Ground Floor'
            },
            {
                'name': 'Campus-Wide High-Speed Wi-Fi (LJIET-GigaNet)',
                'facility_type': 'WIFI',
                'description': '10 Gbps redundant leased-line wireless internet network providing seamless coverage across all academic blocks, laboratories, cafeteria, hostels, and amphitheatre.',
                'operating_hours': '24/7 Continuous Connectivity',
                'usage_policies': 'Access granted via individual student SSO credentials. P2P file sharing and unauthorized bandwidth monopolization are blocked by firewall.',
                'available_services': 'High-Speed Wi-Fi, Eduroam federation roaming, Secure VPN access for campus research repositories.',
                'contact_details': 'noc@ljiet.edu.in | Network Operations Center',
                'location_building': 'Campus-Wide Infrastructure'
            },
            {
                'name': 'Grand Central Auditorium (Dr. APJ Abdul Kalam Hall)',
                'facility_type': 'AUDITORIUM',
                'description': '1,200-seat state-of-the-art auditorium featuring motorized acoustic panels, 4K digital projection, line-array surround sound, and green rooms.',
                'operating_hours': 'Subject to booked events & institutional symposiums',
                'usage_policies': 'Bookings managed via Registrar Office. Food and beverages strictly forbidden inside the main auditorium hall.',
                'available_services': 'Audio-Visual support, Live streaming, Stage lighting, Green room suites.',
                'contact_details': 'auditorium.admin@ljiet.edu.in',
                'location_building': 'Central Plaza'
            }
        ]

        for fac in facilities_data:
            CampusFacility.objects.update_or_create(
                name=fac['name'],
                defaults=fac
            )
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(facilities_data)} Campus Facilities populated."))

        # 6. Clubs & Communities with Decentralized Leadership
        clubs_data = [
            {
                'name': 'LJIET CodeHub',
                'category': 'TECHNICAL',
                'description': 'The premier coding and technical development community at LJIET. Fostering competitive programming, web3, AI projects, open-source hackathons, and software engineering bootcamps.',
                'objectives': '1. Conduct weekly coding contests and algorithm workshops.\n2. Mentor students for ACM-ICPC, Google Summer of Code, and Smart India Hackathon.\n3. Build open-source tools for the campus community.',
                'mentor_name': 'Dr. Vipul Dabhi'
            },
            {
                'name': 'LJK RoboTech & IoT Club',
                'category': 'TECHNICAL',
                'description': 'Hands-on robotics society dedicated to building autonomous ground vehicles, drone avionics, embedded electronics, and industrial robotic arms.',
                'objectives': '1. Design competitive combat and autonomous robots for national techfests.\n2. Conduct embedded C and PCB design bootcamps.\n3. Participate in e-Yantra and Robocon.',
                'mentor_name': 'Prof. Bhavin Vaghela'
            },
            {
                'name': 'LJ Tarang Cultural & Arts Society',
                'category': 'CULTURAL',
                'description': 'The vibrant heartbeat of campus life. Organizes music festivals, dramatic theater, classical & western dance showcases, fine arts exhibitions, and the annual LJ Fest.',
                'objectives': '1. Celebrate artistic diversity and talent across music, drama, dance, and fine arts.\n2. Represent LJIET in GTU Youth Festivals and national cultural circuits.',
                'mentor_name': 'Prof. Neha Trivedi'
            },
            {
                'name': 'Google Developer Student Club (GDSC LJIET)',
                'category': 'TECHNICAL',
                'description': 'University-based community group for students interested in Google developer technologies, Android, Cloud computing, Flutter, and TensorFlow.',
                'objectives': '1. Bridge theory and enterprise development using Google developer technologies.\n2. Build solutions for local businesses and community problems.',
                'mentor_name': 'Prof. Ankit Shah'
            },
            {
                'name': 'LJIET Knights Sports & Athletics League',
                'category': 'SPORTS',
                'description': 'Student-led sporting guild that manages intra-college tournaments, cricket premier leagues, football championships, chess challenges, and athletic meets.',
                'objectives': '1. Promote physical wellness, fitness, and team sportsmanship.\n2. Train varsity squads for inter-university GTU championships.',
                'mentor_name': 'Prof. Kunal Prajapati'
            },
            {
                'name': 'LJIET Literary & Debating Society (Orators Hub)',
                'category': 'LITERARY',
                'description': 'Platform for parliamentary debates, model united nations (MUN), creative writing, elocution, poetry slams, and critical discourse.',
                'objectives': '1. Hone communication, public speaking, and analytical reasoning.\n2. Publish the annual campus literary magazine.',
                'mentor_name': 'Prof. Priya Mehta'
            }
        ]

        # Ensure student leader user accounts exist
        leader_users = [
            {'username': '23002170110001', 'email': 'president.codehub@ljiet.edu.in', 'first_name': 'Aarav', 'last_name': 'Patel'},
            {'username': '23002170110002', 'email': 'vp.codehub@ljiet.edu.in', 'first_name': 'Diya', 'last_name': 'Shah'},
            {'username': '23002170110003', 'email': 'secretary.codehub@ljiet.edu.in', 'first_name': 'Rohan', 'last_name': 'Desai'},
            {'username': '23002170110004', 'email': 'treasurer.codehub@ljiet.edu.in', 'first_name': 'Ananya', 'last_name': 'Joshi'},
        ]

        created_users = {}
        for u in leader_users:
            user_obj, _ = User.objects.get_or_create(
                username=u['username'],
                defaults={
                    'email': u['email'],
                    'first_name': u['first_name'],
                    'last_name': u['last_name'],
                }
            )
            created_users[u['username']] = user_obj

        for c_data in clubs_data:
            mentor = faculty_objs.get(c_data['mentor_name'])
            club_obj, _ = Club.objects.update_or_create(
                name=c_data['name'],
                defaults={
                    'category': c_data['category'],
                    'description': c_data['description'],
                    'objectives': c_data['objectives'],
                    'faculty_mentor': mentor
                }
            )

            # If LJIET CodeHub, assign office bearers
            if c_data['name'] == 'LJIET CodeHub':
                # President (Rank 1 - Tie-breaker decider)
                ClubPosition.objects.update_or_create(
                    club=club_obj,
                    student=created_users['23002170110001'],
                    defaults={'role': 'PRESIDENT', 'is_authorised_leader': True}
                )
                # VP (Rank 2)
                ClubPosition.objects.update_or_create(
                    club=club_obj,
                    student=created_users['23002170110002'],
                    defaults={'role': 'VP', 'is_authorised_leader': True}
                )
                # Secretary (Rank 3)
                ClubPosition.objects.update_or_create(
                    club=club_obj,
                    student=created_users['23002170110003'],
                    defaults={'role': 'SECRETARY', 'is_authorised_leader': True}
                )
                # Treasurer (Rank 4)
                ClubPosition.objects.update_or_create(
                    club=club_obj,
                    student=created_users['23002170110004'],
                    defaults={'role': 'TREASURER', 'is_authorised_leader': True}
                )

                # Sample Announcement
                ClubAnnouncement.objects.update_or_create(
                    club=club_obj,
                    title="Welcome to CodeHub 2026-27 | Orientation & Hackathon Kickoff",
                    defaults={
                        'content': "We are thrilled to welcome all freshmen and sophomore developers! Join us this Friday in Block B Lab 201 for our semester orientation, Git workshop, and announcement of the 36-Hour HackLJ 2026.",
                        'is_pinned': True,
                        'posted_by': created_users['23002170110001']
                    }
                )

                # Sample Event
                ClubEvent.objects.update_or_create(
                    club=club_obj,
                    title="HackLJ 2026: 36-Hour National Collegiate Hackathon",
                    defaults={
                        'description': "Annual flagship hackathon featuring problem statements in AI, Blockchain, Smart Cities, and Open Innovation with prize pools over INR 2,00,000.",
                        'start_date': timezone.now() + timedelta(days=14),
                        'end_date': timezone.now() + timedelta(days=16),
                        'venue': "Advanced Computing Lab, Block B",
                        'registration_link': "https://hacklj.ljiet.edu.in"
                    }
                )

                # Sample Meeting
                ClubMeeting.objects.update_or_create(
                    club=club_obj,
                    topic="Executive Council Meeting: Hackathon Sponsorship & Track Finalization",
                    defaults={
                        'agenda': "1. Review enterprise sponsor proposals.\n2. Finalize AI and Web3 problem tracks.\n3. Delegate volunteer team responsibilities.",
                        'meeting_time': timezone.now() + timedelta(days=2),
                        'venue_or_link': "Conference Hall B-102 & Google Meet",
                        'created_by': created_users['23002170110001']
                    }
                )

                # Sample Achievement
                ClubAchievement.objects.update_or_create(
                    club=club_obj,
                    title="1st Place Winners at National Smart India Hackathon (SIH 2025)",
                    defaults={
                        'description': "CodeHub Team 'KernelPanic' won the 1st prize of INR 1,00,000 under the Ministry of Education track for developing an AI-powered disaster relief logistics pipeline.",
                        'date': timezone.now().date() - timedelta(days=60)
                    }
                )

        self.stdout.write(self.style.SUCCESS(f"[OK] {len(clubs_data)} Clubs and communities populated with decentralized governance."))

        # 7. Role Privileges Matrix
        role_privileges_data = [
            {
                'role': 'Super Administrator',
                'category': 'System & Institutional Control',
                'icon': 'bi-shield-shaded',
                'color': '#dc2626',
                'badge': 'Full Unrestricted Access',
                'badge_class': 'bg-danger text-white',
                'target_users': 'College Superusers, Central System Administrators & IT Directors',
                'can_add': [
                    'Institution Profile & Campuses',
                    'New Academic Departments & Degrees',
                    'Faculty & HOD Profiles',
                    'Campus POIs, Locations & Facilities',
                    'Clubs, Societies & Executive Positions',
                    'System Notices, Circulars & User Roles'
                ],
                'can_change': [
                    'Institutional Vision, Mission & Policy documents',
                    'Department curriculum & laboratory descriptions',
                    'Faculty designations, office hours & research data',
                    'Campus Maps, Google Maps URLs & Coordinates',
                    'Override and resolve club join requests'
                ],
                'can_remove': [
                    'Delete outdated POIs & Facilities',
                    'De-list discontinued departments or programs',
                    'Remove faculty records or revoke memberships',
                    'Dissolve inactive clubs or purge malicious content'
                ],
                'special_privilege': 'Full database read/write authority, direct bypass of quorum thresholds, and global user management.',
                'order': 1
            },
            {
                'role': 'Principal & Executive Directorate',
                'category': 'Institutional Leadership & Deans',
                'icon': 'bi-bank',
                'color': '#4f46e5',
                'badge': 'Executive Oversight',
                'badge_class': 'bg-primary text-white',
                'target_users': 'Principal, Campus Director, Deans (Academics, R&D, Student Welfare)',
                'can_add': [
                    'Institutional Academic Policies & Regulations',
                    'New Interdisciplinary Research Clusters',
                    'Statutory Committee Charters (IQAC, CDC, ICC)'
                ],
                'can_change': [
                    'Update Institutional Vision, Mission & Philosophy',
                    'Approve semester academic calendars',
                    'Approve and endorse new student societies and clubs'
                ],
                'can_remove': [
                    'Revoke student permissions upon disciplinary sanction'
                ],
                'special_privilege': 'Apex academic and administrative signatory; chair of Central Disciplinary Committee and College Academic Council.',
                'order': 2
            },
            {
                'role': 'Head of Department (HOD)',
                'category': 'Departmental Academic Leadership',
                'icon': 'bi-laptop',
                'color': '#059669',
                'badge': 'Department Admin',
                'badge_class': 'bg-success text-white',
                'target_users': 'Department HODs (CE, CSE, IT, AI/ML, Mechanical, Civil, Electrical)',
                'can_add': [
                    'Departmental Faculty Profiles & Teaching Allocations',
                    'Laboratory equipment & high-performance computing facilities',
                    'Departmental notices, workshops & seminar schedules'
                ],
                'can_change': [
                    'Update HOD message, objectives, and laboratory guides',
                    'Edit departmental research clusters and degree curriculum outlines'
                ],
                'can_remove': [
                    'Archive obsolete departmental course materials and labs'
                ],
                'special_privilege': 'Full administrative control over departmental faculty rosters, course allocations, and laboratory resources.',
                'order': 3
            },
            {
                'role': 'Club Leader / Society President',
                'category': 'Decentralized Student Governance',
                'icon': 'bi-award-fill',
                'color': '#d97706',
                'badge': 'Quorum Voting Leader',
                'badge_class': 'bg-warning text-dark',
                'target_users': 'Club Presidents, Vice Presidents, Technical Leads & Designated Executives',
                'can_add': [
                    'Club Announcements & Activity Updates',
                    'Club Events, Competitions & Hackathons',
                    'Official Club Documents, Bylaws & Constitutions',
                    'Meeting Minutes & Hall of Fame Achievements'
                ],
                'can_change': [
                    'Edit Club Description, Logo, Banner & Social Links',
                    'Update event schedules and registration links'
                ],
                'can_remove': [
                    'Remove completed events, expired announcements, and draft documents'
                ],
                'special_privilege': 'Decentralized Quorum Voting: Review candidate membership applications, cast binding +1 (Approve) or -1 (Reject) votes with remarks, triggering automatic quorum resolution.',
                'order': 4
            },
            {
                'role': 'Enrolled Student',
                'category': 'Student Body',
                'icon': 'bi-mortarboard-fill',
                'color': '#7c3aed',
                'badge': 'Interactive Member',
                'badge_class': 'bg-purple text-white',
                'target_users': 'All Enrolled Undergraduate & Postgraduate Students',
                'can_add': [
                    'Membership Application Requests to any Club with motivation statements',
                    'Event Registrations for Hackathons, Workshops & Cultural fests',
                    'Anonymous Grievance & Disciplinary Inquiries'
                ],
                'can_change': [
                    'Personal Student Profile, Skills & Contact information'
                ],
                'can_remove': [
                    'Cancel pending club join requests prior to leader resolution'
                ],
                'special_privilege': 'Participate in club activities, access campus study materials, inspect real-time faculty office hours, and navigate campus POIs.',
                'order': 5
            },
            {
                'role': 'Visitor / Public Guest',
                'category': 'Public Access',
                'icon': 'bi-globe2',
                'color': '#64748b',
                'badge': 'Read-Only Guest',
                'badge_class': 'bg-secondary text-white',
                'target_users': 'Prospective Students, Parents, Alumni & General Public',
                'can_add': [
                    'None (Read-Only access)'
                ],
                'can_change': [
                    'None'
                ],
                'can_remove': [
                    'None'
                ],
                'special_privilege': 'Read-only access to Institutional Overview, Academic Departments, Faculty Directory, Campus Facilities, and Live Google Maps Navigation.',
                'order': 6
            }
        ]

        for p_data in role_privileges_data:
            RolePrivilege.objects.update_or_create(
                role=p_data['role'],
                defaults=p_data
            )
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(role_privileges_data)} Role Privileges populated in database."))

        # 8. Governance Structure Nodes
        governance_nodes_data = [
            {
                'node_id': 'tier-1-trust',
                'tier': 1,
                'tier_name': 'Apex Governance',
                'tier_color': '#4f46e5',
                'title': 'Board of Trustees (LJK Trust)',
                'leader': 'Prof. B.M. Peerzada (Founder) & Shri Manishbhai Shah (Vice President)',
                'division': 'Governance & Trust',
                'icon': 'bi-bank',
                'badge': 'Apex Governing Body',
                'badge_color': 'bg-primary',
                'location': 'Central Trust Office, Block A',
                'email': 'trust@ljiet.edu.in',
                'phone': '+91 79 2685 0001',
                'description': 'Supreme statutory governing authority overseeing strategic growth, institutional policy formulation, capital allocation, and compliance with AICTE, GTU, and State Education authorities.',
                'privileges': 'Admin Rights: Approve institution bylaws, long-term capital investments, and apex executive appointments.',
                'responsibilities': [
                    'Long-term strategic blueprint & institutional accreditation guidance',
                    'Budget approval, infrastructure funding & campus expansions',
                    'Final authority on statutory bylaws and administrative appointments',
                    'Fostering societal impact and educational philanthropy'
                ],
                'children_ids': ['tier-1-advisory', 'tier-2-principal'],
                'order': 1
            },
            {
                'node_id': 'tier-1-advisory',
                'tier': 1,
                'tier_name': 'Apex Governance',
                'tier_color': '#4f46e5',
                'title': 'Academic & Industry Advisory Council',
                'leader': 'Governing Council (Eminent Educationists & Industry Leaders)',
                'division': 'Governance & Trust',
                'icon': 'bi-mortarboard',
                'badge': 'Advisory Body',
                'badge_color': 'bg-indigo text-white',
                'location': 'Senate Hall, Directorate Suite',
                'email': 'advisory@ljiet.edu.in',
                'phone': '+91 79 2685 0002',
                'description': 'Eminent panel consisting of AICTE/GTU nominees, IIT alumni, and enterprise CTOs providing academic guidance and future-ready curriculum development.',
                'privileges': 'Advisory Rights: Recommend curriculum changes, review emerging industry domains, and guide MoUs.',
                'responsibilities': [
                    'Industry 4.0 curriculum alignment & skill development review',
                    'Evaluation of international academic partnerships & MoU frameworks',
                    'Guidance on research incubation and technology transfer initiatives'
                ],
                'children_ids': [],
                'order': 2
            },
            {
                'node_id': 'tier-2-principal',
                'tier': 2,
                'tier_name': 'Executive Directorate',
                'tier_color': '#0284c7',
                'title': 'Principal & Campus Director',
                'leader': 'Dr. Rajendrasinh Jadeja (Ph.D., Senior Professor)',
                'division': 'Executive Directorate',
                'icon': 'bi-person-workspace',
                'badge': 'Chief Executive Officer',
                'badge_color': 'bg-info text-white',
                'location': 'Directorate Suite, Main Administrative Block, Floor 1',
                'email': 'principal@ljiet.edu.in',
                'phone': '+91 79 2685 0010',
                'description': 'Executive head responsible for overall academic administration, regulatory liaisons with GTU/AICTE, institutional excellence, and holistic campus development.',
                'privileges': 'Super Admin/Executive: Add, change, and remove all institutional policies, departments, faculty, and committee heads.',
                'responsibilities': [
                    'Execution of academic policies, university guidelines & NBA/NAAC standards',
                    'Supervision of departmental heads, deans, and research clusters',
                    'Presiding over Central Disciplinary Committee and College Council',
                    'Institutional public relations and international collaborations'
                ],
                'children_ids': ['tier-2-dean-academics', 'tier-2-dean-rnd', 'tier-2-dean-student-affairs'],
                'order': 1
            },
            {
                'node_id': 'tier-2-dean-academics',
                'tier': 2,
                'tier_name': 'Executive Directorate',
                'tier_color': '#0284c7',
                'title': 'Dean of Academic Affairs',
                'leader': 'Prof. Dr. Snehal Patel (Ph.D.)',
                'division': 'Executive Directorate',
                'icon': 'bi-journal-check',
                'badge': 'Academic Leadership',
                'badge_color': 'bg-info text-white',
                'location': 'Academic Section, Block B, Floor 2',
                'email': 'dean.academics@ljiet.edu.in',
                'phone': '+91 79 2685 0011',
                'description': 'Directs curriculum delivery, outcome-based education (OBE) compliance, lecture schedules, examination schedules, and faculty pedagogical training.',
                'privileges': 'Admin Rights: Manage academic calendars, course structures, and pedagogical audits.',
                'responsibilities': [
                    'Academic calendar formulation & GTU syllabus implementation',
                    'Continuous Internal Evaluation (CIE) audits and moderation',
                    'Faculty Performance Appraisal and pedagogical development programs'
                ],
                'children_ids': ['tier-3-hod-ce', 'tier-3-hod-cse', 'tier-3-hod-it', 'tier-3-hod-aiml', 'tier-3-hod-mech', 'tier-3-hod-civil', 'tier-3-hod-ee'],
                'order': 2
            },
            {
                'node_id': 'tier-2-dean-rnd',
                'tier': 2,
                'tier_name': 'Executive Directorate',
                'tier_color': '#0284c7',
                'title': 'Dean of R&D & LJ Innovation Village',
                'leader': 'Prof. Dr. Manish M. Patel',
                'division': 'Executive Directorate',
                'icon': 'bi-lightbulb-fill',
                'badge': 'Innovation & Incubation',
                'badge_color': 'bg-warning text-dark',
                'location': 'LJ Innovation Village, Block D',
                'email': 'dean.rnd@ljiet.edu.in',
                'phone': '+91 79 2685 0012',
                'description': 'Heads intellectual property filings, patent drafting, DST/AICTE sponsored research projects, and startup incubation under SSIP and MSME grants.',
                'privileges': 'Admin Rights: Approve startup seed grants, sanction patent filings, and manage incubation lab assets.',
                'responsibilities': [
                    'Grant management and government research funding acquisition',
                    'Mentoring student startup founders and intellectual property disclosures',
                    'Interdisciplinary research clusters and industry consultancy'
                ],
                'children_ids': ['tier-4-ipr-cell'],
                'order': 3
            },
            {
                'node_id': 'tier-2-dean-student-affairs',
                'tier': 2,
                'tier_name': 'Executive Directorate',
                'tier_color': '#0284c7',
                'title': 'Dean of Student Welfare & Campus Life',
                'leader': 'Prof. Hardik Dave',
                'division': 'Executive Directorate',
                'icon': 'bi-people-fill',
                'badge': 'Student Affairs',
                'badge_color': 'bg-success text-white',
                'location': 'Student Affairs Complex, Ground Floor',
                'email': 'dean.students@ljiet.edu.in',
                'phone': '+91 79 2685 0013',
                'description': 'Oversees student governance, campus societies, cultural festivals, sports, hostel life, wellness, and grievance redressal mechanisms.',
                'privileges': 'Admin Rights: Sanction student clubs, approve major festival budgets, oversee disciplinary resolutions.',
                'responsibilities': [
                    'Patronage of Central Student Representative Council (SRC)',
                    'Club governance, cultural festivals (L.J. Innovation Festival), and technical summits',
                    'Hostel administration, anti-ragging vigilance, and counseling cell'
                ],
                'children_ids': ['tier-4-cdc', 'tier-5-src', 'tier-5-clubs'],
                'order': 4
            },
            {
                'node_id': 'tier-3-hod-ce',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Computer Engineering (CE)',
                'leader': 'Prof. Dr. Jatin B. Dave (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-laptop',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block A, 3rd Floor',
                'email': 'hod.ce@ljiet.edu.in',
                'phone': '+91 79 2685 0101',
                'description': 'Leads undergraduate and postgraduate programs in Computer Engineering, state-of-the-art cloud labs, and high-performance computing clusters.',
                'privileges': 'HOD Admin Rights: Add, edit, remove departmental faculty profiles, manage lab infrastructure, and assign teaching workloads.',
                'responsibilities': [
                    'Departmental timetable, laboratory infrastructure, and faculty mentorship',
                    'NBA accreditation compliance and outcome attainment mapping',
                    'Student academic progress monitoring and parent-teacher liaisons'
                ],
                'children_ids': [],
                'order': 1
            },
            {
                'node_id': 'tier-3-hod-cse',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Computer Science & Engineering (CSE)',
                'leader': 'Prof. Dr. Priya Shah (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-code-slash',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block A, 4th Floor',
                'email': 'hod.cse@ljiet.edu.in',
                'phone': '+91 79 2685 0102',
                'description': 'Oversees algorithms, software engineering, cyber-security, and scalable web architecture specializations with dedicated hackathon cells.',
                'privileges': 'HOD Admin Rights: Manage CSE faculty, laboratories, coding bootcamps, and project evaluations.',
                'responsibilities': [
                    'Industry project allocation and capstone evaluation boards',
                    'Coding bootcamps, competitive programming, and GitHub classroom setups'
                ],
                'children_ids': [],
                'order': 2
            },
            {
                'node_id': 'tier-3-hod-it',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Information Technology (IT)',
                'leader': 'Prof. Dr. Nirav Sharma (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-hdd-network',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block B, 2nd Floor',
                'email': 'hod.it@ljiet.edu.in',
                'phone': '+91 79 2685 0103',
                'description': 'Directs networking, distributed systems, information security, database management, and mobile application engineering research.',
                'privileges': 'HOD Admin Rights: Manage IT faculty, Cisco networking academy setups, and student certifications.',
                'responsibilities': [
                    'Cisco Networking Academy and cloud lab infrastructure management',
                    'Continuous assessment and student skill certification tracks'
                ],
                'children_ids': [],
                'order': 3
            },
            {
                'node_id': 'tier-3-hod-aiml',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - AI & Machine Learning (AI & ML)',
                'leader': 'Prof. Dr. Alok Kumar (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-cpu',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block A, 5th Floor',
                'email': 'hod.aiml@ljiet.edu.in',
                'phone': '+91 79 2685 0104',
                'description': 'Spearheads deep learning, computer vision, natural language processing, GPU clusters, and applied generative AI research for students.',
                'privileges': 'HOD Admin Rights: Supervise GPU supercomputing lab, assign AI faculty, and oversee AI capstones.',
                'responsibilities': [
                    'Supercomputing laboratory administration (NVIDIA DGX systems)',
                    'AI industry projects and real-world Kaggle competitions'
                ],
                'children_ids': [],
                'order': 4
            },
            {
                'node_id': 'tier-3-hod-mech',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Mechanical Engineering',
                'leader': 'Prof. Dr. Ketan Patel (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-gear-fill',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Workshop Complex & Block C',
                'email': 'hod.mech@ljiet.edu.in',
                'phone': '+91 79 2685 0105',
                'description': 'Manages CNC manufacturing, thermal engineering, robotics, CAD/CAM simulation, and SAE BAJA student racing vehicle fabrication.',
                'privileges': 'HOD Admin Rights: Supervise workshops, safety equipment, and mechanical faculty allocations.',
                'responsibilities': [
                    'Heavy engineering workshop safety protocols and machinery maintenance',
                    'SAE BAJA & Formula Student racing team mentorship'
                ],
                'children_ids': [],
                'order': 5
            },
            {
                'node_id': 'tier-3-hod-civil',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Civil Engineering',
                'leader': 'Prof. Dr. Hiren Patel (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-buildings',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block C, Ground Floor',
                'email': 'hod.civil@ljiet.edu.in',
                'phone': '+91 79 2685 0106',
                'description': 'Coordinates structural testing, geotechnical engineering, surveying with GIS/Total Stations, and environmental pollution testing labs.',
                'privileges': 'HOD Admin Rights: Oversee civil testing consultancy, faculty schedules, and material lab instruments.',
                'responsibilities': [
                    'Government material testing consultancy and structural health audits',
                    'Field surveys, site visits, and smart city infrastructure projects'
                ],
                'children_ids': [],
                'order': 6
            },
            {
                'node_id': 'tier-3-hod-ee',
                'tier': 3,
                'tier_name': 'Academic Departments',
                'tier_color': '#059669',
                'title': 'Head of Department - Electrical Engineering',
                'leader': 'Prof. Dr. Dipak Dave (Professor & HOD)',
                'division': 'Academic Departments',
                'icon': 'bi-lightning-charge-fill',
                'badge': 'Department HOD',
                'badge_color': 'bg-success',
                'location': 'Block B, 1st Floor',
                'email': 'hod.ee@ljiet.edu.in',
                'phone': '+91 79 2685 0107',
                'description': 'Directs power systems, renewable solar microgrids, electric vehicle drives, and IoT power electronics development.',
                'privileges': 'HOD Admin Rights: Manage EV power electronics lab, high voltage safety, and electrical faculty.',
                'responsibilities': [
                    'Campus solar plant monitoring & high voltage testing safety',
                    'EV drivetrain research and automation micro-controller labs'
                ],
                'children_ids': [],
                'order': 7
            },
            {
                'node_id': 'tier-4-iqac',
                'tier': 4,
                'tier_name': 'Statutory & Quality Cells',
                'tier_color': '#d97706',
                'title': 'Internal Quality Assurance Cell (IQAC)',
                'leader': 'Coordinator: Prof. Dr. Snehal Patel & Senior Committee',
                'division': 'Statutory & Quality Cells',
                'icon': 'bi-shield-check',
                'badge': 'Statutory Body',
                'badge_color': 'bg-warning text-dark',
                'location': 'Quality Wing, Directorate',
                'email': 'iqac@ljiet.edu.in',
                'phone': '+91 79 2685 0020',
                'description': 'Responsible for institutional quality benchmarks, NAAC/NBA accreditation self-study reports, and continuous quality audits.',
                'privileges': 'Coordinator Rights: Publish quality criteria, audit academic departments, collect multi-stakeholder feedback.',
                'responsibilities': [
                    'Conducting internal and external academic & administrative audits',
                    'Collecting and analyzing feedback from students, alumni, and employers',
                    'Organizing quality workshops and institutional documentation'
                ],
                'children_ids': [],
                'order': 1
            },
            {
                'node_id': 'tier-4-cdc',
                'tier': 4,
                'tier_name': 'Statutory & Quality Cells',
                'tier_color': '#d97706',
                'title': 'Central Disciplinary Committee (CDC) & Anti-Ragging',
                'leader': 'Chairman: Principal | Convener: Dean of Student Affairs',
                'division': 'Statutory & Quality Cells',
                'icon': 'bi-shield-lock-fill',
                'badge': 'Statutory Body',
                'badge_color': 'bg-danger text-white',
                'location': 'Disciplinary Cell, Main Building',
                'email': 'antiragging@ljiet.edu.in',
                'phone': '+91 79 2685 0021',
                'description': 'Enforces the GTU code of conduct, campus ethics, anti-ragging surveillance squads, and confidential grievance hearings.',
                'privileges': 'Statutory Enforcement: Issue summons, conduct disciplinary hearings, recommend suspensions/penalties.',
                'responsibilities': [
                    'Zero tolerance enforcement of Supreme Court anti-ragging guidelines',
                    'Investigation of disciplinary infractions and code violations',
                    'Issuance of formal warnings, parental summons, or restorative actions'
                ],
                'children_ids': [],
                'order': 2
            },
            {
                'node_id': 'tier-4-tnp',
                'tier': 4,
                'tier_name': 'Statutory & Quality Cells',
                'tier_color': '#d97706',
                'title': 'Training & Corporate Placement Cell (T&P)',
                'leader': 'Head of Corporate Relations & TPO Officers',
                'division': 'Statutory & Quality Cells',
                'icon': 'bi-briefcase-fill',
                'badge': 'Corporate Relations',
                'badge_color': 'bg-primary text-white',
                'location': 'Placement Complex, Block D',
                'email': 'placements@ljiet.edu.in',
                'phone': '+91 79 2685 0022',
                'description': 'Connects graduating engineers with top multinational corporations, arranges pre-placement training, mock interviews, and industry internships.',
                'privileges': 'Placement Admin: Post corporate drives, verify student eligibility, schedule interview rounds.',
                'responsibilities': [
                    'On-campus recruitment drives by Tier-1 tech giants and core engineering firms',
                    'Aptitude, communication, and technical interview preparation programs',
                    'Summer and final semester industrial internship facilitation'
                ],
                'children_ids': [],
                'order': 3
            },
            {
                'node_id': 'tier-4-coe',
                'tier': 4,
                'tier_name': 'Statutory & Quality Cells',
                'tier_color': '#d97706',
                'title': 'Office of Controller of Examinations (COE)',
                'leader': 'Exam Superintendent & Controller of Exams',
                'division': 'Statutory & Quality Cells',
                'icon': 'bi-file-earmark-check-fill',
                'badge': 'Examination Authority',
                'badge_color': 'bg-secondary text-white',
                'location': 'Central Examination Block',
                'email': 'exams@ljiet.edu.in',
                'phone': '+91 79 2685 0023',
                'description': 'Administers mid-term university examinations, hall tickets, paper setting confidentiality, and official GTU exam centers.',
                'privileges': 'Examination Admin: Issue hall tickets, enforce exam guidelines, submit internal marks to GTU.',
                'responsibilities': [
                    'Secure printing and distribution of assessment question papers',
                    'Hall ticket issuance and squad supervision during exams',
                    'Compilation and submission of Continuous Evaluation scores to GTU'
                ],
                'children_ids': [],
                'order': 4
            },
            {
                'node_id': 'tier-4-ipr-cell',
                'tier': 4,
                'tier_name': 'Statutory & Quality Cells',
                'tier_color': '#d97706',
                'title': 'Innovation & Intellectual Property Cell (IPR)',
                'leader': 'IPR Officer & Legal Tech Advisory Panel',
                'division': 'Statutory & Quality Cells',
                'icon': 'bi-award',
                'badge': 'Patent & IP Cell',
                'badge_color': 'bg-dark text-white',
                'location': 'Innovation Village, Block D',
                'email': 'ipr@ljiet.edu.in',
                'phone': '+91 79 2685 0024',
                'description': 'Provides end-to-end patent searching, drafting, provisional filing, and copyright registrations for student and faculty inventors.',
                'privileges': 'IPR Officer: Review patent disclosures, disburse SSIP grants, manage commercial licensing agreements.',
                'responsibilities': [
                    'Financial support for patent applications under SSIP grants',
                    'Conducting patent workshops and prior-art search mentorship',
                    'Commercialization and startup licensing agreements'
                ],
                'children_ids': [],
                'order': 5
            },
            {
                'node_id': 'tier-5-src',
                'tier': 5,
                'tier_name': 'Student Body Governance',
                'tier_color': '#7c3aed',
                'title': 'Central Student Representative Council (SRC)',
                'leader': 'President & Vice President (Elected Student Representatives)',
                'division': 'Student Governance',
                'icon': 'bi-person-badge',
                'badge': 'Student Council',
                'badge_color': 'bg-purple text-white',
                'location': 'Student Council Lounge, Sports Complex',
                'email': 'src@ljiet.edu.in',
                'phone': '+91 79 2685 0030',
                'description': 'Elected democratic voice of the student body, representing student feedback in institutional committees and orchestrating campus festivals.',
                'privileges': 'Student Rep Rights: Submit student feedback to Directorate, propose student welfare initiatives, manage festival volunteers.',
                'responsibilities': [
                    'Liaison between student body, HODs, and Campus Directorate',
                    'Organization of annual cultural extravaganza (L.J. Fest) & Sports Week',
                    'Championing student welfare initiatives, cafeteria quality, and campus life'
                ],
                'children_ids': [],
                'order': 1
            },
            {
                'node_id': 'tier-5-clubs',
                'tier': 5,
                'tier_name': 'Student Body Governance',
                'tier_color': '#7c3aed',
                'title': 'Clubs & Technical Chapters Executive Board',
                'leader': 'Club Presidents & Society Conveners (Decentralized Governance)',
                'division': 'Student Governance',
                'icon': 'bi-star-fill',
                'badge': 'Student Societies',
                'badge_color': 'bg-success text-white',
                'location': 'Activity Centre, Student Hub',
                'email': 'clubs@ljiet.edu.in',
                'phone': '+91 79 2685 0031',
                'description': 'Network of 15+ student societies (Coding, Robotics, Music, Dance, Sports, Literature, Social) operating under decentralized quorum voting.',
                'privileges': 'Club Leader Rights: Post announcements, create events, upload documents, and cast official +1/-1 Quorum Votes on join requests.',
                'responsibilities': [
                    'Hosting state-level hackathons, coding contests, and technical symposiums',
                    'Decentralized membership induction and peer review voting',
                    'Representing the institution in national and international competitions'
                ],
                'children_ids': [],
                'order': 2
            }
        ]

        for node_data in governance_nodes_data:
            GovernanceNode.objects.update_or_create(
                node_id=node_data['node_id'],
                defaults=node_data
            )
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(governance_nodes_data)} Governance Hierarchy Nodes populated in database."))

        # 9. Governance Workflows
        workflows_data = [
            {
                'title': 'Academic Syllabus & Curriculum Revision Workflow',
                'icon': 'bi-journal-code',
                'badge': 'Curriculum Lifecycle',
                'badge_color': 'bg-primary',
                'description': 'Procedural approval flow for introducing emerging technology electives and syllabus upgrades aligned with AICTE & Industry 4.0 standards.',
                'steps': [
                    { 'step': 1, 'title': 'Department Faculty Review', 'desc': 'Subject matter experts and professors draft syllabus modifications based on OBE outcome mapping.', 'role': 'Faculty & HOD', 'color': '#059669' },
                    { 'step': 2, 'title': 'Industry Advisory Board Evaluation', 'desc': 'Advisory council and industry leaders review proposed modules for job market readiness.', 'role': 'Advisory Council', 'color': '#4f46e5' },
                    { 'step': 3, 'title': 'Academic Council Ratification', 'desc': 'Dean Academics and Principal review syllabus and forward it to GTU for formal board approval.', 'role': 'Dean & Principal', 'color': '#0284c7' },
                    { 'step': 4, 'title': 'System & Portal Deployment', 'desc': 'Super Admin uploads finalized curriculum, OBE rubrics, and lab manuals to College OS.', 'role': 'Super Admin', 'color': '#dc2626' }
                ],
                'order': 1
            },
            {
                'title': 'Student Club Event & Budget Sanction Lifecycle',
                'icon': 'bi-calendar-check',
                'badge': 'Activity Sanction',
                'badge_color': 'bg-success',
                'description': 'Official clearance protocol for organizing collegiate hackathons, workshops, guest lectures, and inter-college cultural events.',
                'steps': [
                    { 'step': 1, 'title': 'Club Executive Proposal', 'desc': 'Club President & Event Coordinator draft event agenda, resource requirements, and estimated budget.', 'role': 'Club Leaders', 'color': '#d97706' },
                    { 'step': 2, 'title': 'Faculty Mentor Endorsement', 'desc': 'Designated Faculty Advisor reviews proposal for academic suitability and student engagement.', 'role': 'Faculty Mentor', 'color': '#059669' },
                    { 'step': 3, 'title': 'Dean Student Welfare Sanction', 'desc': 'Dean of Student Affairs reviews venue availability, security logistics, and financial disbursements.', 'role': 'Dean Student Affairs', 'color': '#0284c7' },
                    { 'step': 4, 'title': 'Public Announcement & Live Registration', 'desc': 'Event is published to College OS Club Portal with online registration, schedule, and volunteer rosters.', 'role': 'Club Executives', 'color': '#7c3aed' }
                ],
                'order': 2
            },
            {
                'title': 'Student Grievance Redressal & Anti-Ragging Inquiry',
                'icon': 'bi-shield-shaded',
                'badge': 'Statutory Integrity',
                'badge_color': 'bg-danger',
                'description': 'Confidential, time-bound statutory inquiry process ensuring student safety, equality, and zero tolerance against campus ragging.',
                'steps': [
                    { 'step': 1, 'title': 'Confidential Incident Filing', 'desc': 'Student submits grievance or inquiry report through confidential portal or physical grievance box.', 'role': 'Enrolled Student', 'color': '#7c3aed' },
                    { 'step': 2, 'title': 'Preliminary Fact-Finding Review', 'desc': 'CDC Convener and anti-ragging squad review evidence within 24 hours of report submission.', 'role': 'CDC Committee', 'color': '#d97706' },
                    { 'step': 3, 'title': 'Formal Disciplinary Hearing', 'desc': 'Principal convenes committee hearing with all concerned parties adhering to natural justice.', 'role': 'Central Committee', 'color': '#dc2626' },
                    { 'step': 4, 'title': 'Resolution & Corrective Action', 'desc': 'Formal directive, counseling support, or corrective sanctions enacted with documented record.', 'role': 'Directorate', 'color': '#0284c7' }
                ],
                'order': 3
            },
            {
                'title': 'Decentralized Club Membership Induction (Quorum Voting)',
                'icon': 'bi-check2-circle',
                'badge': 'Decentralized Democracy',
                'badge_color': 'bg-warning text-dark',
                'description': 'Cryptographic, peer-reviewed voting mechanism where club student leaders vote collectively to induct new members without administrative bottleneck.',
                'steps': [
                    { 'step': 1, 'title': 'Candidate Application', 'desc': 'Student submits Statement of Purpose, skills, and portfolio via the Club Join Portal.', 'role': 'Applicant Student', 'color': '#7c3aed' },
                    { 'step': 2, 'title': 'Peer Leader Review', 'desc': 'Club Leaders (President, VP, Tech Lead) receive instant notification with candidate application details.', 'role': 'Club Leaders', 'color': '#d97706' },
                    { 'step': 3, 'title': 'Quorum Voting (+1 / -1)', 'desc': 'Each leader casts an individual vote with mandatory review remarks stored immutably in DB.', 'role': 'Authorised Leaders', 'color': '#059669' },
                    { 'step': 4, 'title': 'Automatic Resolution Trigger', 'desc': 'Upon reaching majority threshold (floor(N/2)+1), status flips to APPROVED with automated membership generation.', 'role': 'Smart Consensus Engine', 'color': '#4f46e5' }
                ],
                'order': 4
            }
        ]

        for w_data in workflows_data:
            GovernanceWorkflow.objects.update_or_create(
                title=w_data['title'],
                defaults=w_data
            )
        self.stdout.write(self.style.SUCCESS(f"[OK] {len(workflows_data)} Statutory Governance Workflows populated in database."))

        self.stdout.write(self.style.SUCCESS("\nOfficial LJIET Campus Module Data Population Complete (100% Database Sourced)!"))

