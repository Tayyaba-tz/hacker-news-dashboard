// App wiring: navigation, theme, loading/error states, request cancellation.
(() => {
  const { $ } = WB;
  const TITLES = { overview: 'Overview', stories: 'Stories', live: 'Live Activity', about: 'About the API' };
  let ctrl = null, reqId = 0;

  function showView(v) {
    document.querySelectorAll('.view').forEach(s => s.hidden = s.id !== 'view-' + v);
    document.querySelectorAll('#nav button').forEach(b => b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    $('#filters').hidden = !['overview', 'stories'].includes(v);
    $('#crumb').textContent = TITLES[v].toUpperCase();
    if ($('#pageTitle')) $('#pageTitle').textContent = v === 'overview' ? 'Dashboard overview' : TITLES[v];
    document.body.classList.remove('open'); $('#scrim').hidden = true;
  }
  function status(kind, text, retry) {
    const el = $('#status');
    el.hidden = kind === 'ok'; el.className = 'status' + (kind === 'error' ? ' error' : ''); el.replaceChildren(document.createTextNode(text));
    if (retry) { const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = 'Retry'; b.onclick = retry; el.append(b); }
  }
  // A newer request cancels the older one, so a slow response can never overwrite fresh data.
  async function load(force = false) {
    ctrl?.abort(); ctrl = new AbortController();
    const id = ++reqId;
    status('loading', `Loading ${WB.state.count} ${WB.state.feed} stories…`);
    try {
      const res = await WB.api.feed(WB.state.feed, WB.state.count, ctrl.signal, force);
      if (id !== reqId) return;
      WB.data = res;
      WB.dashboard.render(res.items); WB.table.refresh();
      $('#updated').textContent = 'Fetched: ' + res.fetched.toLocaleTimeString();
      status('ok');
    } catch (e) {
      if (e.name === 'AbortError') return;
      status('error', e.message, () => load(true));
    }
  }
  function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('hn-theme', t); } catch { } }

  function start() {
    WB.dashboard; WB.table.init(); WB.live.init(); WB.filters.init(() => load());
    let saved = null; try { saved = localStorage.getItem('hn-theme'); } catch { }
    if (saved) setTheme(saved);
    document.querySelectorAll('#nav button').forEach(b => b.onclick = () => showView(b.dataset.view));
    $('#collapse').onclick = () => document.body.classList.toggle('collapsed');
    $('#menuBtn').onclick = () => { document.body.classList.add('open'); $('#scrim').hidden = false; };
    $('#scrim').onclick = () => { document.body.classList.remove('open'); $('#scrim').hidden = true; };
    $('#theme').onclick = () => { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); if (WB.data) WB.dashboard.render(WB.data.items); };
    $('#refresh').onclick = () => { WB.api.clear(); load(true); };
    $('#globalSearch').onsubmit = e => { e.preventDefault(); showView('stories'); WB.table.setQuery($('#gq').value); };
    document.querySelector('[data-go-stories]')?.addEventListener('click', () => showView('stories'));
    showView('overview'); load();
  }
  start();
})();
