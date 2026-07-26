import os

path = 'f:/Clg OS_P1/academics/views.py'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

import re

# We need to replace timetable_upload_api entirely
new_upload_api = """@login_required
@group_required('Admin')
def timetable_upload_api(request):
    if request.method == 'POST':
        division = request.POST.get('division')
        pdf_file = request.FILES.get('pdf_file')
        
        if division and pdf_file:
            # Safely clear old ones
            Timetable.objects.filter(division=division).delete()
            tt = Timetable.objects.create(
                division=division,
                source_pdf=pdf_file,
                uploaded_by=request.user
            )
            
            extracted = False
            try:
                import pdfplumber
                import re
                import datetime
                
                with pdfplumber.open(tt.source_pdf.path) as pdf:
                    if len(pdf.pages) > 0:
                        page = pdf.pages[0]
                        # extract_table returns the largest table on the page as a 2D list
                        table = page.extract_table()
                        if table and len(table) > 1:
                            # Best effort extraction:
                            # Assume Row 0 contains Time headers
                            headers = table[0]
                            time_slots = []
                            for h in headers[1:]:
                                # Try to parse things like "09:00 - 10:00"
                                if h:
                                    times = re.findall(r'(\\d{1,2}:\\d{2})', h)
                                    if len(times) == 2:
                                        t1 = datetime.datetime.strptime(times[0], '%H:%M').time()
                                        t2 = datetime.datetime.strptime(times[1], '%H:%M').time()
                                        time_slots.append({'raw': h, 'start': t1, 'end': t2})
                                    else:
                                        time_slots.append({'raw': h, 'start': datetime.time(9,0), 'end': datetime.time(10,0)})
                                else:
                                    time_slots.append(None)
                                    
                            valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
                            
                            for row in table[1:]:
                                if not row[0]: continue
                                day_str = str(row[0]).lower().strip()
                                
                                day_index = -1
                                for idx, wd in enumerate(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']):
                                    if wd in day_str:
                                        day_index = idx
                                        break
                                        
                                if day_index == -1:
                                    continue # Not a day row
                                    
                                # Iterate columns for this day
                                current_col = 1
                                while current_col < len(row):
                                    cell = row[current_col]
                                    if cell and str(cell).strip():
                                        cell_cleaned = str(cell).strip().replace('\\r', '')
                                        lines = [ln.strip() for ln in cell_cleaned.split('\\n') if ln.strip()]
                                        
                                        subject = "Unknown"
                                        faculty = "-"
                                        room = "-"
                                        
                                        if len(lines) >= 1: subject = lines[0]
                                        if len(lines) >= 2: faculty = lines[1]
                                        if len(lines) >= 3: room = lines[2]
                                        
                                        # Use mapped time block if exists
                                        t_idx = current_col - 1
                                        if t_idx < len(time_slots) and time_slots[t_idx]:
                                            st = time_slots[t_idx]['start']
                                            ed = time_slots[t_idx]['end']
                                        else:
                                            # Default fallback
                                            st = datetime.time(9 + current_col, 0)
                                            ed = datetime.time(10 + current_col, 0)
                                            
                                        Lecture.objects.create(
                                            timetable=tt,
                                            day_of_week=day_index,
                                            start_time=st,
                                            end_time=ed,
                                            subject=subject,
                                            faculty_name=faculty,
                                            room_number=room
                                        )
                                        extracted = True
                                    current_col += 1
                                    
            except Exception as e:
                pass # Silently fail extraction but let the boolean dictating failure catch it
                
            if not extracted:
                tt.delete() # Purge the empty table entirely
                messages.error(request, 'Unable to extract timetable from uploaded PDF. Ensure the document contains a clearly formatted timeline table.')
            else:
                messages.success(request, f'Timetable for {division} successfully uploaded and automatically extracted.')
                
    return redirect('timetable_management')
"""

# Replace the old timetable_upload_api chunk
start_def = "@login_required\n@group_required('Admin')\ndef timetable_upload_api(request):"
end_def = "def timetable_delete_api(request, table_id):"

if start_def in text and end_def in text:
    before = text.split(start_def)[0]
    after = text.split(end_def)[1]
    
    new_text = before + new_upload_api + "\n@login_required\n@group_required('Admin')\n" + end_def + after
    with open(path, 'w', encoding='utf-8') as f:
        f.write(new_text)
    print("Rewritten Timetable Backend logic securely.")
else:
    print("Could not find delimiters.")
