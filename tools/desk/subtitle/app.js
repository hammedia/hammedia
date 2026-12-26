(() => {
  const app = document.getElementById('app');
  app.innerHTML = `<form>
    <label>자막 원문 <textarea name="source" rows="5" maxlength="12000" required>안녕하세요. 오늘은 수제 딸기잼을 소개할게요.
빵 위에 한 숟갈 펴 바르면 딸기 조각이 보여요.
더 궁금한 점은 매장에서 물어봐 주세요.</textarea></label>
    <div class="pair"><label>시작 시각 (초) <input name="start" type="number" min="0" max="36000" step="0.001" value="0" required></label>
    <label>자막 한 묶음 길이 (초) <input name="seconds" type="number" min="1" max="20" step="0.1" value="3" required></label></div>
    <label>한 줄 최대 글자 수 <input name="width" type="number" min="8" max="40" step="1" value="18" required></label>
    <p class="hint">빈 줄은 건너뜁니다. 한 묶음에 최대 두 줄을 넣고 일정한 간격으로 SRT를 만듭니다. 실제 음성과 맞춰 편집해 주세요.</p>
    <p class="hint" role="status" data-error></p>
  </form>`;
  const form = app.querySelector('form'), error = form.querySelector('[data-error]');
  function stamp(ms) {
    const pad = (n, len = 2) => String(n).padStart(len, '0');
    return pad(Math.floor(ms / 3600000)) + ':' + pad(Math.floor(ms / 60000) % 60) + ':' + pad(Math.floor(ms / 1000) % 60) + ',' + pad(ms % 1000, 3);
  }
  function wrap(line, width) {
    const out = [];
    let rest = Array.from(line.trim().replace(/\s+/g, ' '));
    while (rest.length > width) {
      let split = rest.slice(0, width + 1).lastIndexOf(' ');
      if (split < Math.floor(width * .5)) split = width;
      out.push(rest.slice(0, split).join('').trim());
      rest = rest.slice(split);
      while (rest[0] === ' ') rest.shift();
    }
    if (rest.length) out.push(rest.join(''));
    return out;
  }
  function update() {
    const f = new FormData(form), source = f.get('source').trim();
    const start = Number(f.get('start')), seconds = Number(f.get('seconds')), width = Number(f.get('width'));
    error.textContent = '';
    if (!source || !form.checkValidity() || !Number.isInteger(width)) {
      error.textContent = '원문과 지정 범위 안의 숫자를 입력해 주세요.'; showResult(''); return;
    }
    let cues = [];
    source.split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach(line => {
      const lines = wrap(line, width);
      for (let i = 0; i < lines.length; i += 2) cues.push(lines.slice(i, i + 2).join('\n'));
    });
    const first = Math.round(start * 1000), duration = Math.round(seconds * 1000);
    if (first + cues.length * duration >= 360000000) {
      error.textContent = 'SRT가 100시간을 넘습니다. 시작 시각이나 길이를 줄여 주세요.'; showResult(''); return;
    }
    showResult(cues.map((cue, i) => `${i+1}\n${stamp(first+i*duration)} --> ${stamp(first+(i+1)*duration)}\n${cue}`).join('\n\n') + '\n');
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', e => e.preventDefault());
  update();
})();
