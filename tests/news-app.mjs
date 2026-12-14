// CR-09 · App-side checks for "Physics today" (no DOM): link safety, topic filter, new-story count, update wording.
import fs from 'fs';
import { TOPICS, safeUrl, safeHref, byTopic, unseen, updatedText, nextUpdateText, stale } from '../src/engine/news-core.js';
const results = []; const check = (name, value, threshold, pass) => { results.push({ module: 'Physics today', name, value: String(value), threshold, pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}: ${value}`); };
const urls = [['https://www.esa.int/a', true], ['http://x.org/b', true], ['javascript:alert(1)', false], ['data:text/html,hi', false], ['https://a.b/"onmouseover=x', false], [null, false], ['//evil.com', false]];
check('Outside links: only http(s) addresses are opened (7 cases incl. javascript:, data:, injected quotes)', urls.every(([u, ok]) => !!safeUrl(u) === ok) ? 'all correct' : 'wrong', 'exact', urls.every(([u, ok]) => !!safeUrl(u) === ok));
const hrefs = [['#/lab/kepler', true], ['#/play/photon', true], ['#/study/phy121', true], ['#/sky', true], ['#/settings', false], ['javascript:x', false], ['https://x.org', false], ['#/lab/kepler"><img', false]];
check('Links into K-Lab: only known screens (8 cases)', hrefs.every(([h, ok]) => !!safeHref(h) === ok) ? 'all correct' : 'wrong', 'exact', hrefs.every(([h, ok]) => !!safeHref(h) === ok));
const items = [{ id: 'a', topic: 'space' }, { id: 'b', topic: 'em' }, { id: 'c', topic: 'space' }, { id: 'd', topic: null }];
const f = TOPICS.map(([t]) => `${t}:${byTopic(items, t).length}`).join(' ');
check('Topic buttons filter the list (All shows every story)', f, 'all:4 space:2 em:1 others:0', f === 'all:4 space:2 mechanics:0 em:1 light:0 quantum:0');
check('New-story count', unseen(items, ['a', 'c']), '2', unseen(items, ['a', 'c']) === 2);
const n = new Date(2026, 11, 14, 13, 0), u1 = updatedText(new Date(2026, 11, 14, 6, 5).toISOString(), n), u2 = updatedText(new Date(2026, 11, 13, 18, 5).toISOString(), n), u3 = updatedText(new Date(2026, 11, 10, 6, 5).toISOString(), n);
check('“Updated” wording: this morning / yesterday evening / days ago', [u1, u2, u3].join(' | '), 'updated 06:05 this morning | updated yesterday evening | updated 4 days ago', u1 === 'updated 06:05 this morning' && u2 === 'updated yesterday evening' && u3 === 'updated 4 days ago');
const ist = (h, m) => new Date(Date.UTC(2026, 11, 14, h, m) - 330 * 6e4);
const w = [ist(5, 0), ist(7, 0), ist(19, 0)].map(d => nextUpdateText(d));
check('“Next update” follows the India-time schedule (06:05 and 18:05)', w.join(' | '), 'morning | evening | morning', w.join('|') === 'next update in the morning|next update this evening|next update in the morning');
check('Old-news notice after 2 days without an update', [stale(new Date(Date.now() - 36e5).toISOString()), stale(new Date(Date.now() - 3 * 864e5).toISOString()), stale('garbage')].join(', '), 'false, true, true',
  !stale(new Date(Date.now() - 36e5).toISOString()) && stale(new Date(Date.now() - 3 * 864e5).toISOString()) && stale('garbage'));
fs.mkdirSync('reports', { recursive: true }); fs.writeFileSync('reports/validation-news-app.json', JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
console.log(`\n${results.filter(r => r.pass).length}/${results.length} app checks passed`);
