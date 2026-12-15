// Searchable, sortable, paginated table of the loaded stories (all filtering happens in the browser).
WB.table = (() => {
  const { $, esc, fmt } = WB;
  const SIZE = 15;
  let q = '', key = 'rank', dir = 'asc', page = 1;
  const COLS = [['rank', '#'], ['title', 'Title'], ['domain', 'Domain'], ['by', 'Author'], ['score', 'Points'], ['descendants', 'Comments'], ['time', 'Age'], ['type', 'Type']];
  const val = (it, k) => k === 'domain' ? WB.domain(it) : k === 'title' ? WB.plain(it.title) : it[k];

  function rows() {
    const ql = q.toLowerCase(), m = dir === 'asc' ? 1 : -1;
    const r = WB.data.items.filter(i => !ql || WB.plain(i.title).toLowerCase().includes(ql) || (i.by || '').toLowerCase().includes(ql) || WB.domain(i).toLowerCase().includes(ql));
    r.sort((a, b) => {
      const x = val(a, key), y = val(b, key);
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;   // missing values (e.g. jobs have no score) sort last
      const t = key === 'time' ? -1 : 1;                   // "Age" sorts newest first when ascending
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * m * t;
    });
    return r;
  }
  function render() {
    const r = rows(), pages = Math.max(1, Math.ceil(r.length / SIZE));
    page = Math.min(page, pages);
    const arrow = k => k === key ? (dir === 'asc' ? ' ▲' : ' ▼') : '';
    $('#dataTable').innerHTML = '<thead><tr>' + COLS.map(([k, l]) =>
      `<th aria-sort="${k === key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}"><button type="button" data-k="${k}">${l}${arrow(k)}</button></th>`).join('') + '</tr></thead><tbody>' +
      (r.length ? r.slice((page - 1) * SIZE, page * SIZE).map(i => {
        const href = /^https?:\/\//.test(i.url || '') ? i.url : WB.hnLink(i.id);
        return `<tr><td>${i.rank}</td><td class="title"><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(WB.plain(i.title || '(untitled)'))}</a><div class="table-links"><a href="${WB.hnLink(i.id)}" target="_blank" rel="noopener noreferrer">Discussion ↗</a></div></td><td>${esc(WB.domain(i))}</td>
        <td>${esc(i.by || 'N/A')}</td><td>${i.score == null ? 'N/A' : fmt(i.score)}</td><td>${i.descendants == null ? 'N/A' : fmt(i.descendants)}</td>
        <td>${WB.age(i.time)}</td><td><span class="badge">${WB.category(i)}</span></td></tr>`;
      }).join('') : '<tr><td colspan="8" class="muted">No stories match your search. Clear it or load another feed.</td></tr>') + '</tbody>';
    $('#tcount').textContent = `${r.length} of ${WB.data.items.length} loaded stories (${WB.state.feed} feed)`;
    $('#tpage').textContent = `Page ${page} of ${pages}`;
    $('#tprev').disabled = page <= 1; $('#tnext').disabled = page >= pages;
  }
  const setQuery = v => { q = v.trim(); $('#tq').value = v; page = 1; if (WB.data) render(); };
  function init() {
    $('#tq').addEventListener('input', WB.debounce(e => { q = e.target.value.trim(); page = 1; render(); }));
    $('#dataTable').addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      dir = key === b.dataset.k && dir === 'asc' ? 'desc' : 'asc'; key = b.dataset.k; render();
    });
    $('#tprev').addEventListener('click', () => { page--; render(); });
    $('#tnext').addEventListener('click', () => { page++; render(); });
  }
  return { init, refresh: () => { page = 1; render(); }, setQuery };
})();
