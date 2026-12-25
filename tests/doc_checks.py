"""Cross-document checks. Run from the project folder: python3 tests/doc_checks.py"""
import re, glob, json, itertools, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = {os.path.basename(f): open(f, encoding='utf-8').read() for f in sorted((glob.glob(os.path.join(root, 'docs', '*.md')) + glob.glob(os.path.join(root, '*.md'))))}
issues = []; passed = []

# navigation rule
def nav(g, f): return ['Menu'] + (['Gallery'] if g else []) + (['Enquiry'] if f else []) + ['Visit']
for g, f in itertools.product([0, 1], [0, 1]):
    n = nav(g, f)
    if not (2 <= len(n) <= 4 and n[-1] == 'Visit' and len(set(n)) == len(n)): issues.append(('nav', g, f, n))
passed.append('navigation rule holds for all four section combinations')

# conversion table taps
flow = T['03-site-flow.md']; lines = flow.split('\n')
i = [k for k, l in enumerate(lines) if l.startswith('| Section | Business objective')][0]
rows = []
for l in lines[i + 2:]:
    if not l.startswith('|'): break
    c = [x.strip() for x in l.strip('|').split('|')]; rows.append((c[0], c[1], int(c[-1])))
if any(r[2] > 2 for r in rows): issues.append(('taps over 2',))
if any(not r[1] for r in rows): issues.append(('section without objective',))
passed.append(f'conversion table rows: {len(rows)}, all within two taps')

# JSON, menu, config
trd = T['02-TRD.md']; blocks = re.findall(r"```json\n(.*?)```", trd, re.S)
for k, b in enumerate(blocks):
    try: json.loads(b)
    except Exception as e: issues.append(('json', k, str(e)[:60]))
menu = [json.loads(b) for b in blocks if '"groups"' in b][0]
names = [it['name'] for g in menu['groups'] for it in g['items']]
if names != ['Steak Suya', 'Liver and Kidney Suya', 'Kilishi', 'Dambun Nama', 'Grilled Fish', 'Local Chicken', 'Grilled Chicken', 'Tea']: issues.append(('menu', names))
cfg = [json.loads(b) for b in blocks if '"siteUrl"' in b][0]
if (cfg['phoneWhatsApp'], cfg['phoneCall'], cfg['name'], cfg['email']) != ('2348146051704', '08146051704', 'Zaria Suya Spot Ltd', 'zariasuyaspotltd@gmail.com'): issues.append(('config',))
passed.append('JSON blocks valid, menu and config match the client answers')

# hex values come from the token file
tok = open(os.path.join(root, 'tokens', 'tokens.css'), encoding='utf-8').read()
allowed = {h.upper() for h in re.findall(r'#[0-9A-Fa-f]{6}\b', tok)} | {'#061D32', '#E9AD2F', '#FAEE9A', '#C0A802', '#FCE109'}   # the last three are shades sampled from the logo, recorded in docs/15 and docs/21
history_ok = ('memory.md', '15-design-system.md', '16-milestone-5-report.md')
for f, t in T.items():
    if f in history_ok: continue
    for h in set(re.findall(r'#[0-9A-Fa-f]{6}\b', t)):
        if h.upper() not in allowed: issues.append(('hex not in tokens', f, h))

# section references
heads = {f: {m.group(1): m.group(2) for m in re.finditer(r'^## (\d+)\. (.+)$', t, re.M)} for f, t in T.items()}
pat = re.compile(r'(10-responsive-and-motion-spec\.md|docs/10|11-enquiry-form-spec\.md|docs/11|13-ux-strategy\.md|docs/13|15-design-system\.md|docs/15|02-TRD\.md|TRD|PRD|04-design-brief\.md|docs/06|docs/04-design-brief\.md)[^.\n]{0,30}?section (\d+)')
mp = {'10-responsive-and-motion-spec.md': '10-responsive-and-motion-spec.md', 'docs/10': '10-responsive-and-motion-spec.md', '11-enquiry-form-spec.md': '11-enquiry-form-spec.md', 'docs/11': '11-enquiry-form-spec.md', '13-ux-strategy.md': '13-ux-strategy.md', 'docs/13': '13-ux-strategy.md', '15-design-system.md': '15-design-system.md', 'docs/15': '15-design-system.md', '02-TRD.md': '02-TRD.md', 'TRD': '02-TRD.md', 'PRD': '01-PRD.md', '04-design-brief.md': '04-design-brief.md', 'docs/04-design-brief.md': '04-design-brief.md', 'docs/06': '06-standards-and-milestones.md'}
n = 0
for f, t in T.items():
    for m in pat.finditer(t):
        n += 1
        if m.group(2) not in heads[mp[m.group(1)]]: issues.append(('bad section reference', f, m.group(0)))
passed.append(f'section references checked: {n}')

# stale terms
stale = ['Cloudflare Pages', 'public/_headers', '_headers and _redirects', '4 px radius', 'logo only', 'step-0', 'Pause video', 'under 4 KB', 'Three fields', 'three fields', 'new place', 'bigger place', 'Story heading', '#story', 'We are moving', 'Delivery is not confirmed']
skip = ('memory.md', '08-yaji-content-plan.md', '09-milestone-1-2-report.md', '12-milestone-3-report.md', '13-ux-strategy.md', '14-milestone-4-report.md', '16-milestone-5-report.md')
for f, t in T.items():
    if f in skip: continue
    for s_ in stale:
        for m in re.finditer(re.escape(s_), t):
            ln = t[:m.start()].count('\n') + 1; issues.append(('leftover', f, ln, s_, t.split('\n')[ln - 1][:100]))

# emoji, em dash, arrows; mermaid
em = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\u2190-\u21FF\u2014]')
for f, t in list(T.items()) + [(p, open(p, encoding='utf-8').read()) for p in glob.glob(os.path.join(root, 'tests', '*.py')) + [os.path.join(root, 'tokens', 'tokens.css')]]:
    h = set(em.findall(t))
    if h: issues.append(('emoji or em dash', os.path.basename(f), h))
for f, t in T.items():
    for b in re.findall(r"```mermaid\n(.*?)```", t, re.S):
        if b.count('[') != b.count(']'): issues.append(('mermaid brackets', f))

# memory counts
mem = T['memory.md']
qs = [l for l in mem.split('\n') if re.match(r'\| Q-\d+ \|', l)]
openq = [l.split('|')[1].strip() for l in qs if '| Open' in l and 'Closed' not in l]
ds = [int(l.split('|')[1].strip()[2:]) for l in mem.split('\n') if re.match(r'\| D-\d+ \|', l)]
gaps = [x for x in range(1, max(ds) + 1) if x not in ds]
if gaps: issues.append(('decision numbering gaps', gaps))
print(f'questions {len(qs)}, open {len(openq)}: {openq}'); print(f'decisions {len(ds)}')
for p in passed: print('pass:', p)
for i_ in issues: print('ISSUE:', i_)
print('issues:', len(issues))
