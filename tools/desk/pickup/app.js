(() => {
  const get = id => document.getElementById(id);
  const query = new URLSearchParams(window.location.search);
  const campaigns = query.getAll('utm_campaign');
  const fromPickupThread = campaigns.length === 1 && campaigns[0] === 'desk_pickup';

  // 게시물에서 온 방문에는 그 글의 설명용 10건 예시만 불러온다.
  // URL에서 숫자나 다른 수령 조건은 읽지 않는다.
  if (fromPickupThread) {
    get('start').value = '12:00';
    get('step').value = '10';
    get('orders').value = '10';
    get('capacity').value = '3';
    get('slots').value = '3';
  }

  let examplePreset = true;
  let messageChoice = '';

  const pad = n => String(n).padStart(3, '0');
  const clock = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const readInt = (id, min, max) => {
    const input = get(id);
    const value = Number(input.value);
    if (input.value === '' || !Number.isInteger(value) || !input.validity.valid || value < min || value > max) return NaN;
    return value;
  };
  const minuteOf = value => {
    const match = /^(\d{2}):(\d{2})$/.exec(value);
    if (!match) return NaN;
    const hour = Number(match[1]), minute = Number(match[2]);
    return hour < 24 && minute < 60 ? hour * 60 + minute : NaN;
  };

  function compute() {
    const first = minuteOf(get('start').value);
    const step = readInt('step', 5, 120);
    const orders = readInt('orders', 1, 500);
    const capacity = readInt('capacity', 1, 100);
    const slots = readInt('slots', 1, 24);
    if (![first, step, orders, capacity, slots].every(Number.isFinite)) {
      return { error: '시각과 수량을 확인해 주세요. 간격 5~120분, 주문 1~500건, 회차당 1~100건, 하루 1~24회까지 계산할 수 있어요.' };
    }
    if (first + (slots - 1) * step >= 1440) {
      return { error: '마지막 수령 시간이 다음 날로 넘어가요. 첫 시각, 간격 또는 회차 수를 조정해 주세요.' };
    }

    const schedule = [];
    let nextOrder = 1;
    for (let index = 0; index < slots && nextOrder <= orders; index += 1) {
      const count = Math.min(capacity, orders - nextOrder + 1);
      schedule.push({
        time: first + index * step,
        start: nextOrder,
        end: nextOrder + count - 1,
        count
      });
      nextOrder += count;
    }
    const allocated = nextOrder - 1;
    const pending = orders - allocated;
    const nextTime = first + slots * step;
    const canOfferOne = pending > 0 && slots < 24 && nextTime < 1440;
    return { first, step, orders, capacity, slots, schedule, allocated, pending, nextTime, canOfferOne };
  }

  function range(start, end) {
    return start === end ? pad(start) : pad(start) + '–' + pad(end);
  }

  // 화면, 복사, 저장은 같은 행을 쓴다. 안내 문장을 골라도 배정은 바뀌지 않는다.
  function renderDraft(plan) {
    const rows = plan.schedule.map(slot => [
      clock(slot.time), range(slot.start, slot.end), slot.count + '건'
    ]);
    if (plan.pending) rows.push(['미배정', range(plan.allocated + 1, plan.orders), plan.pending + '건']);
    const heading = '포장 수령표 · ' + (examplePreset ? '예시' : '초안') + ' · 총 ' + plan.orders + '건';
    const note = '임시 번호예요. 실제 주문과 맞춰 보세요.';
    const text = [heading, ...rows.map(row => row.join(' · ')), note].join('\n');
    showResult(text);
    const output = get('output');
    const lines = document.createDocumentFragment();
    lines.append(heading, '\n');
    for (const [time, numbers, count] of rows) {
      const line = document.createElement('span');
      line.className = time === '미배정' ? 'row pending' : 'row';
      for (const part of [time, ' · ', numbers, ' · ', count]) {
        const cell = document.createElement('span');
        cell.textContent = part;
        line.append(cell);
      }
      lines.append(line, '\n');
    }
    const foot = document.createElement('span');
    foot.className = 'foot';
    foot.textContent = note;
    lines.append(foot);
    output.replaceChildren(lines);
    output.scrollTop = 0;
  }

  function updateMessage(plan) {
    const show = !plan.error && plan.pending > 0;
    get('ask').hidden = !show;
    get('offerNext').hidden = !show || !plan.canOfferOne;
    get('customerMessagePanel').hidden = !show || !messageChoice;
    get('copyCustomerMessage').disabled = !show || !messageChoice;
    get('customerMessageFeedback').textContent = '';
    get('customerMessage').textContent = '';
    if (!show) return;
    get('message-heading').textContent = plan.pending === 1 ? '마지막 한 분께 뭐라고 여쭐까요?' : '시간을 못 정한 손님께 뭐라고 여쭐까요?';
    get('offerNext').setAttribute('aria-pressed', String(messageChoice === 'next'));
    get('keepCurrent').setAttribute('aria-pressed', String(messageChoice === 'other'));
    const time = plan.canOfferOne ? clock(plan.nextTime) : '';
    get('offerNext').textContent = plan.canOfferOne ? time + ' 제안' : '';
    get('keepCurrent').textContent = '다른 시간 여쭙기';
    get('messageHint').textContent = plan.canOfferOne
      ? (plan.pending === 1 ? '문장을 골라도 표는 그대로예요. 손님이 동의하면 시간대 수를 한 회 늘리세요.' : '한 번 더 준비할 수 있다면 최대 ' + Math.min(plan.capacity, plan.pending) + '건까지 한 분씩 여쭤보세요. 문장을 골라도 표는 그대로예요.')
      : (plan.nextTime >= 1440 ? '다음 시각은 자정을 넘어요.' : '하루 최대 24회까지 나눌 수 있어요.') + ' 다른 날이나 가능한 시간을 먼저 여쭤보세요.';
    if (messageChoice === 'next') {
      get('customerMessage').textContent = '안녕하세요. 포장 주문하신 메뉴는 ' + time + '에 찾으러 오실 수 있을까요?';
    } else if (messageChoice === 'other') {
      get('customerMessage').textContent = '안녕하세요. 지금은 포장 주문이 다 찼어요. 혹시 다른 시간이나 날짜도 괜찮으실까요?';
    }
  }

  function update() {
    const plan = compute();
    const status = get('pickupStatus');
    const slots = get('slots').valueAsNumber;
    get('fewerSlots').disabled = !(slots > 1);
    get('moreSlots').disabled = !(slots < 24) || (!plan.error && plan.nextTime >= 1440);
    get('draftBadge').textContent = plan.error ? '입력 확인' : (examplePreset ? '예시' : '임시 배정') + ' · 예약 전';
    get('exampleNote').textContent = examplePreset ? '예시 숫자를 가게에 맞게 바꿔 보세요.' : '입력한 숫자는 이 기기에서만 계산해요.';
    status.dataset.kind = plan.error ? 'error' : 'ready';
    messageChoice = '';
    updateMessage(plan);
    if (plan.error) {
      status.textContent = plan.error;
      get('slotHint').textContent = plan.error;
      showResult('');
      return;
    }
    const last = clock(plan.schedule[plan.schedule.length - 1].time);
    let summary = plan.orders + '건 모두 ' + last + '까지 나눌 수 있어요.';
    if (plan.pending) {
      summary = last + '까지 ' + plan.allocated + '건, ' + plan.pending + '건이 남아요.';
      if (plan.canOfferOne) {
        const extra = Math.min(plan.capacity, plan.pending);
        summary += plan.pending === 1
          ? ' 한 번 더 준비할 수 있다면 마지막 한 분께 ' + clock(plan.nextTime) + ' 수령을 제안해 보세요.'
          : ' 한 번 더 준비하면 ' + clock(plan.nextTime) + '에 ' + extra + '건을 받을 수 있어요.';
      }
    }
    status.textContent = (examplePreset ? '예시 ' + plan.orders + '건  ·  ' : '') + summary;
    const end = clock(plan.first + (plan.slots - 1) * plan.step);
    const period = plan.slots === 1 ? end + ' 한 번' : clock(plan.first) + '부터 ' + end + '까지';
    get('slotHint').textContent = period + ' · 최대 ' + plan.capacity * plan.slots + '건';
    renderDraft(plan);
  }

  get('app').addEventListener('input', () => {
    examplePreset = false;
    update();
  });
  function changeSlots(direction) {
    get('slots').stepUp(direction);
    update();
  }
  get('fewerSlots').onclick = () => changeSlots(-1);
  get('moreSlots').onclick = () => changeSlots(1);
  function choose(choice) {
    const plan = compute();
    if (plan.error || !plan.pending || (choice === 'next' && !plan.canOfferOne)) return;
    messageChoice = choice;
    updateMessage(plan);
  }
  get('keepCurrent').onclick = () => choose('other');
  get('offerNext').onclick = () => choose('next');
  get('copyCustomerMessage').onclick = async () => {
    const el = get('customerMessage'), text = el.textContent;
    if (!text) return;
    const feedback = get('customerMessageFeedback');
    try {
      await navigator.clipboard.writeText(text);
      if (el.textContent === text) feedback.textContent = '문장을 복사했어요.';
    } catch {
      if (el.textContent !== text) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = '선택된 문장을 직접 복사해 주세요.';
    }
  };
  update();
})();
