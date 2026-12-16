// Hacker News API (Firebase) – all network code lives here.
WB.api = (() => {
  const BASE = 'https://hacker-news.firebaseio.com/v0/';
  const FEEDS = { top: 'topstories', new: 'newstories', best: 'beststories', ask: 'askstories', show: 'showstories', job: 'jobstories' };
  const cache = new Map();                          // id -> {t, it}; reused for 60 s

  async function get(path, signal) {
    let res;
    try { res = await fetch(BASE + path + '.json', { signal }); }
    catch (e) {
      if (e.name === 'AbortError') throw e;
      throw new Error('Network error: the Hacker News API could not be reached. Check your connection and retry.');
    }
    if (!res.ok) throw new Error(`Request failed (HTTP ${res.status}).`);
    return res.json();                              // may be null for missing items
  }

  async function item(id, signal, force) {
    const c = cache.get(id);
    if (!force && c && Date.now() - c.t < 60000) return c.it;
    const it = await get('item/' + id, signal);
    cache.set(id, { t: Date.now(), it });
    return it;
  }

  // Step 1: feed endpoint returns IDs only. Step 2: fetch the first `count` items concurrently.
  async function feed(name, count, signal, force) {
    const ids = await get(FEEDS[name], signal);
    if (!Array.isArray(ids)) throw new Error('Unexpected response from the API.');
    const picked = ids.slice(0, count);
    const all = await Promise.all(picked.map(id => item(id, signal, force).catch(e => { if (e.name === 'AbortError') throw e; return null; })));
    const items = [];                               // t/d/c: title, domain, category are decoded once here and reused
    all.forEach((it, i) => { if (it && !it.deleted && !it.dead) items.push({ ...it, rank: i + 1, t: WB.plain(it.title) || '(untitled)', d: WB.domain(it), c: WB.category(it) }); });
    if (!items.length) throw new Error('The feed returned no readable items. Try again in a moment.');
    return { items, skipped: picked.length - items.length, fetched: new Date() };
  }

  const clear = () => cache.clear();
  const liveUrl = BASE + 'maxitem.json';
  return { feed, clear, liveItem: id => get('item/' + id), liveUrl, FEEDS: Object.keys(FEEDS) };
})();
