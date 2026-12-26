(() => {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="pair">
      <label>총예산 (원)<input id="budget" type="number" min="1" max="100000000" step="1" value="200000"></label>
      <label>식사 인원<input id="people" type="number" min="1" max="200" step="1" value="8"></label>
    </div>
    <div class="pair">
      <label>첫 번째 세트 이름<input id="nameA" maxlength="35" value="런치 세트"></label>
      <label>한 세트 가격 (원)<input id="priceA" type="number" min="1" max="10000000" step="1" value="22000"></label>
    </div>
    <div class="pair">
      <label>두 번째 세트 이름<input id="nameB" maxlength="35" value="스페셜 세트"></label>
      <label>한 세트 가격 (원)<input id="priceB" type="number" min="1" max="10000000" step="1" value="32000"></label>
    </div>
    <button type="button" id="suggest">예산에 맞게 수량 추천</button>
    <div class="pair">
      <label>첫 번째 세트 수량<input id="qtyA" type="number" min="0" max="200" step="1" value="6"></label>
      <label>두 번째 세트 수량<input id="qtyB" type="number" min="0" max="200" step="1" value="2"></label>
    </div>
    <p class="hint" id="menuStatus" role="status"></p>
  `;
  const get = id => document.getElementById(id);
  const number = id => {
    const el = get(id);
    const n = Number(el.value);
    return el.value !== '' && Number.isInteger(n) && el.validity.valid ? n : NaN;
  };
  const won = n => n.toLocaleString('ko-KR') + '원';
  function inputs() {
    const budget = number('budget'), people = number('people');
    const a = number('priceA'), b = number('priceB');
    const nameA = get('nameA').value.trim(), nameB = get('nameB').value.trim();
    return {budget, people, a, b, nameA, nameB};
  }
  function update() {
    const {budget, people, a, b, nameA, nameB} = inputs();
    const x = number('qtyA'), y = number('qtyB');
    const fail = message => {get('menuStatus').textContent = message; showResult('');};
    if (![budget, people, a, b, x, y].every(Number.isFinite) || !nameA || !nameB)
      return fail('이름과 숫자를 모두 입력해 주세요. 인원은 1~200명입니다.');
    const total = x*a + y*b, count = x+y, rest = budget-total;
    const status = [
      count === people ? '인원에 맞습니다.' : '인원과 ' + Math.abs(count-people) + '세트 차이가 납니다.',
      rest >= 0 ? '남는 예산 ' + won(rest) : '예산 ' + won(-rest) + ' 초과'
    ].join(' ');
    get('menuStatus').textContent = status;
    showResult(count === people && rest >= 0
      ? '세트 메뉴 주문 검토표\n' + nameA + ' ' + x + '개 × ' + won(a) + ' = ' + won(x*a) +
        '\n' + nameB + ' ' + y + '개 × ' + won(b) + ' = ' + won(y*b) +
        '\n총 ' + count + '세트 / ' + won(total) + '\n예산 ' + won(budget) + ' · 잔액 ' + won(rest)
      : '');
  }
  get('suggest').addEventListener('click', () => {
    const {budget, people, a, b, nameA, nameB} = inputs();
    if (![budget,people,a,b].every(Number.isFinite) || !nameA || !nameB) {
      get('menuStatus').textContent = '예산, 인원, 메뉴 이름과 가격을 확인해 주세요.';
      showResult(''); return;
    }
    let best = null;
    for (let x=0; x<=people; x++) {
      const y=people-x, total=x*a+y*b;
      if (total <= budget && (!best || total > best.total)) best={x,y,total};
    }
    if (!best) {
      get('menuStatus').textContent = '현재 가격으로는 전원에게 한 세트씩 예산 안에서 제공할 수 없습니다.';
      showResult(''); return;
    }
    get('qtyA').value=best.x; get('qtyB').value=best.y;
    update();
  });
  app.addEventListener('input', update);
  update();
})();
