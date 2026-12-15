// Live Activity: streams maxitem.json with EventSource (Server-Sent Events), no polling.
WB.live = (() => {
  const { $, esc } = WB;
  let es = null, pts = [];
  WB.rate = null;

  function rate() {                                  // items/min from the growth of the max item ID
    const now = Date.now(); pts = pts.filter(p => now - p[0] < 300000);
    if (pts.length < 2) return;
    const [t0, id0] = pts[0], [t1, id1] = pts.at(-1);
    if (t1 - t0 < 5000) return;
    WB.rate = (id1 - id0) / (t1 - t0) * 60000;
    $('#liveRate').textContent = WB.rate.toFixed(0);
    const k = $('#kpiRate'); if (k) k.textContent = WB.rate.toFixed(0);
  }
  async function onPut(ev) {
    let id; try { id = JSON.parse(ev.data).data; } catch { return; }
    if (typeof id !== 'number') return;
    pts.push([Date.now(), id]); rate();
    try {
      const it = await WB.api.liveItem(id);
      if (!it || it.deleted || it.dead) return;      // guard null / deleted / dead
      const text = WB.plain(it.title || it.text || '').slice(0, 140) || '(no text)';
      const li = document.createElement('li');
      li.innerHTML = `<span class="badge">${esc(it.type)}</span><strong>${esc(text)}</strong> <span class="muted small">by ${esc(it.by || 'unknown')} · <a href="${WB.hnLink(it.id)}" target="_blank" rel="noopener">open</a></span>`;
      $('#liveList').prepend(li);
      while ($('#liveList').children.length > 30) $('#liveList').lastChild.remove();
    } catch { /* one failed item is not worth interrupting the stream */ }
  }
  function toggle() {
    const btn = $('#liveBtn'), msg = $('#liveMsg');
    if (es) { es.close(); es = null; btn.textContent = 'Start live stream'; msg.textContent = 'Stream stopped.'; return; }
    es = new EventSource(WB.api.liveUrl); pts = [];
    es.addEventListener('put', onPut);
    es.onopen = () => msg.textContent = 'Connected. New posts and comments appear below as they are created.';
    es.onerror = () => msg.textContent = 'Connection lost. Reconnecting automatically…';
    btn.textContent = 'Stop live stream'; msg.textContent = 'Connecting…';
  }
  return { init: () => $('#liveBtn').addEventListener('click', toggle) };
})();
