// The Kmong reel promotion runs through Jan 3 in Seoul. Other offers still end Dec 31.
(() => {
  const yearEnd = Date.parse('2027-01-01T00:00:00+09:00');
  const reelEnd = Date.parse('2027-01-04T00:00:00+09:00');
  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    document.querySelectorAll('[data-year-end-offer]').forEach(el => el.hidden = now >= yearEnd);
    document.querySelectorAll('[data-reel-offer]').forEach(el => el.hidden = now >= reelEnd);
    document.querySelectorAll('[data-reel-regular]').forEach(el => el.hidden = now < reelEnd);
    const next = now < yearEnd ? yearEnd : reelEnd;
    if (next > now) timer = setTimeout(refresh, Math.min(next - now, 86400000));
  }
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
})();
