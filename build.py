"""Joins src/ and fonts/ into the single playable file, index.html. Run: python3 build.py"""
import base64
import glob
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))


def font(name):
    with open(f'fonts/{name}-latin-400-normal.woff2', 'rb') as f:
        return base64.b64encode(f.read()).decode()


def text(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


page = text('src/template.html').replace('__F7__', font('press-start-2p')).replace('__F6__', font('vt323'))
page = page.replace('__JS__', '\n'.join(text(f) for f in sorted(glob.glob('src/[1-5]*.js'))))
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(page)
print(f'index.html written, {len(page):,} characters')
