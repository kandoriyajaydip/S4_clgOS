import fitz
import json
doc = fitz.open("F:/for_cOS/SY-1_SEM-IV_ COMPILED_ATTENDANCE SHEET_2026.pdf")
page = doc[0]
tabs = page.find_tables()
if tabs:
    data = tabs[0].extract()
    print(json.dumps(data[1:6], indent=2))
