from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.decorators import login_required, user_passes_test
from django.views.decorators.http import require_POST
from django.http import HttpResponseForbidden
from .models import MasterStudent, ImportHistory
from django.core.files.storage import FileSystemStorage
import os
import re
import time

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

def extract_student_data(pdf_path):
    students = []
    metrics = {
        'pages_read': 0,
        'rows_detected': 0,
        'valid_student_rows': 0,
        'skipped_metadata_rows': 0,
        'skipped_invalid_rows': 0,
    }
    
    if not pdfplumber:
        return students, metrics
        
    header_map = None
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            metrics['pages_read'] += 1
            tables = page.extract_tables()
            
            for table in tables:
                for row in table:
                    metrics['rows_detected'] += 1
                    
                    if not row:
                        continue
                        
                    clean_row = [str(cell).strip() if cell is not None else "" for cell in row]
                    raw_upper = ' '.join(clean_row).upper()
                    
                    if 'ENROLLMENT' in raw_upper and 'NAME' in raw_upper:
                        header_map = {}
                        for idx, cell in enumerate(clean_row):
                            cell_upper = str(cell).upper().strip()
                            if 'DEPARTMENT' in cell_upper: header_map['SY'] = idx
                            elif 'SY' in cell_upper and 'SYSTEM' not in cell_upper: header_map['SY'] = idx
                            elif 'ENROLLMENT' in cell_upper: header_map['ENROLLMENT'] = idx
                            elif 'STUDENT NAME' in cell_upper or 'NAME OF STUDENT' in cell_upper or cell_upper == 'NAME': header_map['NAME'] = idx
                            elif 'BRANCH' in cell_upper: header_map['BRANCH'] = idx
                            elif 'DIV' in cell_upper: header_map['DIVISION'] = idx
                            elif 'ROLL' in cell_upper: header_map['ROLL'] = idx
                        if 'ENROLLMENT' in header_map and 'NAME' in header_map:
                            metrics['skipped_metadata_rows'] += 1
                            continue
                            
                    if not header_map:
                        metrics['skipped_metadata_rows'] += 1
                        continue

                    if any(term in raw_upper for term in ['INSTITUTE', 'L J INSTITUTE', 'MARKSHEET', 'SEMESTER', 'PAGE', 'GRAND TOTAL']):
                        metrics['skipped_metadata_rows'] += 1
                        continue
                        
                    try:
                        enrollment = clean_row[header_map.get('ENROLLMENT', -1)] if 'ENROLLMENT' in header_map else ''
                        name = clean_row[header_map.get('NAME', -1)].replace('\n', ' ').strip() if 'NAME' in header_map else ''
                        branch = clean_row[header_map.get('BRANCH', -1)] if 'BRANCH' in header_map else ''
                        division = clean_row[header_map.get('DIVISION', -1)] if 'DIVISION' in header_map else ''
                        roll_number = clean_row[header_map.get('ROLL', -1)] if 'ROLL' in header_map else ''
                        sy = clean_row[header_map.get('SY', -1)] if 'SY' in header_map else ''
                    except IndexError:
                        metrics['skipped_invalid_rows'] += 1
                        continue
                    
                    if not enrollment or not enrollment.isdigit() or len(enrollment) < 13 or len(enrollment) > 15:
                        metrics['skipped_invalid_rows'] += 1
                        continue
                        
                    if not name or name.upper() == "VALUE" or name.upper() == "NAME OF STUDENT":
                        metrics['skipped_invalid_rows'] += 1
                        continue
                        
                    if not branch:
                        metrics['skipped_invalid_rows'] += 1
                        continue
                        
                    if sy.strip().upper() not in ['SY-1', 'SY-2', 'SY-3', 'SY-4']:
                        metrics['skipped_invalid_rows'] += 1
                        print(f"Skipped invalid row (bad SY parameter): {sy}")
                        continue
                        
                    if not any(s['enrollment'] == enrollment for s in students):
                        students.append({
                            'enrollment': enrollment,
                            'name': name,
                            'branch': branch,
                            'division': division,
                            'roll_number': roll_number,
                            'sy': sy.strip().upper()
                        })
                        metrics['valid_student_rows'] += 1
                    else:
                        metrics['skipped_invalid_rows'] += 1

    return students, metrics

def import_students(request):
    if request.method == 'POST' and request.FILES.get('pdf_file'):
        pdf_file = request.FILES['pdf_file']
        fs = FileSystemStorage()
        filename = fs.save(pdf_file.name, pdf_file)
        file_path = fs.path(filename)
        
        if not pdfplumber:
            messages.error(request, "pdfplumber library is not installed.")
            return redirect('import_students')
            
        try:
            start_time = time.time()
            extracted_data, metrics = extract_student_data(file_path)
            
            inserted = 0
            duplicate_enrollments = 0
            failed = 0
            
            for item in extracted_data:
                try:
                    obj, created = MasterStudent.objects.get_or_create(
                        enrollment_number=item['enrollment'],
                        defaults={
                            'student_name': item['name'],
                            'branch': item['branch'],
                            'division': item['division'],
                            'roll_number': item['roll_number'],
                            'sy': item['sy']
                        }
                    )
                    if not created:
                        obj.student_name = item['name']
                        obj.branch = item['branch']
                        obj.division = item['division']
                        obj.roll_number = item['roll_number']
                        obj.sy = item['sy']
                        obj.save()
                        duplicate_enrollments += 1
                    else:
                        inserted += 1
                except Exception as e:
                    failed += 1
                    
            ImportHistory.objects.create(
                filename=pdf_file.name,
                total_found=metrics['valid_student_rows'],
                inserted=inserted,
                skipped=duplicate_enrollments,
                failed=failed
            )
            
            process_time = round(time.time() - start_time, 2)
            
            if metrics['pages_read'] > 0:
                msg = (f"Processing Time: {process_time}s | "
                       f"Pages Read: {metrics['pages_read']} | "
                       f"Rows Detected: {metrics['rows_detected']} | "
                       f"Students Imported: {inserted} | "
                       f"Duplicates Skipped: {duplicate_enrollments} | "
                       f"Metadata Rows Skipped: {metrics['skipped_metadata_rows']} | "
                       f"Invalid Rows Skipped: {metrics['skipped_invalid_rows']}")
                messages.success(request, msg)
            else:
                messages.warning(request, "No tables were read from the document.")
            
        except Exception as e:
            messages.error(request, f"An Error occurred processing PDF: {str(e)}")
        finally:
            if os.path.exists(file_path):
                os.remove(file_path)
                
        return redirect('import_students')

    history = ImportHistory.objects.all().order_by('-created_at')[:15]
    return render(request, 'core/import_students.html', {'history': history})

@login_required
@require_POST
def clear_database(request):
    """Secure endpoint to wipe designated imported databases. Future-ready architecture."""
    if not request.user.is_superuser and not request.user.is_staff:
        return HttpResponseForbidden("You do not have permission to perform this action.")
    
    target = request.POST.get('target_db', 'master_student')
    
    try:
        if target == 'master_student':
            MasterStudent.objects.all().delete()
            ImportHistory.objects.all().delete()
            messages.success(request, "Master Student database cleared successfully.")
        
        # Expandability hook for future phases (marks, attendance, etc.)
        # elif target == 'marks':
        #     Marks.objects.all().delete()
        #     messages.success(request, "Marks database cleared successfully.")
            
        else:
            messages.error(request, "Invalid database target specified.")
            
    except Exception as e:
        messages.error(request, f"Critical error during database wipe: {str(e)}")
        
    return redirect('import_students')

def root_redirect_view(request):
    from django.shortcuts import redirect
    if request.user.is_authenticated:
        return redirect('home')
    return redirect('login')

@login_required(login_url='login')
def my_profile(request):
    student = getattr(request.user, 'student_profile', None)
    
    if request.method == 'POST':
        if 'profile_picture' in request.FILES:
            if student:
                student.profile_picture = request.FILES['profile_picture']
                student.save()
                messages.success(request, "Profile picture updated successfully!")
            else:
                messages.error(request, "Error: Administrative accounts cannot set native student profile pictures.")
        return redirect('my_profile')
        
    return render(request, 'core/my_profile.html', {'student': student})

@login_required(login_url='login')
def os_placeholder(request, module_key):
    """Generic view that renders premium empty states for unbuilt OS applications."""
    if module_key == 'internal_marks':
        from django.shortcuts import redirect
        return redirect('internal_marks_router')
        
    study_keys = {'study_hub': 'studyhub_router', 'notes': 'studyhub_student_notes', 'question_bank': 'studyhub_student_qb', 'syllabus': 'studyhub_student_syllabus', 'books': 'studyhub_student_books'}
    if module_key in study_keys:
        from django.shortcuts import redirect
        return redirect(study_keys[module_key])
        
    if module_key == 'attendance':
        from django.shortcuts import redirect
        if request.user.is_superuser or request.user.groups.filter(name__in=['Faculty', 'Admin']).exists():
            return redirect('attendance_admin')
        return redirect('attendance_student')

    # Master directory of all modules requested.
    OS_MODULES = {
        # Profile (Other features handled directly via explicit views)
        'change_password': {'t': 'Change Password', 'i': 'bi-shield-lock', 'd': 'Securely update your login credentials.', 'features': ['Password strength validation', 'Security log']},
        
        # Academics
        'academic_calendar': {'t': 'Academic Calendar', 'i': 'bi-calendar3', 'd': 'Global college schedule including holidays and exams.', 'features': ['Term start/end dates', 'Exam schedules', 'Holidays']},
        'timetable': {'t': 'Timetable', 'i': 'bi-table', 'd': 'Your personalized daily and weekly lecture schedule.', 'features': ['Live updates from faculty', 'Downloadable formats']},
        'attendance': {'t': 'Attendance Analytics', 'i': 'bi-person-check', 'd': 'Detailed views of your physical attendance.', 'features': ['Overall Attendance', 'Subject-wise Attendance', 'Leave Requests']},
        'subjects': {'t': 'Enrolled Subjects', 'i': 'bi-journal-bookmark', 'd': 'Overview of syllabus and credit structure.', 'features': ['Course Outcomes', 'Faculty details']},
        'internal_marks': {'t': 'Internal Marks (T1, T2, T3, T4)', 'i': 'bi-123', 'd': 'Continuous evaluation performance metrics.', 'features': ['Term test comparisons', 'Class average overlay']},
        'semester_marksheet': {'t': 'Semester Marksheet', 'i': 'bi-file-earmark-medical', 'd': 'Final university grading reports.', 'features': ['SPI/CPI Calculation', 'Printable verified transcripts']},

        # Study Hub
        'notes': {'t': 'Lecture Notes', 'i': 'bi-journal-text', 'd': 'Peer-shared and faculty-uploaded study material.', 'features': ['Downloadable PDFs', 'Version history']},
        'question_bank': {'t': 'Question Bank', 'i': 'bi-patch-question', 'd': 'Previous year question papers and model answers.', 'features': ['Module-wise segregation', 'Important markings']},
        'syllabus': {'t': 'Syllabus Tracker', 'i': 'bi-list-check', 'd': 'Monitor completion status of course syllabus.', 'features': ['Progress bars', 'Faculty updates']},
        'ppts': {'t': 'Presentation Slides', 'i': 'bi-file-easel', 'd': 'Classroom slide decks.', 'features': ['Quick viewer', 'Offline caching']},
        'books': {'t': 'Books & Resources', 'i': 'bi-book-half', 'd': 'Digital library and physical library integration.', 'features': ['Reference links', 'Availability check']},

        # Campus
        'about_college': {'t': 'About College', 'i': 'bi-bank', 'd': 'Institution history and mission.', 'features': ['Virtual tour links']},
        'departments': {'t': 'Academic Departments', 'i': 'bi-diagram-3', 'd': 'Explore various branches and centers of excellence.', 'features': ['HOD Information', 'Lab facilities']},
        'faculty_directory': {'t': 'Faculty Directory', 'i': 'bi-people', 'd': 'Contact information for professors.', 'features': ['Consultation timings', 'Research areas']},
        'campus_facilities': {'t': 'Campus Facilities', 'i': 'bi-building', 'd': 'Hostel, transport, and canteen information.', 'features': ['Mess menu', 'Bus routes']},
        'clubs': {'t': 'Clubs & Communities', 'i': 'bi-controller', 'd': 'Extracurricular student organizations.', 'features': ['Join requests', 'Activity calendars']},

        # Notices
        'academic_notices': {'t': 'Academic Notices', 'i': 'bi-bell', 'd': 'Important announcements regarding studies.', 'features': ['Exam forms', 'Fee deadlines']},
        'general_notices': {'t': 'General Notices', 'i': 'bi-megaphone', 'd': 'Campus-wide announcements.', 'features': ['Holiday declarations', 'Administrative updates']},
        'circulars': {'t': 'Official Circulars', 'i': 'bi-file-earmark-text', 'd': 'University or regulatory official documents.', 'features': ['PDF Viewer', 'Mandatory acknowledgment']},

        # Events
        'upcoming_events': {'t': 'Upcoming Events', 'i': 'bi-calendar-event', 'd': 'Fests, workshops, and seminars.', 'features': ['Registration portals', 'RSVP']},
        'registered_events': {'t': 'Registered Events', 'i': 'bi-ticket-perforated', 'd': 'Your active event participations.', 'features': ['Pass generation', 'Venue maps']},
        'certificates': {'t': 'Certificates', 'i': 'bi-award', 'd': 'Digital achievements and participation proofs.', 'features': ['LinkedIn 1-click add', 'Verification QR']},
        'event_gallery': {'t': 'Event Gallery', 'i': 'bi-images', 'd': 'Media from past college events.', 'features': ['High-res downloads', 'Tagging']},

        # Projects
        'my_projects': {'t': 'My Projects', 'i': 'bi-folder', 'd': 'Track current capstone and minor projects.', 'features': ['Progress milestones', 'Mentor feedback']},
        'project_groups': {'t': 'Project Groups', 'i': 'bi-people-fill', 'd': 'Team collaboration and formation.', 'features': ['Find teammates', 'Role assignment']},
        'repository': {'t': 'Project Repository', 'i': 'bi-archive', 'd': 'Past projects developed by seniors.', 'features': ['Search by tech stack', 'Abstracts']},
        'project_submission': {'t': 'Project Submission', 'i': 'bi-cloud-arrow-up', 'd': 'Portal to upload reports and links.', 'features': ['Plagiarism check prep', 'Review status']},

        # Career Hub
        'resume_analyzer': {'t': 'Resume Analyzer', 'i': 'bi-file-person', 'd': 'Upload your resume for instant AI feedback.', 'features': ['Keyword tracking', 'Formatting checks']},
        'github_analyzer': {'t': 'GitHub Profile Analyzer', 'i': 'bi-github', 'd': 'Analyze your GitHub profile.', 'features': ['Repository insights', 'Language statistics', 'Contribution analytics', 'Project recommendations', 'Code quality suggestions']},
        'linkedin_analyzer': {'t': 'LinkedIn Profile Analyzer', 'i': 'bi-linkedin', 'd': 'Match your LinkedIn profile with industry expectations.', 'features': ['Profile completeness', 'Headline optimization']},
        'ats_score': {'t': 'ATS Resume Score', 'i': 'bi-speedometer2', 'd': 'Test how tracking systems read your resume.', 'features': ['Match rate vs Job Description']},
        'skill_gap': {'t': 'Skill Gap Analysis', 'i': 'bi-radar', 'd': 'Identify what you need to learn for target roles.', 'features': ['Market trends', 'Learning paths']},
        'career_roadmap': {'t': 'Career Roadmap', 'i': 'bi-signpost-split', 'd': 'Step-by-step guidance for specific domains.', 'features': ['Timeline tracking']},
        'certifications': {'t': 'Recommended Certifications', 'i': 'bi-patch-check', 'd': 'Valuable credentials based on your branch.', 'features': ['Discount links', 'Validity info']},
        'recommended_projects': {'t': 'Recommended Projects', 'i': 'bi-lightbulb', 'd': 'Ideas to strengthen your portfolio.', 'features': ['Difficulty rating', 'Tech stacks']},

        # AI Hub
        'ai_assistant': {'t': 'AI Campus Assistant', 'i': 'bi-robot', 'd': 'Your 24/7 intelligent college guide.', 'features': ['Query resolution', 'Contextual navigation']},
        'ai_study': {'t': 'AI Study Helper', 'i': 'bi-cpu', 'd': 'Personalized tutoring.', 'features': ['Flashcards generation', 'Concept simplification']},
        'ai_summarizer': {'t': 'AI Notes Summarizer', 'i': 'bi-file-earmark-zip', 'd': 'Convert long PDFs into quick study sheets.', 'features': ['Key points extraction', 'Mind map generation']},
        'ai_questions': {'t': 'AI Question Generator', 'i': 'bi-question-circle', 'd': 'Mock test generation from syllabus topics.', 'features': ['Difficulty scaling', 'Auto-grading']},
        'ai_interview': {'t': 'AI Interview Practice', 'i': 'bi-mic', 'd': 'Simulate technical and HR interviews.', 'features': ['Speech analysis', 'Confidence scoring']},

        # Settings
        'notification_settings': {'t': 'Notification Settings', 'i': 'bi-bell-slash', 'd': 'Control what alerts you receive.', 'features': ['Email toggles', 'In-app priorities']},
        'appearance': {'t': 'Appearance', 'i': 'bi-palette', 'd': 'Customize the OS look and feel.', 'features': ['Dark/Light mode', 'Accent colors']},
        'account_settings': {'t': 'Account Settings', 'i': 'bi-gear', 'd': 'Data privacy and session control.', 'features': ['Active sessions list', 'Data export']},
    }
    
    # Fallback if invalid route is somehow called
    module_data = OS_MODULES.get(module_key, {
        't': 'Under Development',
        'i': 'bi-cone-striped',
        'd': 'This module does not exist or is under construction.',
        'features': []
    })

    context = {
        'page_title': module_data['t'],
        'page_description': module_data['d'],
        'page_icon': module_data['i'],
        'features_list': module_data.get('features', []),
        'page_future': f"This page will automatically connect with the dedicated {module_data['t']} backend in future scalable updates.",
        'module_key': module_key
    }
    return render(request, 'placeholder.html', context)

from django.http import JsonResponse
from .models import Notification

def mark_notifications_read(request):
    if request.user.is_authenticated and request.method == 'POST':
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'unauthorized'}, status=401)
