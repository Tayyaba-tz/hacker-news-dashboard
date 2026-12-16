// Searchable, sortable, paginated table of the loaded stories (all filtering happens in the browser).
WB.table = (() => {
  const { $, esc, fmt } = WB;
  const SIZE = 15;
  let q = '', key = 'rank', dir = 'asc', page = 1;
  // [key, label, extra class]: c-lg columns are hidden on mid-size screens to avoid horizontal scrolling
  const COLS = [['rank', '#'], ['t', 'Title'], ['d', 'Domain', 'c-lg'], ['by', 'Author'], ['score', 'Points'], ['descendants', 'Comments'], ['time', 'Age'], ['c', 'Type', 'c-lg']];
  const SORTKEY = { title: 't' };

  function rows() {
    const ql = q.toLowerCase(), m = dir === 'asc' ? 1 : -1;
    const r = WB.data.items.filter(i => !ql || i.t.toLowerCase().includes(ql) || (i.by || '').toLowerCase().includes(ql) || i.d.toLowerCase().includes(ql));
    r.sort((a, b) => {
      const x = a[key], y = b[key];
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
    $('#dataTable').innerHTML = '<thead><tr>' + COLS.map(([k, l, c = '']) =>
      `<th class="${c}" aria-sort="${k === key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}"><button type="button" data-k="${k}">${l}${arrow(k)}</button></th>`).join('') + '</tr></thead><tbody>' +
      (r.length ? r.slice((page - 1) * SIZE, page * SIZE).map(i => {
        const href = /^https?:\/\//.test(i.url || '') ? i.url : WB.hnLink(i.id);
        return `<tr><td data-label="#">${i.rank}</td><td class="title"><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(i.t)}</a><div><a class="dlink" href="${WB.hnLink(i.id)}" target="_blank" rel="noopener noreferrer">Discussion ↗</a></div></td>
        <td class="c-lg" data-label="Domain">${esc(i.d)}</td><td data-label="Author">${esc(i.by || 'N/A')}</td><td data-label="Points">${i.score == null ? 'N/A' : fmt(i.score)}</td>
        <td data-label="Comments">${i.descendants == null ? 'N/A' : fmt(i.descendants)}</td><td data-label="Age">${WB.age(i.time)}</td><td class="c-lg" data-label="Type"><span class="badge">${i.c}</span></td></tr>`;
      }).join('') : '<tr><td colspan="8" class="muted">No stories match your search. Clear it or load another feed.</td></tr>') + '</tbody>';
    $('#tcount').textContent = `${r.length} of ${WB.data.items.length} loaded stories (${WB.state.feed} feed)`;
    $('#tpage').textContent = `Page ${page} of ${pages}`;
    $('#tprev').disabled = page <= 1; $('#tnext').disabled = page >= pages;
    $('#tsort').value = key + ':' + dir;
  }
  const setQuery = v => { q = v.trim(); $('#tq').value = v; page = 1; if (WB.data) render(); };
  function init() {
    $('#tq').addEventListener('input', WB.debounce(e => { q = e.target.value.trim(); page = 1; render(); }));
    $('#tsort').addEventListener('change', e => { [key, dir] = e.target.value.split(':'); page = 1; render(); });
    $('#dataTable').addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      dir = key === b.dataset.k && dir === 'asc' ? 'desc' : 'asc'; key = b.dataset.k; render();
    });
    $('#tprev').addEventListener('click', () => { page--; render(); });
    $('#tnext').addEventListener('click', () => { page++; render(); });
  }
  return { init, refresh: () => { page = 1; render(); }, setQuery };
})();
