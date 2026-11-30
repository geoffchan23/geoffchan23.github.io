"""Regenerate the service worker precache list (run after adding/removing assets).

    python3 dragon-trainer/dev/build-sw.py

Bumps the cache version so installed copies pick up the new files.
"""
import os, re

ROOT = os.path.join(os.path.dirname(__file__), '..')
files = []
for root, _, fs in os.walk(ROOT):
    rel_root = os.path.relpath(root, ROOT)
    if rel_root.startswith('dev'):
        continue
    for f in fs:
        if f.endswith(('.webp', '.json', '.png', '.js', '.css', '.html', '.webmanifest')) and f != 'sw.js':
            files.append('./' + os.path.normpath(os.path.join(rel_root, f)).replace(os.sep, '/'))
files = ['./'] + sorted(set(files))
path = os.path.join(ROOT, 'sw.js')
sw = open(path).read()
sw = re.sub(r'const ASSETS = \[.*?\];', 'const ASSETS = ' + repr(files).replace("'", '"') + ';', sw, flags=re.S)
sw = re.sub(r"dragon-trainer-v(\d+)", lambda m: f"dragon-trainer-v{int(m.group(1)) + 1}", sw, count=1)
open(path, 'w').write(sw)
print(f'{len(files)} files precached')
