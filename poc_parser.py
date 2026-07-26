import pdfplumber
import glob, os

def test_parse():
    pdf_dir = r"f:\Clg OS_P1\media\calendars"
    pdfs = glob.glob(os.path.join(pdf_dir, "*.pdf"))
    
    with pdfplumber.open(pdfs[-1]) as pdf:
        table = pdf.pages[0].extract_tables()[0]
        with open('result.txt', 'w', encoding='utf-8') as f:
            for i, row in enumerate(table):
                if 2 <= i <= 15: # Grab headers and a few event rows
                    f.write(f"Row {i}: {row}\n")

test_parse()
