'use strict';
(() => {
  const el = id => document.getElementById(id);
  const input = el('line');
  const save = el('save');
  const canvas = el('scene');
  const movie = el('movie');
  const context = canvas.getContext('2d', { alpha:false, willReadFrequently:true });
  const recover = el('recover');
  const again = el('again');
  const example = '오늘도 무사히, 여기까지.';
  const states = { edit:'editor', review:'review', done:'done' };
  let worker, timeout, layout, movieBlob, movieUrl, retryUrl, composing = false, resetting = false;
  // Two records in a pretend workspace. These have no paths or disk counterparts.
  let desk;
  function show(state) {
    document.body.dataset.state = state;
    for (const [name,id] of Object.entries(states)) el(id).hidden = name !== state;
    window.scrollTo(0,0);
    if (state !== 'edit') el(state+'-title').focus({ preventScroll:true });
  }
  function issue(message = '') {
    el('note').textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
  function preview() {
    const text = input.value;
    const count = text.length > 512 ? Infinity : Film.split(text).length;
    const tooLong = count > 40;
    const empty = !text.trim();
    el('count').textContent = Number.isFinite(count) ? count+' / 40자' : '40자 초과';
    el('sample').hidden = !empty;
    canvas.setAttribute('aria-label', empty ? '종이배가 떠가는 바다 영상 예시' : '한 줄을 담을 바다 영상 미리보기');
    layout = tooLong ? null : Film.typeset(context, empty ? example : text);
    Film.draw(context, layout);
    issue(tooLong ? '한 줄은 40자까지 담을 수 있어요. 입력한 글은 그대로 두었어요.' : '');
    return !tooLong && !empty;
  }
  function stop() {
    clearTimeout(timeout);
    worker?.terminate();
    worker = null;
    resetting = false;
  }
  function releaseMovie() {
    if (!movieUrl) return;
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
    for (const a of [recover, again]) a.removeAttribute('href');
    URL.revokeObjectURL(movieUrl);
    if (retryUrl) URL.revokeObjectURL(retryUrl);
    retryUrl = null;
    movieBlob = null;
    movieUrl = null;
  }
  function edit() {
    if (worker && desk && !movieUrl) {
      resetting = true;
      worker.postMessage('reset');
      guard();
    }
    releaseMovie();
    desk = null;
    el('original').textContent = '';
    canvas.hidden = false;
    movie.hidden = true;
    el('preview-label').textContent = '미리보기';
    el('status').textContent = '한 줄을 편집할 수 있어요.';
    input.disabled = false;
    save.disabled = false;
    show('edit');
    preview();
    input.focus();
  }
  function failed() {
    stop();
    if (document.body.dataset.state === 'review') edit();
    input.disabled = false;
    save.disabled = false;
    issue('이 브라우저에서 영상을 준비하지 못했어요. 한 줄은 남아 있으니 다시 시도해 주세요.');
  }
  function guard() {
    clearTimeout(timeout);
    timeout = setTimeout(failed, 25000);
  }
  function loadWorker() {
    guard();
    try {
      worker = new Worker('./encoder.js');
      worker.onerror = failed;
      worker.onmessageerror = failed;
      worker.onmessage = ({data}) => {
        if (data === 'failed') return failed();
        if (resetting) {
          if (data === 'idle') {
            resetting = false;
            clearTimeout(timeout);
            if (desk) beginFilm();
          }
          return;
        }
        clearTimeout(timeout);
        if (data === 'loaded') {
          input.disabled = false;
          save.disabled = false;
          if (desk) beginFilm();
          return;
        }
        if (!desk) return;
        if (data instanceof Uint8Array) {
          movieBlob = new Blob([data], { type:'video/mp4' });
          movieUrl = URL.createObjectURL(movieBlob);
          recover.href = movieUrl;
          again.href = movieUrl;
          el('waiting').hidden = true;
          recover.hidden = false;
          el('status').textContent = '영상 준비 완료. 임시 사본만 치우고 저장할 수 있어요.';
          return;
        }
        const {frame, width, height} = data;
        if (!Number.isInteger(frame) || frame < 0 || frame >= 90) return failed();
        try {
          guard();
          // Back pressure: only one frame is transferred at a time.
          if (!frame) {
            buffer.width = width;
            buffer.height = height;
            offscreen.scale(width / canvas.width, height / canvas.height);
            offscreen.imageSmoothingQuality = 'high';
          }
          Film.draw(offscreen,layout,frame);
          const pixels = offscreen.getImageData(0,0,width,height).data.buffer;
          worker.postMessage(pixels,[pixels]);
          if (frame % 3 === 0) {
            el('progress').value = frame;
            el('percent').textContent = '영상 준비 중 '+ Math.floor(frame*100/90)+'%';
          }
        } catch { failed(); }
      };
    } catch { failed(); }
  }
  const buffer = document.createElement('canvas');
  buffer.width = canvas.width;
  buffer.height = canvas.height;
  const offscreen = buffer.getContext('2d',{ alpha:false, willReadFrequently:true });
  function beginFilm() {
    guard();
    worker.postMessage('start');
  }
  function review() {
    if (composing || document.body.dataset.state !== 'edit') return;
    if (!preview()) {
      if (!input.value.trim()) issue('영상에 담을 한 줄을 먼저 적어 주세요.');
      input.focus();
      return;
    }
    input.blur();
    input.disabled = true;
    desk = { current: input.value, temporary: { completed:true } };
    el('original').textContent = desk.current;
    el('waiting').hidden = false;
    el('progress').value = 0;
    el('percent').textContent = '영상 준비 중';
    recover.hidden = true;
    show('review');
    el('status').textContent = '연습용 저장 공간이 찼어요. 남길 것과 치울 것을 확인해 주세요.';
    if (resetting) return;
    if (worker) beginFilm();
    else loadWorker();
  }
  // A real anchor and the original tap start the download, even on HTTP.
  recover.addEventListener('click', event => {
    if (!movieUrl || !desk?.temporary?.completed || desk.current !== input.value) {
      event.preventDefault();
      return;
    }
    delete desk.temporary;
    setTimeout(() => {
      if (!desk || !movieUrl) return;
      canvas.hidden = true;
      movie.hidden = false;
      movie.src = movieUrl;
      el('preview-label').textContent = '완성 영상';
      show('done');
      el('status').textContent = 'MP4 다운로드를 요청했어요. 브라우저 다운로드 목록을 확인하세요.';
    },0);
  });
  again.addEventListener('click', () => {
    // Ask for a fresh download of the same movie on this tap.
    if (retryUrl) URL.revokeObjectURL(retryUrl);
    retryUrl = URL.createObjectURL(movieBlob);
    again.href = retryUrl;
  });
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; preview(); });
  input.addEventListener('input', preview);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) review();
  });
  save.addEventListener('click', review);
  for (const button of document.querySelectorAll('.edit')) button.addEventListener('click',edit);
  window.addEventListener('pagehide', () => {
    stop();
    releaseMovie();
    desk = null;
    input.value = '';
    el('original').textContent = '';
    layout = null;
    offscreen.clearRect(0,0,960,720);
    context.clearRect(0,0,960,720);
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) { edit(); loadWorker(); }
  });
  input.value = '';
  show('edit');
  preview();
  loadWorker();
})();
