"""Joins src/, fonts/ and icons/ into the single playable file, index.html. Run: python3 build.py"""
import base64
import glob
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))


def encoded(path):
    with open(path, 'rb') as f:
        return base64.b64encode(f.read()).decode()


def font(name):
    return encoded(f'fonts/{name}-latin-400-normal.woff2')


def text(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


page = text('src/template.html').replace('__F7__', font('press-start-2p')).replace('__F6__', font('vt323'))
for size in (48, 180, 192):
    page = page.replace(f'__I{size}__', encoded(f'icons/icon-{size}.png'))
page = page.replace('__JS__', '\n'.join(text(f) for f in sorted(glob.glob('src/[1-5]*.js'))))
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(page)
print(f'index.html written, {len(page):,} characters')
