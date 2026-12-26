(() => {
  'use strict';
  const app = document.getElementById('app');
  app.innerHTML = `
    <style>
      #app .clock-fields{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
      #app .clock-fields fieldset{border:0;min-width:0;margin:0;padding:0;display:flex;gap:.5rem}
      #app .clock-fields legend{padding:0;font-weight:800;margin-bottom:.3rem}
      #app .clock-fields label{flex:1;min-width:0}
      #app .clock-fields input{display:block;min-width:0;box-sizing:border-box;width:100%;padding:.65rem .45rem}
      #app .clock-face{background:var(--soft);border-radius:1.2rem;padding:1.25rem .75rem;text-align:center;color:var(--ink)}
      #app .clock-face[data-phase="질문"]{background:#fff0cc}
      #app .clock-face[data-phase="종료"]{background:#ffe4d9}
      #app #clock-time{font-size:clamp(2.65rem,13vw,6.75rem);font-weight:850;line-height:1.24;
        font-variant-numeric:tabular-nums;letter-spacing:-.055em;color:var(--ink);margin:.1em 0}
      #app .clock-track{height:8px;border-radius:1rem;overflow:hidden;background:#14295721;margin:.6rem 5%}
      #app #clock-fill{display:block;height:100%;background:var(--blue)}
      #app [data-phase="질문"] #clock-fill{background:#975600}
      #app .clock-actions{margin-top:1rem;justify-content:center}
      #app .clock-actions button[hidden]{display:none}
      #app #clock-label{font-weight:800;font-size:1.15rem}
      @media(max-width:440px){#app .clock-fields{gap:.5rem}#app .clock-fields fieldset{gap:.25rem}
      #app .clock-fields input{padding:.7rem .2rem;text-align:center}}
    </style>
    <form class="controls clock-form">
      <div class="clock-fields">
        <fieldset>
          <legend>한 사람 발표</legend>
          <label>분<input type="number" id="talk-min" min="0" max="99" value="3" required inputmode="numeric"></label>
          <label>초<input type="number" id="talk-sec" min="0" max="59" value="0" required inputmode="numeric"></label>
        </fieldset>
        <fieldset>
          <legend>질문 시간</legend>
          <label>분<input type="number" id="ask-min" min="0" max="99" value="1" required inputmode="numeric"></label>
          <label>초<input type="number" id="ask-sec" min="0" max="59" value="0" required inputmode="numeric"></label>
        </fieldset>
      </div>
      <p class="muted">소리 없이 발표에서 질문으로 넘어가요. 질문이 없으면 0분 0초로 두세요.</p>
    </form>
    <section class="result clock-face" aria-label="발표 타이머">
      <div id="clock-label" role="status"></div>
      <div id="clock-time" class="big" role="timer"></div>
      <div class="clock-track" aria-hidden="true"><span id="clock-fill"></span></div>
      <div id="clock-plan"></div>
      <div class="row controls clock-actions">
        <button id="clock-go" type="button" class="primary">발표 시작</button>
        <button id="clock-skip" type="button" hidden>질문으로</button>
        <button id="clock-reset" type="button" hidden>처음부터</button>
        <button id="clock-next" type="button" hidden>다음 발표자</button>
      </div>
    </section>`;

  const get = selector => app.querySelector(selector);
  const form = get('form');
  const inputs = ['talk-min', 'talk-sec', 'ask-min', 'ask-sec'].map(id => get('#' + id));
  const face = get('.clock-face');
  const label = get('#clock-label');
  const time = get('#clock-time');
  const fill = get('#clock-fill');
  const plan = get('#clock-plan');
  const go = get('#clock-go');
  const skip = get('#clock-skip');
  const reset = get('#clock-reset');
  const next = get('#clock-next');
  let person = 1, talk, questions, remaining, deadline, loop;
  let state = 'ready';

  function format(ms) {
    const seconds = Math.ceil(ms / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  function stop() {
    clearInterval(loop);
    loop = null;
  }
  function prepare() {
    stop();
    state = 'ready';
    inputs.forEach(input => { input.disabled = false; });
    const [m, s, qm, qs] = inputs.map(input => input.valueAsNumber);
    talk = (m * 60 + s) * 1000;
    questions = (qm * 60 + qs) * 1000;
    inputs[1].setCustomValidity(talk === 0 ? '발표 시간을 1초 이상으로 설정해 주세요.' : '');
    if (!form.checkValidity()) state = 'invalid';
    remaining = talk + questions;
    render();
  }
  function render() {
    const invalid = state === 'invalid';
    const running = state === 'running';
    const paused = state === 'paused';
    const done = state === 'done';
    const asking = !invalid && !done && remaining <= questions;
    const phase = invalid ? '설정' : done ? '종료' : asking ? '질문' : '발표';
    const left = invalid || done ? 0 : asking ? remaining : remaining - questions;
    const note = state === 'ready' ? ' 준비' : paused ? ' 일시정지' : '';
    const title = `${person}번째 발표자 · ${phase}${note}`;
    if (label.textContent !== title) label.textContent = title;
    face.dataset.phase = phase;
    time.textContent = invalid ? '–:–' : format(left);
    fill.style.width = invalid || done ? '0%' : 100 * left / (asking ? questions : talk) + '%';
    plan.textContent = invalid ? '발표는 1초 이상, 초는 0~59로 입력해 주세요.' :
      `발표 ${format(talk)} · ${questions ? '질문 ' + format(questions) : '질문 없음'}`;
    inputs.forEach(input => { input.disabled = running || paused; });
    go.textContent = running ? '일시정지' : paused ? '이어 하기' : done ? '다시 시작' : '발표 시작';
    skip.hidden = !(running || paused) || asking || !questions;
    reset.hidden = !running && !paused;
    next.hidden = !paused && !done;
  }
  function tick() {
    if (state !== 'running') return;
    // 한 번의 마감 시각에서 두 구간을 계산해 탭이 멈춘 동안의 경과도 반영한다.
    const ms = Math.max(0, deadline - Date.now());
    const before = remaining;
    remaining = ms;
    if (!ms) {
      stop();
      state = 'done';
    }
    if (!ms || Math.ceil(ms / 1000) !== Math.ceil(before / 1000)) render();
  }
  function toggle() {
    if (state === 'running') {
      tick();
      if (state === 'done') return;
      stop();
      state = 'paused';
    } else {
      if (state !== 'paused') {
        prepare();
        if (!form.reportValidity()) return;
      }
      state = 'running';
      deadline = Date.now() + remaining;
      loop = setInterval(tick, 150);
    }
    render();
  }
  form.addEventListener('input', prepare);
  form.addEventListener('submit', event => { event.preventDefault(); toggle(); });
  go.addEventListener('click', toggle);
  skip.addEventListener('click', () => {
    tick();
    if (!questions || remaining <= questions) return;
    remaining = questions;
    if (state === 'running') deadline = Date.now() + remaining;
    render();
  });
  reset.addEventListener('click', prepare);
  next.addEventListener('click', () => {
    person++;
    prepare();
    go.focus();
  });
  document.addEventListener('visibilitychange', tick);
  prepare();
  window.kitReady(() => {
    tick();
    return ['무음 발표 타이머', plan.textContent, label.textContent + ' ' + time.textContent].join('\n');
  });
})();
