# CR-09 · "Physics today". Runs twice a day on GitHub's servers (see .github/workflows/daily-sky-data.yml), after the
# sky data. Reads the public news feeds of trusted science sources, keeps physics and space stories from the last 7 days,
# tags each with a topic and a matching place in K-Lab, and writes data/news.json. Only the headline, a short summary
# trimmed from the source's own feed and the link are kept, never whole articles. If a source is down, the others carry on;
# if every source fails, the previous file is kept.
# Testing: NEWS_FIXTURES=<folder> reads <id>.xml files instead of the internet; NEWS_NOW=<ISO time> fixes the clock.
import hashlib, html, json, os, re, time, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

# id, name shown in the app, feed, filter: None = keep all, 'science' = keep physics/space stories only, 'india' = keep
# space and science releases only (the government feed covers every ministry)
SOURCES = [
    ('esa', 'ESA', 'https://www.esa.int/rssfeed/Our_Activities/Space_Science', None),
    ('nasa', 'NASA', 'https://www.nasa.gov/feed/', 'science'),
    ('sciencedaily', 'ScienceDaily', 'https://www.sciencedaily.com/rss/matter_energy/physics.xml', None),
    ('physorg', 'Phys.org', 'https://phys.org/rss-feed/physics-news/', 'science'),   # this feed also carries some non-physics stories
    ('aps', 'APS Physics', 'https://feeds.aps.org/rss/recent/physics.xml', None),
    ('quanta', 'Quanta Magazine', 'https://www.quantamagazine.org/physics/feed/', None),
    ('cern', 'CERN', 'https://home.cern/api/news/news/feed.rss', 'science'),
    ('pib', 'Government of India', 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', 'india'),
]
DAYS, TOTAL, PER_SOURCE, SUMMARY = 7, int(os.environ.get('NEWS_TOTAL', 15)), int(os.environ.get('NEWS_PER_SOURCE', 4)), 220
UA = {'User-Agent': 'K-Lab physics news (GitHub Actions; personal study app)', 'Accept': 'application/rss+xml, application/xml, text/xml, */*'}

def W(*words): return re.compile(r'\b(' + '|'.join(words) + r')', re.I)
TOPICS = [  # (id, label, words) — a story gets the topic with the most matches
    ('space', 'Space', W('planet', 'exoplanet', r'stars?\b', 'stellar', 'galax', 'telescope', 'mars', 'moon', 'lunar', 'mercury', 'venus', 'jupiter', 'saturn', 'asteroid', 'comet', 'meteor',
        'spacecraft', 'rocket', 'orbit', 'astronaut', 'cosmic', 'cosmolog', 'black hole', 'universe', 'solar', r'sun\b', 'satellite', 'isro', 'gaganyaan', 'chandrayaan', 'aditya', 'nebula', 'supernova',
        'gravitational wave', 'artemis', 'space station', 'astronom', 'eclipse', 'dark energy')),
    ('mechanics', 'Mechanics', W('gravity', 'pendulum', 'fluid', 'flow', 'friction', 'motion', 'momentum', 'oscillat', 'vibration', 'turbulen', 'elastic', 'granular', 'chaos', 'chaotic', 'viscos',
        'force', 'collision', 'rotation', r'spin\b', 'droplet', 'bubble', 'acoustic', 'sound')),
    ('em', 'Electromagnetism', W('magnet', 'electric', r'currents?\b', 'circuit', 'superconduct', 'battery', 'power grid', 'plasma', 'charge', 'voltage', 'maxwell', 'electron', 'semiconductor', 'transistor', 'fusion')),
    ('light', 'Light', W(r'light\b', r'lights\b', 'laser', 'optic', 'photon', 'lens', 'spectr', 'mirror', 'refract', 'holograph', 'imaging', 'microscop', 'interferen', 'diffract', 'colour', 'color')),
    ('quantum', 'Quantum', W('quantum', 'qubit', 'entangle', 'higgs', 'particle', 'neutrino', 'quark', 'collider', 'lhc', 'atom', 'nuclear', 'dark matter', 'boson', 'tunnel', 'antimatter', 'muon', 'proton', 'neutron')),
]
SCIENCE = W('physic', 'quantum', 'particle', 'telescope', 'planet', r'stars?\b', 'galax', 'spacecraft', 'rocket', 'orbit', 'mission', 'universe', 'cosmic', 'black hole', 'gravit', 'atom', 'laser',
    r'light\b', 'magnet', 'experiment', 'detector', 'collider', 'neutrino', 'higgs', 'solar', 'moon', 'mars', 'asteroid', 'comet', 'satellite', 'astronom', 'measure', 'energy', 'plasma', 'fusion')
INDIA = W('isro', 'space', 'satellite', 'gaganyaan', 'chandrayaan', 'aditya-l1', 'pslv', 'gslv', 'lvm3', 'astronom', 'telescope', 'observatory', 'physics', 'quantum', 'physical research laboratory',
    'department of science', 'scientist', 'solar mission', 'antariksh', 'nisar')
# Where a story leads inside K-Lab: first matching rule wins; otherwise the topic's default
KLAB = [
    (W('gravity assist', 'flyby', 'fly-by', 'slingshot'), '#/play/slingshot', 'Play: Slingshot'),
    (W('exoplanet', 'orbit', 'kepler', 'planet'), '#/lab/kepler', 'Try: Kepler orbits'),
    (W('chaos', 'chaotic', 'pendulum'), '#/lab/pendulum', 'Try: double pendulum'),
    (W('relativity', 'time dilation', 'spacetime', 'clock'), '#/lab/spacetime', 'Try: spacetime'),
    (W('tunnel'), '#/lab/tunnel', 'Try: quantum tunnelling'),
    (W('interferen', 'diffract', 'double.slit'), '#/lab/slit', 'Try: double slit'),
    (W('lens', 'laser', 'optic', 'mirror', 'refract', 'prism'), '#/play/photon', 'Play: Photon'),
    (W('electric field', 'charge'), '#/lab/gauss', 'Try: field lines'),
    (W('magnet', 'circuit', r'currents?\b', 'power grid', 'superconduct', 'battery', 'voltage'), '#/study/phy112', 'Practise: PHY112'),
    (W('viscos', 'fluid', 'flow', 'droplet'), '#/study/phy121', 'Practise: PHY121'),
    (W('drag', 'air resistance', 'projectile', 'ballistic'), '#/lab/projectile', 'Try: air drag'),
    (W('random', 'statistic', 'probabilit'), '#/lab/montecarlo', 'Try: Monte Carlo'),
    (W('higgs', 'mass.energy', 'antimatter'), '#/study/formulas', 'Formula Explorer'),
    (W('meteor', 'eclipse', 'moon', 'visible', 'night sky', 'conjunction'), '#/sky', 'Open: tonight’s sky'),
]
DEFAULT = {'space': ('#/lab/kepler', 'Try: Kepler orbits'), 'mechanics': ('#/study/phy111', 'Practise: PHY111'), 'em': ('#/study/phy112', 'Practise: PHY112'),
           'light': ('#/play/photon', 'Play: Photon'), 'quantum': ('#/lab/box', 'Try: particle in a box')}

def now():
    s = os.environ.get('NEWS_NOW'); return datetime.fromisoformat(s.replace('Z', '+00:00')) if s else datetime.now(timezone.utc)
def get(src_id, url):
    fx = os.environ.get('NEWS_FIXTURES')
    if fx:
        p = os.path.join(fx, src_id + '.xml'); return open(p, 'rb').read() if os.path.exists(p) else None
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r: return r.read()
        except Exception as e: print(f'  {src_id}: attempt {i + 1} failed: {e}'); time.sleep(5 * (i + 1))
    return None
local = lambda tag: tag.rsplit('}', 1)[-1].lower() if isinstance(tag, str) else ''
def clean(s, n=None):
    s = re.sub(r'<[^>]+>', ' ', html.unescape(html.unescape(s or '')))   # feeds often escape their HTML twice
    s = re.sub(r'The post .{0,200} appeared first on .*$', '', s)
    s = re.sub(r'\s+', ' ', s).strip()
    if n and len(s) > n: s = s[:n].rsplit(' ', 1)[0].rstrip(',;:—-') + '…'
    return s
def when(s):
    s = (s or '').strip()
    if not s: return None
    try: d = parsedate_to_datetime(s)
    except Exception:
        try: d = datetime.fromisoformat(s.replace('Z', '+00:00'))
        except Exception: return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
def safe(url):
    url = (url or '').strip(); return url if re.match(r'^https?://[^\s"<>]+$', url) else None
def items(xml_bytes):
    """Yield (title, link, summary, date) from RSS 2.0, RSS 1.0 (RDF) or Atom."""
    root = ET.fromstring(xml_bytes)
    for el in root.iter():
        if local(el.tag) not in ('item', 'entry'): continue
        f = {}
        for c in el:
            k = local(c.tag); t = (c.text or '').strip()
            if k == 'link': f.setdefault('link', t or c.get('href', ''))
            elif k in ('title',): f['title'] = t
            elif k in ('description', 'summary', 'encoded', 'content') and t: f.setdefault('summary', t)
            elif k in ('pubdate', 'date', 'published', 'updated', 'publicationdate') and t: f.setdefault('date', t)
        yield f.get('title', ''), f.get('link', ''), f.get('summary', ''), f.get('date', '')
def topic(text):
    best, score = None, 0
    for tid, _, rx in TOPICS:
        n = len(rx.findall(text))
        if n > score: best, score = tid, n
    return best
def klab(text, tid):
    for rx, href, label in KLAB:
        if rx.search(text): return {'href': href, 'label': label}
    return {'href': DEFAULT[tid][0], 'label': DEFAULT[tid][1]} if tid in DEFAULT else None

def main():
    os.makedirs('data', exist_ok=True); T = now(); cutoff = T - timedelta(days=DAYS)
    try: seen = json.load(open('data/news-seen.json'))
    except Exception: seen = {}
    got, report = [], []
    for sid, name, url, filt in SOURCES:
        raw = get(sid, url); kept = 0
        if raw is None: report.append({'source': name, 'ok': False, 'kept': 0}); print(f'  {name}: unavailable'); continue
        try: rows = list(items(raw))
        except Exception as e: report.append({'source': name, 'ok': False, 'kept': 0}); print(f'  {name}: could not read feed: {e}'); continue
        for title, link, summ, date in rows:
            title, link = clean(title), safe(link)
            if not title or not link: continue
            if sid == 'nasa' and title.upper().startswith('APOD'): continue          # the picture of the day has its own card
            if sid == 'nasa' and re.search(r'/(aeronautics-stem|learning-resources)/', link): continue   # reference pages, not news
            text = title + ' ' + clean(summ)
            if filt == 'science' and not SCIENCE.search(text): continue
            if filt == 'india' and not INDIA.search(text): continue
            key = hashlib.sha1(link.encode()).hexdigest()[:12]
            d = when(date) or (datetime.fromisoformat(seen[key]) if key in seen else T)  # undated feeds: the time we first saw it
            seen.setdefault(key, d.isoformat())
            if d > T + timedelta(hours=12): d = T
            if d < cutoff: continue
            tid = topic(text) or 'space' if sid in ('esa', 'nasa') else topic(text)
            got.append({'id': key, 'title': title, 'summary': clean(summ, SUMMARY), 'source': name, 'link': link, 'date': d.astimezone(timezone.utc).isoformat(timespec='minutes'),
                        'topic': tid, 'klab': klab(text, tid)}); kept += 1
        report.append({'source': name, 'ok': True, 'kept': kept}); print(f'  {name}: {kept} recent stories')
    # newest first; drop repeats (same link or same headline); at most PER_SOURCE from one source; TOTAL in all
    got.sort(key=lambda x: x['date'], reverse=True)
    out, links, heads, per = [], set(), set(), {}
    for it in got:
        h = re.sub(r'\W+', '', it['title'].lower())
        if it['link'] in links or h in heads or per.get(it['source'], 0) >= PER_SOURCE: continue
        links.add(it['link']); heads.add(h); per[it['source']] = per.get(it['source'], 0) + 1; out.append(it)
        if len(out) >= TOTAL: break
    if not any(r['ok'] for r in report): print('No source could be read: kept the previous file'); return 0
    if not out and os.path.exists('data/news.json'): print('No recent stories: kept the previous file'); return 0
    json.dump({'updated': T.astimezone(timezone.utc).isoformat(timespec='minutes'), 'items': out, 'sources': report}, open('data/news.json', 'w'), ensure_ascii=False, indent=1)
    keep = dict(sorted(seen.items(), key=lambda kv: kv[1], reverse=True)[:600])
    json.dump(keep, open('data/news-seen.json', 'w'), indent=0)
    print(f'Physics today: {len(out)} stories written'); return 0

if __name__ == '__main__':
    import sys; sys.exit(main())
