// Overview: KPI cards and charts, calculated from WB.data.items.
WB.dashboard = (() => {
  const { $, esc, fmt } = WB;
  function render(items) {
    const top = items.reduce((a, b) => (b.score || 0) > (a?.score || 0) ? b : a, null);
    const posts = items.filter(i => i.type === 'story' || i.type === 'poll');
    const avg = posts.length ? posts.reduce((s, i) => s + (i.descendants || 0), 0) / posts.length : null;
    const counts = {}; items.forEach(i => { const c = WB.category(i); counts[c] = (counts[c] || 0) + 1; });
    const cards = [
      ['Top story score', top ? fmt(top.score) : 'N/A', top ? esc(WB.plain(top.title)).slice(0, 60) : 'No data'],
      ['Items per minute (live)', `<span id="kpiRate">${WB.rate ? fmt(WB.rate) : '–'}</span>`, 'Start the stream in Live Activity'],
      ['Avg comments per story', avg == null ? 'N/A' : fmt(avg), `${posts.length} stories counted`],
      ['Active categories', String(Object.keys(counts).length), Object.keys(counts).join(', ')],
      ['Items loaded', String(items.length), WB.data.skipped ? `${WB.data.skipped} deleted or unavailable skipped` : 'All items readable']
    ];
    $('#kpis').innerHTML = cards.map(c => `<div class="kpi"><span>${c[0]}</span><b>${c[1]}</b><small>${c[2]}</small></div>`).join('');
    const trend = [...items].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 5);
    $('#trendList').innerHTML = trend.map(i => `<li><a href="${WB.hnLink(i.id)}" target="_blank" rel="noopener noreferrer">${esc(WB.plain(i.title || '(untitled)'))}</a><span class="trend-meta">${esc(i.by || 'unknown')} · ${fmt(i.descendants || 0)} comments</span></li>`).join('');
    WB.charts.topStories(items); WB.charts.categories(counts);
  }
  return { render };
})();
