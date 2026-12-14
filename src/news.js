// CR-09 · "Physics today": a calm daily feed of physics and space news (data/news.json, collected twice a day by the
// GitHub job), and its card on Home. Headline, short summary, source link, and a link into the matching part of K-Lab.
import { esc } from './ui/util.js';
import { TOPICS, TOPIC_LABEL, safeUrl, safeHref, byTopic, unseen, updatedText, nextUpdateText, stale, shortDate } from './engine/news-core.js';

const SEEN = 'klab.newsSeen';
const seenIds = () => { try { return JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch (e) { return []; } };
const markSeen = items => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...items.map(i => i.id), ...seenIds()])].slice(0, 400))); } catch (e) { } };
export async function load() {
  try { const r = await fetch('data/news.json', { cache: 'no-cache' }); if (!r.ok) return null; const n = await r.json(); return n && Array.isArray(n.items) ? n : null; } catch (e) { return null; }
}

/** Number of stories not seen yet (for the Home tile). */
export const newCount = items => unseen(items, seenIds());
/** Home: the newest story, with its two links. */
export function topStory(el, n) {
  const i = n && n.items.find(x => safeUrl(x.link)); if (!el || !el.isConnected || !i) return; const href = i.klab && safeHref(i.klab.href);
  el.innerHTML = `<div class="dsec"><span class="code">TOP STORY</span><a class="code" href="#/news" style="color:var(--blue)">ALL ${n.items.length} →</a></div>
    <article class="panel nitem"><div class="nmeta"><span>${esc(i.source)} · ${esc(shortDate(i.date))}</span><span class="ntag">${esc(TOPIC_LABEL[i.topic] || '')}</span></div>
    <h2 class="nt">${esc(i.title)}</h2><div class="row nbtns"><a class="btn g sm" href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener noreferrer">Read at ${esc(i.source)} ↗</a>${href ? `<a class="btn g sm nk" href="${esc(href)}">${esc(i.klab.label)}</a>` : ''}</div></article>`;
}

export function mount(root) {
  let topic = 'all', data = null, loaded = false, was = seenIds();
  const draw = () => {
    if (!root.isConnected) return;
    const list = data ? data.items.filter(i => safeUrl(i.link)) : [], shown = byTopic(list, topic);
    root.innerHTML = `<div class="top"><div><div class="code"><a href="#/" style="color:inherit">HOME</a> · PHYSICS TODAY</div><h1 class="h1">Physics today</h1></div></div>
      ${!loaded ? `<div class="panel small muted">Loading the news…</div>` : !data ? `<div class="panel small muted">Physics news arrives with the next daily update (around 6 am and 6 pm). Open this page again later.</div>` : `
      <p class="lead" style="margin-bottom:10px">${list.length} stories from the past week · ${esc(updatedText(data.updated))}</p>
      ${stale(data.updated) ? `<div class="note" style="margin-bottom:10px">The news could not be updated recently, so these are the last stories collected. You may be offline.</div>` : ''}
      <div class="nchips" role="group" aria-label="Topics">${TOPICS.map(([id, l]) => `<button class="nchip${id === topic ? ' on' : ''}" data-t="${id}" aria-pressed="${id === topic}">${l}</button>`).join('')}</div>
      <div class="nlist">${shown.map(i => { const href = i.klab && safeHref(i.klab.href);
        return `<article class="panel nitem"><div class="nmeta"><span>${was.includes(i.id) ? '' : '<span class="ndot" aria-label="New"></span>'}${esc(i.source)} · ${esc(shortDate(i.date))}</span><span class="ntag">${esc(TOPIC_LABEL[i.topic] || '')}</span></div>
          <h2 class="nt">${esc(i.title)}</h2>${i.summary ? `<p class="nsum">${esc(i.summary)}</p>` : ''}
          <div class="row nbtns"><a class="btn g sm" href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener noreferrer">Read at ${esc(i.source)} ↗</a>${href ? `<a class="btn g sm nk" href="${esc(href)}">${esc(i.klab.label)}</a>` : ''}</div></article>`; }).join('')
        || `<div class="panel small muted">No ${esc((TOPIC_LABEL[topic] || '').toLowerCase())} stories this week. Try All.</div>`}</div>
      <p class="nend">You’re up to date · ${esc(nextUpdateText())}</p>`}`;
    root.querySelectorAll('.nchip').forEach(b => b.onclick = () => { topic = b.dataset.t; draw(); });
  };
  draw();
  load().then(n => { data = n; loaded = true; draw(); if (n) markSeen(n.items); });
  return () => {};
}
