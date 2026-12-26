(() => {
  'use strict';
  const app = document.getElementById('app');
  const presets = [
    ['설득하는 발표', [
      '첫 부분에서 무엇을 바꾸자는 건지 알 수 있었다.',
      '제안의 이유를 뒷받침하는 사례나 수치를 들었다.',
      '끝나고 나서 내가 할 일이 분명했다.'
    ], '마음이 움직인 대목은 어디였나요?', '어떤 근거를 더 들으면 이 제안을 받아들일 수 있을까요?'],
    ['실습 시범', [
      '시작 전에 무엇을 준비해야 하는지 알 수 있었다.',
      '손이 움직이거나 화면이 바뀌는 순서를 눈으로 따라갈 수 있었다.',
      '내가 제대로 했는지 확인할 기준을 들었다.'
    ], '혼자서도 해 볼 수 있게 만든 설명은 무엇이었나요?', '더 천천히 보고 싶은 동작은 무엇인가요?'],
    ['이야기 전달', [
      '누가 무엇을 원했는지 떠올릴 수 있었다.',
      '인물이 선택해야 했던 순간을 알아차렸다.',
      '마지막에 무엇이 달라졌는지 설명할 수 있었다.'
    ], '끝나고도 떠오르는 장면을 하나 적어 주세요.', '어떤 장면을 더 들으면 인물의 마음을 이해할 수 있을까요?'],
    ['발표 자료와 말하기', [
      '화면을 볼 때마다 먼저 읽을 곳을 찾을 수 있었다.',
      '낯선 용어를 예시와 함께 이해할 수 있었다.',
      '다음 장으로 넘어가기 전에 내용을 읽을 시간이 있었다.'
    ], '자료와 말이 서로 잘 맞았던 순간은 언제였나요?', '어느 화면에서 설명을 더 듣거나 잠깐 쉬고 싶었나요?']
  ];
  app.innerHTML = `
    <style>
      #app .fb-page {overflow-wrap:anywhere}
      #app .fb-page h2 {margin:.45em 0;font-size:1.5rem}
      #app #fb-items {margin-top:.85rem}
      #app .fb-item {padding:.85rem 0;border-top:1px solid var(--line);break-inside:avoid}
      #app .fb-tick {display:flex;flex-wrap:wrap;gap:.25em 1.65em;font-size:.92em;margin-top:.55em}
      #app .fb-note {margin-top:1.25em;break-inside:avoid}
      #app .fb-blank {border-bottom:1px solid #a9b4be;height:2.1em}
      #app .fb-foot {margin-top:1.3rem;font-size:.92em}
      @media print {
        #app .fb-page {padding:0;border:0;color:#111;background:white;font-size:11pt;line-height:1.4}
        #app .fb-page h2 {font-size:16pt}
        #app .fb-page .fb-blank {height:10mm}
        #app #fb-items {margin-top:.85rem}
      #app .fb-item {padding:3mm 0}
      }
    </style>
    <div class="controls">
      <div class="fields">
        <label>발표 주제<input id="fb-subject" maxlength="44" value="동네에 작은 도서관을 제안합니다" placeholder="비우면 종이에 직접 적어요"></label>
        <label>집중해서 볼 부분<select id="fb-purpose"></select></label>
      </div>
      <p class="muted">한 가지를 고르면 관찰 항목 세 개와 질문 두 개가 바뀌어요. 인쇄해서 듣는 사람에게 한 장씩 나눠 주세요.</p>
    </div>
    <section class="result fb-page" aria-label="동료 피드백 활동지">
      <b id="fb-head"></b><h2 id="fb-title"></h2>
      <p>발표 순서 ______ 번　·　들으면서 항목마다 하나씩 표시하세요.</p>
      <div id="fb-items"></div>
      <div id="fb-notes"></div>
      <p class="fb-foot">발표자에게 이 종이를 건네세요. 발표자는 다음 연습 때 바꿀 한 줄에 별표를 해 보세요.</p>
    </section>`;
  const get = selector => app.querySelector(selector);
  const subject = get('#fb-subject'), purpose = get('#fb-purpose');
  presets.forEach(([name], index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = name;
    purpose.append(option);
  });
  const checks = ['□ 그랬어요', '□ 조금 더 필요해요', '□ 잘 모르겠어요'];
  let text = '';
  function render() {
    const [goal, list, ...prompts] = presets[Number(purpose.value)];
    const title = subject.value.trim() || '발표 주제 ____________________';
    const heading = '동료 피드백 · ' + goal;
    get('#fb-head').textContent = heading;
    get('#fb-title').textContent = title;
    const lines = [heading, title, '발표 순서 ______ 번　·　항목마다 하나씩 표시하세요.'];
    get('#fb-items').replaceChildren();
    get('#fb-notes').replaceChildren();
    list.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'fb-item';
      row.innerHTML = '<strong></strong><div class="fb-tick"></div>';
      row.querySelector('strong').textContent = (i + 1) + '. ' + item;
      for (const option of checks) {
        const span = document.createElement('span');
        span.textContent = option;
        row.querySelector('.fb-tick').append(span);
      }
      get('#fb-items').append(row);
      lines.push((i + 1) + '. ' + item + '\n' + checks.join('   '));
    });
    prompts.forEach(question => {
      const block = document.createElement('div');
      block.className = 'fb-note';
      block.innerHTML = '<b></b><div class="fb-blank"></div><div class="fb-blank"></div>';
      block.querySelector('b').textContent = question;
      get('#fb-notes').append(block);
      lines.push(question + '\n________________________________________\n________________________________________');
    });
    text = lines.concat(get('.fb-foot').textContent).join('\n\n');
  }
  const examples = [subject.value, '스마트폰으로 음식 사진 찍기', '내가 처음 무대에 오른 날', '도표 한 장으로 본 우리 동네'];
  let customSubject = false;
  subject.addEventListener('input', () => { customSubject = true; render(); });
  purpose.addEventListener('change', () => {
    if (!customSubject) subject.value = examples[Number(purpose.value)];
    render();
  });
  render();
  window.kitReady(() => text);
})();
