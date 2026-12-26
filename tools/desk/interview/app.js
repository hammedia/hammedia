(() => {
  const app = document.getElementById('app');
  app.innerHTML = `<form>
    <label>가게나 브랜드 <input name="shop" maxlength="70" value="골목 빵집" required></label>
    <label>손님에게 보여 주고 싶은 일 <input name="topic" maxlength="120" value="아침마다 반죽을 직접 만드는 이유" required></label>
    <div class="pair"><label>인터뷰 목적 <select name="purpose"><option selected>가게 소개</option><option>제품 소개</option><option>만드는 과정 소개</option></select></label>
    <label>촬영 대화 시간 <select name="minutes"><option>5분</option><option selected>10분</option><option>20분</option></select></label></div>
    <label>말투 <select name="tone"><option selected>편안하게</option><option>차분하고 간결하게</option></select></label>
    <p class="hint">실제 이름이나 연락처 없이 질문지를 만들 수 있습니다.</p>
  </form>`;
  const form = app.querySelector('form');
  function update() {
    const f = new FormData(form), shop = f.get('shop').trim(), topic = f.get('topic').trim();
    if (!shop || !topic) { showResult(''); return; }
    const friendly = f.get('tone') === '편안하게';
    const opening = friendly ? '손님이 처음 오시면 어떤 곳이라고 소개하고 싶으세요?' : '이곳을 처음 방문하는 손님께 어떻게 소개하시겠습니까?';
    const middle = {
      '가게 소개': '처음 가게를 열기로 마음먹었던 날, 기억나는 장면이 있나요?',
      '제품 소개': '이 제품을 처음 보는 손님은 어떤 점부터 살펴보면 좋을까요?',
      '만드는 과정 소개': '만드는 과정에서 손이 가장 많이 가는 순간은 언제인가요?'
    }[f.get('purpose')];
    const questions = [opening, middle, '오늘 이야기할 ‘' + topic + '’에 대해 실제로 있었던 일을 하나 들려주실 수 있나요?',
      friendly ? '그때 손님은 뭐라고 하셨나요?' : '당시 손님은 어떻게 반응했습니까?',
      '그 장면을 손님이 직접 볼 수 있다면 어디를 보여 주시겠어요?'];
    const count = f.get('minutes') === '5분' ? 3 : 5;
    showResult(shop + ' · ' + f.get('purpose') + ' 인터뷰 질문지 (' + f.get('minutes') + ')\n\n' +
      questions.slice(0, count).map((q, i) => (i + 1) + '. ' + q).join('\n\n') +
      '\n\n촬영 메모 · 답이 추상적이면 언제, 어디서, 무엇을 했는지 한 번 더 묻습니다. 손님 이야기는 공개 가능한 범위에서 듣습니다.');
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  update();
})();
