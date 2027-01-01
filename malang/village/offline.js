(() => {
  'use strict';
  const panel = document.getElementById('offlinePanel');
  const button = document.getElementById('offlinePrepare');
  const hint = document.getElementById('offlineHint');
  const scope = new URL('./', location.href).href;
  const script = new URL('sw.js', scope).href;
  let busy = false;
  let revision = 0;
  function show(state, message) {
    panel.hidden = false;
    panel.dataset.state = state;
    button.hidden = state === 'ready' || state === 'unsupported';
    button.disabled = state === 'busy' || !navigator.onLine;
    button.textContent = state === 'busy' ? '놀이를 담는 중…' : '↓　인터넷 없이 놀기 준비';
    hint.textContent = message;
  }
  function status(worker, repair) {
    return new Promise((resolve, reject) => {
      const {port1, port2} = new MessageChannel();
      const timer = setTimeout(() => {port1.close(); reject(new Error('timeout'))}, repair ? 45000 : 5000);
      port1.onmessage = ({data}) => {
        clearTimeout(timer);
        port1.close();
        resolve(data?.ready === true);
      };
      worker.postMessage({type: repair ? 'MALANG_REPAIR' : 'MALANG_STATUS'}, [port2]);
    });
  }
  async function check(prepare = false) {
    if (busy) return;
    const id = ++revision;
    busy = prepare;
    if (prepare) show('busy', '이 화면에서 조금만 기다려 줘.');
    try {
      const sw = navigator.serviceWorker;
      if (!sw) return show('unsupported', '이 브라우저에서는 인터넷을 연결하고 놀아 줘.');
      let reg = await sw.getRegistration(scope);
      if (prepare && (!reg || reg.scope !== scope || reg.active?.scriptURL !== script)) {
        await sw.register(script, {scope, updateViaCache:'none'});
        let timer;
        try {
          reg = await Promise.race([sw.ready, new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('install timeout')), 45000);
          })]);
        } finally {clearTimeout(timer)}
      }
      const worker = reg?.scope === scope && reg.active?.scriptURL === script && reg.active;
      let ready = worker && await status(worker, false);
      if (worker && prepare && !ready) ready = await status(worker, true);
      if (id !== revision) return;
      if (ready) show('ready', '✓ 인터넷 없이 놀 준비 완료');
      else if (!navigator.onLine) show('missing', '인터넷이 될 때 다시 준비해 줘.');
      else if (prepare || worker) show('missing', '저장이 덜 됐어. 연결과 빈 공간을 확인하고 다시 눌러 줘.');
      else show('idle', '');
    } catch {
      if (id === revision) show('missing','준비를 확인하지 못했어. 인터넷을 연결하고 다시 시도해 줘.');
    } finally {if (id === revision) busy = false}
  }
  button.addEventListener('click', () => check(true));
  for (const event of ['online','offline','pageshow']) window.addEventListener(event, () => check());
  document.addEventListener('click', e => {
    if (navigator.onLine) return;
    const target = e.target.closest('#pair, a[href]');
    if (!target || (target.id !== 'pair' && !new URL(target.href).pathname.startsWith('/malang/bakery/'))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    alert(target.id === 'pair' ? '각자 폰으로 놀려면 인터넷이 필요해. 지금은 한 폰으로 번갈아 놀자!' : '이곳은 인터넷이 필요해. 지금은 말랑마을과 달빛 야시장에서 놀자!');
  }, true);
  check();
})();
