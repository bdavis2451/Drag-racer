"""Bundles the game into one self-contained HTML file (CSS, JS and fonts inlined).
Usage: python3 tools/bundle_web.py OUTPUT.html [--fragment]
--fragment leaves out the <!doctype>/<html>/<head>/<body> wrapper."""
import base64, re, sys, os

ROOT = os.path.join(os.path.dirname(__file__), '..', 'www')
out = sys.argv[1]
fragment = '--fragment' in sys.argv

html = open(os.path.join(ROOT, 'index.html')).read()
css = open(os.path.join(ROOT, 'css', 'style.css')).read()

def font_uri(m):
    data = open(os.path.join(ROOT, 'css', m.group(1)), 'rb').read()
    return "url('data:font/woff2;base64," + base64.b64encode(data).decode() + "')"
css = re.sub(r"url\('(\.\./fonts/[^']+)'\)", font_uri, css)
css = ':root { color-scheme: dark; }\n' + css

scripts = re.findall(r'<script src="([^"]+)"></script>', html)
# the build stamp (www/js/build.js): this checkout's build number (the
# branch's commits so far; none in a shallow clone), its commit and date,
# so the preview shows which build it is (uncommitted changes: marked +)
def build_js():
    import subprocess
    try:
        g = lambda *a: subprocess.check_output(['git'] + list(a), cwd=ROOT, stderr=subprocess.DEVNULL).decode().strip()
        sha, date = g('rev-parse', '--short=7', 'HEAD'), g('log', '-1', '--format=%cI')
        num = g('rev-list', '--count', 'HEAD') if g('rev-parse', '--is-shallow-repository') == 'false' else ''
        if g('status', '--porcelain', '--', '.'): sha += '+'
        return "(typeof globalThis !== 'undefined' ? globalThis : window).DR.BUILD = { num: '%s', sha: '%s', date: '%s' };\n" % (num, sha, date)
    except Exception:
        return open(os.path.join(ROOT, 'js', 'build.js')).read()
js = '\n'.join(build_js() if s == 'js/build.js' else open(os.path.join(ROOT, s)).read() for s in scripts)
# three.js (the test drive's 3D view): the game loads it the first time you
# drive; the one-file bundle carries it inline
three = os.path.join(ROOT, 'lib', 'three.min.js')
if os.path.exists(three):
    js = open(three).read() + '\n;\n' + js
# the voxel cars play test (www/js/voxcar.js): the cars' files go inline
# (the one-file copy can't fetch them)
mdir = os.path.join(ROOT, 'models')
vm = [(k, os.path.join(mdir, f)) for k, f in (('near', 'ae86_66.json'), ('far', 'ae86_22.json'))]
if all(os.path.exists(f) for k, f in vm):
    js += '\n;DR.VOXMODELS = {' + ', '.join('%s: %s' % (k, open(f).read()) for k, f in vm) + '};\n'
body = re.search(r'<body>(.*?)<script', html, re.S).group(1).strip()

if fragment:
    page = '<title>Build Season</title>\n<style>\n' + css + '\n</style>\n' + body + '\n<script>\n' + js + '\n</script>\n'
else:
    head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
    head = re.sub(r'\s*<link rel="(stylesheet|manifest|icon)"[^>]*>', '', head)
    page = '<!doctype html>\n<html lang="en">\n<head>' + head + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body + '\n<script>\n' + js + '\n</script>\n</body>\n</html>\n'
open(out, 'w').write(page)
print('wrote', out, len(page) // 1024, 'KB')
