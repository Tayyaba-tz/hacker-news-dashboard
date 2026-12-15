// Shared helpers. All modules live on the global WB namespace (no build step needed).
window.WB = window.WB || {};
WB.$ = (s, r = document) => r.querySelector(s);
WB.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// The API returns HTML-encoded titles/text: strip tags, decode entities, then escape again on output.
WB.plain = html => { const t = document.createElement('textarea'); t.innerHTML = String(html ?? '').replace(/<[^>]*>/g, ' '); return t.value.trim(); };
WB.fmt = v => (v == null || Number.isNaN(v)) ? 'N/A' : v.toLocaleString(undefined, { maximumFractionDigits: 1 });
WB.debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
WB.hnLink = id => `https://news.ycombinator.com/item?id=${id}`;
// story | ask | show | job | poll
WB.category = it => it.type === 'job' ? 'job' : it.type === 'poll' ? 'poll'
  : /^ask hn/i.test(it.title || '') ? 'ask' : /^show hn/i.test(it.title || '') ? 'show' : 'story';
WB.domain = it => { try { const u = new URL(it.url); return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, '') : 'news.ycombinator.com'; } catch { return 'news.ycombinator.com'; } };
WB.age = sec => {                                  // `time` is Unix seconds
  const s = Math.max(0, Date.now() / 1000 - sec);
  return s < 3600 ? Math.max(1, Math.round(s / 60)) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago';
};
