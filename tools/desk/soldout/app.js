(() => {
  const app = document.getElementById('app');
  app.innerHTML = `
    <label>품절 메뉴<input id="sold" maxlength="45" value="소금빵"></label>
    <div class="pair">
      <label>대체 메뉴<input id="alternative" maxlength="45" value="버터롤"></label>
      <label>대체 메뉴 가격 (원, 선택)<input id="altPrice" type="number" min="1" max="10000000" step="1" value="3500"></label>
    </div>
    <label>다시 판매하는 시점
      <select id="restock"><option value="unknown">아직 미정</option><option value="tomorrow">내일</option><option value="today">오늘 예정 시각</option><option value="date">날짜 지정</option></select>
    </label>
    <label id="timeLabel" hidden>오늘 판매 예정 시각<input id="restockTime" type="time" value="15:00"></label>
    <label id="dateLabel" hidden>판매 예정 날짜<input id="restockDate" type="date"></label>
    <label>안내할 곳
      <select id="channel"><option value="store">매장 안내판</option><option value="social">SNS 공지</option><option value="reply">문의 답변</option></select>
    </label>
    <p class="hint" id="soldStatus" role="status"></p>
  `;
  const get = id => document.getElementById(id);
  function update() {
    const sold=get('sold').value.trim(), alt=get('alternative').value.trim();
    const price=get('altPrice'), restock=get('restock').value, channel=get('channel').value;
    get('timeLabel').hidden=restock!=='today'; get('dateLabel').hidden=restock!=='date';
    const fail=message=>{get('soldStatus').textContent=message; showResult('');};
    if (!sold || (price.value!=='' && !price.validity.valid) ||
        (restock==='today' && !get('restockTime').value) ||
        (restock==='date' && !get('restockDate').value))
      return fail('품절 메뉴와 선택한 시점의 필요한 값을 확인해 주세요.');
    if (price.value && !alt) return fail('대체 메뉴 가격을 적었다면 메뉴 이름도 입력해 주세요.');
    let timing= restock==='unknown' ? '재판매 일정은 아직 정해지지 않았습니다.' :
      restock==='tomorrow' ? '내일 다시 판매할 예정입니다.' :
      restock==='today' ? '오늘 ' + get('restockTime').value + '에 다시 판매할 예정입니다.' :
      get('restockDate').value + '에 다시 판매할 예정입니다.';
    let choice=alt ? '대신 ' + alt + (price.value ? ' ' + Number(price.value).toLocaleString('ko-KR')+'원' : '') + '을 준비했습니다.' : '';
    let msg=channel==='store' ? [sold+' 품절',choice,timing].filter(Boolean).join('\n') :
      channel==='social' ? [sold+'을 찾으셨다면 소식을 전해요. 오늘은 품절입니다.',choice,timing,'방문 전 확인 부탁드립니다.'].filter(Boolean).join('\n') :
      ['문의해 주셔서 감사합니다. 현재 '+sold+'은 품절입니다.',choice,timing].filter(Boolean).join(' ');
    get('soldStatus').textContent='판매 일정이 미정이면 확정된 시각을 넣지 않습니다. 실제 재고와 대체 메뉴를 확인한 뒤 사용해 주세요.';
    showResult(msg);
  }
  app.addEventListener('input',update);
  app.addEventListener('change',update);
  update();
})();
