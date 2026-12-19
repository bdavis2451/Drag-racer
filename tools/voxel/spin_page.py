"""write a car's spin page: python3 spin_page.py <car> <out.html>
(the page loads <car>_66.json, made by pack.py, from beside it). The page's
words come from PAGE in tools/voxel/cars/<car>.py; the wheel faces from rims.js."""
import sys, os, ast, json
HERE = os.path.dirname(os.path.abspath(__file__))
car, out = sys.argv[1], sys.argv[2]
src = open(os.path.join(HERE, 'cars', car + '.py')).read()
PAGE = None
for node in ast.parse(src).body:
    if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'PAGE': PAGE = ast.literal_eval(node.value)
assert PAGE, 'no PAGE in the spec'
t = open(os.path.join(HERE, 'spin_template.html')).read()
esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
facts = '\n'.join('<div><b>%s</b><span>%s</span></div>' % (esc(a), esc(b)) for a, b in PAGE['facts'])
notes = '\n'.join('<p>%s</p>' % esc(p) for p in PAGE['notes'])
for k, v in (('TITLE', esc(PAGE['title'])), ('SEARCH', esc(PAGE['search'])), ('SUB', esc(PAGE['sub'])),
             ('PAINT0', esc(PAGE['paints'][0][0])), ('NIGHTBTN', esc(PAGE.get('night', 'Night, lights on'))),
             ('FACTS', facts), ('NOTES', notes), ('PAINTS', json.dumps(PAGE['paints'])),
             ('MODEL', car + '_66.json'), ('RIMS', open(os.path.join(HERE, 'rims.js')).read())):
    t = t.replace('%%' + k + '%%', v)
assert '%%' not in t
open(out, 'w').write(t)
print(out, len(t))
