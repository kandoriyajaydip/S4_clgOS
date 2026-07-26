import os
import re

search_dir = 'f:/Clg OS_P1/templates'

for root, _, files in os.walk(search_dir):
    for filename in files:
        if filename.endswith('.html'):
            path = os.path.join(root, filename)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Find instances where {{ or {% is split across a line, or raw tags exist on too long lines
            lines = content.split('\n')
            for i, line in enumerate(lines):
                if '{{' in line and '}}' not in line:
                    print(f"SPLIT BRACKET IN {filename} : LINE {i+1}: {line.strip()}")
                elif '{%' in line and '%}' not in line:
                    print(f"SPLIT BLOCK IN {filename} : LINE {i+1}: {line.strip()}")
                elif '}}' in line and '{{' not in line:
                    print(f"END BRACKET IN {filename} : LINE {i+1}: {line.strip()}")
                elif '%}' in line and '{%' not in line:
                    print(f"END BLOCK IN {filename} : LINE {i+1}: {line.strip()}")
