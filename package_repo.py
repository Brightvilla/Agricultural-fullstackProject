import os
import zipfile

OUTPUT = 'agritech-platform.zip'
SKIP_DIRS = {'node_modules', '__pycache__', '.git', 'venv', '.venv'}

with zipfile.ZipFile(OUTPUT, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk('.'):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for file in files:
            if file == OUTPUT:
                continue
            zipf.write(os.path.join(root, file))

print(f'Created {OUTPUT}')
