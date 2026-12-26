(() => {
  'use strict';
  const app = document.getElementById('app');
  const samples = [
    ['확대', '화면을 크게 보기'], ['실행 취소', '방금 한 작업 되돌리기'],
    ['복사', '원본은 두고 내용을 한 번 더 쓸 수 있게 담기'], ['붙여넣기', '담아 둔 내용을 원하는 곳에 넣기']
  ];
  app.innerHTML = '<style>' +
    '#app .pairs-editor summary{cursor:pointer;font-weight:750;color:var(--blue);padding:8px 0}' +
    '#app #pairs-input{width:100%;font:inherit;font-size:16px;line-height:1.5;margin:8px 0}' +
    '#app .pairs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0;text-align:center}' +
    '#app .pairs-grid button{min-width:0;width:100%;font-size:clamp(15px,2vw,18px);min-height:62px;white-space:normal;line-height:1.4;overflow-wrap:anywhere;padding:10px 6px;font-weight:700;border:2px solid var(--line);background:#fff;color:var(--ink)}' +
    '#app .pairs-grid button:nth-child(even){background:var(--soft);border-color:var(--soft)}' +
    '#app .pairs-grid button[data-state="open"]{border-color:var(--blue);background:#fff;color:var(--blue)}' +
    '#app .pairs-grid button[data-state="done"]{opacity:1;border-color:#b6dfd7;background:#e4f6ed;color:#105444;cursor:default}' +
    '#app .pairs-grid button:focus-visible{outline:3px solid #80411a;outline-offset:1px}' +
    '#app #pairs-note{font-weight:700;color:var(--blue);word-break:keep-all;overflow-wrap:anywhere}' +
    '#app #pairs-error{color:#a12d13}' +
    '#app .pairs-print article{break-inside:avoid;min-height:21mm;border:1px dashed #555;display:grid;place-items:center;text-align:center;padding:2.5mm;line-height:1.25;font-size:10pt;overflow-wrap:anywhere;margin:-.5px}' +
    '@media print{#app .pairs-print{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:0}#app .pairs-print article{display:block!important}}' +
    '</style>' +
    '<div class="controls"><details class="pairs-editor"><summary>내 수업 용어로 바꾸기</summary>' +
      '<label>한 줄에 한 쌍씩, 세로선(|)으로 구분해 주세요.' +
      '<textarea id="pairs-input" rows="5" maxlength="1500" spellcheck="false" aria-describedby="pairs-guide pairs-error"></textarea></label>' +
      '<div class="muted" id="pairs-guide">2~8쌍 · 용어 16자, 뜻 40자 이내. 개인정보는 빼 주세요.</div>' +
      '<p role="alert" id="pairs-error"></p>' +
      '<div class="row"><button type="button" class="primary" id="pairs-apply">새 카드로 시작</button><button type="button" id="pairs-sample">예시 불러오기</button></div>' +
    '</details></div>' +
    '<div class="result"><div class="no-print">' +
      '<div class="row"><span class="pill" id="pairs-score"></span><button type="button" id="pairs-restart">다시 섞기</button></div>' +
      '<p id="pairs-note" role="status"></p><div class="pairs-grid"></div>' +
      '<p class="muted">인쇄한 카드는 점선을 따라 자르고 뒤집어 놓으세요. 서로 한 장씩 열며 짝을 찾아보세요.</p>' +
    '</div><div class="print-only pairs-print"></div></div>';
  const el = s => app.querySelector(s);
  const input = el('#pairs-input'), err = el('#pairs-error'), board = el('.pairs-grid');
  const scoreLine = el('#pairs-score'), message = el('#pairs-note');
  const asText = deck => deck.map(([term, meaning]) => term + ' | ' + meaning).join('\n');
  let deck = samples, cards, chosen, turns, matches;
  function order() {
    const ids = deck.map((_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  }
  function score() {
    scoreLine.textContent = matches + ' / ' + deck.length + '쌍 · ' + turns + '번 시도';
  }
  function face(card, state) {
    card.btn.dataset.state = state;
    card.btn.textContent = state === 'closed' ? card.label : (state === 'done' ? '✓ ' : '') + card.text;
    card.btn.disabled = state === 'done';
    card.btn.setAttribute('aria-label', card.label + (state === 'closed' ? ' 뒤집기' :
      ' · ' + card.text + (state === 'done' ? ' · 성공' : '')));
  }
  function select(card) {
    if (card.btn.disabled) return;
    if (chosen.length === 2) {
      chosen.forEach(c => face(c, 'closed'));
      chosen = [];
    }
    if (chosen[0]?.side === card.side) {
      face(chosen[0], 'closed');
      chosen = [];
    }
    face(card, 'open');
    chosen.push(card);
    if (chosen.length === 1) {
      message.textContent = card.side === 0 ? '오른쪽에서 뜻을 찾아보세요.' : '왼쪽에서 용어를 찾아보세요.';
      return;
    }
    turns++;
    if (chosen[0].id === chosen[1].id) {
      matches++;
      const [term, meaning] = deck[card.id];
      chosen.forEach(c => face(c, 'done'));
      chosen = [];
      const done = matches === deck.length;
      message.textContent = done ? '모두 찾았어요! ' + matches + '쌍을 ' + turns + '번 만에 맞혔어요.' :
        '찾았어요! ' + term + ' · ' + meaning;
      const next = cards.find(c => !c.btn.disabled);
      (next?.btn || el('#pairs-restart')).focus({preventScroll:true});
    } else {
      message.textContent = '다른 짝이에요. 위치를 기억하고 다음 카드를 누르면 두 장이 다시 덮여요.';
    }
    score();
  }
  function start() {
    matches = turns = 0;
    chosen = [];
    cards = [];
    board.replaceChildren();
    const sheet = el('.pairs-print');
    sheet.replaceChildren();
    const left = order(), right = order();
    if (left.length > 2 && left.every((id, i) => id === right[i])) right.push(right.shift());
    for (const label of ['용어', '뜻']) {
      const head = document.createElement('strong');
      head.textContent = label;
      board.append(head);
    }
    left.forEach((_, i) => {
      [left[i], right[i]].forEach((id, side) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const label = (side ? '뜻 ' : '용어 ') + (i + 1);
        const card = {btn, id, side, label, text:deck[id][side]};
        btn.onclick = () => select(card);
        face(card, 'closed');
        board.append(btn);
        cards.push(card);
        const slip = document.createElement('article');
        slip.textContent = card.text;
        sheet.append(slip);
      });
    });
    message.textContent = '왼쪽 용어와 오른쪽 뜻을 한 장씩 열어 짝을 맞춰 보세요.';
    score();
  }
  function apply() {
    const lines = input.value.split(/\r?\n/).filter(line => line.trim());
    const fail = reason => { err.textContent = reason; input.focus(); };
    if (lines.length < 2 || lines.length > 8) return fail('용어와 뜻을 2쌍에서 8쌍까지 적어 주세요.');
    const parsed = [], seen = [new Set(), new Set()];
    for (const line of lines) {
      const pair = line.split('|').map(s => s.trim());
      const n = parsed.length + 1;
      if (pair.length !== 2 || !pair[0] || !pair[1]) return fail(n + '번째 쌍을 “용어 | 뜻” 모양으로 적어 주세요.');
      if ([...pair[0]].length > 16 || [...pair[1]].length > 40) return fail(n + '번째 쌍은 용어 16자, 뜻 40자 이내로 줄여 주세요.');
      for (const side of [0, 1]) {
        const key = pair[side].normalize().replace(/\s+/g, ' ').toLowerCase();
        if (seen[side].has(key)) return fail(n + '번째 쌍에 같은 ' + (side ? '뜻이' : '용어가') + ' 있어요. 다르게 적어 주세요.');
        seen[side].add(key);
      }
      parsed.push(pair);
    }
    err.textContent = '';
    deck = parsed;
    el('.pairs-editor').open = false;
    start();
    cards[0].btn.focus();
  }
  input.value = asText(samples);
  input.oninput = () => { err.textContent = ''; };
  el('#pairs-sample').onclick = () => { input.value = asText(samples); err.textContent = ''; input.focus(); };
  el('#pairs-apply').onclick = apply;
  el('#pairs-restart').onclick = start;
  start();
  window.kitReady(() => ['용어와 뜻 짝 맞추기 · ' + deck.length + '쌍', asText(deck), scoreLine.textContent].join('\n'));
})();
