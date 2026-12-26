(() => {
  'use strict';
  const app = document.getElementById('app');
  const examples = [
    ['인터뷰 영상 만들기', '인터뷰에서 알아낼 한 가지를 정한다', '그 주제로 질문을 작성한다',
      '질문에 대한 답변을 촬영한다', '촬영한 답변에서 쓸 부분을 골라 편집한다', '편집본을 처음부터 보고 자막과 소리를 점검한다'],
    ['변경 공지 만들기', '기존 공지와 새로 확정된 일정을 나란히 놓는다', '두 일정에서 달라진 항목을 표시한다',
      '표시한 항목을 고쳐 공지 초안을 쓴다', '초안을 확정 일정과 한 줄씩 대조한다', '검토를 마친 공지를 올린다', '게시된 공지를 열어 최종 내용을 확인한다'],
    ['발표를 한 문장으로 요약하기', '발표를 들으며 핵심 낱말 세 개를 적는다', '적은 낱말을 연결해 한 문장을 만든다',
      '만든 문장을 짝에게 읽어 준다', '짝이 이해하기 어려웠던 부분을 고친다']
  ];
  app.innerHTML = `
    <style>
      #app #or-edit label,#app #or-edit button {margin-top:.75rem}
      #app #or-edit textarea {line-height:1.45}
      #app #or-deck {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,212px),1fr));gap:10px;margin:1rem 0}
      #app .or-card {display:flex;align-items:flex-start;text-align:left;justify-content:flex-start;gap:.65rem;
        min-width:0;border-radius:12px;padding:1rem;line-height:1.45;white-space:normal;overflow-wrap:anywhere}
      #app .or-card b {color:var(--blue);flex:none}
      #app .or-card:disabled {opacity:.64;border-style:dashed}
      #app .or-card span {min-width:0}
      #app #or-list {padding-left:1.8em;margin:.6em 0 1em;overflow-wrap:anywhere}
      #app #or-list li {padding:.2em .25em}
      #app #or-list li::marker {font-weight:800;color:var(--blue)}
      #app #or-msg {margin:.8rem 0;font-weight:750}
      #app #or-title {overflow-wrap:anywhere}
      @media print {
        #app #or-deck {grid-template-columns:1fr 1fr;gap:0;margin-top:5mm}
        #app #or-deck .or-card {display:flex!important;align-items:center;padding:5mm;height:50mm;break-inside:avoid;
          border:1px dashed #555;border-radius:0;background:white;box-shadow:none;opacity:1;color:#111;font-size:11pt;line-height:1.35}
        #app .or-card b {color:#111}
      }
    </style>
    <div class="controls">
      <label>활동 예시<select id="or-demo"></select></label>
      <details id="or-edit" style="margin-top:1rem">
        <summary>강사용 · 내 단계로 바꾸기</summary>
        <label>활동 이름<input id="or-name" maxlength="40"></label>
        <label>정답 순서대로 한 줄에 한 단계씩
          <textarea id="or-input" rows="6" spellcheck="false"></textarea>
        </label>
        <p class="muted">서로 다른 단계 3~8개를 입력하세요. 한 단계는 60자까지 쓸 수 있어요.</p>
        <button type="button" id="or-apply" class="primary">이 내용으로 카드 섞기</button>
        <div role="alert" id="or-error"></div>
      </details>
      <p class="muted">인쇄하면 섞인 카드만 나와요. 복사와 TXT에는 강사용 정답도 들어 있어요.</p>
    </div>
    <section class="result" aria-label="순서 맞추기 활동">
      <h2 id="or-title"></h2>
      <p class="no-print">맨 먼저 할 일부터 카드를 차례로 누르세요.</p>
      <p class="print-only">점선을 따라 자르고 알맞은 순서로 놓으세요.</p>
      <div id="or-deck"></div>
      <div class="no-print">
        <b id="or-count"></b>
        <ol id="or-list"></ol>
        <div id="or-msg" role="status"></div>
        <div class="row">
          <button id="or-check" type="button" class="primary">정답 확인</button>
          <button id="or-undo" type="button">한 단계 취소</button>
          <button id="or-reset" type="button">다시 섞기</button>
        </div>
      </div>
    </section>`;
  const get = s => app.querySelector(s);
  const demo = get('#or-demo'), editor = get('#or-edit'), input = get('#or-input'), name = get('#or-name');
  const deck = get('#or-deck'), list = get('#or-list'), msg = get('#or-msg');
  const check = get('#or-check'), undo = get('#or-undo'), error = get('#or-error');
  const labels = 'ABCDEFGH';
  let title, steps, order, buttons, output;
  const chosen = [];
  examples.forEach(([topic], i) => {
    const option = document.createElement('option');
    option.value = String(i);
    option.textContent = topic;
    demo.append(option);
  });
  const custom = document.createElement('option');
  custom.value = 'custom';
  custom.textContent = '직접 작성';
  demo.append(custom);
  function show() {
    list.replaceChildren();
    chosen.forEach(i => {
      const item = document.createElement('li');
      item.textContent = labels[i] + ' · ' + steps[order[i]];
      list.append(item);
    });
    buttons.forEach((btn, i) => { btn.disabled = chosen.includes(i); });
    undo.disabled = !chosen.length;
    check.disabled = chosen.length !== steps.length;
    get('#or-count').textContent = '내가 고른 순서　' + chosen.length + ' / ' + steps.length;
    msg.textContent = '';
  }
  function shuffle() {
    const previous = order;
    order = steps.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    while (order.every((v, i) => v === i) || order.join() === previous?.join()) order.push(order.shift());
    chosen.length = 0;
    deck.replaceChildren();
    buttons = order.map((index, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'or-card';
      btn.innerHTML = '<b></b><span></span>';
      btn.querySelector('b').textContent = labels[i];
      btn.querySelector('span').textContent = steps[index];
      btn.addEventListener('click', () => {
        chosen.push(i);
        show();
        if (!check.disabled) check.focus();
      });
      deck.append(btn);
      return btn;
    });
    const cards = order.map((idx, i) => labels[i] + '. ' + steps[idx]);
    const answer = steps.map((step, i) => (i + 1) + '. ' + labels[order.indexOf(i)] + ' · ' + step);
    output = [title, '순서에 맞게 놓으세요.', ...cards, '', '강사용 정답', ...answer].join('\n');
    show();
  }
  function start(topic, items) {
    title = topic;
    steps = items;
    get('#or-title').textContent = topic;
    editor.open = false;
    error.textContent = '';
    shuffle();
  }
  function load() {
    if (demo.value === 'custom') {
      editor.open = true;
      name.focus();
      return;
    }
    const [topic, ...items] = examples[Number(demo.value)];
    name.value = topic;
    input.value = items.join('\n');
    start(topic, items);
  }
  get('#or-apply').addEventListener('click', () => {
    const items = input.value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (items.length < 3 || items.length > 8 || items.some(x => [...x].length > 60)) {
      error.textContent = '단계는 3~8개, 각 단계는 60자 이내로 적어 주세요.';
      return;
    }
    if (new Set(items).size !== items.length) {
      error.textContent = '같은 내용의 카드가 있어요. 두 단계를 구분할 수 있게 적어 주세요.';
      return;
    }
    demo.value = 'custom';
    start(name.value.trim() || '순서 맞추기', items);
    buttons[0].focus();
  });
  demo.addEventListener('change', load);
  check.addEventListener('click', () => {
    const wrong = chosen.findIndex((idx, i) => order[idx] !== i);
    msg.textContent = wrong < 0 ? '모두 맞았어요! 두 단계를 바꾸면 어떤 일이 생길까요?'
      : (wrong + 1) + '번째부터 다시 생각해 보세요. 그 일을 하려면 무엇을 먼저 끝내야 할까요?';
  });
  undo.addEventListener('click', () => {
    const last = chosen.pop();
    show();
    buttons[last].focus();
  });
  get('#or-reset').addEventListener('click', shuffle);
  load();
  window.kitReady(() => output);
})();
