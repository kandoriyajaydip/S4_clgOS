import os, glob
import pdfplumber

def dump_pdf_info():
    pdf_dir = r"f:\Clg OS_P1\media\calendars"
    pdfs = glob.glob(os.path.join(pdf_dir, "*.pdf"))
    if not pdfs:
        with open('pdf_analysis.txt', 'w') as f: f.write("No PDFs found!")
        return
        
    pdf_path = pdfs[-1]
    
    with open('pdf_analysis.txt', 'w', encoding='utf-8') as outfile:
        outfile.write(f"Analyzing PDF: {pdf_path}\n")
        
        with pdfplumber.open(pdf_path) as pdf:
            outfile.write(f"Total Pages: {len(pdf.pages)}\n")
            first_page = pdf.pages[0]
            
            # Try raw text
            text = first_page.extract_text()
            outfile.write("\n--- RAW TEXT EXTRACT (First 1000 chars) ---\n")
            outfile.write(text[:1000] if text else "None")
            
            # Try tables
            tables = first_page.extract_tables()
            outfile.write(f"\n\n--- TABLES DETECTED: {len(tables)} ---\n")
            for i, table in enumerate(tables):
                outfile.write(f"Table {i+1} rows: {len(table)}\n")
                if len(table) > 0:
                    outfile.write(f"Row 1: {table[0]}\n")
                if len(table) > 1:
                    outfile.write(f"Row 2: {table[1]}\n")
                if len(table) > 2:
                    outfile.write(f"Row 3: {table[2]}\n")
                if len(table) > 3:
                    outfile.write(f"Row 3: {table[3]}\n")

dump_pdf_info()
