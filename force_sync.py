import os
import sys
import django
import re

sys.path.append('f:\\Clg OS_P1')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import InternalMarkImport, StudentInternalMark
from core.models import MasterStudent
import fitz

upload = InternalMarkImport.objects.filter(subject='FSD-II').order_by('-uploaded_at').first()
if not upload:
    print("No upload found!")
    sys.exit()

print(f"Force-syncing PDF: {upload.uploaded_pdf.path}")
doc = fitz.open(upload.uploaded_pdf.path)

full_text = ""
for page in doc:
    full_text += page.get_text("text") + "\n"

max_marks = 50.0
max_match = re.search(r'Out of (\d+(?:\.\d+)?)', full_text, re.IGNORECASE)
if max_match:
    max_marks = float(max_match.group(1))

print(f"Found max_marks: {max_marks}")

enrollment_matches = list(re.finditer(r'\b(\d{12,15})\b', full_text))
updated = 0

for i, match in enumerate(enrollment_matches):
    enrollment = match.group(1)
    student = MasterStudent.objects.filter(enrollment_number=enrollment).first()
    
    if student:
        start_idx = match.end()
        end_idx = enrollment_matches[i+1].start() if i + 1 < len(enrollment_matches) else len(full_text)
        
        student_block = full_text[start_idx:end_idx]
        
        status = 'Present'
        if re.search(r'\b(?:AB|Absent)\b', student_block, re.IGNORECASE):
            status = 'Absent'
            marks_obtained = 0.0
        else:
            floats = re.findall(r'\b\d+\.\d+\b', student_block)
            if floats:
                marks_obtained = float(floats[0])
            else:
                numbers = re.findall(r'\b\d+\b', student_block)
                fallback_marks = []
                for n in numbers:
                    n_float = float(n)
                    if 0 <= n_float <= max_marks:
                        fallback_marks.append(n_float)
                marks_obtained = fallback_marks[0] if fallback_marks else 0.0
                
            if marks_obtained > max_marks:
                marks_obtained = max_marks
                
        percentage = (marks_obtained / max_marks) * 100 if max_marks > 0 else 0
        
        StudentInternalMark.objects.update_or_create(
            student=student,
            test_type=upload.test_type,
            subject=upload.subject,
            defaults={
                'marks_obtained': marks_obtained,
                'maximum_marks': max_marks,
                'percentage': percentage,
                'status': status,
                'import_reference': upload
            }
        )
        updated += 1

print(f"Success! Updated {updated} strict DB references safely over {max_marks} caps!")
