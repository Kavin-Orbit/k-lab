// CR-11 · Opportunities: data completeness and safety, deadline logic, and the page in a real browser
// (filters, "My plan" kept after reload, Home deadline line, no console errors, no sideways scrolling).
import fs from 'fs';
import { createRequire } from 'module';
import { OPPS, WHEN, WHERE, KIND, nextForNow, daysTo, inDays, longDate } from '../src/data/opportunities.js';
const results = []; const check = (name, value, threshold, pass) => { results.push({ module: 'Opportunities', name, value: String(value), threshold, pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}: ${value}`); };
const ids = OPPS.map(o => o.id), W = WHEN.map(w => w[0]);
const req = ['id', 'name', 'org', 'where', 'kind', 'when', 'what', 'who', 'money', 'needs', 'window', 'link', 'why'];
const bad = OPPS.filter(o => req.some(k => !String(o[k] || '').trim()) || !W.includes(o.when) || !WHERE.includes(o.where) || !KIND[o.kind]);
check(`Every programme is complete: ${req.length} fields, a valid year, country and type (${OPPS.length} programmes)`, bad.length ? bad.map(o => o.id).join(',') : 'all complete', '0 incomplete', !bad.length && OPPS.length >= 20);
check('Programme ids are unique', new Set(ids).size === ids.length ? 'unique' : 'duplicates', 'unique', new Set(ids).size === ids.length);
const links = OPPS.filter(o => !/^https:\/\/[^\s"'<>]+$/.test(o.link));
check('Every official link is a plain https address', links.length ? links.map(o => o.id).join(',') : 'all https', 'all https', !links.length);
const dates = OPPS.filter(o => o.next && !(/^\d{4}-\d{2}-\d{2}$/.test(o.next) && !isNaN(new Date(o.next + 'T12:00:00'))));
check('Deadline dates are real dates (YYYY-MM-DD)', dates.length ? dates.map(o => o.id).join(',') : 'all valid', 'all valid', !dates.length);
const cover = ['India', 'Japan', 'Germany', 'Singapore', 'UK'].map(c => `${c}:${OPPS.filter(o => o.where === c).length}`).join(' ');
check('Covers India and the countries Kavin asked about (Japan incl. Nagoya, Germany, UK, Singapore)', cover, 'each ≥ 1, Nagoya listed', !/:0\b/.test(cover) && OPPS.some(o => /Nagoya/.test(o.name)));
check('Every year group has programmes (Year 1 now, Year 2, Years 3–4, after the BSc)', W.map(w => `${w}:${OPPS.filter(o => o.when === w).length}`).join(' '), 'each ≥ 1', W.every(w => OPPS.some(o => o.when === w)));
const d14 = new Date(2026, 11, 14, 10), a = nextForNow(d14), b = nextForNow(new Date(2027, 0, 26, 10)), c = nextForNow(new Date(2027, 0, 26, 10), ['srfp']);
check('Home deadline: the nearest one open now; passed ones are skipped; plan items count', [a && a.id, b && b.id, c && c.id].join(' → '), 'iypl → nius → nius', a?.id === 'iypl' && b?.id === 'nius' && c?.id === 'nius');
const t = [inDays(0), inDays(1), inDays(42), inDays(400), longDate('2027-03-05'), daysTo('2026-12-15', d14), daysTo('2026-12-14', d14), daysTo('2026-12-13', d14)].join(' | ');
check('Deadline wording and day count (tomorrow 1, today 0, yesterday −1)', t, '… | 5 Mar 2027 | 1 | 0 | -1', t === 'today | tomorrow | in 42 days | in about 13 months | 5 Mar 2027 | 1 | 0 | -1');

// ---- in the browser
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium } = require('playwright');
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const BASE = 'http://localhost:8790/';
for (const [vw, vh] of [[390, 844], [1280, 800]]) {
  const ctx = await br.newContext({ viewport: { width: vw, height: vh } }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/favicon|news\.json|apod|404/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => { localStorage.setItem('klab.guideSeen', JSON.stringify({ home: 1, opps: 1 })); localStorage.setItem('klab.started', '1'); });
  await pg.goto(BASE + '#/opps'); await pg.waitForSelector('.oitem');
  const all = await pg.locator('.oitem').count();
  await pg.click('.nchip[data-g="When"][data-v="now"]'); const now = await pg.locator('.oitem').count();
  await pg.click('.nchip[data-g="Where"][data-v="Japan"]'); const nj = await pg.locator('.oitem').count();
  await pg.click('.nchip[data-g="When"][data-v="all"]'); const jp = await pg.locator('.oitem').count();
  await pg.click('.nchip[data-g="Where"][data-v="all"]');
  await pg.click('#o-nius .oplan'); await pg.reload(); await pg.waitForSelector('.oitem');
  await pg.click('.nchip[data-g="When"][data-v="plan"]'); const planned = await pg.locator('.oitem h2').allTextContents();
  const wide = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (vw === 390) {
    check('Page shows every programme; Year 1 and country filters work', `${all} all · ${now} Year 1 · ${jp} Japan · ${nj} Year 1 in Japan`, `${OPPS.length} · ${OPPS.filter(o => o.when === 'now').length} · ${OPPS.filter(o => o.where === 'Japan').length} · 0`,
      all === OPPS.length && now === OPPS.filter(o => o.when === 'now').length && jp === OPPS.filter(o => o.where === 'Japan').length && nj === 0);
    check('“Add to my plan” is kept after reloading', planned.join(', '), 'NIUS only', planned.length === 1 && /NIUS/.test(planned[0]));
  }
  await pg.goto(BASE + '#/'); await pg.waitForSelector('.dopp'); const line = (await pg.locator('.dopp').innerText()).replace(/\s+/g, ' ');
  const wideH = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await pg.click('.dopp'); await pg.waitForSelector('.oitem'); const went = pg.url().endsWith('#/opps');
  check(`${vw}px: Home shows the next deadline and opens Opportunities; no sideways scrolling; no errors`, `${line.slice(0, 60)}… · ${went ? 'opens' : 'no'} · overflow ${wide}/${wideH}px · ${errs.length} errors`, 'deadline line · opens · 0 px · 0 errors',
    /NEXT DEADLINE/.test(line) && went && wide <= 0 && wideH <= 0 && !errs.length);
  await ctx.close();
}
await br.close();
fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync('reports/validation-opps.json', JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
console.log(`\n${results.filter(r => r.pass).length}/${results.length} opportunities checks passed`);
