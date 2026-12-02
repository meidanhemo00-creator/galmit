"""Builds a GitHub Pages preview of the current branch into ../galmit-preview.

Pages serves the site under /galmit-preview/, so root-absolute links are
prefixed and clean URLs get their .html back. The preview is noindex.
Run: python3 _build/preview_pages.py
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(os.path.dirname(ROOT), 'galmit-preview')
BASE = '/galmit-preview'
COPY_DIRS = ['assets', 'css', 'js', 'guides', 'industries']
SKIP_EXT = {'.py', '.md'}

pages = set()
for dp, _, fs in os.walk(ROOT):
    rel = os.path.relpath(dp, ROOT)
    if rel.split(os.sep)[0] in ('.git', 'node_modules', '_build', '_src', 'api', '.vercel'):
        continue
    for f in fs:
        if f.endswith('.html'):
            pages.add('/' + os.path.join(rel, f[:-5]).lstrip('./').replace(os.sep, '/'))

os.makedirs(OUT, exist_ok=True)
for name in os.listdir(OUT):
    if name == '.git':
        continue
    p = os.path.join(OUT, name)
    if os.path.isdir(p):
        shutil.rmtree(p)
    else:
        os.unlink(p)

for d in COPY_DIRS:
    if os.path.isdir(os.path.join(ROOT, d)):
        shutil.copytree(os.path.join(ROOT, d), os.path.join(OUT, d))
for f in os.listdir(ROOT):
    src = os.path.join(ROOT, f)
    if os.path.isfile(src) and f.endswith('.html'):
        shutil.copy2(src, os.path.join(OUT, f))


def fix_url(m):
    attr, q, url = m.group(1), m.group(2), m.group(3)
    if url.startswith('//'):
        return m.group(0)
    path, sep, rest = re.match(r'([^#?]*)([#?]?)(.*)', url).groups()
    if path in ('', '/'):
        new = BASE + '/'
    elif path.rstrip('/') in pages:
        new = BASE + path.rstrip('/') + '.html'
    else:
        new = BASE + path
    return f'{attr}={q}{new}{sep}{rest}{q}'


for dp, _, fs in os.walk(OUT):
    if '.git' in dp:
        continue
    for f in fs:
        if not f.endswith('.html'):
            continue
        p = os.path.join(dp, f)
        h = open(p, encoding='utf-8').read()
        h = re.sub(r'(href|src|srcset|poster|action)=(["\'])(/[^"\']*)\2', fix_url, h)
        h = re.sub(r'(srcset=["\'][^"\']*)', lambda m: re.sub(r'(?<=[\s,"\'])/(?!/|galmit-preview/)', BASE + '/', m.group(1)), h)
        h = h.replace('<script defer src="/galmit-preview/_vercel/insights/script.js"></script>', '')
        h = h.replace('<script defer src="/_vercel/insights/script.js"></script>', '')
        h = re.sub(r'<meta name="robots"[^>]*>', '', h)
        h = h.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">', 1)
        open(p, 'w', encoding='utf-8').write(h)

js = os.path.join(OUT, 'js', 'main.js')
s = open(js, encoding='utf-8').read()
s = re.sub(r"page: '(/[^']+)'", lambda m: f"page: '{BASE}{m.group(1)}.html'", s)
open(js, 'w', encoding='utf-8').write(s)

# relative links on the homepage to clean pages (href="/big-bag" were absolute; relative ones stay)
open(os.path.join(OUT, '.nojekyll'), 'w').close()
open(os.path.join(OUT, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
print('preview ->', OUT, len(pages), 'pages')
