// Feed chips + story count. Changing either reloads the data.
WB.state = { feed: 'top', count: 30 };
WB.filters = (() => {
  const { $ } = WB;
  const LABEL = { top: 'Top', new: 'New', best: 'Best', ask: 'Ask HN', show: 'Show HN', job: 'Jobs' };
  function render() {
    $('#feeds').innerHTML = WB.api.FEEDS.map(f =>
      `<button type="button" class="chip${f === WB.state.feed ? ' on' : ''}" data-f="${f}" aria-pressed="${f === WB.state.feed}">${LABEL[f]}</button>`).join('');
  }
  function init(onChange) {
    render();
    $('#feeds').addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      WB.state.feed = b.dataset.f; render(); onChange();
    });
    $('#count').addEventListener('change', e => { WB.state.count = +e.target.value; onChange(); });
  }
  return { init };
})();
