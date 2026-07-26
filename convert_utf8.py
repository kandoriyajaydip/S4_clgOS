import codecs
import sys

try:
    with codecs.open('f:/Clg OS_P1/debug_student_output.txt', 'r', encoding='utf-16le') as f:
        text = f.read()
    with codecs.open('f:/Clg OS_P1/debug_student_output.txt', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Converted successfully.")
except Exception as e:
    print(f"Error: {e}")
