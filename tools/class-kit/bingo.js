(() => {
  'use strict';
  const app = document.getElementById('app');
  const decks = [
    ['소소한 취향','비 오는 소리가 좋아요','창가 자리를 골라요','종이책 냄새가 좋아요','걸을 때 음악을 들어요','엽서를 모아요','가끔 흥얼거려요','노을 사진을 찍어요','일찍 도착하는 편이에요','강아지 영상을 봐요'],
    ['간식 이야기','붕어빵은 꼬리부터','바삭한 감자튀김이 좋아요','민트초코를 좋아해요','과자는 짭짤한 맛','따뜻한 차를 좋아해요','빵은 가장자리부터','팥빙수에 떡은 꼭','아이스크림은 콘으로','딸기부터 집어요'],
    ['쉬는 날','동네를 걸어요','책방에 들러요','늦잠이 좋아요','처음 가는 길을 골라요','요리 영상을 봐요','식물을 돌봐요','퍼즐을 맞춰요','같은 영화를 또 봐요','달력을 꾸며요']
  ];
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  app.innerHTML = `
    <style>
      #app .bingo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(4px,1.2vw,10px);margin:1rem auto 0;max-width:620px}
      #app .bingo-grid button{position:relative;display:flex;flex-direction:column;padding:12px 5px;gap:5px;min-height:clamp(92px,22vw,136px);font-size:clamp(14px,3.6vw,19px);overflow-wrap:anywhere;touch-action:manipulation}
      #app .bingo-grid button::before{content:'○';font-size:17px;line-height:1;color:#687991}
      #app .bingo-grid button[aria-pressed=true]{background:var(--blue);color:white;border-color:var(--blue)}
      #app .bingo-grid button[aria-pressed=true]::before{content:'✓';color:white}
      #app .bingo-grid button.win{background:#086558;border-color:#086558;color:white}
      #app .bingo-grid button.win::before{content:'★'}
      #app .bingo-grid>span,#app .bingo-print{display:none}
      #app .bingo-edit{margin-top:14px}
      #app .bingo-edit summary{color:var(--blue);font-weight:750;cursor:pointer;padding:.5rem 0}
      #app .bingo-edit .fields{margin:1rem 0}
      #app .bingo-score{font-size:1.26rem;font-weight:800}
      #app .bingo-actions{margin-top:1rem}
      #app .bingo-actions button{padding:10px 12px}
      @media(max-width:420px){#app .result.bingo{padding:12px 6px}#app .bingo-grid button{padding:10px 4px;font-size:14px}}
      @media print{
        #app .bingo-print{display:block}
        #app .bingo-grid{gap:0;border:1px solid;break-inside:avoid}
        #app .bingo-grid>span{display:grid;place-items:center;padding:12px;text-align:center;border:1px solid;min-height:42mm;font-size:15pt;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}
      }
    </style>
    <div class="controls">
      <label>빙고 주제
        <select id="bingo-choice">${decks.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}
          <option value="custom" disabled>내가 만든 판</option>
        </select>
      </label>
      <details class="bingo-edit">
        <summary>아홉 칸 직접 고치기</summary>
        <p class="muted">이름이나 연락처는 빼고, 각자 답하기 편한 이야기로 적어 주세요.</p>
        <form>
          <div class="fields">${Array.from({length:9},(_,i)=>`<label>${i+1}번 칸<input maxlength="32" required autocomplete="off"></label>`).join('')}</div>
          <div class="row"><button class="primary" type="submit">새 판 적용</button><button type="button" id="bingo-cancel">취소</button></div>
        </form>
      </details>
      <p class="muted">옆 사람에게 한 칸을 골라 물어보세요. “나도 그래요!”라는 답을 들으면 표시해요. 다른 사람에게도 말을 걸어 가로, 세로, 대각선 중 한 줄을 완성해 보세요.</p>
    </div>
    <section class="result bingo" aria-label="친구 찾기 빙고판">
      <div class="bingo-print"><h2>친구 찾기 빙고</h2><p>친구가 “나도 그래요!”라고 한 칸에 동그라미를 그리세요. 가로, 세로, 대각선 세 칸이 이어지면 빙고!</p></div>
      <div class="controls bingo-score" role="status" aria-atomic="true"></div>
      <div class="bingo-grid"></div>
      <div class="row controls bingo-actions">
        <button id="bingo-shuffle" class="primary" type="button">순서 섞기</button>
        <button id="bingo-clear" type="button">체크 지우기</button>
      </div>
    </section>`;
  const get = q => app.querySelector(q);
  const choice = get('#bingo-choice');
  const editor = get('details');
  const inputs = Array.from(app.querySelectorAll('form input'));
  const board = get('.bingo-grid');
  const score = get('.bingo-score');
  const clear = get('#bingo-clear');
  let words = decks[0].slice(1);
  let selected = '0';
  const marks = new Set();
  const cells = [];
  const printCells = [];
  function update() {
    const wins = lines.filter(line => line.every(i => marks.has(i)));
    score.textContent = `빙고 ${wins.length}줄 · ${marks.size}/9칸`;
    clear.disabled = !marks.size;
    cells.forEach((button,i) => {
      button.setAttribute('aria-pressed',String(marks.has(i)));
      button.classList.toggle('win',wins.some(line => line.includes(i)));
    });
  }
  for (let i=0;i<9;i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => {
      if (marks.has(i)) marks.delete(i);
      else marks.add(i);
      update();
    });
    const paper = document.createElement('span');
    cells.push(button);
    printCells.push(paper);
    board.append(button,paper);
  }
  function fillEditor() {
    inputs.forEach((field,i) => {
      field.value = words[i];
      field.setCustomValidity('');
    });
  }
  function replaceBoard() {
    marks.clear();
    editor.open = false;
    fillEditor();
    words.forEach((text,i) => {
      cells[i].textContent = text;
      printCells[i].textContent = text;
    });
    update();
  }
  const hasDraft = () => inputs.some((field,i) => field.value !== words[i]);
  const allowChange = (changingTheme = false) => {
    if (changingTheme && selected === 'custom') return window.confirm('직접 만든 문구와 체크를 지우고 예시로 바꿀까요?');
    return !(marks.size || hasDraft()) || window.confirm('이번 판의 체크와 적용하지 않은 수정이 지워져요. 계속할까요?');
  };
  choice.addEventListener('change', () => {
    if (!allowChange(true)) {
      choice.value = selected;
      return;
    }
    selected = choice.value;
    words = decks[Number(selected)].slice(1);
    replaceBoard();
  });
  get('form').addEventListener('input', () => inputs.forEach(field => field.setCustomValidity('')));
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    const draft = inputs.map(field => field.value.trim());
    for (let i=0;i<9;i++) {
      if (!draft[i] || draft.indexOf(draft[i]) !== i) {
        inputs[i].setCustomValidity(!draft[i] ? '한 가지 취향을 적어 주세요.' : '다른 칸과 겹치지 않게 적어 주세요.');
        inputs[i].reportValidity();
        return;
      }
    }
    if (marks.size && !window.confirm('체크를 지우고 수정한 판으로 시작할까요?')) return;
    words = draft;
    selected = choice.value = 'custom';
    replaceBoard();
    cells[0].focus();
  });
  get('#bingo-cancel').addEventListener('click', () => { fillEditor(); editor.open = false; });
  clear.addEventListener('click', () => { marks.clear(); update(); });
  get('#bingo-shuffle').addEventListener('click', () => {
    if (!allowChange()) return;
    const first = words.slice();
    for (let i=8;i>0;i--) {
      const j = Math.floor(Math.random() * (i+1));
      [words[i],words[j]] = [words[j],words[i]];
    }
    if (first.every((text,i)=>text===words[i])) words.push(words.shift());
    replaceBoard();
  });
  replaceBoard();
  window.kitReady(() => ['친구 찾기 빙고 · ' + score.textContent,
    ...[0,3,6].map(start => words.slice(start,start+3).map((text,i) =>
      (marks.has(start+i) ? '☑ ' : '□ ') + text).join('  |  '))].join('\n'));
})();
