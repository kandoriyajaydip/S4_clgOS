import pdfplumber
import datetime
from .models import AcademicCalendar, AcademicEvent
import re

def extract_and_store_events(calendar_obj):
    calendar_obj.events.all().delete()
    
    if not calendar_obj.calendar_pdf:
        return
        
    try:
        with pdfplumber.open(calendar_obj.calendar_pdf.path) as pdf:
            if not pdf.pages:
                return
            
            tables = pdf.pages[0].extract_tables()
            if not tables:
                return
                
            table = tables[0]
            header_row_idx = -1
            month_map = {}
            months_str = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
            
            for i, row in enumerate(table):
                clean_row = [str(x).strip().lower() if x else '' for x in row]
                if 'day' in clean_row:
                    header_row_idx = i
                    for j, cell in enumerate(row):
                        if cell and '-' in cell:
                            parts = cell.split('-')
                            m_str = parts[0].strip().lower()
                            y_str = parts[1].strip()
                            m_idx = -1
                            for m_i, ms in enumerate(months_str):
                                if ms in m_str: m_idx = m_i + 1; break
                            if m_idx != -1 and y_str.isdigit():
                                month_map[j] = (m_idx, 2000 + int(y_str))
                    break
                    
            if header_row_idx == -1:
                return
                
            col_to_month = {}
            for col_idx, (m, y) in month_map.items():
                for offset in [-1, 0, 1]: 
                    col_to_month[col_idx + offset] = (m, y)
                
            pending_events = {}
            events_to_create = []
            
            def commit_pending(col_i):
                if col_i in pending_events:
                    ev = pending_events[col_i]
                    name = ev['name'].strip()
                    cat = "Other"
                    nl = name.lower()
                    if 'exam' in nl or 'test' in nl or 'mid' in nl or 't1' in nl or 't2' in nl or 't3' in nl or 't4' in nl or 'cce' in nl:
                        cat = "Exam"
                    elif 'reading holiday' in nl:
                        cat = "Reading Holiday"
                    elif 'mini break' in nl:
                        cat = "Mini Break"
                    elif 'holi' in nl or 'break' in nl or 'vac' in nl or 'dhuleti' in nl or 'good friday' in nl:
                        cat = "Holiday"
                    elif 'teaching' in nl:
                        cat = "Regular Teaching"
                    
                    if not name and ev['date'].weekday() == 6:
                        name = "Sunday"
                        cat = "Sunday"
                    
                    if name:
                        events_to_create.append(AcademicEvent(
                            calendar=calendar_obj,
                            date=ev['date'],
                            name=name,
                            category=cat
                        ))
                    del pending_events[col_i]
            
            for i in range(header_row_idx + 1, len(table)):
                row = table[i]
                day_col = str(row[0]).strip().lower() if row[0] else ""
                day2_col = str(row[1]).strip().lower() if len(row) > 1 and row[1] else ""
                
                is_new_day = False
                for d in ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']:
                    if d in day_col or d in day2_col:
                        is_new_day = True
                        break
                        
                if is_new_day:
                    for col_i in list(pending_events.keys()): commit_pending(col_i)
                
                for j, cell in enumerate(row):
                    if not cell or j not in col_to_month: continue
                    cell_str = str(cell).strip()
                    if not cell_str: continue
                    m, y = col_to_month[j]
                    
                    match = re.match(r'^(\d+)\s*[-](?:\s*(.*))?', cell_str, re.DOTALL)
                    if match:
                        day_num = int(match.group(1))
                        rest = match.group(2).strip() if match.group(2) else ""
                        rest = rest.replace('\n', ' ')
                        
                        commit_pending(j)
                        
                        try:
                            dt = datetime.date(y, m, day_num)
                            pending_events[j] = {'date': dt, 'name': rest}
                        except ValueError:
                            pass 
                    else:
                        if j in pending_events:
                            pending_events[j]['name'] += " " + cell_str.replace('\n', ' ')
                            
            for col_i in list(pending_events.keys()): commit_pending(col_i)
            
            if events_to_create:
                AcademicEvent.objects.bulk_create(events_to_create)
                
    except Exception as e:
        print("EXTRACTION ERROR:", e)
