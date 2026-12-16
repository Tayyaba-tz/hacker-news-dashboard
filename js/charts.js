// Chart.js wrappers. Charts are created once, updated in place, and rebuilt when the theme changes.
WB.charts = (() => {
  const inst = {};
  const short = (s, n = 26) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function upsert(id, type, labels, datasets, options = {}) {
    if (!window.Chart) { window.addEventListener('load', () => window.Chart && upsert(id, type, labels, datasets, options), { once: true }); return; }
    if (inst[id]) { Object.assign(inst[id].data, { labels, datasets }); inst[id].update(); return; }
    const css = getComputedStyle(document.documentElement);
    Chart.defaults.color = css.getPropertyValue('--muted').trim();
    Chart.defaults.borderColor = css.getPropertyValue('--border').trim();
    Chart.defaults.animation = false;                // faster first paint
    inst[id] = new Chart(document.getElementById(id), { type, data: { labels, datasets }, options: { responsive: true, maintainAspectRatio: false, ...options } });
  }
  const pal = () => { const css = getComputedStyle(document.documentElement); return [1, 2, 3, 4, 5].map(n => css.getPropertyValue('--c' + n).trim()); };
  function topStories(items) {
    const top = [...items].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 10), P = pal();
    upsert('topChart', 'bar', top.map(i => short(i.t)), [
      { label: 'Points', data: top.map(i => i.score || 0), backgroundColor: P[0] },
      { label: 'Comments', data: top.map(i => i.descendants || 0), backgroundColor: P[1] }
    ], { indexAxis: 'y' });
  }
  function categories(counts) {
    const keys = Object.keys(counts), P = pal();
    upsert('catChart', 'doughnut', keys.map(k => ({ story: 'Story', ask: 'Ask HN', show: 'Show HN', job: 'Job', poll: 'Poll' }[k])),
      [{ data: keys.map(k => counts[k]), backgroundColor: keys.map((_, i) => P[i % P.length]), borderWidth: 0 }], { plugins: { legend: { position: 'right' } } });
  }
  const reset = () => Object.keys(inst).forEach(k => { inst[k].destroy(); delete inst[k]; });
  return { topStories, categories, reset };
})();
