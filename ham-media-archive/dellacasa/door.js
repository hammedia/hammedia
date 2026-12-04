import { createWindowVisit } from './window-visit.js?v=smile1';
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const lang = ['en', 'ja'].includes(query.get('lang')) ? query.get('lang') : 'ko';
  const copy = {
    ko: {
      title: '델라카사', back: '홈으로', backScreen: '상영실로', lead: '함동민이 꾸몄던 신포점에 다시 불을 켰어요.', open: '노란 문 열기',
      yard: '델라카사의 마당', outside: '문 앞으로', encounter: '델라카사 창가에서 도윤 만나기',
      take: '화분에 물을 주던 도윤이 손을 멈추고, 찾아온 손님을 바라보며 웃습니다.', replay: '인사 다시 보기', explore: '직접 둘러보기', sceneUnavailable: '지금은 3D 장면을 불러오지 못했어요. 창가의 인사와 작품을 볼 수 있어요.', shelf: '창가의 상영작', yardSeries: '마당 시리즈 · 첫 이야기', madang: '마당에 먼저 앉아 보기',
      seoulSeries: 'AI 단편 · 36초', seoul: '한 장 다음의 서울', walks: '계속 둘러보기',
      stars: '아홉 별의 사진과 글', room: '3D 가게 전체 걷기', close: '닫기', original: '영상 원본 열기',
      youtube: '유튜브에서 보기', credits: '이 작품을 만든 동료', quote: '이런 영상 문의하기', home: '/'
    },
    en: {
      title: 'Della Casa', back: 'Home', backScreen: 'Screening room', lead: 'The lights are on again at Dongmin Ham’s old Sinpo shop.', open: 'Open the yellow door',
      yard: 'The courtyard', outside: 'Front door', encounter: 'Meet Doyoon by the window at Della Casa',
      take: 'Doyoon pauses watering his plant, meets your gaze and smiles.', replay: 'Replay the greeting', explore: 'Look around', sceneUnavailable: 'The 3D view is unavailable. The greeting and films are still here.', shelf: 'Films by the window', yardSeries: 'Madang · Episode 1', madang: 'A seat in the courtyard',
      seoulSeries: 'AI short · 36 sec', seoul: 'Seoul, one photo later', walks: 'Keep exploring',
      stars: 'Nine stars in words and photos', room: 'Walk through the whole 3D space', close: 'Close', original: 'Open the original film',
      youtube: 'Watch on YouTube', credits: 'Meet the makers', quote: 'Ask about a film', home: '/index_en.html'
    },
    ja: {
      title: 'デルラカーサ', back: 'ホームへ', backScreen: '上映室へ', lead: 'ハム・ドンミンが手がけた新浦店に、また明かりが灯りました。', open: '黄色い扉を開ける',
      yard: 'デルラカーサの中庭', outside: '玄関に戻る', encounter: 'デルラカーサの窓辺でドユンに会う',
      take: '鉢植えに水をやっていたドユンが手を止め、こちらを見てほほえみます。', replay: '挨拶をもう一度', explore: '自分で見て回る', sceneUnavailable: '3Dを読み込めませんでした。窓辺の挨拶と作品はご覧いただけます。', shelf: '窓辺の上映作品', yardSeries: '中庭シリーズ・第1話', madang: '中庭に腰をおろして',
      seoulSeries: 'AI短編・36秒', seoul: '一枚の写真、その先のソウル', walks: '散策を続ける',
      stars: '九つの星の写真と文章', room: '3Dで店内を歩く', close: '閉じる', original: '元の動画を開く',
      youtube: 'YouTubeで見る', credits: 'この作品を作った仲間', quote: 'このような映像を相談する', home: '/index_jp.html'
    }
  }[lang];
  const house = document.querySelector('.house');
  const arrival = document.querySelector('.arrival');
  const door = document.querySelector('.door-button');
  const motion = document.querySelector('.door-motion');
  const inside = document.querySelector('#inside');
  const frame = document.querySelector('#encounter');
  const dialog = document.querySelector('.film-dialog');
  const screen = document.querySelector('#film-screen');
  const films = Object.fromEntries(Array.from(document.querySelectorAll('[data-film]'), link => [link.dataset.film, link]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let shownFilm = '';
  let returnFocus;
  let entering = false;

  document.documentElement.lang = lang;
  document.title = copy.title + ' · HAM MEDIA';
  document.querySelectorAll('[data-copy]').forEach(node => { node.textContent = copy[node.dataset.copy]; });
  frame.title = copy.encounter;
  document.querySelector('.walks').setAttribute('aria-label', copy.walks);
  document.querySelector('.brand').href = copy.home;
  const back = document.querySelector('.return-link');
  const fromScreen = query.get('from') === 'screening';
  back.href = fromScreen ? '/share/studio-cut-20261203/#worlds' : copy.home;
  back.querySelector('[data-copy]').textContent = fromScreen ? copy.backScreen : copy.back;
  door.href = '#inside';

  const yard = createWindowVisit(frame, lang, copy);

  function closeFilm() {
    if (!shownFilm) return;
    if (dialog.open) dialog.close();
    screen.querySelector('video')?.pause();
    screen.replaceChildren();
    shownFilm = '';
    yard.pause(false);
    const target = returnFocus;
    returnFocus = null;
    // History traversal can restore focus after the popstate handler.
    requestAnimationFrame(() => {
      if (!shownFilm && !inside.hidden && target?.isConnected) target.focus({preventScroll: true});
    });
  }

  function showFilm(key) {
    if (shownFilm === key) return;
    closeFilm();
    shownFilm = key;
    const trigger = films[key];
    returnFocus = document.activeElement === frame ? frame : trigger;
    yard.pause(true);
    document.querySelector('#film-title').textContent = copy[key];
    const original = document.querySelector('#film-original');
    original.href = trigger.href;
    original.textContent = key === 'madang' ? copy.youtube : copy.original;
    const next = document.querySelector('#film-next');
    next.textContent = key === 'madang' ? copy.credits : copy.quote;
    const inquiry = new URL('/share/studio-cut-20261203/inquiry/', location.origin);
    inquiry.searchParams.set('work', 'seoul');
    inquiry.searchParams.set('via', 'dellacasa');
    if (fromScreen) inquiry.searchParams.set('from', 'screening');
    if (lang !== 'ko') inquiry.searchParams.set('lang', lang);
    next.href = key === 'madang' ? '/ham-media-archive/pages/colleagues.html#work-MADANG-EP01-V008-20261031' : inquiry.href;
    if (key === 'madang') {
      const player = document.createElement('iframe');
      player.title = copy.madang;
      player.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = 'https://www.youtube-nocookie.com/embed/7Ial2qihfHs?autoplay=1&playsinline=1';
      screen.append(player);
    } else {
      const player = document.createElement('video');
      player.controls = true;
      player.playsInline = true;
      player.poster = '/share/studio-cut-20261203/media/seoul-02.webp';
      player.src = trigger.href;
      screen.append(player);
      player.play().catch(() => {});
    }
    dialog.showModal();
  }

  function syncView() {
    const key = location.hash.slice(1);
    const film = key === 'film-seoul' ? 'seoul' : key === 'film-madang' ? 'madang' : null;
    const inYard = key === 'inside' || key === 'shelf-seoul' || Boolean(film);
    const enteringYard = inYard && inside.hidden;
    const leavingYard = !inYard && !inside.hidden;
    entering = false;
    clearTimeout(timer);
    motion.pause();
    door.removeAttribute('aria-busy');
    house.dataset.state = inYard ? 'open' : 'closed';
    if (!film) closeFilm();
    inside.hidden = !inYard;
    arrival.hidden = inYard;
    if (enteringYard) {
      yard.open(!film && key !== 'shelf-seoul');
      window.scrollTo(0, 0);
      document.querySelector('#inside-title').focus({preventScroll: true});
    } else if (leavingYard) {
      yard.close();
      window.scrollTo(0, 0);
      door.focus({preventScroll: true});
    }
    if (key === 'shelf-seoul' && enteringYard) films.seoul.focus();
    if (film && typeof dialog.showModal === 'function') showFilm(film);
  }

  function navigate(hash, replace = false) {
    const state = {dellaVisit: hash};
    if (replace) history.replaceState(state, '', '#' + hash);
    else history.pushState(state, '', '#' + hash);
    syncView();
  }

  function finishOpening() {
    if (entering) navigate('inside');
  }
  door.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (entering) return;
    entering = true;
    if (reduced.matches) { finishOpening(); return; }
    house.dataset.state = 'loading';
    door.setAttribute('aria-busy', 'true');
    timer = setTimeout(finishOpening, 2400);
    if (!motion.getAttribute('src')) motion.src = 'assets/door-opening.mp4';
    else motion.currentTime = 0;
    motion.play().catch(finishOpening);
  });
  motion.addEventListener('playing', () => { if (entering) house.dataset.state = 'moving'; });
  motion.addEventListener('ended', finishOpening);
  motion.addEventListener('error', finishOpening);
  reduced.addEventListener('change', () => { if (reduced.matches) finishOpening(); });

  function leaveFilm() {
    if (history.state?.dellaVisit === 'film-' + shownFilm) history.back();
    else navigate('inside', true);
  }
  if (typeof dialog.showModal === 'function') {
    Object.entries(films).forEach(([key, trigger]) => trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate('film-' + key);
    }));
    dialog.querySelector('.dismiss').addEventListener('click', leaveFilm);
    dialog.addEventListener('cancel', event => { event.preventDefault(); leaveFilm(); });
    dialog.addEventListener('click', event => { if (event.target === dialog && !event.target.closest('header')) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) leaveFilm();
    } });
  }

  document.querySelector('.outside').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (history.state?.dellaVisit === 'inside') history.back();
    else navigate('door', true);
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow || inside.hidden || shownFilm) return;
    if (event.data?.type !== 'dellacasa-select') return;
    if (event.data.place === 'stars') { document.querySelector('#stars-link').click(); return; }
    const key = {screening: 'seoul', madang: 'madang'}[event.data.place];
    if (key) films[key].click();
  });
  window.addEventListener('popstate', syncView);
  window.addEventListener('hashchange', syncView);
  syncView();
})();
