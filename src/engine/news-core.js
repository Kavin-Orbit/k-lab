// CR-09 · "Physics today": pure helpers (no DOM), shared by the app and the automated tests.
export const TOPICS = [['all', 'All'], ['space', 'Space'], ['mechanics', 'Mechanics'], ['em', 'Electromagnetism'], ['light', 'Light'], ['quantum', 'Quantum']];
export const TOPIC_LABEL = Object.fromEntries(TOPICS.slice(1));
const INTERNAL = /^#\/(lab\/[a-z]+|play\/(slingshot|photon)|sky|study\/(formulas|phy111|phy112|phy121|mat281|mat256|mat248))$/;

/** Only http(s) addresses leave the app; only known K-Lab screens are linked inside it. */
export const safeUrl = u => (typeof u === 'string' && /^https?:\/\/[^\s"'<>]+$/.test(u) ? u : null);
export const safeHref = h => (typeof h === 'string' && INTERNAL.test(h) ? h : null);

/** Stories for one topic button ('all' shows everything). */
export const byTopic = (items, t) => (t === 'all' ? items : items.filter(i => i.topic === t));

/** How many stories the reader has not seen yet. */
export const unseen = (items, seenIds) => items.filter(i => !seenIds.includes(i.id)).length;

/** "updated 06:05 this morning" / "updated yesterday evening" / "updated 3 days ago". */
export function updatedText(iso, now = new Date()) {
  const d = new Date(iso); if (isNaN(d)) return '';
  const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), dd = Math.round((day(now) - day(d)) / 864e5);
  const part = d.getHours() < 12 ? 'morning' : d.getHours() < 17 ? 'afternoon' : 'evening', hm = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (dd <= 0) return `updated ${hm} this ${part}`; if (dd === 1) return `updated yesterday ${part}`; return `updated ${dd} days ago`;
}
/** The collector runs at about 06:05 and 18:05 India time. */
export function nextUpdateText(now = new Date()) {
  const ist = new Date(now.getTime() + (330 + now.getTimezoneOffset()) * 6e4), m = ist.getHours() * 60 + ist.getMinutes();
  return m >= 6 * 60 + 5 && m < 18 * 60 + 5 ? 'next update this evening' : 'next update in the morning';
}
/** Stale if the last successful update is more than 2 days old. */
export const stale = (iso, now = new Date()) => !(now - new Date(iso) < 2 * 864e5);
/** Short date for a story: "13 Dec". */
export const shortDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
