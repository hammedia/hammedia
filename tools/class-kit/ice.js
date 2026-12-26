(() => {
  'use strict';
  const decks = [
    ['첫 만남', '둘이 한 질문에 번갈아 답해요. 고개만 끄덕이거나 다음 카드를 골라도 좋아요.', [
      '오늘 수업에 효과음을 하나 넣는다면 어떤 소리로 시작할까요?',
      '쉬는 시간이 딱 5분이에요. 자리에서 기지개를 켤까요, 밖에 나가 볼까요?',
      '처음 가는 빵집이에요. 늘 먹던 빵과 처음 보는 빵 중 어느 쪽에 손이 가나요?',
      '이 방에 창문을 하나 더 내면 무엇이 보이면 좋겠어요?',
      '지금 책상에 있는 물건 하나를 영화 주인공으로 고른다면요?',
      '오늘의 기분을 날씨 대신 빵 이름으로 표현한다면 어떤 빵일까요?',
      '새로운 걸 배울 때 첫 단추는 설명 듣기인가요, 일단 해 보기인가요?',
      '우리에게 말하는 연필이 한 자루 생겼어요. 첫마디가 뭘까요?'
    ]],
    ['모둠을 막 짰을 때', '한 사람씩 아이디어를 내고, 다른 사람이 그 위에 한 가지씩 보태 보세요.', [
      '우리 팀이 푸드트럭을 연다면 첫 메뉴는 뭘까요?',
      '우리 팀을 상징할 동물 한 마리를 고른다면요?',
      '화이트보드 한쪽에 우리만 쓸 수 있는 버튼을 그려 봐요. 누르면 무슨 일이 생길까요?',
      '우리가 낸 아이디어를 모두 담을 상자에 어떤 이름을 붙일까요?',
      '정답을 찾았을 때 다 같이 할 수 있는 아주 작은 몸짓은 뭘까요?',
      '막혔을 때 누구나 편하게 꺼낼 수 있는 한마디를 만든다면요?',
      '우리 모둠에 로봇 한 대가 온다면 어떤 일을 맡기고 싶어요?',
      '발표가 끝나면 팀원에게 어떤 말을 가장 먼저 듣고 싶어요?'
    ]],
    ['온라인 수업', '채팅창에 짧게 답을 써 두고, 셋을 세면 같이 보내 보세요. 카메라는 없어도 돼요.', [
      '지금 수업에 어울리는 이모지 하나를 골라 볼까요?',
      '채팅창에 버튼 하나를 더 달 수 있어요. 무슨 버튼이면 좋을까요?',
      '수업 화면 뒤로 비밀 문이 열렸어요. 어디로 이어질까요?',
      '마이크를 켜면 동물 소리가 나요. 무슨 동물이면 좋겠어요?',
      '오늘 이 화면에 가상의 간식을 배달해 봐요. 뭘 시킬까요?',
      '다 같이 같은 색을 골라야 문이 열려요. 어느 색에 걸겠어요?',
      '잠시 후 화면에 날아올 종이비행기에 한 단어만 적는다면요?',
      '이 수업의 배경을 도서관과 바닷가 중 어디로 바꾸면 좋을까요?'
    ]],
    ['쉬고 돌아왔을 때', '한마디씩 주고받고, 마지막에 나온 답 하나를 다음 활동의 첫 문장으로 써 보세요.', [
      '방금까지의 수업에 영화 제목을 붙여 본다면요?',
      '오늘 들은 말 중 주머니에 넣어서 가져가고 싶은 한 단어는요?',
      '되감기 버튼을 한 번만 누를 수 있다면 어느 장면으로 갈까요?',
      '아까 한 활동을 딱 한 단계만 더 쉽게 바꾼다면요?',
      '우리가 방금 배운 걸 외계인에게 보여 줄 물건 하나를 골라 본다면요?',
      '다음 실습에 들고 가고 싶은 상상 속 도구는 뭔가요?',
      '앞부분을 놓친 친구에게 딱 한 줄을 보내 준다면요?',
      '끝나기 전에 꼭 한 번 직접 해 보고 싶은 일은 뭔가요?'
    ]]
  ];
  const app = document.getElementById('app');
  app.innerHTML = '<style>' +
    '#app .ice-face{padding:clamp(16px,4vw,38px);background:var(--soft);border-radius:18px;text-align:center;word-break:keep-all;overflow-wrap:anywhere}' +
    '#app .ice-q{font-size:clamp(23px,4vw,36px);line-height:1.4;font-weight:800;margin:16px auto;max-width:24em;text-wrap:balance}' +
    '#app .ice-sheet article{border:1px dashed #555;padding:5mm;break-inside:avoid;word-break:keep-all;margin:-.5px;line-height:1.45;min-height:32mm}' +
    '@media print{#app .ice-sheet{display:grid!important;grid-template-columns:1fr 1fr;gap:0}#app .ice-sheet article{font-size:12pt}#app .ice-sheet small{display:block;font-size:9pt;margin-bottom:3mm}}' +
    '</style>' +
    '<div class="controls"><label>지금 어떤 시간인가요?<select id="ice-deck"></select></label></div>' +
    '<div class="result"><div class="no-print">' +
      '<div class="ice-face" aria-live="polite" aria-atomic="true"><span class="pill" id="ice-count"></span><p class="ice-q"></p><div id="ice-guide"></div></div>' +
      '<div class="row" style="margin-top:16px"><button type="button" id="ice-prev">이전 질문</button><button type="button" class="primary" id="ice-next">다음 질문 뽑기</button></div>' +
      '<p class="muted">한 묶음에서 중복 없이 뽑아요. 인쇄하면 지금 고른 묶음의 질문 8장이 나와요.</p>' +
    '</div><div class="ice-sheet print-only"></div></div>';
  const el = s => app.querySelector(s);
  const select = el('#ice-deck'), prev = el('#ice-prev'), next = el('#ice-next');
  decks.forEach(([title], i) => select.add(new Option(title, i)));
  let title, tip, deck, index;
  function show() {
    el('#ice-count').textContent = title + ' · ' + (index + 1) + ' / ' + deck.length;
    el('.ice-q').textContent = deck[index];
    el('#ice-guide').textContent = tip;
    prev.disabled = index === 0;
    next.textContent = index + 1 === deck.length ? '다시 섞기' : '다음 질문 뽑기';
  }
  function start() {
    const last = deck?.[index];
    const selected = decks[select.selectedIndex];
    [title, tip] = selected;
    deck = [...selected[2]];
    for (let i = deck.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[j], deck[i]] = [deck[i], deck[j]];
    }
    if (deck[0] === last) [deck[0], deck[1]] = [deck[1], deck[0]];
    index = 0;
    const sheet = el('.ice-sheet');
    sheet.replaceChildren();
    deck.forEach((q, i) => {
      const card = document.createElement('article'), label = document.createElement('small');
      label.textContent = title + ' · ' + (i + 1);
      card.append(label, q);
      sheet.append(card);
    });
    show();
  }
  select.onchange = start;
  prev.onclick = () => { if (index > 0) { --index; show(); } };
  next.onclick = () => { if (index === deck.length - 1) start(); else { ++index; show(); } };
  start();
  window.kitReady(() => [title + ' · 지금 뽑은 질문', deck[index], tip, '', '질문 8장', ...deck.map((q, i) => (i + 1) + '. ' + q)].join('\n'));
})();
