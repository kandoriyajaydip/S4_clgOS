import fitz  # PyMuPDF
import re

def sanitize_value(v):
    if v is None: return ''
    return str(v).replace('\n', ' ').strip()

def parse_num(val, default=0):
    m = re.search(r'\d+\.?\d*', str(val))
    return float(m.group(0)) if m else default

def extract_attendance_data(pdf_bytes):
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    parsed_students = []
    
    cached_subjects = None
    cached_indices = None
    
    for page in doc:
        tables = page.find_tables()
        if not tables: continue
        for tab in tables:
            data = tab.extract()
            if not data: continue
            
            # 1. Locate the dynamic anchor row natively ('Enrollment No')
            target_idx = -1
            enroll_idx = -1
            overall_idx = -1
            mentor_idx = -1
            
            for i, row in enumerate(data):
                clean = [sanitize_value(c).lower() for c in row]
                if 'enrollment no' in clean or 'enrollment' in clean:
                    target_idx = i
                    enroll_idx = clean.index('enrollment no') if 'enrollment no' in clean else clean.index('enrollment')
                    
                    # Scan for OVERALL and MENTOR constraints globally across the horizon
                    for j, header in enumerate(clean):
                        if 'overall' in header: overall_idx = j
                        if 'mentor' in header: mentor_idx = j
                    break
                    
            if target_idx == -1: continue
            
            # 2. Extract dynamic subjects horizontally bounding multi-column spans!
            # Only construct mapping from the first structured header bypassing page-break tearing
            if cached_subjects is None:
                header_row = data[target_idx]
                dynamic_subjects = []
                
                for col_num, h_raw in enumerate(header_row):
                    h = sanitize_value(h_raw)
                    if not h: continue

                    lower_h = h.lower()
                    if 'roll' in lower_h or 'div' in lower_h or 'branch' in lower_h or 'enroll' in lower_h or 'name' in lower_h:
                        continue
                    if 'overall' in lower_h or 'mentor' in lower_h:
                        continue
                        
                    # It's a valid Subject resolving dynamically! It spans 3 columns mathematically.
                    dynamic_subjects.append({
                        'name': h,
                        'col_att': col_num,
                        'col_tot': col_num + 1,
                        'col_perc': col_num + 2
                    })
                    
                cached_subjects = dynamic_subjects
                # Lock indices scaling linearly preserving structural alignment
                cached_indices = (enroll_idx, overall_idx, mentor_idx)
            else:
                dynamic_subjects = cached_subjects
                enroll_idx, overall_idx, mentor_idx = cached_indices
                
            
            # 3. Parse student metrics safely preventing PyMuPDF parsing violations
            for j in range(target_idx + 1, len(data)):
                row = data[j]
                clean = [sanitize_value(c) for c in row]
                
                # Validation checks against array length bounding overflows
                if len(clean) <= enroll_idx or enroll_idx == -1: continue
                
                enroll = clean[enroll_idx]
                if not enroll or not any(char.isdigit() for char in enroll): continue
                if len(enroll) < 8: continue
                
                s_data = {
                    'enrollment': enroll,
                    'overall_attended': int(parse_num(clean[overall_idx] if overall_idx != -1 and overall_idx < len(clean) else 0)),
                    'overall_lectures': int(parse_num(clean[overall_idx + 1] if overall_idx != -1 and (overall_idx+1) < len(clean) else 0)),
                    'overall_percentage': parse_num(clean[overall_idx + 2] if overall_idx != -1 and (overall_idx+2) < len(clean) else 0),
                    'mentor': clean[mentor_idx] if mentor_idx != -1 and mentor_idx < len(clean) else "",
                    'subjects': []
                }
                
                for subj in dynamic_subjects:
                    if subj['col_perc'] >= len(clean): continue
                    
                    s_data['subjects'].append({
                        'subject_name': subj['name'],
                        'attended': int(parse_num(clean[subj['col_att']])),
                        'total': int(parse_num(clean[subj['col_tot']])),
                        'percentage': round(parse_num(clean[subj['col_perc']]), 2)
                    })
                    
                parsed_students.append(s_data)
                
    return parsed_students
