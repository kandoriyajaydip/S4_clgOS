from academics.attendance_parser import extract_attendance_data
import json
import os
import sys

with open("F:/for_cOS/SY-1_SEM-IV_ COMPILED_ATTENDANCE SHEET_2026.pdf", "rb") as f:
    pdf_bytes = f.read()

data = extract_attendance_data(pdf_bytes)

duplicates = []
for idx, st in enumerate(data):
    seen = set()
    for sub in st['subjects']:
        name = sub['subject_name']
        if name in seen:
            duplicates.append(f"Student index {idx} ({st['enrollment']}) has duplicate subject: '{name}'")
        seen.add(name)

with open("test_results.txt", "w") as f:
    if duplicates:
        f.write("FOUND DUPLICATES:\n")
        f.write("\n".join(duplicates))
    else:
        f.write(f"NO DUPLICATES FOUND. Total students parsed: {len(data)}\n")
        if data:
            f.write("Example student:\n" + json.dumps(data[0], indent=2))
