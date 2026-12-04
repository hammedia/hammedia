export function createWindowVisit(frame, lang, copy) {
  const take = document.querySelector('#welcome-take');
  const replay = document.querySelector('#take-replay');
  const explore = document.querySelector('#look-around');
  const status = document.querySelector('#yard-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let resumeTake = false;
  let timer;
  take.setAttribute('aria-label', copy.take);

  function frameVisible(visible) {
    if (frame.getAttribute('src')) {
      frame.contentWindow?.postMessage({type:'dellacasa-visibility', visible}, location.origin);
    }
  }
  function setMode(interactive) {
    take.hidden = interactive;
    frame.hidden = !interactive;
    explore.setAttribute('aria-pressed', String(interactive));
    frameVisible(interactive);
    if (interactive) take.pause();
  }
  function playFromStart() {
    if (!take.getAttribute('src')) take.src = 'assets/doyoon-welcome.mp4';
    else take.currentTime = 0;
    take.play().catch(() => {});
  }
  function showTake() {
    clearTimeout(timer);
    status.hidden = true;
    setMode(false);
  }
  function unavailable() {
    showTake();
    frame.removeAttribute('src');
    status.textContent = copy.sceneUnavailable;
    status.hidden = false;
  }
  frame.addEventListener('load', () => {
    if (!frame.getAttribute('src') || frame.hidden) return;
    const doc = frame.contentDocument;
    if (doc?.body && !/^(404|Error response|Not Found)/i.test(doc.title)) {
      clearTimeout(timer);
    } else {
      unavailable();
    }
  });
  explore.addEventListener('click', () => {
    if (!frame.hidden) {
      frame.focus();
      return;
    }
    setMode(true);
    status.hidden = true;
    if (!frame.getAttribute('src')) {
      timer = setTimeout(unavailable, 10000);
      frame.src = 'encounter/index.html?v=smile1&lang=' + lang;
    }
    frame.focus();
  });
  replay.addEventListener('click', () => {
    showTake();
    playFromStart();
  });
  return {
    open(autoplay) {
      showTake();
      const still = reduced.matches || navigator.connection?.saveData;
      take.poster = still ? 'assets/doyoon-welcome.webp' : 'assets/doyoon-watering.webp';
      if (autoplay && !reduced.matches && !navigator.connection?.saveData) playFromStart();
    },
    close() {
      showTake();
      resumeTake = false;
      take.pause();
      frame.removeAttribute('src');
    },
    pause(paused) {
      if (!frame.hidden) frameVisible(!paused);
      if (paused) {
        resumeTake = !take.hidden && !take.paused && !take.ended;
        take.pause();
      } else if (resumeTake && !take.hidden) {
        resumeTake = false;
        take.play().catch(() => {});
      }
    }
  };
}
