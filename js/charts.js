// Chart.js wrappers. Each chart is created once and then updated in place.
WB.charts = (() => {
  const inst = {};
  const PAL = ['#2784c7', '#d6a15b', '#8665a8', '#55ae79', '#a1a9b4'];
  function upsert(id, type, labels, datasets, options = {}) {
    const css = getComputedStyle(document.documentElement);
    Chart.defaults.color = css.getPropertyValue('--muted').trim();
    Chart.defaults.borderColor = css.getPropertyValue('--border').trim();
    if (inst[id]) { Object.assign(inst[id].data, { labels, datasets }); inst[id].update(); return; }
    inst[id] = new Chart(document.getElementById(id), { type, data: { labels, datasets }, options: { responsive: true, maintainAspectRatio: false, ...options } });
  }
  const short = (s, n = 32) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function topStories(items) {
    const top = [...items].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 10);
    upsert('topChart', 'bar', top.map(i => short(WB.plain(i.title))), [
      { label: 'Points', data: top.map(i => i.score || 0), backgroundColor: PAL[0] },
      { label: 'Comments', data: top.map(i => i.descendants || 0), backgroundColor: PAL[1] }
    ], { indexAxis: 'y' });
  }
  function categories(counts) {
    const keys = Object.keys(counts);
    upsert('catChart', 'doughnut', keys.map(k => ({ story: 'Story', ask: 'Ask HN', show: 'Show HN', job: 'Job', poll: 'Poll' }[k])),
      [{ data: keys.map(k => counts[k]), backgroundColor: keys.map((_, i) => PAL[i % PAL.length]), borderWidth: 0 }], { plugins: { legend: { position: 'right' } } });
  }
  return { topStories, categories };
})();
