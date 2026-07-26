import os
import re

search_dir = 'f:/Clg OS_P1/templates'
out_path = 'f:/Clg OS_P1/sniff_results.txt'

with open(out_path, 'w', encoding='utf-8') as out:
    for root, _, files in os.walk(search_dir):
        for filename in files:
            if filename.endswith('.html'):
                path = os.path.join(root, filename)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                lines = content.split('\n')
                for i, line in enumerate(lines):
                    if '{{' in line and '}}' not in line:
                        out.write(f"SPLIT BRACKET IN {filename} : LINE {i+1}: {line.strip()}\n")
                    elif '{%' in line and '%}' not in line:
                        out.write(f"SPLIT BLOCK IN {filename} : LINE {i+1}: {line.strip()}\n")
                    elif '}}' in line and '{{' not in line:
                        out.write(f"END BRACKET IN {filename} : LINE {i+1}: {line.strip()}\n")
                    elif '%}' in line and '{%' not in line:
                        out.write(f"END BLOCK IN {filename} : LINE {i+1}: {line.strip()}\n")
