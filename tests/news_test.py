# CR-09 · Tests for tools/fetch_news.py ("Physics today"). Uses saved feeds in tests/fixtures/news that copy the real
# formats of each source (RSS 2.0, RSS 1.0/RDF with dc:date, a feed with no dates, HTML-escaped summaries, CDATA, Atom).
# Run from the project folder: python3 tests/news_test.py   → reports/validation-news.json
import json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); FX = os.path.join(HERE, 'fixtures', 'news')
sys.path.insert(0, os.path.join(ROOT, 'tools')); import fetch_news as F
results = []
def check(name, value, threshold, ok): results.append({'module': 'Physics today', 'name': name, 'value': str(value), 'threshold': threshold, 'pass': bool(ok)}); print(('PASS' if ok else 'FAIL'), name, '·', value)
def run(fixtures, now='2026-12-14T00:35:00Z', seed=None, total=None):
    d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, 'data'))
    if seed: json.dump(seed, open(os.path.join(d, 'data', 'news.json'), 'w'))
    env = dict(os.environ, NEWS_FIXTURES=fixtures, NEWS_NOW=now)
    if total: env['NEWS_TOTAL'] = str(total); env['NEWS_PER_SOURCE'] = str(total)
    out = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'fetch_news.py')], cwd=d, env=env, capture_output=True, text=True)
    p = os.path.join(d, 'data', 'news.json'); return (json.load(open(p)) if os.path.exists(p) else None), out.stdout + out.stderr, d

N, log, _ = run(FX); I = N['items']; T = {i['title']: i for i in I}
check('All eight source formats read (RSS 2.0, RDF with dc:date, undated government feed, CDATA, Atom)', ', '.join(f"{s['source']} {s['kept']}" for s in N['sources']), 'every source ok', all(s['ok'] for s in N['sources']))
check('Only the last 7 days are kept', 'old ESA story dropped' if 'An old story from last month' not in T else 'kept', 'dropped', 'An old story from last month' not in T)
check('NASA picture-of-the-day entries are skipped (they have their own card)', [t for t in T if t.startswith('APOD')] or 'none', 'none', not any(t.startswith('APOD') for t in T))
check('Not news: a non-physics Phys.org story and NASA reference pages are left out (found in the first real run)', [t for t in T if 'drones' in t or 'Free Fall' in t] or 'left out', 'left out', not any('drones' in t or 'Free Fall' in t for t in T))
check('Unsafe links (javascript:) are rejected', 'rejected' if 'Bad link story' not in T else 'kept', 'rejected', 'Bad link story' not in T and all(i['link'].startswith(('https://', 'http://')) for i in I))
check('CERN community news filtered out, physics kept', [t for t in T if 'CERN' in [x['source'] for x in I if x['title'] == t][0:1] or 'Higgs' in t][:2], 'relay race out, di-Higgs in', "This year's memorable relay race" not in T and 'ATLAS dives deeper into di-Higgs' in T)
gov = [i for i in I if i['source'] == 'Government of India']
check('Government of India feed: only space/science releases kept, dated when first seen', [g['title'][:40] for g in gov], '1 ISRO release, other ministries out', len(gov) == 1 and 'ISRO' in gov[0]['title'] and gov[0]['date'].startswith('2026-12-14'))
check('Same headline from two sources shown once', sum(1 for i in I if i['title'].startswith('Time itself')), '1', sum(1 for i in I if i['title'].startswith('Time itself')) == 1)
check('At most 4 stories from one source; at most 15 in all; newest first', f"{max(sum(1 for i in I if i['source'] == s) for s in set(i['source'] for i in I))} per source, {len(I)} total", '≤ 4, ≤ 15, sorted',
      max(sum(1 for i in I if i['source'] == s) for s in set(i['source'] for i in I)) <= 4 and len(I) <= 15 and [i['date'] for i in I] == sorted([i['date'] for i in I], reverse=True))
bad = [i['title'] for i in I if '<' in i['summary'] or '&lt;' in i['summary'] or '&amp;' in i['summary'] or 'appeared first on' in i['summary'] or len(i['summary']) > F.SUMMARY + 1]
check('Summaries are plain text (HTML and entities removed, boilerplate removed) and at most 220 characters', bad or 'all clean', 'all clean', not bad)
exp = {'Arrival: BepiColombo becomes first two-spacecraft mission at Mercury': ('space', '#/play/slingshot'), 'Time itself may have a tiny flaw that no clock can escape': (None, '#/lab/spacetime'),
       'A one-in-5,000 higgs boson decay could reveal a fundamental secret of nature': ('quantum', '#/study/formulas'), 'Modeling Fluctuations in Electric Power Grids': ('em', '#/study/phy112'),
       'Glass fibre hides a magneto-optic effect': (None, '#/play/photon'), 'Droplets bounce on vibrating oil': ('mechanics', '#/study/phy121'),
       'New plastic uses atomic chaos to block heat without sacrificing strength': (None, '#/lab/pendulum'), 'Webb Spots Water Ice Around a Young Star': ('space', '#/lab/kepler')}
TA = {i['title']: i for i in run(FX, total=100)[0]['items']}   # tagging checked on every story, before the 15-story limit
T, T0 = TA, T
wrong = [f"{t[:30]}: " + (f"{T[t]['topic']} {T[t]['klab'] and T[t]['klab']['href']}" if t in T else "missing") for t, (tp, href) in exp.items() if t not in T or (tp and T[t]['topic'] != tp) or not T[t]['klab'] or T[t]['klab']['href'] != href]
check('Topics and K-Lab links for 8 sample stories (e.g. BepiColombo → Space + Slingshot, power grids → Electromagnetism + PHY112)', wrong or 'all as expected', 'all as expected', not wrong)
LINKS = {'#/play/slingshot', '#/play/photon', '#/sky', '#/study/formulas', '#/study/phy111', '#/study/phy112', '#/study/phy121'} | {'#/lab/' + s for s in ('kepler', 'pendulum', 'spacetime', 'tunnel', 'slit', 'gauss', 'projectile', 'montecarlo', 'box')}
used = {r[1] for r in F.KLAB} | {v[0] for v in F.DEFAULT.values()}
T = T0
check('Every K-Lab link the news can use is a real screen of the app', sorted(used - LINKS) or 'all valid', 'all valid', used <= LINKS)
# one source broken and one missing: the rest carry on
d2 = tempfile.mkdtemp(); [shutil.copy(os.path.join(FX, f), d2) for f in os.listdir(FX)]; shutil.copy(os.path.join(FX, 'broken.xml'), os.path.join(d2, 'cern.xml')); os.remove(os.path.join(d2, 'esa.xml'))
N2, log2, _ = run(d2)
check('A broken feed and a missing feed: the other sources carry on', ', '.join(f"{s['source']} {'ok' if s['ok'] else 'down'}" for s in N2['sources'] if not s['ok']), '2 down, file still written', N2 and sum(not s['ok'] for s in N2['sources']) == 2 and len(N2['items']) > 5)
# every source down: the previous file is kept
prev = {'updated': '2026-12-13T12:35+00:00', 'items': [{'id': 'x', 'title': 'Previous story'}], 'sources': []}
N3, log3, _ = run(tempfile.mkdtemp(), seed=prev)
check('Every source down: the previous file is kept unchanged', N3 and N3['items'][0]['title'], 'Previous story', N3 == prev)
# undated items keep the date they were first seen on the next run
d4 = tempfile.mkdtemp(); os.makedirs(os.path.join(d4, 'data'))
for t in ('2026-12-14T00:35:00Z', '2026-12-14T12:35:00Z'): subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'fetch_news.py')], cwd=d4, env=dict(os.environ, NEWS_FIXTURES=FX, NEWS_NOW=t), capture_output=True)
g = [i for i in json.load(open(os.path.join(d4, 'data', 'news.json')))['items'] if i['source'] == 'Government of India']
check('An undated release keeps its first-seen date on the evening run', g and g[0]['date'], '2026-12-14T00:35', bool(g) and g[0]['date'].startswith('2026-12-14T00:35'))
os.makedirs(os.path.join(ROOT, 'reports'), exist_ok=True)
json.dump({'results': results}, open(os.path.join(ROOT, 'reports', 'validation-news.json'), 'w'), ensure_ascii=False, indent=1)
print(f"\n{sum(r['pass'] for r in results)}/{len(results)} Physics today checks passed")
sys.exit(0 if all(r['pass'] for r in results) else 1)
