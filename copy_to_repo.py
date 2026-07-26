import os, shutil
src = r"f:\Clg OS_P1"
dst = r"f:\Clg OS_P1\SEM_4_PROJECT"
ignore_dirs = ['venv', '.git', '.gemini', 'SEM_4_PROJECT', '__pycache__']
ignore_files = ['db.sqlite3', 'test_db.py', 'test_render2.py']

for root, dirs, files in os.walk(src):
    # filter dirs
    dirs[:] = [d for d in dirs if d not in ignore_dirs]
    for file in files:
        if file in ignore_files or file.endswith('.pyc'):
            continue
        rel_dir = os.path.relpath(root, src)
        dest_dir = os.path.join(dst, rel_dir)
        os.makedirs(dest_dir, exist_ok=True)
        src_file = os.path.join(root, file)
        dst_file = os.path.join(dest_dir, file)
        # copy
        shutil.copy2(src_file, dst_file)
print("Copy completed successfully.")
