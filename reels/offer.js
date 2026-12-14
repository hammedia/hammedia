// The first ten orders can close the offer before midnight in Seoul.
(() => {
  const end = Date.parse('2027-01-01T00:00:00+09:00');
  let timer;
  function refresh() {
    clearTimeout(timer);
    const remaining = end - Date.now();
    document.querySelectorAll('[data-reel-offer]').forEach(el => el.hidden = remaining <= 0);
    document.querySelectorAll('[data-reel-regular]').forEach(el => el.hidden = remaining > 0);
    if (remaining > 0) timer = setTimeout(refresh, Math.min(remaining, 86400000));
  }
  window.addEventListener('pageshow', refresh);
  refresh();
})();
