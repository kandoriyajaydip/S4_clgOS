import os
import sys
import django
import re

sys.path.append('f:\\Clg OS_P1')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from academics.models import InternalMarkImport

# Grab the latest upload
upload = InternalMarkImport.objects.filter(subject='FSD-II').order_by('-uploaded_at').first()
if not upload:
    print("No upload found!")
    sys.exit()

print(f"Analyzing PDF: {upload.uploaded_pdf.path}")
import fitz

doc = fitz.open(upload.uploaded_pdf.path)

for page_idx, page in enumerate(doc):
    if page_idx > 1: # just check first 2 pages
        break
        
    print(f"--- PAGE {page_idx} ---")
    
    # We will grab dict layout which includes explicit bboxes for exact spatial alignment!
    # get_text("words") returns (x0, y0, x1, y1, word, block_no, line_no, word_no)
    words = page.get_text("words")
    
    # Group words by Y axis. 
    # Because rows can drift slightly, we round Y to nearest ~5 pixels
    rows = {}
    for w in words:
        x0, y0, x1, y1, text = w[:5]
        # Round y1 (baseline) for row grouping
        row_y = round(y1 / 5) * 5
        rows.setdefault(row_y, []).append((x0, text))
        
    for y in sorted(rows.keys()):
        # Sort words in row by X coordinate to reconstruct horizontal progression identically
        row_words = sorted(rows[y], key=lambda item: item[0])
        row_text = " ".join([item[1] for item in row_words])
        
        # Now if this row has an enrollment number!
        match = re.search(r'\b(\d{12,15})\b', row_text)
        if match:
            enrollment = match.group(1)
            # The marks will be the VERY LAST string in the row!
            marks_text = row_words[-1][1]
            print(f"ENROLL: {enrollment:15} | LAST WORD: {marks_text:10} | FULL ROW: {row_text}")
