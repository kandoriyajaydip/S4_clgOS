import fitz

doc = fitz.open("F:/for_cOS/SY-1_SEM-IV_ COMPILED_ATTENDANCE SHEET_2026.pdf")
with open("test_headers.txt", "w") as f:
    for p_idx, page in enumerate(doc):
        tabs = page.find_tables()
        if not tabs: continue
        for tab in tabs:
            data = tab.extract()
            if not data: continue
            
            target_idx = -1
            for i, row in enumerate(data):
                clean = [str(c).lower() if c else "" for c in row]
                if 'enrollment no' in clean or 'enrollment' in clean:
                    target_idx = i
                    break
                    
            if target_idx != -1:
                f.write(f"--- PAGE {p_idx} TARGET ROW {target_idx} ---\n")
                f.write(str(data[target_idx]) + "\n")
