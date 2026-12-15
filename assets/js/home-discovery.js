(() => {
  const form = document.querySelector('[data-home-discovery-form]');
  const question = form.querySelector('input');
  const copy = form.querySelector('button');
  const status = form.querySelector('[role="status"]');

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
