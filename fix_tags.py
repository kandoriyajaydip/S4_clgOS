import os
import re

def fix_multiline_tags(directory):
    count = 0
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('.html'):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()

                original = content
                
                # Regex to find {{ ... }} across multiple lines and collapse them
                # Match {{, then any characters including newlines non-greedy, then }}
                content = re.sub(r'\{\{([\s\S]*?)\}\}', lambda m: '{{' + m.group(1).replace('\n', ' ').strip() + '}}', content)
                
                # Same for {% ... %}
                content = re.sub(r'\{%([\s\S]*?)%\}', lambda m: '{%' + m.group(1).replace('\n', ' ').strip() + '%}', content)

                if content != original:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Fixed formatting leaks in: {filepath}")
                    count += 1
    return count

if __name__ == "__main__":
    templates_dir = "F:/Clg OS_P1/templates"
    changed = fix_multiline_tags(templates_dir)
    print(f"Global sweep complete. Total corrupted files fixed: {changed}")
