(() => {
  const app = document.getElementById('app');
  app.innerHTML = `<form>
    <label>촬영할 제품 <input name="product" value="수제 딸기잼" maxlength="70" required></label>
    <label>손님이 궁금해할 점 <input name="question" value="빵에 발랐을 때 얼마나 꾸덕한가요?" maxlength="120" required></label>
    <div class="pair"><label>영상 길이 <select name="length"><option>15</option><option selected>30</option><option>45</option><option>60</option></select></label>
    <label>화면 방향 <select name="ratio"><option selected>세로 9:16</option><option>가로 16:9</option><option>정사각 1:1</option></select></label></div>
    <label>촬영 가능한 장면 <select name="detail"><option selected>제품 사용 장면</option><option>제품 가까이 보기</option><option>포장하는 장면</option></select></label>
    <p class="hint">길이를 바꾸면 네 컷의 시작과 끝이 함께 바뀝니다.</p>
  </form>`;
  const form = app.querySelector('form');
  const update = () => {
    const f = new FormData(form);
    const product = f.get('product').trim(), question = f.get('question').trim();
    if (!product || !question) { showResult(''); return; }
    const total = Number(f.get('length'));
    const edges = [0, Math.round(total * .2), Math.round(total * .45), Math.round(total * .8), total];
    const scenes = [
      ['첫 장면', question + ' 화면에 질문을 짧게 띄우고 제품을 가까이 찍습니다.'],
      ['제품 소개', product + '의 이름과 특징을 한 가지 보여 줍니다. 정면과 손동작을 각각 담습니다.'],
      ['확인 장면', f.get('detail') + '을 끊지 않고 찍습니다. 실제로 보이는 변화와 현장음을 살립니다.'],
      ['마무리', '결과를 다시 보여 주고 손님이 다음에 할 일 한 가지를 안내합니다.']
    ];
    showResult(product + ' 촬영표 · ' + f.get('ratio') + ' · ' + total + '초\n\n' +
      scenes.map(([name, instruction], i) => `${edges[i]}~${edges[i+1]}초 (${edges[i+1]-edges[i]}초) · ${name}\n${instruction}`).join('\n\n') +
      '\n\n촬영 전 확인 · 제품 설명과 가격은 실제 판매 정보에 맞춰 확인합니다.');
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  update();
})();
