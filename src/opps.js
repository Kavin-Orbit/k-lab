// CR-11 · Opportunities: camps, research internships, competitions, scholarships and study abroad, marked by the year
// Kavin can apply. Data in src/data/opportunities.js (checked by hand; each card links to the official page).
import { esc } from './ui/util.js';
import { OPPS, CHECKED, WHEN, WHERE, KIND, daysTo, longDate, inDays } from './data/opportunities.js';

const PLAN = 'klab.oppsPlan';
export const plan = () => { try { return JSON.parse(localStorage.getItem(PLAN) || '[]'); } catch (e) { return []; } };
const setPlan = p => { try { localStorage.setItem(PLAN, JSON.stringify(p)); } catch (e) { } };
const safe = u => /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : null;

function card(o, mine, now) {
  const d = o.next ? daysTo(o.next, now) : null, dl = o.next && d >= 0
    ? `<div class="odl"><b>Next deadline:</b> ${esc(longDate(o.next))} · ${esc(inDays(d))} <span class="otag ${o.exact ? 'ok' : ''}">${o.exact ? 'confirmed' : 'expected'}</span></div>` : '';
  const link = safe(o.link);
  return `<article class="panel oitem" id="o-${esc(o.id)}">
    <div class="nmeta"><span>${esc(o.org)} · ${esc(o.where)}</span><span class="ntag">${esc(KIND[o.kind] || '')}</span></div>
    <h2 class="nt">${o.star ? '<span class="ostar" title="A top pick for you">★</span> ' : ''}${esc(o.name)}</h2>
    <p class="nsum">${esc(o.what)}</p>
    <dl class="odl2"><dt>Who</dt><dd>${esc(o.who)}</dd><dt>Support</dt><dd>${esc(o.money)}</dd><dt>You need</dt><dd>${esc(o.needs)}</dd><dt>When</dt><dd>${esc(o.window)}</dd></dl>
    ${dl}<p class="owhy">${esc(o.why)}</p>
    <div class="row nbtns">${link ? `<a class="btn g sm" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Official page ↗</a>` : ''}<button class="btn g sm oplan${mine ? ' on' : ''}" data-id="${esc(o.id)}" aria-pressed="${mine}">${mine ? '✓ In my plan' : '+ Add to my plan'}</button></div></article>`;
}

export function mount(root) {
  let when = 'all', where = 'all';
  const draw = () => {
    if (!root.isConnected) return;
    const now = new Date(), mine = plan();
    const list = OPPS.filter(o => (when === 'all' || (when === 'plan' ? mine.includes(o.id) : o.when === when)) && (where === 'all' || o.where === where));
    const groups = WHEN.map(([k, l]) => [l, list.filter(o => o.when === k)]).filter(g => g[1].length);
    const chips = (name, cur, opts) => `<div class="nchips" role="group" aria-label="${name}">${opts.map(([id, l]) => `<button class="nchip${id === cur ? ' on' : ''}" data-g="${name}" data-v="${esc(id)}" aria-pressed="${id === cur}">${esc(l)}</button>`).join('')}</div>`;
    const soon = OPPS.filter(o => o.next && daysTo(o.next, now) >= 0 && (o.when === 'now' || mine.includes(o.id))).sort((a, b) => a.next.localeCompare(b.next)).slice(0, 3);
    root.innerHTML = `<div class="top"><div><div class="code"><a href="#/" style="color:inherit">HOME</a> · OPPORTUNITIES</div><h1 class="h1">Opportunities</h1></div></div>
      <p class="lead" style="margin-bottom:10px">Camps, research, competitions and study abroad for a physics student, marked by the year you can apply. ${OPPS.length} programmes, checked ${esc(CHECKED)}.</p>
      <div class="note" style="margin-bottom:12px">Dates marked <b>expected</b> follow last year’s pattern. Always confirm on the official page before applying.</div>
      ${soon.length ? `<div class="panel osoon"><div class="code" style="margin-bottom:6px">COMING UP FOR YOU</div>${soon.map(o => `<a href="#o-${esc(o.id)}" class="osrow" data-jump="${esc(o.id)}"><span>${esc(o.name)}</span><span class="muted">${esc(longDate(o.next))} · ${esc(inDays(daysTo(o.next, now)))}${o.exact ? '' : ' (expected)'}</span></a>`).join('')}</div>` : ''}
      ${chips('When', when, [['all', 'All'], ...WHEN, ['plan', `My plan (${mine.length})`]])}
      ${chips('Where', where, [['all', 'Everywhere'], ...WHERE.map(w => [w, w])])}
      <div class="nlist">${groups.map(([l, os]) => `<div class="dsec"><span class="code">${esc(l.toUpperCase())}</span><span class="code muted">${os.length}</span></div>${os.map(o => card(o, mine.includes(o.id), now)).join('')}`).join('')
        || `<div class="panel small muted">${when === 'plan' ? 'Your plan is empty. Tap “+ Add to my plan” on any programme.' : 'Nothing here for this filter. Try Everywhere.'}</div>`}</div>
      <p class="nend">Ask your AU physics teachers early: most programmes need one or two recommendation letters.</p>`;
    root.querySelectorAll('.nchip').forEach(b => b.onclick = () => { if (b.dataset.g === 'When') when = b.dataset.v; else where = b.dataset.v; draw(); });
    root.querySelectorAll('.oplan').forEach(b => b.onclick = () => { const id = b.dataset.id, p = plan(); setPlan(p.includes(id) ? p.filter(x => x !== id) : [...p, id]); draw(); });
    root.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); const el = root.querySelector('#o-' + a.dataset.jump);
      if (!el) { when = 'all'; where = 'all'; draw(); } (root.querySelector('#o-' + a.dataset.jump) || el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  };
  draw();
  return () => {};
}

/** Home: one slim line with the next deadline that matters now (or in Kavin's plan). */
export function homeLine(el, now = new Date()) {
  if (!el || !el.isConnected) return;
  import('./data/opportunities.js').then(D => { const o = D.nextForNow(now, plan()); if (!el.isConnected) return;
    el.innerHTML = o ? `<a class="panel dopp" href="#/opps"><span class="code">NEXT DEADLINE</span><span class="dopn">${esc(o.name)}</span><span class="muted small">${esc(longDate(o.next))} · ${esc(inDays(daysTo(o.next, now)))}${o.exact ? '' : ' (expected)'}</span><span class="da" aria-hidden="true">→</span></a>`
      : `<a class="panel dopp" href="#/opps"><span class="code">OPPORTUNITIES</span><span class="dopn">Camps, research and study abroad</span><span class="da" aria-hidden="true">→</span></a>`; });
}
