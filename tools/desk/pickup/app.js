(() => {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="pair">
      <label>첫 수령 시각<input id="start" type="time" value="11:30"></label>
      <label>수령 간격 (분)<input id="step" type="number" min="5" max="120" step="1" value="15"></label>
    </div>
    <div class="pair">
      <label>포장 주문 건수<input id="orders" type="number" min="1" max="500" step="1" value="23"></label>
      <label>한 시간대 처리 가능 건수<input id="capacity" type="number" min="1" max="100" step="1" value="6"></label>
    </div>
    <label>하루에 운영할 시간대 수<input id="slots" type="number" min="1" max="24" step="1" value="4"></label>
    <p class="hint" id="pickupStatus" role="status"></p>
  `;
  const get = id => document.getElementById(id);
  const number = id => {
    const el=get(id), n=Number(el.value);
    return el.value !== '' && Number.isInteger(n) && el.validity.valid ? n : NaN;
  };
  function update() {
    const start=get('start').value, step=number('step'), orders=number('orders'),
      cap=number('capacity'), slots=number('slots');
    const fail = message => {get('pickupStatus').textContent=message; showResult('');};
    if (!start || ![step,orders,cap,slots].every(Number.isFinite))
      return fail('시각과 각 숫자를 입력 범위 안에서 적어 주세요.');
    const [h,m]=start.split(':').map(Number);
    const first=h*60+m;
    if (first+(slots-1)*step >= 1440)
      return fail('마지막 수령 시각이 다음 날로 넘어갑니다. 간격이나 시간대 수를 줄여 주세요.');
    const clock = n => String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0');
    let next=1, lines=['포장 주문 수령표'];
    for (let i=0; i<slots && next<=orders; i++) {
      const count=Math.min(cap,orders-next+1), end=next+count-1;
      lines.push(clock(first+i*step) + ' · ' + String(next).padStart(3,'0') +
        (end===next?'':'~'+String(end).padStart(3,'0')) + '번 · ' + count + '건');
      next=end+1;
    }
    const rest=orders-next+1;
    if (rest>0) return fail('현재 시간대에 ' + rest + '건을 배정할 수 없습니다. 시간대를 늘리거나 처리 가능 건수를 조정해 주세요.');
    get('pickupStatus').textContent=orders + '건을 ' + (lines.length-1) + '개 시간대에 배정했습니다. 번호는 임시 번호입니다.';
    showResult(lines.join('\n') + '\n총 ' + orders + '건 · 실제 접수 순서에 맞춰 번호를 확인해 주세요.');
  }
  app.addEventListener('input',update);
  update();
})();
