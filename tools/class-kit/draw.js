(() => {
  'use strict';
  const app = document.getElementById('app');
  app.innerHTML = `
    <style>
      #app .draw-stage {text-align:center;background:var(--soft);border-radius:1rem;padding:1rem}
      #app .draw-stage .big {font-size:clamp(3.2rem,12vw,6.5rem);line-height:1.1;margin:.1em auto;color:var(--blue)}
      #app .draw-line {font-variant-numeric:tabular-nums;margin:.4rem 0 1rem;line-height:1.8}
      #app .draw-stage .row {justify-content:center;margin:.7rem 0 0}
      #app .draw-lists {margin-top:1.2rem}
      #app #draw-cancel[hidden] {display:none}
    </style>
    <form class="controls">
      <div class="fields">
        <label>전체 인원<input id="draw-total" type="number" min="1" max="300" value="20" inputmode="numeric" required></label>
        <label>빠질 번호 (선택)<input id="draw-skip" autocomplete="off" maxlength="1200" placeholder="예) 4, 13"></label>
      </div>
      <div class="row">
        <button type="submit" disabled>처음부터</button>
        <button type="button" id="draw-cancel" hidden>변경 취소</button>
        <span id="draw-hint" class="muted" role="status">결석한 번호는 쉼표로 구분해 주세요.</span>
      </div>
    </form>
    <section class="result" aria-label="발표 순서">
      <div class="draw-stage">
        <div id="draw-pick" role="status" aria-atomic="true"></div>
        <div class="controls row">
          <button class="primary" id="draw-next" type="button">첫 발표자 뽑기</button>
          <button type="button" id="draw-undo" disabled>한 번 되돌리기</button>
        </div>
      </div>
      <div class="draw-lists">
        <strong id="draw-history"></strong><p class="draw-line" id="draw-order"></p>
        <strong id="draw-count"></strong><p class="draw-line muted" id="draw-pool"></p>
        <span id="draw-excluded" class="muted"></span>
      </div>
    </section>`;
  const get = selector => app.querySelector(selector);
  const form = get('form');
  const total = get('#draw-total');
  const skip = get('#draw-skip');
  const hint = get('#draw-hint');
  const reset = get('[type="submit"]');
  const cancel = get('#draw-cancel');
  const next = get('#draw-next');
  const undo = get('#draw-undo');
  const pool = [];
  const order = [];
  let excluded = [];
  let changed = false;

  function show() {
    const count = order.length;
    const pick = count ? order[count - 1] + '번' : '?';
    const title = !count ? '첫 발표자는 누구일까요?' : count + '번째 발표자';
    const remaining = pool.length ? `남은 인원 ${pool.length}명` : '모두 한 번씩 뽑았어요.';
    get('#draw-pick').innerHTML = `<strong>${title}</strong>
      <div class="big">${pick}</div><span>${remaining}</span>`;
    get('#draw-history').textContent = '뽑힌 순서 · ' + count + '명';
    get('#draw-order').textContent = order.join(' → ') || '첫 번호를 뽑으면 여기에 쌓여요.';
    get('#draw-count').textContent = '남은 번호 · ' + pool.length + '명';
    get('#draw-pool').textContent = pool.join(', ') || '없음';
    get('#draw-excluded').textContent = excluded.length ? '빠진 번호 ' + excluded.join(', ') : '';
    next.disabled = changed || !pool.length;
    next.textContent = !count ? '첫 발표자 뽑기' : pool.length ? '다음 발표자 뽑기' : '추첨 완료';
    undo.disabled = changed || !count;
    reset.disabled = !changed && !count;
    cancel.hidden = !changed;
    reset.textContent = changed ? '명단 적용하기' : '처음부터';
  }

  function start(focusNext) {
    const n = total.valueAsNumber;
    const tokens = skip.value.trim() ? skip.value.trim().split(/[,，\s]+/) : [];
    const absent = [...new Set(tokens.map(Number))].sort((a,b) => a - b);
    if (tokens.some(t => !/^\d+$/.test(t)) || absent.some(num => num < 1 || num > n)) {
      skip.setCustomValidity(`1번부터 ${n}번까지 숫자만 적어 주세요.`);
    } else if (absent.length === n) {
      skip.setCustomValidity('뽑을 번호를 하나 이상 남겨 주세요.');
    }
    if (!form.reportValidity()) return;
    if (order.length && !window.confirm('지금까지 뽑은 순서를 지우고 처음부터 시작할까요?')) return;
    pool.length = 0;
    order.length = 0;
    excluded = absent;
    skip.value = absent.join(', ');
    for (let i = 1; i <= n; i++) if (!excluded.includes(i)) pool.push(i);
    changed = false;
    hint.textContent = '결석한 번호는 쉼표로 구분해 주세요.';
    show();
    if (focusNext) next.focus();
  }
  form.addEventListener('input', () => {
    skip.setCustomValidity('');
    changed = true;
    hint.textContent = '새 명단을 적용하면 추첨이 처음부터 시작돼요.';
    show();
  });
  form.addEventListener('submit', event => { event.preventDefault(); start(true); });
  cancel.addEventListener('click', () => {
    total.value = pool.length + order.length + excluded.length;
    skip.value = excluded.join(', ');
    skip.setCustomValidity('');
    changed = false;
    hint.textContent = '이전 명단과 추첨 순서를 유지했어요.';
    show();
    if (pool.length) next.focus();
    else undo.focus();
  });
  next.addEventListener('click', () => {
    if (changed || !pool.length) return;
    const index = Math.floor(Math.random() * pool.length);
    order.push(pool.splice(index, 1)[0]);
    show();
  });
  undo.addEventListener('click', () => {
    if (changed || !order.length) return;
    pool.push(order.pop());
    pool.sort((a, b) => a - b);
    show();
  });
  start(false);
  window.kitReady(() => [
    '발표자 추첨 · 총 ' + (pool.length + order.length) + '명',
    '뽑힌 순서  ' + (order.join(' → ') || '추첨 전'),
    '남은 번호  ' + (pool.join(', ') || '없음'),
    excluded.length ? '빠진 번호  ' + excluded.join(', ') : ''
  ].filter(Boolean).join('\n'));
})();
