import re

full_text = """
MARKSHEET OF T4 SEM-IV 2026
RANK DEPARTMENT BRANCH ROLL NO. ENROLLMENT NO. Batch/Div STUDENT NAME MENTOR SHORT NAME FSD-2 (T4) Out of 50
1 SY-1 CE 7 24002170110118 A1 PATEL JIMIT DINESHBHAI MGV 50.0
1 SY-2 CSE 27 2400217010005 B1 ANSARI FAIZANALAM FIRJALAM PSP 50.0
"""

max_marks = 50.0  # Default fallback
max_match = re.search(r'Out of (\d+(?:\.\d+)?)', full_text, re.IGNORECASE)
if max_match:
    max_marks = float(max_match.group(1))

print(f"Max marks found: {max_marks}")

enrollment_matches = list(re.finditer(r'\b(\d{12,15})\b', full_text))

for i, match in enumerate(enrollment_matches):
    enrollment = match.group(1)
    
    start_idx = match.end()
    end_idx = enrollment_matches[i+1].start() if i + 1 < len(enrollment_matches) else len(full_text)
    
    student_block = full_text[start_idx:end_idx]
    
    status = 'Present'
    if re.search(r'\b(?:AB|Absent)\b', student_block, re.IGNORECASE):
        status = 'Absent'
        marks_obtained = 0.0
    else:
        numbers = re.findall(r'\b\d+(?:\.\d+)?\b', student_block)
        print(f"Block for {enrollment} numbers array: {numbers}")
        if len(numbers) >= 1:
            marks_obtained = float(numbers[-1])
        else:
            marks_obtained = 0.0
            
    percentage = (marks_obtained / max_marks) * 100 if max_marks > 0 else 0
    print(f"Enrollment: {enrollment}, Marks: {marks_obtained}/{max_marks}, %, {status}")
