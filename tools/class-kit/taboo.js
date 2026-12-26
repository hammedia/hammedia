(() => {
  'use strict';
  const themes = [
    ['생활 속 물건', [
      ['우산','비','펼치다','손잡이'], ['냉장고','차갑다','음식','주방'],
      ['지우개','연필','고무','지우다'], ['베개','잠','머리','침대'],
      ['달력','날짜','한 달','벽'], ['안경','눈','렌즈','보다'],
      ['수건','닦다','물','목욕'], ['리모컨','텔레비전','버튼','채널']
    ]],
    ['길 위에서', [
      ['엘리베이터','층','올라가다','버튼'], ['횡단보도','길','건너다','줄무늬'],
      ['신호등','빨강','초록','불'], ['지하철','역','기차','땅'],
      ['지도','길','찾다','위치'], ['정류장','버스','기다리다','타다'],
      ['자전거','바퀴','페달','두 개'], ['터널','굴','산','어둡다']
    ]],
    ['스마트폰 교실', [
      ['알람','잠','아침','깨우다'], ['비행기 모드','하늘','통신','끄다'],
      ['배터리','충전','전기','퍼센트'], ['카메라','사진','찍다','영상'],
      ['화면 캡처','저장','사진','스크린샷'], ['이어폰','귀','음악','듣다'],
      ['손전등','불','밝다','어둡다'], ['계산기','숫자','더하기','빼기']
    ]]
  ];
  const app = document.getElementById('app');
  app.innerHTML = '<style>' +
    '#app .explain-face{margin:12px auto;background:var(--soft);padding:24px 10px;border-radius:18px;text-align:center;word-break:keep-all}' +
    '#app .explain-word{display:block;font-size:clamp(26px,4vw,44px);line-height:1.3;margin:14px 0}' +
    '#app .ban-list{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0}' +
    '#app .ban-list span{background:#ffe3d6;color:#8b331b;font-weight:700;padding:6px 10px;border-radius:8px}' +
    '#app .ban-sheet article{break-inside:avoid;text-align:center;padding:4mm;border:1px dashed #555;min-height:32mm;margin:-.5px;font-size:11pt;line-height:1.5}' +
    '#app .ban-sheet strong{display:block;font-size:15pt;margin:2mm 0}' +
    '@media print{#app .ban-sheet{display:grid!important;grid-template-columns:1fr 1fr;gap:0}}' +
    '</style>' +
    '<div class="controls"><label>어떤 낱말로 할까요?<select id="ban-theme"></select></label>' +
    '<p>설명하는 사람만 화면을 보세요. 정답과 금지어 세 개를 빼고 말해요. 짝이 맞히면 1점, 금지어를 썼다면 넘겨요.</p></div>' +
    '<div class="result"><div class="no-print">' +
      '<div class="row"><strong class="pill" id="ban-score" role="status"></strong><span class="muted" id="ban-left"></span></div>' +
      '<div class="explain-face" aria-live="polite" aria-atomic="true"><span id="ban-kind"></span><strong class="explain-word"></strong><div class="ban-list"></div><div id="ban-hint"></div></div>' +
      '<div class="row"><button type="button" class="primary" id="ban-go"></button><button type="button" id="ban-pass">넘기기</button><button type="button" id="ban-hide">가리기</button></div>' +
      '<div class="row" style="margin-top:10px"><button type="button" id="ban-undo">한 장 되돌리기</button><button type="button" id="ban-reset">다시 시작</button></div>' +
      '<p class="muted">주제를 바꾸면 점수가 초기화돼요. 인쇄하면 선택한 주제의 정답과 금지어 8장이 모두 나와요.</p>' +
    '</div><div class="ban-sheet print-only"></div></div>';
  const el = s => app.querySelector(s);
  const theme = el('#ban-theme'), go = el('#ban-go'), pass = el('#ban-pass');
  const hide = el('#ban-hide'), undo = el('#ban-undo');
  themes.forEach(([name], i) => theme.add(new Option(name, i)));
  let title, deck, history, revealed;
  const score = () => history.filter(Boolean).length;
  const skipped = () => history.flatMap((won, i) => won ? [] : [deck[i][0]]);
  function render() {
    const i = history.length, card = deck[i];
    el('#ban-score').textContent = score() + '점 · 넘긴 카드 ' + (i - score()) + '장';
    el('#ban-left').textContent = card ? (i + 1) + ' / ' + deck.length : '한 판 끝';
    el('#ban-kind').textContent = title;
    el('.explain-word').textContent = !card ? score() + '장 성공!' : revealed ? card[0] : '설명할 준비 됐나요?';
    const tags = el('.ban-list');
    tags.replaceChildren();
    if (card && revealed) {
      for (const word of card.slice(1)) {
        const tag = document.createElement('span');
        tag.textContent = word;
        tags.append(tag);
      }
    }
    el('#ban-hint').textContent = !card
      ? skipped().length ? '다시 설명해 볼 낱말 · ' + skipped().join(', ') : '여덟 장을 모두 맞혔어요!'
      : revealed ? '위 세 단어를 쓰지 않고 설명해 보세요.' : '정답을 볼 사람에게만 화면을 건네세요.';
    go.textContent = !card ? '한 판 더' : revealed ? '맞혔어요 +1' : '카드 열기';
    pass.hidden = hide.hidden = !revealed;
    undo.disabled = !i;
    el('#ban-reset').hidden = !card;
  }
  function start() {
    const selected = themes[theme.selectedIndex];
    title = selected[0];
    deck = [...selected[1]];
    for (let i = deck.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    history = [];
    revealed = false;
    const sheet = el('.ban-sheet');
    sheet.replaceChildren();
    for (const [word, ...bans] of deck) {
      const card = document.createElement('article'), answer = document.createElement('strong');
      answer.textContent = word;
      card.append(title, answer, '금지어 · ' + bans.join(' / '));
      sheet.append(card);
    }
    render();
  }
  function cover() { revealed = false; render(); go.focus({preventScroll:true}); }
  theme.onchange = start;
  go.onclick = () => {
    if (history.length === deck.length) return start();
    if (revealed) { history.push(true); cover(); }
    else { revealed = true; render(); }
  };
  pass.onclick = () => { if (revealed) { history.push(false); cover(); } };
  hide.onclick = cover;
  undo.onclick = () => { if (history.length) { history.pop(); cover(); } };
  el('#ban-reset').onclick = () => { start(); go.focus({preventScroll:true}); };
  start();
  window.kitReady(() => [
    '금지어 설명 게임 · ' + title, '정답과 금지어를 피해서 짝에게 설명하세요.',
    score() + '점 · 진행 ' + history.length + ' / ' + deck.length,
    ...deck.map(([word, ...bans], i) => (i + 1) + '. ' + word + ' · 금지어 ' + bans.join(' / ') +
      (i < history.length ? (history[i] ? ' (성공)' : ' (넘김)') : ''))
  ].join('\n'));
})();
