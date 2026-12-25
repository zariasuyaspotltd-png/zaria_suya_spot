"""Milestone 4 checks against the documents. Run from the project folder: python3 tests/ux_checks.py"""
import re, glob, json, urllib.parse, importlib.util, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = {os.path.basename(f): open(f, encoding='utf-8').read() for f in (glob.glob(os.path.join(root, 'docs', '*.md')) + glob.glob(os.path.join(root, '*.md')))}
spec = importlib.util.spec_from_file_location('fold', os.path.join(root, 'tests', 'ux_fold_model.py'))
fold = importlib.util.module_from_spec(spec); spec.loader.exec_module(fold)
ux = T['13-ux-strategy.md']; brief = T['04-design-brief.md']; form = T['11-enquiry-form-spec.md']; trd = T['02-TRD.md']
issues = []; passed = []

def table(text, header_start):
    lines = text.split('\n')
    i = next(k for k, l in enumerate(lines) if l.startswith(header_start))
    rows = []
    for l in lines[i + 2:]:
        if not l.startswith('|'): break
        rows.append([c.strip() for c in l.strip().strip('|').split('|')])
    return [c.strip() for c in lines[i].strip().strip('|').split('|')], rows

# 1 labels exist in the copy deck or the form spec or the privacy copy
hdr, labels = table(ux, '| Label | Where | Type |')
corpus = brief + form + T['03-site-flow.md'] + T['17-copy-deck.md']
for lab, where, typ in labels:
    if lab not in corpus: issues.append(('label not in copy deck', lab))
passed.append(f'labels checked: {len(labels)}')

# 2 interaction table completeness
hdr, rows = table(ux, '| Element | Default | Hover |')
for r in rows:
    if len(r) != len(hdr) or any(c == '' for c in r): issues.append(('interaction row incomplete', r[0]))
    if 'ring' not in r[3] and 'Not focusable' not in r[3] and 'Appears' not in r[3]: issues.append(('no focus state', r[0]))
passed.append(f'interaction rows: {len(rows)}, columns: {len(hdr)}')

# 3 flows
hdr, flows = table(ux, '| ID | Scenario | Start |')
ids = [r[0] for r in flows]
if ids != [f'J{i}' for i in range(1, len(flows) + 1)]: issues.append(('flow ids', ids))
for r in flows:
    taps, res = r[4], r[5]
    if not res: issues.append(('flow without result', r[0]))
    m = re.match(r'(\d+)', taps)
    if m and int(m.group(1)) > 3: issues.append(('flow taps >3', r[0], taps))
    if r[0] != 'J13' and m and int(m.group(1)) > 2: issues.append(('flow taps >2', r[0], taps))
passed.append(f'flows walked: {len(flows)}')

# 4 word budgets against the copy deck
D = {}
copy = T['17-copy-deck.md']
for mt in re.finditer(r'^\| Key \| Copy \| Note \|\n\|---\|---\|---\|\n((?:\|.*\n)+)', copy, re.M):
    for ln in mt.group(1).strip().split('\n'):
        cells = [x.strip() for x in ln.strip().strip('|').split('|')]
        D[cells[0]] = cells[1]
def words(s): return len(re.findall(r"[A-Za-z0-9₦,'.:-]+", s))
budget = {'hero.h1': 8, 'hero.support': 10, 'hero.button': 3, 'form.phone.help': 8, 'form.date.help': 8, 'form.message.help': 8, 'form.success': 20, 'form.error': 20, 'form.toomany': 20}
for k, b in budget.items():
    if k not in D: issues.append(('copy deck row missing', k)); continue
    n = words(D[k])
    if n > b: issues.append(('over word budget', k, n, b))
for k, v in D.items():
    if k.startswith('form.err.') and k != 'form.err.summary' and words(v) > 12: issues.append(('field error over 12 words', k, words(v)))
passed.append('word budgets checked against the copy deck')

# 5 link targets
cfg = [json.loads(b) for b in re.findall(r"```json\n(.*?)```", trd, re.S) if '"siteUrl"' in b][0]
urls = re.findall(r'`(https?://[^`]+|tel:[^`,]+|mailto:[^`]+)`', ux)
wa = next(u for u in urls if 'wa.me' in u)
if wa.split('wa.me/')[1].split('?')[0] != cfg['phoneWhatsApp']: issues.append(('whatsapp number', wa))
msg = urllib.parse.unquote(wa.split('text=')[1])
if msg != 'Hello Zaria Suya Spot Ltd, I would like to order: ': issues.append(('whatsapp message', msg))
tel = next(u for u in urls if u.startswith('tel:'))
if tel != 'tel:+234' + cfg['phoneCall'][1:]: issues.append(('tel', tel))
maps = next(u for u in urls if 'maps/dir' in u)
if 'api=1' not in maps: issues.append(('maps api=1',))
dest = urllib.parse.unquote(maps.split('destination=')[1])
c = cfg['locations']['current']
if dest != f"{c['lat']},{c['lng']}": issues.append(('maps destination', dest))
if next(u for u in urls if 'g.page' in u) != 'https://g.page/r/CeGfUuHHAxoiEBE/review': issues.append(('review url',))
if next(u for u in urls if u.startswith('mailto:')) != 'mailto:' + cfg['email']: issues.append(('mailto',))
passed.append('link targets match the config')

# 6 fold model against the table
rows = [l for l in ux.split('\n') if re.match(r'\| \d+ by \d+', l)]
for l in rows:
    c = [x.strip() for x in l.strip('|').split('|')]
    w, h = map(int, re.findall(r'\d+', c[0])[:2])
    fits_doc = c[-1].startswith('Yes')
    sup = 'hours'
    _, _, t = fold.estimate(w, h, sup)
    if (t <= h) != fits_doc: issues.append(('fold table disagrees with model', c[0], round(t), h, c[-1]))
    if not fits_doc:
        _, _, t2 = fold.estimate(w, h, sup, landscape_rule=True)
        if t2 > h: issues.append(('short-viewport rule does not fit', c[0], round(t2)))
for w, h in [(667,375),(844,390),(932,430),(640,360),(320,568)]:
    if fold.estimate(w, h, 'hours', True)[2] > h: issues.append(('landscape rule fail', w, h))
passed.append(f'fold model rows: {len(rows)}')

# 7 decisions
for u in [f'U{i}' for i in range(1, 10)]:
    if len(re.findall(r'\| ' + u + r' \|', ux)) != 1: issues.append(('decision row', u))
passed.append('decisions U1 to U9 present')

# 8 page copy estimate
total = 0
for k, v in D.items():
    if not k.startswith('form.'): total += words(v)
print('estimated page copy (copy deck rows, no menu data):', total, 'words (budget 450)')
if total > 450: issues.append(('page copy over budget', total))

for p in passed: print('pass:', p)
for i in issues: print('ISSUE:', i)
print('issues:', len(issues))
