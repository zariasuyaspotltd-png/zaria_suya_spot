// Reads docs/17-copy-deck.md. Every word on the site comes from here.
import fs from 'node:fs';

export function parseTables(md) {
  const sections = {};
  let key = '0';
  let current = null;
  for (const line of md.split('\n')) {
    const h = line.match(/^## (\d+)\./);
    if (h) { key = h[1]; sections[key] = sections[key] || []; current = null; continue; }
    if (!line.startsWith('|')) { current = null; continue; }
    const cells = line.replace(/\\\|/g, '\u0001').split('|').slice(1, -1).map((c) => c.replace(/\u0001/g, '|').trim());
    if (cells.every((c) => /^-+$/.test(c))) continue;
    if (!current) { current = { header: cells, rows: [] }; (sections[key] = sections[key] || []).push(current); }
    else current.rows.push(cells);
  }
  return sections;
}

// Typographic apostrophes and quotation marks, applied at build.
// Phone numbers in groups of four digits keep a non-breaking space, so a number never splits across two lines.
export function typo(s) {
  return s.replace(/'/g, '\u2019').replace(/"([^"]*)"/g, '\u201C$1\u201D').replace(/\b(\d{4}) (\d{3}) (\d{4})\b/g, '$1\u00A0$2\u00A0$3').replace(/\bCall (?=\d{4}\u00A0)/g, 'Call\u00A0');
}

export function loadCopy(file) {
  const t = parseTables(fs.readFileSync(file, 'utf8'));
  const dict = (table) => Object.fromEntries(table.rows.map((r) => [r[0], r[1]]));
  const copy = { ...dict(t['2'][0]), ...dict(t['5'][0]) };
  const nav = t['3'][0].rows.filter((r) => /^Header/.test(r[1])).map((r) => r[0]);
  const meta = {};
  for (const r of t['6'][0].rows) meta[r[0]] = { title: r[1], description: r[2] };
  const other = Object.fromEntries(t['6'][1].rows.map((r) => [r[0], r[1]]));
  const privacy = t['7'][0].rows.map((r) => ({ heading: r[0], text: r[1] }));
  const markers = new Set();
  for (const v of [...Object.values(copy), ...privacy.map((p) => p.text)]) for (const m of v.matchAll(/\[(C\d+)\]/g)) markers.add(m[1]);
  return { copy, nav, meta, other, privacy, markers: [...markers] };
}
