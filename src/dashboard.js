// CR-03 · Kavin's dashboard on Home: greeting, the note from Mom & Dad, tonight's sky, NASA picture, carry on, progress, suggested next.
// Everything is computed on the device from data the app already has; only the NASA picture needs the daily data file.
import { esc } from './ui/util.js';
import * as store from './store.js';
import { position, moonPhase, riseSet, SITES } from './engine/sky.js';
import { parseTLE, passes, dataAge, compass } from './engine/iss.js';
import { insights } from './engine/notebook-core.js';
import { LEVELS as SL } from './data/slingshot-levels.js';
import { LEVELS as PL } from './data/photon-levels.js';

export const NOTE = "Kavin — a little lab for your pocket. Problems for every course, every formula you'll need, the sky above Ahmedabad, and games built on real physics. Built for you, with love. — Mom & Dad";
const COURSES = [['MAT281', 'mat281'], ['PHY121', 'phy121'], ['PHY111', 'phy111'], ['PHY112', 'phy112'], ['MAT256', 'mat256'], ['MAT248', 'mat248']];
const R2D = 180 / Math.PI;
const tm = d => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const dayName = d => { const t = new Date(), a = new Date(t.getFullYear(), t.getMonth(), t.getDate()), b = new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.round((b - a) / 86400000); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
function phaseName({ fraction: f, waxing: w }) { if (f < 0.03) return 'New Moon'; if (f > 0.97) return 'Full Moon'; if (Math.abs(f - 0.5) < 0.04) return w ? 'First quarter' : 'Last quarter'; return (w ? 'Waxing ' : 'Waning ') + (f < 0.5 ? 'crescent' : 'gibbous'); }
function loadSite() { try { const s = JSON.parse(localStorage.getItem('klab.site') || 'null'); if (s && Number.isFinite(s.lat)) return s; } catch (e) { } return { name: 'Ahmedabad', ...SITES.Ahmedabad }; }

/** Remember recently opened places for "Carry on". Called by the router. */
export function remember(hash, label) {
  if (!label) return;
  try { const r = JSON.parse(localStorage.getItem('klab.recent') || '[]').filter(x => x.h !== hash); r.unshift({ h: hash, label, ts: Date.now() }); localStorage.setItem('klab.recent', JSON.stringify(r.slice(0, 8))); } catch (e) { }
}

export function render(root, { VERSION }) {
  // CR-10: one screen with a clear order: greeting → note → your next step → four tiles → top story.
  const now = new Date(), h = now.getHours(), g = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Good night';
  let noteSeen = false; try { noteSeen = localStorage.getItem('klab.noteSeen') === '1'; } catch (e) { }
  const [body] = NOTE.split(' — Mom & Dad');
  root.innerHTML = `<div class="top"><div><div class="code">${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</div><h1 class="h1">${g}, Kavin</h1></div><a href="#/settings" class="btn g sm" aria-label="Settings">Settings</a></div>
    <details class="panel dnote${noteSeen ? ' chip' : ''}" ${noteSeen ? '' : 'open'} id="dNote"><summary><span class="code" style="color:#FFB454">${noteSeen ? '♥ ' : ''}A NOTE FROM MOM &amp; DAD</span></summary>
      <p class="dnote-body">${esc(body)}</p><p class="dnote-sign">— Mom &amp; Dad</p></details>
    <div class="dhome">
      <section class="panel dhero" id="dHero" aria-label="Your next step"><div class="code dhk">YOUR NEXT STEP</div><div class="dht">…</div></section>
      <div class="dtiles">
        <a class="dtile" href="#/sky" id="tSky"><span class="code">TONIGHT</span><span class="da" aria-hidden="true">→</span><span class="dv">…</span><span class="dm">Working out tonight’s sky</span></a>
        <a class="dtile" href="#/news" id="tNews"><span class="code">PHYSICS TODAY</span><span class="da" aria-hidden="true">→</span><span class="dv">…</span><span class="dm"></span></a>
        <a class="dtile" href="#/study" id="tProg"><span class="code">PROGRESS</span><span class="da" aria-hidden="true">→</span><span class="dv"><span class="dring" style="--p:0"><b>0</b></span></span><span class="dm">…</span></a>
        <a class="dtile" href="#/play" id="tPlay"><span class="code">PLAY</span><span class="da" aria-hidden="true">→</span><span class="dv">…</span><span class="dm"></span></a>
      </div>
      <div id="dOpp"></div>
      <div id="dNews"></div>
    </div>
    <div id="dApod"></div>
    <div class="small muted" style="margin-top:18px">K-Lab ${esc(VERSION)} · <a href="#/opps">Opportunities</a> · <a href="#/start">Tour of K-Lab</a></div>`;
  const note = root.querySelector('#dNote'); try { if (!noteSeen) localStorage.setItem('klab.noteSeen', '1'); } catch (e) { }
  const set = (id, v, m, href) => { const t = root.querySelector('#' + id); if (!t || !t.isConnected) return; if (v != null) t.querySelector('.dv').innerHTML = v; if (m != null) t.querySelector('.dm').innerHTML = m; if (href) t.href = href; };
  let rec = []; try { rec = JSON.parse(localStorage.getItem('klab.recent') || '[]'); } catch (e) { }

  // ---- tile: tonight (the best thing to see; the ISS when it makes a good pass within a day)
  setTimeout(async () => {
    const site = loadSite(); if (!root.querySelector('#tSky')) return;
    root.querySelector('#tSky').title = 'Tonight’s sky over ' + (site.name || 'your location');
    try {
      const mp = moonPhase(now), moon = `Moon ${Math.round(mp.fraction * 100)}% lit`;
      const t0 = new Date(), sr = riseSet('Sun', t0, site, -12); let a = sr.set || t0, b = new Date(a.getTime() + 13 * 3600000);
      if (position('Sun', t0, site).alt * R2D < -12) a = t0; const nr = riseSet('Sun', a, site, -12); if (nr.rise) b = nr.rise;
      const darkNow = position('Sun', now, site).alt * R2D < -12, ref = darkNow ? now : a; let best = null;
      for (const body of ['Venus', 'Jupiter', 'Saturn', 'Mars', 'Mercury']) { const p = position(body, ref, site), alt = p.alt * R2D; if (alt > 15 && (!best || alt > best.alt)) best = { body, alt, az: p.az * R2D, t: ref, now: true }; }
      if (!best) for (let tt = ref.getTime(); tt <= b.getTime() && !best; tt += 15 * 60000) for (const body of ['Venus', 'Jupiter', 'Saturn', 'Mars', 'Mercury']) { const p = position(body, new Date(tt), site), alt = p.alt * R2D; if (alt > 20) { best = { body, alt, az: p.az * R2D, t: new Date(tt), now: false }; break; } }
      let iss = null;
      for (const url of ['data/iss.txt', 'src/data/iss-fallback.txt']) { try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) continue; const sat = parseTLE(await r.text()); if (dataAge(sat.epoch).status === 'expired') break;
        const vis = passes(sat, site, new Date(), new Date(Date.now() + 86400000), 10).filter(q => q.visible && q.maxEl >= 30); iss = vis[0] || null; break; } catch (e) { } }
      if (iss) set('tSky', `🛰 ${tm(iss.rise)}`, `ISS ${dayName(iss.rise).toLowerCase()}, ${Math.round(iss.maxEl)}° high, ${compass(iss.riseAz)} → ${compass(iss.setAz)} · ${moon}`);
      else if (best) set('tSky', `🪐 ${best.now && darkNow ? 'Now' : tm(best.t)}`, `${best.body}${best.now ? (darkNow ? ' is up' : ' after dark') : ' rises'}, ${Math.round(best.alt)}° high, ${compass(best.az)} · ${moon}`);
      else set('tSky', `🌙 ${Math.round(mp.fraction * 100)}%`, `${phaseName(mp)} · no bright planet tonight`);
    } catch (e) { set('tSky', '✦', 'Open the sky map'); }
  }, 60);

  // ---- hero, progress and play (from the problem files and saved progress)
  (async () => {
    const problems = {}, order = {}, total = {};
    for (const [C, f] of COURSES) { try { const r = await fetch(`src/data/${f}.json`); if (r.ok) { const L = await r.json(); order[f] = L.map(p => p.id); for (const p of L) { problems[p.id] = { course: p.course, topic: p.topic, title: p.title }; total[C] = (total[C] || 0) + 1; } } } catch (e) { } }
    const progress = await store.all('progress').catch(() => []), by = Object.fromEntries(progress.map(p => [p.id, p]));
    const isSolved = id => by[id] && by[id].solved && !by[id].revealed, nAll = Object.keys(problems).length, nSolved = Object.keys(problems).filter(isSolved).length;
    const stars = SL.reduce((s, L) => s + (by['game:slingshot:' + L.id]?.stars || 0), 0);
    if (!root.querySelector('#dHero')) return;
    // progress ring
    const pct = nAll ? Math.max(nSolved ? 3 : 0, Math.round(100 * nSolved / nAll)) : 0;
    set('tProg', `<span class="dring" style="--p:${pct}"><b>${nSolved}</b></span>`, `of ${nAll} problems solved · ${stars} ★ in Slingshot`);
    // play: the next level to try (first Slingshot level without 3 stars, else Photon)
    const sNext = SL.find(L => (by['game:slingshot:' + L.id]?.stars || 0) < 3), pNext = PL.find(L => !by['game:photon:' + L.id]);
    if (sNext) set('tPlay', `Level ${sNext.id}`, `Slingshot: ${esc(sNext.name)}`, `#/play/slingshot/${sNext.id}`);
    else if (pNext) set('tPlay', `Level ${pNext.id}`, `Photon: ${esc(pNext.name)}`, `#/play/photon/${pNext.id}`);
    else set('tPlay', 'All done', 'Every level solved. Try for fewer moves.');
    // your next step: tour → revise → carry on in the course you used last → start this term's course
    const I = insights({ progress, problems, experiments: [], notes: [] }); let started = false; try { started = localStorage.getItem('klab.started') === '1'; } catch (e) { }
    const lastProb = progress.filter(p => problems[p.id]).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
    const hero = (title, sub, href, btn, frac) => `<div class="code dhk">YOUR NEXT STEP</div><div class="dht">${title}</div><div class="dhs">${sub}</div>${frac != null ? `<span class="dbar dhb"><i style="width:${Math.max(frac ? 2 : 0, Math.round(100 * frac))}%"></i></span>` : ''}<a class="btn" href="${esc(href)}">${btn}</a>`;
    let html;
    if (!started && !progress.length) html = hero('Take the two-minute tour', 'See what is inside K-Lab: the Lab, Study, the games and tonight’s sky. Then start your first problem.', '#/start', 'Start the tour →');
    else if (I.revise.length) { const r = I.revise[0]; html = hero(`Revise: ${esc(r.topic)}`, `${esc(r.course)} · ${esc(r.why)}`, `#/study/p/${r.retry[0]}`, `Try ${esc(r.retry[0])} again →`); }
    else {
      const cid = lastProb ? lastProb.id.split('-')[0].toLowerCase() : 'mat281', ids = order[cid] || order.mat281 || [], next = ids.find(id => !isSolved(id));
      const C = (COURSES.find(c => c[1] === cid) || COURSES[0])[0], done = ids.filter(isSolved).length, label = C === 'MAT281' ? 'MAT281 / MAT283' : C;
      html = next ? hero(`${label} · ${esc(problems[next].topic)}`, `${lastProb ? 'Carry on where you stopped' : 'For your January courses'}: ${esc(problems[next].title)}. ${done} of ${ids.length} solved.`, `#/study/p/${next}`, lastProb ? 'Continue →' : 'Start →', ids.length ? done / ids.length : 0)
        : hero(`${label}: all solved`, 'Pick another course, or try the games.', '#/study', 'Open Study →');
    }
    const recent = rec.slice(0, 2);
    const he = root.querySelector('#dHero'); if (!he || !he.isConnected) return;
    he.innerHTML = html + (recent.length ? `<div class="dhr small"><span class="muted">Recently:</span> ${recent.map(r => `<a href="${esc(r.h)}">${esc(r.label)}</a>`).join(' · ')}</div>` : '');
  })();

  // ---- tile and top story: Physics today (CR-09)
  import('./news.js').then(async N => { const n = await N.load(), t = root.querySelector('#tNews'); if (!t || !t.isConnected) return;
    if (!n || !n.items.length) { set('tNews', 'Soon', 'Physics news arrives with the next update'); return; }
    const k = N.newCount(n.items); set('tNews', k ? `<span style="color:var(--blue)">${k}</span> new` : `${n.items.length} stories`, esc(n.items.slice(0, 3).map(i => i.title.split(/[:,]/)[0]).join(' · ')));
    N.topStory(root.querySelector('#dNews'), n); }).catch(() => {});

  // ---- next deadline (CR-11)
  import('./opps.js').then(O => O.homeLine(root.querySelector('#dOpp'))).catch(() => {});

  // ---- NASA picture of the day (only when the daily file is present)
  (async () => { try { const r = await fetch('data/apod.json', { cache: 'no-cache' }); if (!r.ok) return; const a = await r.json(); if (!a || !a.title) return;
    const img = a.media_type === 'image' ? (a.local || a.url) : a.thumbnail_url, el = root.querySelector('#dApod'); if (!el || !el.isConnected || !img) return;
    el.innerHTML = `<a class="panel dapod" href="#/sky" style="text-decoration:none;color:inherit"><img src="${esc(img)}" alt="${esc(a.title)}" loading="lazy"><div><div class="code">NASA PICTURE OF THE DAY · ${esc(a.date)}</div><div style="font:500 17px var(--sans);margin:4px 0">${esc(a.title)}</div><div class="small muted">${esc((a.explanation || '').slice(0, 220))}${(a.explanation || '').length > 220 ? '…' : ''}</div>${a.copyright ? `<div class="small muted" style="margin-top:4px">© ${esc(a.copyright.trim())}</div>` : ''}</div></a>`; } catch (e) { } })();
}
