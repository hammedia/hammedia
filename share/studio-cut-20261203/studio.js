(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const shots = [
    {time:11.5, start:10, end:14.75, image:'seoul-01.webp', place:'명동', alt:'명동 옷가게 앞, 두 사람이 빨간 목도리를 같이 두른다.', caption:'명동에서 고른 빨간 목도리. 두 사람이 한 장면에 들어옵니다.'},
    {time:18.5, start:17, end:21.75, image:'seoul-02.webp', place:'남산', alt:'남산 전망대에 선 여행자 뒤로 서울의 저녁 불빛이 켜진다.', caption:'낯선 밤, 휴대폰에 물은 한마디가 서울의 다음 장면이 됩니다.'},
    {time:26, start:24, end:27.75, image:'seoul-03.webp?v=26s', place:'청계천', alt:'청계천 다리 난간에 손을 얹은 남자 뒤로 물길을 따라 불빛이 이어진다.', caption:'시끄러운 밤에 조용한 길을 물으면, 청계천 물가로 이어집니다.'}
  ];
  const archive = 'https://hammedia.co.kr/';
  const films = {
    seoul: {title:'한 장 다음의 서울', url:archive+'assets/videos/seoulnight-v13j.mp4', description:'제12회 서울 29초영화제 출품작. 영상·목소리·음악은 AI로 만들었습니다.'},
    oyster: {
      title:'마포바다 · 굴찜 하나 더',
      url:'https://youtube.com/shorts/U3fMpY3KUXo',
      embed:'https://www.youtube-nocookie.com/embed/U3fMpY3KUXo?autoplay=1&playsinline=1',
      portrait:true,
      description:'손님이 먹기 편하게 굴을 내는 법. 대흥동 가게에서 김재민 대표에게 들었습니다.',
      nextHref:archive+'reels/#mapobada',
      nextLabel:'촬영 안내·문의 ↗'
    },
    mapobada: {title:'제철담은 마포바다 · 겨울 한 상', url:archive+'reels/mapobada-winter.mp4', description:'마포바다에서 받은 음식 사진으로 만든 실제 가게 영상입니다.', nextHref:'./inquiry/?work=mapobada-photo', nextLabel:'사진 릴스 문의 ↗'},
    sizl: {title:'시즐 · AI 광고 콘셉트', url:archive+'assets/videos/sizl-ai-concept.mp4', description:'햄미디어가 자체 기획했습니다. 영상·목소리·음악은 AI로 만들었으며 SIZL 이름과 제품의 권리는 시즐에 있습니다.'},
    madang: {title:'마당 1화 · 마당에 먼저 앉아 보기', url:'https://www.youtube.com/watch?v=7Ial2qihfHs', embed:'https://www.youtube-nocookie.com/embed/7Ial2qihfHs?autoplay=1&playsinline=1', description:'햄미디어 동료들이 함께 만든 마당 첫 이야기입니다.'},
    music: {title:'이경주 · 인생에 재미가 붙었다', url:'https://www.youtube.com/watch?v=NjKU_TtXC8I', embed:'https://www.youtube-nocookie.com/embed/NjKU_TtXC8I?autoplay=1&playsinline=1', description:'실제 촬영 장면과 AI 장면을 엮은 이경주의 공식 뮤직비디오입니다.'}
  };
  const menuButton = document.querySelector('.nav-toggle');
  const menu = $('main-nav');
  function closeMenu() {
    menu.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded','false');
    menuButton.setAttribute('aria-label','메뉴 열기');
  }
  menuButton.addEventListener('click', () => {
    if(menu.classList.contains('is-open')) { closeMenu(); return; }
    menu.classList.add('is-open');
    menuButton.setAttribute('aria-expanded','true');
    menuButton.setAttribute('aria-label','메뉴 닫기');
  });
  menu.addEventListener('click',closeMenu);
  document.addEventListener('keydown',event => {if(event.key==='Escape' && menu.classList.contains('is-open')) {closeMenu();menuButton.focus();}});
  const movie = $('screen-motion');
  const still = $('screen-still');
  const phone = $('screen-phone');
  const range = $('film-scrub');
  const clock = $('film-clock');
  const motionButton = $('motion-toggle');
  const motionLabel = motionButton.querySelector('.motion-label');
  const motionGlyph = motionButton.querySelector('.motion-glyph');
  const shotButtons = [...document.querySelectorAll('.take')];
  const filmCaption = document.querySelector('.film-line');
  const synopsis = filmCaption.textContent;
  const locationLabel = $('screen-location');
  let stillIndex = 1;
  let shownPlace = shots[stillIndex].place;
  let wanted = 18.5;
  let seekVersion = 0;
  let isFilmView = false;
  let isScrubbing = false;
  let playRequested = false;
  function showSceneAt(time) {
    const shot = shots.find(s => time >= s.start && time < s.end);
    const place = shot?.place ?? (time >= 4 && time < 7.75 ? '야시장' : '');
    if (place === shownPlace) return;
    shownPlace = place;
    locationLabel.textContent = place ? place + ' · 서울' : '';
    locationLabel.parentElement.hidden = !place;
    filmCaption.textContent = shot?.caption ?? synopsis;
    shotButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(shots[i] === shot)));
  }
  function drawClock(time) {
    const n = Math.max(0,Math.min(36.45,time));
    range.value = String(n);
    range.setAttribute('aria-valuetext', Math.round(n*10)/10+'초');
    range.style.setProperty('--progress', String(n/36.45*100)+'%');
    clock.value = '00:'+String(Math.floor(n)).padStart(2,'0')+' / 00:36';
    showSceneAt(n);
  }
  function drawPlayButton(playing) {
    motionLabel.textContent=playing?'미리보기 멈추기':'무음 미리보기';
    motionGlyph.textContent=playing?'Ⅱ':'▶';
  }
  function stopPreview() {
    playRequested=false; movie.pause(); drawPlayButton(false);
  }
  function prepareMovie() {
    if(!movie.hasAttribute('src')) {
      movie.src='./media/seoul-preview.mp4';
      movie.load();
    }
  }
  function seekTo(time, play) {
    wanted=time; playRequested=play; isFilmView=true;
    const version=++seekVersion;
    prepareMovie();
    const apply=()=>{
      if(version!==seekVersion) return;
      const duration=Number.isFinite(movie.duration)?movie.duration:36.5;
      movie.currentTime=Math.min(wanted,Math.max(0,duration-.05));
      if(playRequested) movie.play().catch(()=>drawPlayButton(false));
    };
    if(movie.readyState>=1) apply(); else movie.addEventListener('loadedmetadata',apply,{once:true});
  }
  function selectShot(index) {
    stillIndex=index;
    const shot=shots[index];const file='./media/'+shot.image;
    stopPreview();seekVersion++;isFilmView=false;wanted=shot.time;
    movie.classList.remove('is-playing');phone.srcset=index===1?'./media/seoul-hero-mobile.webp':file;
    still.src=file;still.alt=shot.alt;
    drawClock(shot.time);
  }
  shotButtons.forEach((button,i)=>button.addEventListener('click',()=>selectShot(i)));
  $('shuttle').hidden=false;
  motionButton.addEventListener('click',()=>{
    if(!movie.paused || playRequested){stopPreview();return;}
    const time = wanted>=36.35?0:wanted;
    seekTo(time,true);
  });
  range.addEventListener('input',()=>{
    stopPreview();isScrubbing=true;
    const time=Number(range.value);drawClock(time);
    seekTo(time,false);
  });
  range.addEventListener('change',()=>{isScrubbing=false;});
  movie.addEventListener('seeked',()=>{if(isFilmView) movie.classList.add('is-playing');});
  movie.addEventListener('playing',()=>{if(isFilmView)movie.classList.add('is-playing');drawPlayButton(true);});
  movie.addEventListener('pause',()=>drawPlayButton(false));
  movie.addEventListener('timeupdate',()=>{
    if(isFilmView&&!movie.paused&&!isScrubbing) {
      wanted=movie.currentTime;drawClock(wanted);
    }
  });
  movie.removeAttribute('loop');
  movie.addEventListener('ended',()=>{wanted=36.45;drawClock(wanted);stopPreview();});
  movie.addEventListener('error',()=>{
    selectShot(stillIndex);$('shuttle').hidden=true;
  });
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)stopPreview();
  }).observe($('screen'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview();});
  const proofButtons=[...document.querySelectorAll('[data-proof]')];
  const art=$('mapo-art');
  const photo=$('mapo-image');
  const artAction=$('mapo-art-action');
  const proofCopy=document.querySelectorAll('[data-proof-copy]');
  const proofs={
    interview:{
      film:art.dataset.film, href:art.href, image:photo.getAttribute('src'), alt:photo.alt,
      label:art.getAttribute('aria-label'), action:artAction.lastElementChild.textContent
    },
    film:{
      film:'mapobada', href:films.mapobada.url, image:'./media/mapobada.webp',
      alt:'레몬과 무순 곁에 회를 돌려 담은 마포바다의 실제 접시',
      label:'마포바다 겨울 한 상 사진 릴스 재생', action:'사진 릴스 보기'
    },
    web:{
      href:'https://mapobada.com/', image:archive+'services/assets/mapobada-home-desktop-20261108.webp',
      alt:'제철담은 마포바다 공개 홈페이지의 첫 화면',
      label:'제철담은 마포바다 실제 홈페이지 열기', action:'실제 홈페이지 열기'
    }
  };
  function setProof(key) {
    const proof=proofs[key];
    art.classList.toggle('is-interview',key==='interview');
    art.classList.toggle('is-web',key==='web');
    if(proof.film) art.dataset.film=proof.film;
    else delete art.dataset.film;
    art.href=proof.href;
    art.setAttribute('aria-label',proof.label);
    photo.src=proof.image;
    photo.alt=proof.alt;
    artAction.firstElementChild.textContent=proof.film?'▶':'↗';
    artAction.lastElementChild.textContent=proof.action;
    proofCopy.forEach(panel=>{panel.hidden=panel.dataset.proofCopy!==key;});
    proofButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.proof===key)));
  }
  proofButtons.forEach(button=>button.addEventListener('click',()=>setProof(button.dataset.proof)));
  const proofHashes={'#case-mapobada':'interview','#case-mapobada-photo':'film','#case-mapobada-web':'web'};
  function restoreProof() {
    const selected=proofHashes[location.hash];
    if(selected) setProof(selected);
  }
  restoreProof();
  window.addEventListener('hashchange',restoreProof);
  const atlas=$('star-atlas');
  if(atlas){
    const openAtlas=()=>{if(location.hash==='#star-atlas')atlas.open=true;};
    openAtlas();window.addEventListener('hashchange',openAtlas);
    document.querySelectorAll('a[href="#star-atlas"]').forEach(link=>link.addEventListener('click',()=>{atlas.open=true;}));
  }
  const dialog=$('projection');const mount=$('projector');
  let opener=null;
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('a[data-film]');
    if(!trigger||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!dialog.showModal) return;
    const key=trigger.dataset.film;const film=films[key];if(!film)return;
    event.preventDefault();opener=trigger;stopPreview();
    $('projection-title').textContent=film.title;$('projection-note').textContent=film.description;
    const credits = $('credits-' + key);
    $('projection-credits').replaceChildren(...Array.from(credits?.children ?? [], row => row.cloneNode(true)));
    $('original').href=film.url;
    const next=$('projection-ask');
    next.href=film.nextHref || (key==='madang'?archive+'ham-media-archive/pages/colleagues.html#work-MADANG-EP01-V008-20261031':'./inquiry/?work='+key);
    next.textContent=film.nextLabel || (key==='madang'?'이 작품을 만든 동료 ↗':'이런 작업 문의 ↗');
    mount.classList.toggle('is-portrait',film.portrait===true);
    const player=document.createElement(film.embed?'iframe':'video');
    if(film.embed) {
      player.title=film.title;player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';player.allowFullscreen=true;player.src=film.embed;
    }else {
      player.controls=true;player.playsInline=true;player.preload='metadata';player.src=film.url;
    }
    mount.replaceChildren(player);dialog.showModal();document.body.classList.add('film-open');
    $('dismiss-film').focus();
    if(!film.embed) player.play().catch(()=>{});
  });
  $('dismiss-film').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog){
    const b=dialog.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();
  }});
  dialog.addEventListener('close',()=>{
    mount.replaceChildren();document.body.classList.remove('film-open');
    if(opener?.isConnected)opener.focus({preventScroll:true});
  });
})();
