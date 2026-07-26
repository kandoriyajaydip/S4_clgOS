import os
import sys
import django
import re

sys.path.append('f:\\Clg OS_P1')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import InternalMarkImport
import fitz

upload = InternalMarkImport.objects.filter(subject='FSD-II').order_by('-uploaded_at').first()
doc = fitz.open(upload.uploaded_pdf.path)

full_text = ""
for page in doc:
    full_text += page.get_text("text") + "\n"

# Search for the anomaly user
target_env = "24002170110072"
enrollment_matches = list(re.finditer(r'\b(\d{12,15})\b', full_text))

for i, match in enumerate(enrollment_matches):
    if match.group(1) == target_env:
        start_idx = match.end()
        end_idx = enrollment_matches[i+1].start() if i + 1 < len(enrollment_matches) else len(full_text)
        
        student_block = full_text[start_idx:end_idx]
        print("======== RAW BLOCK ========")
        print(repr(student_block))
        
        numbers = re.findall(r'\b\d+(?:\.\d+)?\b', student_block)
        print("Extracted numbers:")
        print(numbers)
