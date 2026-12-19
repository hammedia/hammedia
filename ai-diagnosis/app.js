const endpoint = 'https://jhdcznxbebekgninpdnt.supabase.co/functions/v1/shop-ai-diagnosis';
const providers = [
  ['openai', 'OpenAI 웹 검색', 'https://chatgpt.com/'],
  ['gemini', 'Gemini', 'https://gemini.google.com/'],
  ['perplexity', 'Perplexity', 'https://www.perplexity.ai/'],
  ['ieumcube', 'KT 이음큐브', 'https://eeumcube.daum.net/moai?w=ai'],
  ['adot', 'SKT 에이닷올', 'https://all.adot.ai/'],
];
const categories = {
  restaurant: ['맛집', '단체 회식 장소'],
  seafood: ['횟집 추천해 줘', '단체 모임 횟집'],
  cafe: ['카페 추천', '조용한 카페'],
  salon: ['미용실 추천', '커트 잘하는 미용실'],
  academy: ['학원 추천', '상담할 만한 학원'],
  shop: ['동네 가게 추천', '방문할 만한 가게'],
};
const form = document.querySelector('#diagnosis');
const submit = document.querySelector('#measure');
const businessField = document.querySelector('#business');
const customField = form.elements.customCategory;
const customSection = document.querySelector('#custom-category');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
const questions = document.querySelector('#questions');
const services = document.querySelector('#services');
const entry = new URLSearchParams(window.location.search);
const fromThreads = entry.get('from') === 'threads' ||
  (entry.get('from') === null && entry.get('utm_source') === 'threads');
const fromYoutubeChannelFirst = entry.get('from') === 'youtube' &&
  entry.get('utm_content') === 'channel_first';
if (fromThreads || fromYoutubeChannelFirst) {
  for (const link of document.querySelectorAll('[data-diagnosis-inquiry]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('from', fromThreads ? 'threads' : 'youtube');
    if (fromYoutubeChannelFirst) destination.searchParams.set('utm_content', 'channel_first');
    link.href = destination.href;
  }
}

if (entry.get('from') === 'ad' && entry.get('source') === 'ig-ad-hero-1216') {
  for (const link of document.querySelectorAll('[data-diagnosis-inquiry]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('source', 'ig-ad-hero-1216');
    destination.searchParams.set('from', 'ad');
    link.href = destination.href;
  }
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function customCategoryValue() {
  return customField.value.normalize('NFKC').trim().replace(/ +/g, ' ');
}

function isCustomCategory(value) {
  return /^[\p{L}\p{N}][\p{L}\p{N} .·-]{0,23}$/u.test(value) && /\p{L}/u.test(value);
}

function getQuestions() {
  const area = form.elements.area.value.normalize('NFKC').trim().replace(/ +/g, ' ') || '대흥역';
  const category = form.elements.category.value;
  if (category === 'custom') {
    const custom = customCategoryValue();
    return isCustomCategory(custom) ? [`${area} ${custom} 추천`, `${area} ${custom} 어디가 좋아요`] : [];
  }
  return categories[category].map(topic => `${area} ${topic}`);
}

function showQuestions() {
  const buttons = getQuestions().map(question => {
    const button = node('button', question + ' 복사');
    button.type = 'button';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(question);
        button.textContent = '복사했어요';
        setTimeout(() => { button.textContent = question + ' 복사'; }, 1600);
      } catch {
        window.prompt('아래 질문을 복사해 주세요.', question);
      }
    });
    return button;
  });
  if (buttons.length) {
    questions.replaceChildren(...buttons);
  } else {
    questions.replaceChildren(node('p', '업종을 입력하면 복사할 질문이 보여요.', 'small'));
  }
}

function safeLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* An incomplete source URL cannot be opened. */ }
  return null;
}

function normalizeName(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function isPossibleName(left, right) {
  return Math.min(left.length, right.length) >= 2 && (left.includes(right) || right.includes(left));
}

function renderReport(report, business, alias, area, confirmedNames = new Set()) {
  const queryResults = Array.isArray(report.results) ? report.results : [];
  const measuredProviders = new Set();
  const foundProviders = new Set();
  const ranked = [];
  const rows = document.querySelector('#result-rows');
  const requestedName = normalizeName(business);
  const knownNames = [requestedName, ...confirmedNames];
  if (alias) knownNames.push(normalizeName(alias));
  // The shop uses both names around Daeheung Station (mapobada.com).
  const mapobadaNames = ['제철담은마포바다', '마포바다'];
  if (mapobadaNames.includes(requestedName) && /^(?:대흥(?:역|동)?|(?:서울)?마포구?)$/u.test(normalizeName(area))) {
    knownNames.push(...mapobadaNames);
  }
  let needsReview = false;
  rows.replaceChildren();

  for (const [id, label] of providers.filter(([id]) => queryResults.some(answer => answer.provider === id))) {
    const provider = node('section', '', 'query-result');
    provider.append(node('h3', label + (id === 'openai' ? ' API' : '')));
    const answers = queryResults.filter(entry => entry.provider === id);
    for (const answer of answers) {
      const question = node('p');
      question.append(node('strong', answer.question || '질문'));
      provider.append(question);
      const refined = answer.retry === 'completed';
      const method = {
        completed: '첫 검색에서 가게를 찾지 못해 같은 질문의 지역과 업종을 구체화해 한 번 더 검색했어요. 아래는 보완 검색 결과예요.',
        failed: '첫 검색에서 가게를 찾지 못했고 보완 검색은 실패했어요. 추천 여부를 판단할 수 없어요.',
        time_limit: '시간이 부족해 첫 검색 결과만 보여 드려요.',
        limit: '검색 한도에 닿아 첫 검색 결과만 보여 드려요.',
        reservation_failed: '보완 검색을 시작하지 못해 첫 검색 결과만 보여 드려요.',
      }[answer.retry];
      if (method) provider.append(node('p', method, 'small'));
      if (typeof answer.retryQuery === 'string' && answer.retryQuery) {
        provider.append(node('p', '보완 검색 요청 문구 · ' + answer.retryQuery, 'small'));
      }
      if (answer.retry === 'failed') continue;
      if (answer.status !== 'ok' || !Array.isArray(answer.names)) {
        provider.append(node('p', '이번에는 답변을 확인하지 못했어요.', 'small'));
        continue;
      }
      if (!method) provider.append(node('p', '첫 검색 결과', 'small'));
      measuredProviders.add(id);
      const names = answer.names.filter(name => typeof name === 'string' && name.trim()).slice(0, 5);
      const normalized = names.map(normalizeName);
      const index = normalized.findIndex(name => name && knownNames.includes(name));
      const candidates = index < 0 ? normalized.map(name =>
        knownNames.some(known => isPossibleName(name, known))
      ) : [];
      const hasCandidate = candidates.includes(true);
      needsReview ||= hasCandidate;
      if (index >= 0) {
        foundProviders.add(id);
        ranked.push({ question: answer.question, position: index + 1, refined });
        const shownAs = normalized[index] === requestedName ? '' : '“' + names[index] + '”라는 이름으로 ';
        provider.append(node('p', shownAs + (index + 1) + '번째로 나왔어요.'));
      } else if (hasCandidate) {
        provider.append(node('p', '이름이 비슷한 추천이 있어요. 같은 가게인지 아래 목록과 출처에서 확인해 보세요.'));
      } else {
        provider.append(node('p', names.length ? '아래 추천 목록에 같은 이름이 없어요.' : '이번 답변에서 추천 가게를 확인하지 못했어요.'));
      }
      if (names.length) {
        const list = node('ul');
        for (const [position, name] of names.entries()) {
          const item = node('li');
          const label = (position + 1) + '. ' + name;
          if (position === index || candidates[position]) {
            item.append(node('strong', label));
          } else {
            item.textContent = label;
          }
          list.append(item);
        }
        provider.append(list);
      }
      const sources = (Array.isArray(answer.sources) ? answer.sources : []).slice(0, 4);
      for (const cited of [true, false]) {
        const links = sources.filter(source => Boolean(source?.cited) === cited).map(source => {
          if (!source || typeof source.url !== 'string') return null;
          const url = safeLink(source.url);
          if (!url) return null;
          const link = node('a', source.title || new URL(url).hostname);
          link.href = url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          return link;
        }).filter(Boolean);
        if (links.length) {
          const list = node('div', (refined ? '보완 검색' : '첫 검색') + (cited ? ' 인용 출처 ' : ' 참고 자료 '), 'small');
          links.forEach((link, index) => {
            if (index) list.append(' · ');
            list.append(link);
          });
          provider.append(list);
        }
      }
      if (index < 0 && names.length) {
        const confirm = node('details', '', 'custom-category');
        confirm.append(node('summary', '목록에 같은 가게가 있어요'));
        const choices = node('div', '', 'questions');
        for (const [position, name] of names.entries()) {
          if (!normalized[position]) continue;
          const choice = node('button', (position + 1) + '. ' + name);
          choice.type = 'button';
          choice.addEventListener('click', () => {
            confirmedNames.add(normalized[position]);
            renderReport(report, business, alias, area, confirmedNames);
          });
          choices.append(choice);
        }
        confirm.append(choices);
        provider.append(confirm);
      }
    }
    rows.append(provider);
  }

  const measured = measuredProviders.size;
  const found = foundProviders.size;
  document.querySelector('#result-next-step').hidden = measured === 0 || found > 0 || needsReview;
  const stamp = new Date(report.measuredAt);
  document.querySelector('#result-time').textContent = Number.isNaN(stamp.valueOf()) ? '이번 측정' :
    new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' }).format(stamp) + ' KST';
  const heading = document.querySelector('#result-title');
  heading.textContent = business;
  const highlight = document.querySelector('#result-highlight');
  const firstMatch = ranked.sort((left, right) => left.position - right.position)[0];
  highlight.hidden = !firstMatch && !needsReview;
  highlight.textContent = firstMatch ? `${firstMatch.question} · ${firstMatch.position}번째${firstMatch.refined ? ' (보완 검색)' : ''}` : '같은 가게인지 확인할 추천이 있어요.';
  document.querySelector('#result-count').textContent = measured ?
    `OpenAI 웹 검색에서 두 질문 중 ${queryResults.filter(answer => answer.status === 'ok').length}개의 답변을 확인했어요.` : '이번 검색에서 확인한 응답이 없어요.';
  document.querySelector('#ring-number').textContent = `${found}곳에 등장`;
  document.querySelector('#ring-total').textContent = `확인 ${measured}곳 중`;
  document.querySelector('#result-ring').style.setProperty('--portion', measured ? `${found / measured * 100}%` : '0%');
  document.querySelector('#result-ring').hidden = found === 0;
  result.hidden = false;
  heading.focus();
  result.scrollIntoView({ block: 'start' });
}

for (const [, label, url] of providers) {
  const link = node('a', (label === 'OpenAI 웹 검색' ? 'ChatGPT' : label) + ' ↗');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  services.append(link);
}
form.elements.area.addEventListener('input', showQuestions);
function syncCustomCategory(focusField = false) {
  const custom = form.elements.category.value === 'custom';
  customSection.hidden = !custom;
  customField.disabled = !custom;
  customField.required = custom;
  if (custom && focusField) customField.focus();
  showQuestions();
}
form.elements.category.addEventListener('change', () => syncCustomCategory(true));
customField.addEventListener('input', () => {
  customField.setCustomValidity('');
  showQuestions();
});
syncCustomCategory();
submit.disabled = false;

form.addEventListener('submit', async event => {
  event.preventDefault();
  const business = businessField.value.trim();
  const alias = document.querySelector('#businessAlias').value.trim();
  const area = form.elements.area.value.trim();
  if (!normalizeName(business) || !normalizeName(area)) {
    status.textContent = '가게 이름과 동네를 입력해 주세요.';
    return;
  }
  const category = form.elements.category.value;
  const payload = { area, category };
  if (fromThreads) payload.from = 'threads';
  if (fromYoutubeChannelFirst) payload.from = 'youtube-channel-first';
  if (category === 'custom') {
    const custom = customCategoryValue();
    if (!isCustomCategory(custom)) {
      customField.setCustomValidity('업종 이름을 한글이나 영문이 포함된 24자 이내로 적어 주세요.');
      customField.reportValidity();
      return;
    }
    payload.customCategory = custom;
  }
  submit.disabled = true;
  result.hidden = true;
  form.setAttribute('aria-busy', 'true');
  status.textContent = '가게 이름을 빼고 두 질문을 보내고 있어요.';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // The business name stays in the browser and is only used for comparison.
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(29000),
    });
    if (response.status === 429) {
      status.textContent = '자동 진단 이용 한도에 닿았어요. 아래에서 같은 질문을 바로 복사할 수 있어요.';
      return;
    }
    if (!response.ok) throw new Error('Diagnosis unavailable');
    const report = await response.json();
    status.textContent = '';
    renderReport(report, business, alias, area);
  } catch {
    status.textContent = '지금 자동 진단 응답을 받지 못했어요. 아래에서 같은 질문을 직접 물어볼 수 있어요.';
  } finally {
    if (result.hidden) document.querySelector('.self-check').open = true;
    form.removeAttribute('aria-busy');
    submit.disabled = false;
  }
});
