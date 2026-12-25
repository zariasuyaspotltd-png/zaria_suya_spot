"""Milestone 6 checks on the copy deck. Run from the project folder: python3 tests/copy_checks.py"""
import re, os, json, glob
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = {os.path.basename(f): open(f, encoding='utf-8').read() for f in (glob.glob(os.path.join(root, 'docs', '*.md')) + glob.glob(os.path.join(root, '*.md')))}
copy = T['17-copy-deck.md']
issues, passed = [], []

def rows_after(heading, header_prefix):
    a = copy.index(heading); sub = copy[a:]
    lines = sub.split('\n'); i = next(k for k, l in enumerate(lines) if l.startswith(header_prefix))
    out = []
    for l in lines[i + 2:]:
        if not l.startswith('|'): break
        cells = [c.strip().replace('\x00', '|') for c in l.replace('\\|', '\x00').strip().strip('|').split('|')]
        out.append(cells)
    return out

page = {r[0]: r[1] for r in rows_after('## 2. Page copy', '| Key |')}
nav = rows_after('## 3. Navigation', '| Label |')
menu = rows_after('## 4. Menu copy', '| Group |')
form = {r[0]: r[1] for r in rows_after('## 5. Enquiry form copy', '| Key |')}
meta = rows_after('## 6. Metadata', '| Page |')
priv = rows_after('## 7. Privacy Policy', '| Heading |')
acc = rows_after('## 8. Accessibility text', '| Item |')

def words(s): return len(re.findall(r"[A-Za-z0-9₦,'.:@©-]+", s))
allcells = list(page.values()) + [c for r in nav for c in r] + [c for r in menu for c in r] + list(form.values()) + [c for r in meta for c in r] + [c for r in priv for c in r] + [c for r in acc for c in r]

# 1 facts against the config and the menu data
trd = T['02-TRD.md']
blocks = [json.loads(b) for b in re.findall(r"```json\n(.*?)```", trd, re.S)]
cfg = next(b for b in blocks if 'siteUrl' in b); mn = next(b for b in blocks if 'groups' in b)
ph = cfg['phoneCall']; shown = f"{ph[:4]} {ph[4:7]} {ph[7:]}"
if shown not in page['visit.call'] or shown not in priv[7][1]: issues.append(('phone display', shown))
if cfg['email'] not in ''.join(c for r in priv for c in r): issues.append(('email missing in privacy',))
for k in ['footer.name', 'footer.copyright']:
    if cfg['name'] not in page[k]: issues.append(('business name missing', k))
if cfg['locations']['current']['street'] not in page['visit.address']: issues.append(('address street', page['visit.address']))
h = cfg['locations']['current']['hours'][0]
if (h['opens'], h['closes'], len(h['days'])) != ('18:00', '00:00', 7) or '6pm to midnight' not in page['hero.support'] or page['hero.support'] != page['visit.hours']: issues.append(('hours wording',))
def money(n): return f"₦{n:,}"
exp = []
for g in mn['groups']:
    for it in g['items']:
        if it.get('prices'): p = ' / '.join(money(x) for x in it['prices'])
        else: p = f"{money(it['priceRange']['from'])} to {money(it['priceRange']['to'])}"
        if it.get('unit'): p += ' ' + it['unit']
        exp.append((g['title'], it['name'], it.get('description') or '', p))
got = [tuple(r) for r in menu]
if exp != got: issues.append(('menu copy differs from menu.json', [e for e in exp if e not in got][:3]))
passed.append(f'facts match the config and menu data ({len(got)} menu rows)')

# 2 banned words and punctuation
banned = ['best', 'authentic', 'mouth-watering', 'mouthwatering', 'sizzling', 'delicious', 'famous', 'legendary', 'finest', 'ultimate', 'perfect', 'revolution', 'unlock', 'elevate', 'cutting-edge', 'seamless', 'world-class', 'empower', 'next-generation', 'tasty', 'amazing', 'premium']
for c in allcells:
    if '\u2014' in c or '!' in c: issues.append(('em dash or exclamation mark', c[:60]))
    for b in banned:
        if re.search(r'\b' + re.escape(b), c, re.I): issues.append(('banned word', b, c[:60]))
    if re.search(r'lorem|tbd|todo', c, re.I): issues.append(('placeholder text', c[:60]))
passed.append(f'banned words and punctuation scan over {len(allcells)} cells')

# 3 budgets
B = {'hero.h1': 8, 'hero.support': 10, 'hero.button': 3, 'menu.button': 3, 'visit.directions': 3}
for k, b in B.items():
    if words(page[k]) > b: issues.append(('over budget', k, words(page[k]), b))
for k, v in form.items():
    if k.endswith('.help') and words(v) > 8: issues.append(('helper over 8', k, words(v)))
    if k.startswith('form.err.') and k != 'form.err.summary' and words(v) > 12: issues.append(('error over 12', k))
    if k in ('form.success', 'form.error', 'form.toomany', 'form.err.summary') and words(v) > 20: issues.append(('status over 20', k))
if words(form['form.button']) > 3: issues.append(('form button words',))
total = sum(words(v) for v in page.values()) + sum(words(v) for v in form.values())
print('page and form copy:', total, 'words (budget 700)')
if total > 700: issues.append(('page copy over 700', total))
passed.append('word budgets met')

# 4 metadata
titles = [r[1] for r in meta]; descs = [r[2] for r in meta]
for r in meta:
    if len(r[1]) > 60: issues.append(('title over 60', r[0], len(r[1])))
    if len(r[2]) > 155: issues.append(('description over 155', r[0], len(r[2])))
    if 'Zaria Suya Spot Ltd' not in r[1]: issues.append(('title without business name', r[0]))
if len(set(titles)) != len(titles) or len(set(descs)) != len(descs): issues.append(('titles or descriptions not unique',))
passed.append('metadata: titles 60 characters or fewer, descriptions 155 or fewer, unique, named. Longest title %d, longest description %d' % (max(map(len, titles)), max(map(len, descs))))

# 5 readability over the prose
prose = [page['hero.support'], page['menu.intro'], page['enquiry.intro'], page['notfound.body'], form['form.note'], form['form.error'], form['form.success']] + [r[1] for r in priv]
sents = [s for p in prose for s in re.split(r'(?<=[.?])\s+', re.sub(r'\[C\d\]', '', p)) if s.strip()]
avg = sum(words(s) for s in sents) / len(sents)
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); n = len(re.findall(r'[aeiouy]+', w)); return max(1, n - (1 if w.endswith('e') and n > 1 else 0))
ws = [w for s in sents for w in re.findall(r"[A-Za-z]+", s)]
flesch = 206.835 - 1.015 * (len(ws) / len(sents)) - 84.6 * (sum(syl(w) for w in ws) / len(ws))
print(f'sentences {len(sents)}, average {avg:.1f} words, Flesch reading ease {flesch:.0f}')
if avg > 15: issues.append(('average sentence over 15', round(avg, 1)))
if flesch < 60: issues.append(('reading ease below 60', round(flesch)))
passed.append('readability: average sentence %.1f words, Flesch %d' % (avg, flesch))

# 6 labels and cross-document consistency
ux = T['13-ux-strategy.md']; spec = T['11-enquiry-form-spec.md']
labels = re.search(r'\| Label \| Where \| Type \|\n\|---\|---\|---\|\n((?:\|.*\n)+)', ux).group(1).strip().split('\n')
alltext = ' '.join(allcells)
for ln in labels:
    lab = ln.strip('|').split('|')[0].strip()
    if lab not in alltext: issues.append(('label from docs/13 not in the copy deck', lab))
for lab in ['Your name', 'Phone number', 'What is it about?', 'Date needed (optional)', 'Your message', 'Send enquiry', 'We use it only to reply to you.', 'Leave this empty if there is no date.', 'For an order, say what and how many.']:
    if lab not in spec: issues.append(('docs/11 lacks', lab))
    if lab not in alltext: issues.append(('copy deck lacks', lab))
vmsgs = re.findall(r'\| (Enter [^|]+?|Choose [^|]+?|Write a message\.) \|', spec)
for m in vmsgs:
    if m.strip() not in form.values(): issues.append(('docs/11 message not in copy deck', m))
passed.append(f'labels and messages agree with docs/11 and docs/13 ({len(labels)} labels, {len(vmsgs)} messages)')

# 7 open item markers
body = copy.split('## 9. Open items')[0]
used = sorted(set(re.findall(r'\[(C\d)\]', body)))
defined = set(re.findall(r'^\| (C\d) \|', copy.split('## 9. Open items')[1], re.M))
for u in used:
    if u not in defined: issues.append(('marker without an open item', u))
print('open markers in the copy:', used)
passed.append('every [C] marker has an open item: ' + ', '.join(used))

for p in passed: print('pass:', p)
for i in issues: print('ISSUE:', i)
print('issues:', len(issues))
