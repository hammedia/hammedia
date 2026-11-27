const api = 'https://jhdcznxbebekgninpdnt.supabase.co/rest/v1/rpc/';
const publishableKey = 'sb_publishable_5bNIQB2iil31WejPIJhftQ_i0FgMr7k';
const requestKey = 'ham_shop_news_pending';
const form = document.querySelector('#application-form');
const status = document.querySelector('#application-status');
const message = document.querySelector('#submission-status');
const checkAgain = document.querySelector('#reload-status');
const button = document.querySelector('#submit');
const closed = document.querySelector('#closed');
const confirmation = document.querySelector('#confirmation');
const store = form.elements.store;
const news = form.elements.news;
const contact = form.elements.contact;
const fields = [store, news, contact];

let sending = false;
let pending = null;
let requestId = null;
try { requestId = sessionStorage.getItem(requestKey); } catch {}

async function rpc(operation, args) {
  const response = await fetch(api + operation, {
    method: 'POST',
    headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('접수 응답 오류');
  return response.json();
}

function showResult(result, focus = false) {
  const success = result.state === 'accepted' && /^[0-9a-f]{8}$/.test(result.receipt ?? '');
  const full = result.state === 'closed';
  if (success) {
    document.querySelector('#receipt').textContent = result.receipt;
    form.reset();
  }
  form.hidden = result.state !== 'open';
  closed.hidden = !full;
  confirmation.hidden = !success;
  checkAgain.hidden = result.state === 'open' || full || success;
  status.textContent = checkAgain.hidden ? '' : '접수 상태를 확인하지 못했어요. 잠시 후 다시 확인해 주세요.';
  if (focus && (full || success)) {
    (full ? document.querySelector('#closed-title') : document.querySelector('#confirmation-title')).focus();
  }
}

async function refreshStatus() {
  status.textContent = '접수 상태를 확인하고 있어요.';
  checkAgain.hidden = true;
  try {
    showResult(await rpc('ham_shop_news_status', { request_id: requestId }));
  } catch {
    showResult({ state: 'unavailable' });
  }
}

function normalizeContact(value) {
  if (/^(?:\+82[ -]?10|010)(?:[ -]?\d{4}){2}$/.test(value)) {
    return value.replace(/[ -]/g, '').replace(/^\+82/, '0');
  }
  const [local, domain, extra] = value.split('@');
  const emailLocal = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i;
  const emailDomain = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i;
  return local?.length <= 64 && extra === undefined && emailLocal.test(local) && emailDomain.test(domain ?? '')
    && !/\.(invalid|example|test|localhost)$/i.test(domain) ? `${local}@${domain.toLowerCase()}` : '';
}

function submittedValues() {
  let parsed;
  try { parsed = new URL(store.value.trim()); } catch {}
  const address = parsed?.href ?? '';
  const detailAddress = parsed && ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password
    && /\.[a-z][a-z0-9-]+\.?$/i.test(parsed.hostname)
    && !/\.(localhost|local|internal|test|invalid|example)\.?$/i.test(parsed.hostname)
    && !['naver.me', 'maps.app.goo.gl', 'goo.gl', 'kko.kakao.com', 'bit.ly', 't.co'].includes(parsed.hostname)
    && address.length <= 290;
  const newsText = news.value.trim();
  const reply = normalizeContact(contact.value.trim());

  store.setCustomValidity(detailAddress ? '' : address.length > 290
    ? '주소가 너무 길어요. 가게 홈페이지나 지도 상세 주소를 290자 이내로 적어 주세요.'
    : '가게를 바로 볼 수 있는 http:// 또는 https:// 주소를 적어 주세요.');
  news.setCustomValidity(newsText ? '' : '알리고 싶은 소식을 적어 주세요.');
  contact.setCustomValidity(reply ? '' : '이메일 주소 또는 010 휴대전화 번호를 적어 주세요.');
  return form.reportValidity() ? { shop_url: address, news: newsText, reply_to: reply, website: form.elements.website.value } : null;
}

function describe(text, error = false) {
  message.toggleAttribute('data-error', error);
  message.textContent = text;
}

for (const field of fields) {
  field.addEventListener('input', () => {
    field.setCustomValidity('');
    describe('');
  });
}
checkAgain.addEventListener('click', refreshStatus);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const values = pending ?? submittedValues();
  if (!values) return;
  sending = true;
  button.disabled = true;
  fields.forEach(field => { field.readOnly = true; });
  describe('접수하는 중이에요.');

  try {
    requestId ??= crypto.randomUUID();
    try { sessionStorage.setItem(requestKey, requestId); } catch {}
    pending = values;
    const result = await rpc('ham_shop_news_submit', { request_id: requestId, ...values });
    switch (result.state) {
      case 'accepted':
        if (!/^[0-9a-f]{8}$/.test(result.receipt ?? '')) throw new Error('접수번호 누락');
        showResult(result, true);
        break;
      case 'closed':
        showResult(result, true);
        break;
      case 'duplicate':
        describe('이 가게는 이미 신청했어요. 기존 신청이 필요하면 개인정보처리방침의 문의처로 연락해 주세요.', true);
        break;
      case 'request_conflict':
        describe('앞서 접수된 신청이 있어요. 아래 연락처 안내에서 문의하실 수 있어요.', true);
        await refreshStatus();
        break;
      case 'invalid':
        describe('가게 공개 주소와 소식, 연락처를 다시 확인해 주세요.', true);
        break;
      default:
        throw new Error('접수 상태 미확인');
    }
    pending = null;
    if (result.state === 'duplicate' || result.state === 'invalid') {
      requestId = null;
      try { sessionStorage.removeItem(requestKey); } catch {}
    }
  } catch {
    describe('응답을 받지 못했어요. 작성한 내용은 그대로 있습니다. 같은 신청의 접수 여부를 다시 확인할 수 있어요.', true);
  } finally {
    sending = false;
    button.disabled = false;
    button.textContent = pending ? '같은 신청 다시 확인하기' : '가게 소식 한 장 신청하기 →';
    fields.forEach(field => { field.readOnly = pending !== null; });
  }
});

refreshStatus();
