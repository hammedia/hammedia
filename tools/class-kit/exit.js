(() => {
  'use strict';
  const app = document.getElementById('app');
  const sets = [
    ['수업 마무리', '가장 오래 기억하고 싶은 한 가지는?', '아직 물음표가 남은 부분은?', '내일 어디에서 써 볼 건가요?'],
    ['혼자 해 보기', '맨 먼저 준비할 것은?', '실수하기 쉬운 순간에 무엇을 확인할까요?', '성공하면 어떤 모습일까요?'],
    ['모둠 활동', '친구의 말로 달라진 내 생각은?', '내가 모둠에 보탠 것은?', '다음 모임에서 해 보고 싶은 일은?']
  ];
  app.innerHTML = `
    <style>
      #app #et-edit label {margin-top:12px}
      #app .et-sheet {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}
      #app .et-card {padding:1.1rem;border:1px dashed #7e8da3;background:white;
        border-radius:12px;overflow-wrap:anywhere;break-inside:avoid;text-align:left}
      #app .et-card small {color:var(--blue);font-weight:800;letter-spacing:.06em}
      #app .et-card strong {display:block;font-size:1.16em;line-height:1.35;margin:.45em 0}
      #app .et-question {display:block;margin-top:1.1em;font-weight:650;line-height:1.4}
      #app .et-line {height:1.9em;border-bottom:1px solid #a9b4be}
      #app .et-sheet.et-two {grid-template-columns:1fr}
      @media(max-width:620px){#app .et-sheet {grid-template-columns:1fr}}
      @media print {
        #app .et-sheet.result {display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));
          padding:0!important;gap:0;margin:0;border:0;box-shadow:none;background:white}
        #app .et-sheet.et-two.result {grid-template-columns:1fr}
        #app .et-card {box-sizing:border-box;height:111mm;display:flex;flex-direction:column;
          border-radius:0;border-color:#666;padding:5mm;font-size:10pt;color:#111;line-height:1.2}
        #app .et-card strong {font-size:12pt;margin:1.6mm 0}
        #app .et-card small {font-size:9pt;color:#333}
        #app .et-question {margin-top:2mm;line-height:1.25}
        #app .et-line {height:auto;min-height:6mm;flex:auto}
        #app .et-two .et-card {font-size:11pt}
      }
    </style>
    <div class="controls">
      <label>수업 주제<input id="et-title" maxlength="30" value="처음 만드는 10초 영상" placeholder="예) 우리 반 과학 실험"></label>
      <div class="fields">
        <label>질문 예시<select id="et-pack"></select></label>
        <label>A4 한 장에 인쇄할 수량<select id="et-count">
          <option value="4">4매 · 짧은 답</option><option value="2">2매 · 긴 답</option>
        </select></label>
      </div>
      <div id="et-edit"></div>
      <p class="muted">질문 예시를 바꾼 뒤 문장을 다듬어 보세요. 질문을 비우면 그 칸은 빠져요. 모두 비우면 기본 질문 하나가 나와요. A4 세로로 인쇄해 점선을 따라 자르세요.</p>
    </div>
    <div class="result et-sheet" aria-label="수업 마무리 티켓"></div>`;
  const get = selector => app.querySelector(selector);
  const pack = get('#et-pack'), title = get('#et-title'), count = get('#et-count');
  const sheet = get('.et-sheet');
  sets.forEach(([name], index) => {
    const option = document.createElement('option');
    option.textContent = name;
    option.value = String(index);
    pack.append(option);
  });
  const edits = sets[0].slice(1).map((_, index) => {
    const field = document.createElement('label');
    field.textContent = '질문 ' + (index + 1);
    const input = document.createElement('input');
    input.maxLength = 40;
    input.placeholder = '이 질문을 쓰지 않으면 비워 두세요';
    input.addEventListener('input', () => {
      sets[Number(pack.value)][index + 1] = input.value;
      render();
    });
    field.append(input);
    get('#et-edit').append(field);
    return input;
  });
  let text = '';
  function render() {
    const topic = title.value.trim() || '오늘의 수업';
    const questions = edits.map(input => input.value.trim()).filter(Boolean);
    if (!questions.length) questions.push('오늘 꼭 기억할 한 가지는?');
    const n = Number(count.value);
    const card = document.createElement('section');
    card.className = 'et-card';
    card.innerHTML = '<small>나가기 전 한마디</small><strong></strong>';
    card.querySelector('strong').textContent = topic;
    const lines = ['나가기 전 한마디 · ' + topic];
    questions.forEach((question, i) => {
      const q = document.createElement('div');
      q.className = 'et-question';
      q.textContent = (i + 1) + '. ' + question;
      card.append(q);
      lines.push(q.textContent);
      const blanks = Math.floor((n === 2 ? 6 : 3) / questions.length);
      for (let j = 0; j < blanks; j++) {
        const line = document.createElement('div');
        line.className = 'et-line';
        card.append(line);
        lines.push('____________________________________');
      }
    });
    sheet.classList.toggle('et-two', n === 2);
    sheet.replaceChildren();
    for (let i = 0; i < n; i++) sheet.append(card.cloneNode(true));
    text = lines.join('\n');
  }
  function choose() {
    edits.forEach((input, i) => { input.value = sets[Number(pack.value)][i + 1]; });
    render();
  }
  pack.addEventListener('change', choose);
  count.addEventListener('change', render);
  title.addEventListener('input', render);
  choose();
  window.kitReady(() => text);
})();
