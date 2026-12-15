(() => {
  const form = document.querySelector('[data-home-discovery-form]');
  const question = form.querySelector('input');
  const copy = form.querySelector('button');
  const status = form.querySelector('[role="status"]');

  const source = new URLSearchParams(location.search).get('source');
  if (source === 'ig-ad-mapobada-1215') {
    // Keep the campaign on the way back from trying the AI search.
    document.querySelectorAll('a[href^="/quote/"], a[href^="quote/"]').forEach((link) => {
      const destination = new URL(link.href);
      destination.searchParams.set('source', source);
      link.href = destination.href;
    });
  }

  copy.hidden = false;
  question.addEventListener('input', () => { status.textContent = ''; });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = question.value.trim();

    if (!text) {
      status.textContent = form.dataset.empty;
      question.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      status.textContent = form.dataset.copied;
    } catch {
      question.focus();
      question.select();
      status.textContent = form.dataset.copyFallback;
    }
  });
})();
