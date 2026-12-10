(() => {
  'use strict';
  // 방문자 입력은 보내지 않는다. 레시피 이름과 누른 버튼 종류만, 측정에 동의한 경우에만.
  const recipe = document.body.dataset.recipe || 'hub';
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, Object.assign({ recipe }, params || {}));
  }

  document.querySelectorAll('.r-prompt').forEach((box) => {
    const pre = box.querySelector('pre');
    const btn = box.querySelector('.r-copy');
    const more = box.querySelector('.r-more');
    if (btn && pre) {
      btn.addEventListener('click', async () => {
        const text = pre.textContent.trim();
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const sel = window.getSelection();
          sel.removeAllRanges(); sel.addRange(range);
          try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        }
        const label = btn.dataset.label || btn.textContent;
        btn.dataset.label = label;
        btn.textContent = ok ? '복사했어요' : '선택됐어요 · 길게 눌러 복사';
        if (ok) btn.dataset.done = '1';
        setTimeout(() => { btn.textContent = label; delete btn.dataset.done; }, 2200);
        const step = box.dataset.step || '';
        track('recipe_prompt_copy', { step });
        if (ok) track('recipe_prompt_copied', { step });
      });
    }
    if (more && pre) {
      if (pre.scrollHeight <= pre.clientHeight + 4) { more.hidden = true; }
      more.addEventListener('click', () => {
        const open = box.classList.toggle('open');
        more.textContent = open ? '접기' : '전체 보기';
        more.setAttribute('aria-expanded', String(open));
      });
    }
  });

  document.querySelectorAll('[data-recipe-action]').forEach((el) => {
    el.addEventListener('click', () => track('recipe_next_step', { action: el.dataset.recipeAction }));
  });
})();
