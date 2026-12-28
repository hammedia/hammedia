(() => {
  'use strict';
  const panel = document.getElementById('news');
  const $ = id => document.getElementById(id);
  const source = new URLSearchParams(location.search).get('from') === 'mapo-home'
    ? 'video-mapo-home-month' : 'video-shop-news-month';
  const quote = '/quote/?source=' + source + '#quote-form';
  const fields = ['news-name', 'news-text', 'news-rule'].map($);
  const preview = $('news-preview');
  const image = $('news-picture');
  const carry = $('carry-notice');
  const key = 'ham_notice_month_v1';
  let channel = 'home', closed = false, photoUrl = '';
  const channelName = {home:'홈페이지 상단', ig:'인스타 본문', blog:'블로그 방문 안내'};
  const inputs = () => fields.map(field => field.value.trim());
  const pending = () => inputs()[1] !== '';
  const clearDraft = () => {
    try { sessionStorage.removeItem(key); } catch {}
  };
  function draw() {
    const raw = inputs();
    const demo = !raw.some(Boolean) && !photoUrl;
    const [name, news, condition] = demo
      ? ['파도 식당','오늘 오후 5시부터 방어회를 준비해요.','12접시 한정 · 포장만 가능'] : raw;
    const store = name || '우리 가게';
    const title = name ? '[' + name + '] ' : '';
    const content = closed ? {
      home: [title + '마감 안내', '이 소식은 마감됐습니다.'],
      ig: ['[마감] ' + store + '에서 알려드려요.', '이 글에 안내한 내용은 마감됐어요. 찾아주셔서 고맙습니다.'],
      blog: [store + ' · 종료된 소식', '아래 안내는 마감되었습니다. 방문 전에 참고해 주세요.', '이전 안내', news, condition]
    } : {
      home: [title + news, condition],
      ig: [store + ' 소식', news, condition, '방문 전에 확인해 주세요.'],
      blog: [store + '에 오시기 전에', news, condition ? '방문 전 확인 · ' + condition : '']
    };
    panel.querySelectorAll('[data-channel]').forEach(b =>
      b.setAttribute('aria-pressed',String(channel === b.dataset.channel)));
    panel.querySelectorAll('[data-when]').forEach(b =>
      b.setAttribute('aria-pressed',String(closed === (b.dataset.when === 'closed'))));
    $('news-caption').textContent = (demo ? '가상 예시 · ' : '') + channelName[channel] +
      (closed ? ' · 마감한 뒤' : ' · 처음 알릴 때');
    preview.textContent = news ? content[channel].filter(Boolean).join('\n') : '알릴 소식을 한 줄 적어 주세요.';
    $('news-copy').disabled = !news || demo;
    image.hidden = !photoUrl || closed;
    $('news-feedback').textContent = !news ? '' : demo ? '내 소식을 입력하면 문장을 복사할 수 있어요.' :
      closed && channel === 'home' ? '이제 상단 공지를 내리거나 마감 안내로 바꿔 보세요.' : '';
    $('carry-label').hidden = !pending();
    if(!pending()) carry.checked = false;
    $('carry-error').hidden = true;
  }
  panel.querySelectorAll('[data-channel]').forEach(button => {
    button.onclick = () => { channel = button.dataset.channel; draw(); };
  });
  panel.querySelectorAll('[data-when]').forEach(button => {
    button.onclick = () => { closed = button.dataset.when === 'closed'; draw(); };
  });
  fields.forEach(field => field.addEventListener('input',() => {
    carry.checked = false;
    draw();
  }));
  function removePhoto(error='') {
    image.onerror = null;
    image.removeAttribute('src');
    if(photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = '';
    $('news-clear').hidden = true;
    $('news-file').value = '';
    $('file-error').textContent = error;
    draw();
  }
  $('news-clear').onclick = () => removePhoto();
  $('news-file').onchange = event => {
    const file = event.target.files[0];
    if(!file) return;
    removePhoto();
    if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10485760) {
      removePhoto('10MB 이하의 JPG, PNG, WebP 사진을 골라 주세요.');
      return;
    }
    photoUrl = URL.createObjectURL(file);
    image.onerror = () => removePhoto('사진을 읽지 못했어요. 다른 사진으로 시도해 주세요.');
    image.src = photoUrl;
    $('news-clear').hidden = false;
    closed = false;
    draw();
  };
  $('news-copy').onclick = async () => {
    const copy = preview.textContent;
    try {
      await navigator.clipboard.writeText(copy);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('news-feedback').textContent = '선택된 문장을 직접 복사해 주세요.';
      return;
    }
    $('news-feedback').textContent = '문장을 복사했어요. 올리기 전에 날짜와 조건을 확인하세요.';
    window.HAMPrivacy?.trackToolOutput?.('copy','txt');
  };
  const monthly = $('monthly');
  monthly.href = quote;
  monthly.addEventListener('click',event => {
    clearDraft();
    if(!carry.checked || !pending()) return;
    const [name, news, condition] = inputs();
    const text = [name ? '['+name+'] '+news : news, condition,
      '가게 소식을 매달 맡기고 싶습니다. 채널별 게시 횟수와 마감 안내를 포함한 견적을 부탁드립니다.'].filter(Boolean).join('\n');
    try {
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) throw Error('same tab required');
      sessionStorage.setItem(key,JSON.stringify({text,source,until:Date.now()+300000}));
    } catch {
      event.preventDefault();
      const box = $('carry-error');
      box.hidden = false;
      box.textContent = '이 탭에서 문의 문장을 가져갈 수 없어요. 아래 문장을 복사한 뒤 ';
      const link = document.createElement('a');
      link.href = quote;
      link.className = 'notice-link';
      link.textContent = '빈 문의 양식 열기 →';
      const draft = document.createElement('textarea');
      draft.readOnly = true;
      draft.setAttribute('aria-label','선택해서 복사할 문의 문장');
      draft.value = text;
      box.append(link,draft);
      draft.focus();
      draft.select();
    }
  });
  let offerTimer;
  function updateOffer() {
    clearTimeout(offerTimer);
    const remaining = Date.parse('2027-01-04T00:00:00+09:00') - Date.now();
    const expired = remaining <= 0;
    document.querySelectorAll('#promo-terms,#news .promo,#reel .promo').forEach(node => node.hidden = expired);
    if (!expired) offerTimer = setTimeout(updateOffer,Math.min(remaining,86400000));
  }
  document.querySelectorAll('#reel a').forEach(link=>link.addEventListener('click',()=>document.querySelector('#reel video').pause()));
  window.addEventListener('pageshow', () => { carry.checked = false; clearDraft(); updateOffer(); draw(); });
  document.addEventListener('visibilitychange',updateOffer);
  updateOffer();
  draw();
  panel.querySelector('.notice-grid').hidden = false;
})();
