'use strict';

const $ = id => document.getElementById(id);
const letter = $('letter');
const pad = $('pad');
const colors = { sea: '#245782', rose: '#a33552', grove: '#27624c' };
const inks = Array.from($('inks').children);
const pages = {
  first:  ['to', '1년 뒤의 나에게', '2026. 12. 27', '왼쪽 반만 그려 주세요', '1년 뒤 미리 보기'],
  opened: ['from', '1년 전의 나로부터', '2027. 12. 27', '작년에 남긴 반쪽이에요', '그때 그 펜으로 이어 그리기'],
  second: ['from', '1년 전의 나로부터', '2027. 12. 27', '오른쪽을 이어 그려요', '하트 완성하기'],
  done: ['together', '두 해가 만난 날', '2026.12.27 — 2027.12.27', '두 해가 함께', '']
};
const prompts = {
  first: $('prompt').innerHTML,
  opened: '1년 뒤, 당신이 그린 선이 돌아왔어요.',
  second: '그때 그 잉크로 <strong>오른쪽</strong>을 이어 그려 보세요.',
  done: '하트를 <strong>꾹 누르면</strong> 작년의 선만 남아요.'
};
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let stage = 'first';
let stroke = null;
let hold = null;
let folding = false;

function selectInk(button) {
  if (stage !== 'first' || $('past').childElementCount || stroke || folding) return;
  for (const item of inks) item.setAttribute('aria-pressed', String(item === button));
  const hex = colors[button.dataset.ink];
  document.documentElement.style.setProperty('--color', hex);
  $('chosen').textContent = button.textContent + ' 잉크';
}
for (const item of inks) {
  item.style.setProperty('--sample', colors[item.dataset.ink]);
  item.onclick = () => selectInk(item);
}
selectInk(inks[0]);

function layer() { return stage === 'first' ? $('past') : $('now'); }
function canDraw() { return stage === 'first' || stage === 'second'; }
function update() {
  const marked = layer().childElementCount > 0;
  for (const ink of inks) ink.disabled = !!$('past').childElementCount || folding;
  $('guide').classList.toggle('sketching', !!stroke);
  $('guide').classList.toggle('marked', marked && (!stroke || layer().childElementCount > 1));
  $('undo').disabled = !!stroke || !marked || folding;
  $('next').disabled = !!stroke || (canDraw() && !marked) || folding;
  $('hint').textContent = canDraw() && marked ? (stage === 'first' ? '내년의 나에게 보낼 선' : '두 번째 해의 선') : pages[stage][3];
}
function show(nextStage) {
  document.body.dataset.stage = stage = nextStage;
  const [asset, phrase, date, , label] = pages[stage];
  $('to').src = asset + '.svg';
  $('to').alt = phrase;
  $('date').textContent = date;
  $('postmark').textContent = stage === 'first' ? '2026' : '2027';
  $('prompt').innerHTML = prompts[stage];
  $('label').textContent = label;
  $('inks').hidden = stage !== 'first';
  $('tools').hidden = stage === 'first';
  $('undo').hidden = !canDraw();
  $('next').hidden = stage === 'done';
  $('press').hidden = $('closing').hidden = stage !== 'done';
  update();
}
function openLetter() {
  if (reduced.matches) { show('opened'); return; }
  folding = true;
  update();
  letter.classList.add('folding');
  window.setTimeout(() => show('opened'), 325);
  window.setTimeout(() => {
    letter.classList.remove('folding');
    folding = false;
    update();
  }, 865);
}
$('next').onclick = () => {
  if (folding || stroke || $('next').disabled) return;
  if (stage === 'first') openLetter();
  else if (stage === 'opened') show('second');
  else if (stage === 'second') show('done');
};
// Mobile Chrome can omit the compatibility click immediately after drawing.
// Recognize a single tap, but leave scrolling, multi-touch and keyboard input alone.
const next = $('next');
let tap = null;
next.addEventListener('touchstart', e => {
  tap = !next.disabled && e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
next.addEventListener('touchmove', e => {
  if (tap && (e.touches.length !== 1 ||
      Math.hypot(e.touches[0].clientX-tap.clientX, e.touches[0].clientY-tap.clientY) > 14)) tap = null;
}, {passive:true});
next.addEventListener('touchcancel', () => { tap = null; });
next.addEventListener('touchend', e => {
  const start = tap;
  tap = null;
  const end = e.changedTouches[0];
  if (!start || !end || !e.cancelable || e.touches.length || start.identifier !== end.identifier) return;
  e.preventDefault();
  if (next.contains(document.elementFromPoint(end.clientX,end.clientY)) &&
      Math.hypot(end.clientX-start.clientX, end.clientY-start.clientY) <= 14) next.click();
}, {passive:false});

$('undo').onclick = () => {
  if (!canDraw() || stroke || folding) return;
  layer().lastElementChild?.remove();
  update();
};
$('again').onclick = () => {
  stopInteraction();
  $('past').replaceChildren();
  $('now').replaceChildren();
  show('first');
  selectInk(inks[0]);
  window.scrollTo(0, 0);
};

// Keep original SVG coordinates across rotations and across both dates.
// Never clip a flourish to a guide or replace the line with a preset shape.
function point(e) {
  const r = $('drawing').getBoundingClientRect();
  return [Math.round((e.clientX - r.left) * 3400 / r.width) / 10,
          Math.round((e.clientY - r.top) * 2180 / r.height) / 10];
}
function append(e) {
  const [x, y] = point(e);
  if (x < 0 || x > 340 || y < 0 || y > 218) { stopInteraction(); return; }
  const distance = Math.hypot(stroke.x - x, stroke.y - y);
  if (distance < .35) return;
  stroke.d += 'L' + x + ' ' + y;
  stroke.length += distance;
  stroke.x = x;
  stroke.y = y;
  stroke.path.setAttribute('d', stroke.d);
}
pad.addEventListener('pointerdown', e => {
  if (!canDraw() || folding || stroke || !e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  pad.setPointerCapture(e.pointerId);
  const [x, y] = point(e);
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const d = 'M' + x + ' ' + y;
  path.setAttribute('d', d);
  path.setAttribute('stroke', getComputedStyle($('drawing')).getPropertyValue('--color').trim());
  layer().append(path);
  stroke = { id: e.pointerId, path, d, x, y, length: 0 };
  update();
});

// Peeking is temporary. Sliding away, losing capture or leaving the app
// must restore the whole drawing even if no pointerup reaches the paper.
function peek(id) {
  hold = id;
  letter.classList.add('peeking');
  $('hint').textContent = '작년의 선';
  $('press').textContent = '놓으면 두 해가 만나요';
}
function stopInteraction() {
  if (hold !== null) {
    hold = null;
    letter.classList.remove('peeking');
    $('press').textContent = '꾹 눌러 작년 보기';
    $('hint').textContent = pages[stage][3];
  }
  if (stroke) {
    if (stroke.length < 2) stroke.path.remove();
    stroke = null;
    update();
  }
}
letter.addEventListener('pointerdown', e => {
  if (stage !== 'done' || hold !== null || !e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  letter.setPointerCapture(e.pointerId);
  peek(e.pointerId);
});
letter.addEventListener('contextmenu', e => e.preventDefault());
letter.addEventListener('dragstart', e => e.preventDefault());
window.addEventListener('pointermove', e => {
  if (e.pointerId === hold) {
    const r = letter.getBoundingClientRect();
    if (!e.buttons || e.clientX <= Math.max(0, r.left) || e.clientX >= Math.min(innerWidth, r.right) ||
        e.clientY <= Math.max(0, r.top) || e.clientY >= Math.min(innerHeight, r.bottom)) stopInteraction();
  }
  if (e.pointerId === stroke?.id) {
    if (!e.buttons) { stopInteraction(); return; }
    const samples = e.getCoalescedEvents?.() || [];
    for (const sample of samples) if (stroke) append(sample);
    if (stroke) append(e);
  }
}, true);
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  window.addEventListener(name, e => {
    if (e.pointerId !== stroke?.id && e.pointerId !== hold) return;
    if (name === 'pointerup' && stroke) append(e);
    stopInteraction();
  }, true);
}
window.addEventListener('pointerout', e => {
  if (!e.relatedTarget && (hold === e.pointerId || stroke?.id === e.pointerId)) stopInteraction();
});
for (const name of ['blur','pagehide','resize','orientationchange','touchcancel']) {
  window.addEventListener(name, stopInteraction);
}
document.addEventListener('visibilitychange', stopInteraction);
window.addEventListener('touchend', e => { if (!e.touches.length) stopInteraction(); });
$('press').onkeydown = e => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (hold === null && !e.repeat) peek('keyboard');
  }
};
$('press').onkeyup = $('press').onblur = () => { if (hold === 'keyboard') stopInteraction(); };
$('info').onclick = () => {
  stopInteraction();
  $('guidebook').showModal();
};
show('first');
