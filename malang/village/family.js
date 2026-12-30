/* Guardian recovery for Malang Village. Only the listed game keys are read. */
(function (w) {
  'use strict';
  const PREFIX = 'malang-family-v1:', META = PREFIX+'link', POINT = PREFIX+'restore-point', RAW = PREFIX+'damaged:', RAW_INDEX = PREFIX+'damaged-index';
  const KEYS = ['ham-malang-village-v2','ham-malang-arcade-room-v2','ham-malang-friends-v1',
    ...['claw','bell','tako','fruit'].flatMap(id=>['malang-fair-best-'+id,'malang-fair-last-'+id,'malang-fair-last-at-'+id])];
  const allowed = new Set(KEYS), enc = new TextEncoder(), dec = new TextDecoder('utf-8',{fatal:true});
  const CARD = 'MALANG-RECOVERY-1.', FORMAT = 'malang-family-card-v1';
  const MAX = 128*1024, aad = enc.encode('malang-family-snapshot-v1');
  const hex = bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  function b64(bytes) {
    let s=''; for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function un64(s) {
    if(typeof s!=='string'||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('invalid');
    const str=atob(s.replace(/-/g,'+').replace(/_/g,'/'));
    return Uint8Array.from(str,c=>c.charCodeAt(0));
  }
  function random(n){return w.crypto.getRandomValues(new Uint8Array(n))}
  function parseCode(s){
    s=String(s||'').trim();
    if(!s.startsWith(CARD))throw Error('card');
    const bytes=un64(s.slice(CARD.length));
    if(bytes.length!==32||CARD+b64(bytes)!==s)throw Error('card');
    return bytes;
  }
  const codeOf=bytes=>CARD+b64(bytes);
  async function derive(root){
    if(!w.crypto?.subtle)throw Error('crypto');
    const key=await w.crypto.subtle.importKey('raw',root,'HKDF',false,['deriveKey','deriveBits']);
    const params=label=>({name:'HKDF',hash:'SHA-256',salt:enc.encode('malang-family-v1'),info:enc.encode(label)});
    const aes=await w.crypto.subtle.deriveKey(params('encryption'),key,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const access=hex(new Uint8Array(await w.crypto.subtle.deriveBits(params('vault-access'),key,256)));
    return {aes,access};
  }
  const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const only=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
  const opt=(o,k,test)=>!Object.prototype.hasOwnProperty.call(o,k)||test(o[k]);
  const list=(x,max,test)=>Array.isArray(x)&&x.length<=max&&x.every(test);
  const lookKeys=['face','hat','apron','theme','table','sign','tool'];
  const look=x=>lookKeys.every(k=>opt(x,k,n=>int(n,0,2)));
  const bread=n=>int(n,0,12), tops=x=>Array.isArray(x)&&x.length===3&&x.every(n=>int(n,0,2));
  const loaf=x=>only(x,['id','tops'])&&bread(x.id)&&tops(x.tops);
  const hex12=x=>typeof x==='string'&&/^[0-9a-f]{12}$/.test(x);
  const token=x=>typeof x==='string'&&/^[0-9a-f]{48}$/.test(x);
  function gift(x){
    return only(x,[...lookKeys,'id','tops','code','style','before'])&&opt(x,'style',n=>int(n,0,6))&&opt(x,'before',v=>/^[012]{3}$/.test(v)&&typeof v==='string')&&look(x)&&bread(x.id)&&tops(x.tops)&&
      typeof x.code==='string'&&/^(?:\d{11}|\d{14}|\d{15})$/.test(x.code);
  }
  function draft(x){
    return only(x,['phase','knead','tops','score','id','reply','gift','time','guest','manual','heat','failure','previous'])&&
      opt(x,'guest',n=>int(n,0,5))&&opt(x,'manual',b=>typeof b==='boolean')&&
      opt(x,'heat',n=>int(n,0,5))&&opt(x,'failure',s=>['','빵이 탔어요','설익었어요'].includes(s))&&
      opt(x,'previous',n=>int(n,0,100))&&
      int(x.phase,0,3)&&typeof x.knead==='number'&&Number.isFinite(x.knead)&&x.knead>=0&&x.knead<=100&&
      list(x.tops,3,n=>int(n,0,2))&&int(x.score,1,3)&&bread(x.id)&&typeof x.reply==='boolean'&&
      opt(x,'gift',v=>v===null||gift(v))&&int(x.time,0,8640000000000000);
  }
  function village(x){
    return only(x,['v',...lookKeys,'coins','owned','unlocked','turn','next','last','ready','sound','buzz','music','drafts','history','style','styles','quest','parcel','delivered','difficulty','manual','served','lit','street','visitor'])&&
      opt(x,'manual',b=>typeof b==='boolean')&&opt(x,'served',n=>int(n,0,5))&&
      opt(x,'lit',n=>int(n,0,Number.MAX_SAFE_INTEGER))&&opt(x,'street',v=>list(v,5,loaf))&&
      opt(x,'visitor',n=>int(n,3,5))&&
      opt(x,'style',n=>int(n,0,6))&&opt(x,'styles',v=>list(v,6,n=>int(n,1,6)))&&
      ['quest','delivered'].every(k=>opt(x,k,n=>int(n,0,Number.MAX_SAFE_INTEGER)))&&
      opt(x,'difficulty',k=>['easy','normal','hard'].includes(k))&&
      opt(x,'parcel',v=>only(v,['id','tops','path'])&&bread(v.id)&&tops(v.tops)&&list(v.path,12,n=>int(n,0,24)))&&
      x.v===1&&look(x)&&opt(x,'coins',n=>int(n,0,Number.MAX_SAFE_INTEGER))&&
      opt(x,'turn',n=>int(n,0,Number.MAX_SAFE_INTEGER))&&
      ['owned','unlocked'].every(k=>opt(x,k,v=>list(v,13,bread)))&&
      opt(x,'next',v=>v===null||bread(v))&&opt(x,'last',v=>v===null||loaf(v))&&
      ['ready','sound','buzz','music'].every(k=>opt(x,k,v=>typeof v==='boolean'))&&
      opt(x,'history',v=>only(v,['best','recent'])&&opt(v,'best',n=>int(n,1,3))&&
        opt(v,'recent',r=>only(r,['id','tops','stars'])&&bread(r.id)&&tops(r.tops)&&int(r.stars,1,3)))&&
      opt(x,'drafts',v=>record(v)&&Object.keys(v).length<=256&&Object.entries(v).every(([k,d])=>
        /^(?:b\d{1,2}|r(?:\d{11}|\d{14}|\d{15}|gift)-\d{1,2})$/.test(k)&&draft(d)));
  }
  function room(x){
    return only(x,['toys','slots','wall','floor'])&&record(x.toys)&&
      Object.entries(x.toys).every(([k,n])=>/^(?:[0-9]|1[0-9]|2[0-6])$/.test(k)&&int(n,1,Number.MAX_SAFE_INTEGER))&&
      Array.isArray(x.slots)&&[5,6].includes(x.slots.length)&&x.slots.every(n=>int(n,-1,26))&&
      opt(x,'wall',n=>int(n,0,2))&&opt(x,'floor',n=>int(n,0,2));
  }
  function friends(x){
    return only(x,['v','id','friends','blocked','pending'])&&x.v===1&&hex12(x.id)&&
      list(x.friends,8,f=>only(f,['token','id'])&&token(f.token)&&hex12(f.id))&&
      list(x.blocked,32,hex12)&&opt(x,'pending',v=>list(v,3,p=>
        only(p,['token','at'])&&token(p.token)&&int(p.at,0,8640000000000000)));
  }
  function validRaw(k,raw) {
    if(!allowed.has(k)||typeof raw!=='string'||enc.encode(raw).length>90000)return false;
    try {
      if(k.startsWith('malang-fair-last-at-'))return /^\d{13}$/.test(raw);
      if(k.startsWith('malang-fair-best-')||k.startsWith('malang-fair-last-'))return /^\d{1,5}$/.test(raw)&&Number(raw)<=99999;
      const obj=JSON.parse(raw);
      if(k==='ham-malang-village-v2')return village(obj);
      if(k==='ham-malang-arcade-room-v2')return room(obj);
      if(k==='ham-malang-friends-v1')return friends(obj);
    } catch (_) {}
    return false;
  }
  function normalize(values, imported=false) {
    if(!values||typeof values!=='object'||Array.isArray(values))throw Error('data');
    const out={};
    for(const k of KEYS)if(Object.prototype.hasOwnProperty.call(values,k)){
      if(!validRaw(k,values[k]))throw Error('data');
      let v=values[k];
      if(imported&&k==='ham-malang-friends-v1'){
        const f=JSON.parse(v); f.pending=[]; v=JSON.stringify(f);
      }
      out[k]=v;
    }
    if(enc.encode(JSON.stringify(out)).length>MAX-1024)throw Error('size');
    return out;
  }
  function rawSnapshot(){
    const values={};
    for(const k of KEYS){const v=localStorage.getItem(k);if(v!==null)values[k]=v}
    return values;
  }
  function snapshot(){
    if(w.malangStorageReady===false)throw Error('migration');return normalize(rawSnapshot())}
  const canonical=values=>JSON.stringify(normalize(values,true));
  async function digest(values){
    return hex(new Uint8Array(await w.crypto.subtle.digest('SHA-256',enc.encode(canonical(values)))));
  }
  async function seal(values,aes){
    const iv=random(12), raw=enc.encode(canonical(values));
    const ct=await w.crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},aes,raw);
    const body=JSON.stringify({v:1,iv:b64(iv),ct:b64(new Uint8Array(ct))});
    if(enc.encode(body).length>MAX)throw Error('size');
    return body;
  }
  async function unseal(body,aes){
    if(typeof body!=='string'||enc.encode(body).length>MAX)throw Error('data');
    const env=JSON.parse(body), iv=un64(env.iv), ct=un64(env.ct);
    if(env.v!==1||iv.length!==12||ct.length<16)throw Error('data');
    const plain=await w.crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad},aes,ct);
    return normalize(JSON.parse(dec.decode(plain)));
  }
  function readMeta(){
    try {
      const m=JSON.parse(localStorage.getItem(META));
      if(!m)return null;
      parseCode(m.code);
      if(!Number.isSafeInteger(m.rev)||m.rev<0||!(m.hash===null||/^[0-9a-f]{64}$/.test(m.hash)))return null;
      return m;
    } catch(_){return null}
  }
  function writeMeta(m){localStorage.setItem(META,JSON.stringify(m));updateStatus()}
  function vault(){
    const v=w.MalangVault;
    return v&&typeof v.load==='function'&&typeof v.save==='function'?v:null;
  }
  let busy=false, queued=false, timer=0, conflict=null, box=null, message='', applying=false, stale=false, availability='unknown';
  function schedule(){
    if(applying)return;
    clearTimeout(timer);timer=setTimeout(()=>sync(),650);
  }
  // Observe only game writes. Storage events also cover other tabs.
  try {
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(this===localStorage&&stale&&allowed.has(String(k)))return;
      const result=set.call(this,k,v);
      if(this===localStorage&&allowed.has(String(k)))schedule();
      return result;
    };
  } catch(_){}
  w.addEventListener('storage',e=>{
    if(e.storageArea!==localStorage)return;
    if(e.key===POINT&&e.newValue){stale=true;clearTimeout(timer);open();return}
    if(allowed.has(e.key)||e.key===META)schedule();
  });
  function point(values){
    // Save the previous known game state before any replacement. Abort if quota prevents it.
    localStorage.setItem(POINT,JSON.stringify({at:Date.now(),values:normalize(values)}));
  }
  function damagedIndex(){
    try{const v=JSON.parse(localStorage.getItem(RAW_INDEX)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'&&/^\d+-[0-9a-f]{12}$/.test(x)):[]}catch(_){return []}
  }
  function backupDamaged(values){
    // Preserve only our allowlisted raw keys. A quota error aborts before game data changes.
    const id=Date.now()+'-'+hex(random(6));
    localStorage.setItem(RAW+id,JSON.stringify({at:Date.now(),values}));
    localStorage.setItem(RAW_INDEX,JSON.stringify([...damagedIndex(),id]));
    return id;
  }
  function replace(values){
    if(w.malangStorageReady===false)throw Error('migration');
    values=normalize(values);
    const before=rawSnapshot();
    let valid=true;
    try{normalize(before)}catch(_){valid=false}
    if(valid)point(before);
    else {
      const id=backupDamaged(before);
      localStorage.setItem(POINT,JSON.stringify({at:Date.now(),damaged:id}));
    }
    applying=true;
    try {
      for(const k of KEYS){
        if(Object.prototype.hasOwnProperty.call(values,k))localStorage.setItem(k,values[k]);
        else if(Object.prototype.hasOwnProperty.call(before,k))localStorage.removeItem(k);
      }
    } catch(e) {
      // Best effort rollback. The restore point is retained even if storage is full.
      for(const k of KEYS)try{
        if(Object.prototype.hasOwnProperty.call(before,k))localStorage.setItem(k,before[k]);
        else localStorage.removeItem(k);
      }catch(_){}
      throw e;
    } finally {applying=false}
  }
  function connectionText(){
    const m=readMeta();
    if(!vault()||availability==='offline')return '서버 연결이 안 돼요. 카드 파일로 보관하고 복원할 수 있어요.';
    if(availability==='unknown')return '서버 연결을 확인하고 있어요.';
    const when=m?.at?new Date(m.at).toLocaleString('ko-KR'):'아직 없음';
    return '자동 저장 연결됨 · 마지막 저장 확인 '+when;
  }
  function updateStatus(){
    if(!box?.open)return;
    const status=box.querySelector('.mf-status');if(status)status.textContent=message;
    const connection=box.querySelector('[data-mf-connection]');if(connection)connection.textContent=connectionText();
  }
  function announce(s){message=s;updateStatus()}
  function flagConflict(remote,values){conflict={remote,values};announce('다른 기기의 기록이 있어요. 어느 기록을 쓸지 골라 주세요.');if(box?.open)render();badge()}
  function badge(){
    let b=document.getElementById('malang-family-notice');
    if(!conflict){b?.remove();return}
    if(!b){b=document.createElement('button');b.id='malang-family-notice';b.className='mf-notice';b.type='button';b.textContent='보호자 · 다른 기기의 기록 확인';b.onclick=open;document.body.append(b)}
  }
  async function sync(){
    if(stale)return;
    if(busy){queued=true;return}
    if(!readMeta()||!vault()||conflict)return;
    busy=true;
    try {
      const work=async()=>{
        const m=readMeta(), v=vault(); if(!m||!v)return;
        const {aes,access}=await derive(parseCode(m.code));
        const local=snapshot(), hash=await digest(local);
        const remote=await v.load(access);availability='online';
        if(remote){
          if(!Number.isSafeInteger(remote.rev)||remote.rev<1)throw Error('remote');
          const values=await unseal(remote.body,aes), rh=await digest(values);
          if(rh===hash){writeMeta({...m,rev:remote.rev,hash,at:Date.now()});return}
          if(remote.rev!==m.rev||m.hash===null||rh!==m.hash){flagConflict(remote,values);return}
        } else if(m.rev!==0){flagConflict(null,{});return}
        if(hash===m.hash&&remote)return;
        const body=await seal(local,aes);
        if(stale||await digest(snapshot())!==hash){queued=true;return}
        const result=await v.save(access,remote?remote.rev:0,body);
        if(readMeta()?.code!==m.code)return;
        if(!Number.isSafeInteger(result.rev)||result.rev<1)throw Error('remote');
        writeMeta({...m,rev:result.rev,hash,at:Date.now()});
        if(await digest(snapshot())!==hash)queued=true;
      };
      if(navigator.locks?.request)await navigator.locks.request('malang-family-sync',work); else await work();
    } catch(e) {
      if(e?.message==='conflict') {queued=true}
      else if(e?.message==='data'||e?.message==='size')announce('이 기기의 기록을 읽을 수 없어요. 복원 카드를 사용하면 원문을 따로 보관해요.');
      else {availability='offline';announce('지금은 자동 저장을 확인할 수 없어요. 기기 기록은 그대로 있어요.')}
    } finally {busy=false;if(queued){queued=false;setTimeout(sync,300)}}
  }
  function preview(values){
    let s={};try{s=JSON.parse(values['ham-malang-village-v2']||'{}')}catch(_){}
    let room={};try{room=JSON.parse(values['ham-malang-arcade-room-v2']||'{}')}catch(_){}
    return '빵 굽기 '+(Number.isSafeInteger(s.turn)?s.turn:0)+'회 · 코인 '+(Number.isSafeInteger(s.coins)?s.coins:0)+'개 · 뽑은 인형 '+Object.values(room.toys||{}).reduce((a,n)=>a+(Number.isSafeInteger(n)&&n>0?n:0),0)+'개';
  }
  async function chooseRemote(useRemote){
    if(busy||!conflict)return;
    busy=true;
    try {
      const m=readMeta(), v=vault(); if(!m||!v)throw Error('offline');
      const {aes,access}=await derive(parseCode(m.code));
      const latest=await v.load(access);
      if((latest?.rev||0)!==(conflict.remote?.rev||0)){
        conflict=latest?{remote:latest,values:await unseal(latest.body,aes)}:{remote:null,values:{}};
        announce('기록이 또 바뀌었어요. 새 기록을 확인해 주세요.');if(box?.open)render();return;
      }
      if(useRemote){
        if(!latest)throw Error('missing');
        replace(await unseal(latest.body,aes));
        const hash=await digest(snapshot());
        writeMeta({...m,rev:latest.rev,hash,at:Date.now()});
        conflict=null;badge(); close(); w.location.reload(); return;
      }
      const local=snapshot(), hash=await digest(local);
      const result=await v.save(access,latest?latest.rev:0,await seal(local,aes));
      writeMeta({...m,rev:result.rev,hash,at:Date.now()});
      conflict=null;badge();announce('이 기기의 기록을 저장했어요.');if(box?.open)render();
    } catch(e){announce(e?.message==='conflict'?'기록이 또 바뀌었어요. 다시 확인해 주세요.':'선택을 마치지 못했어요. 기기 기록은 그대로예요.');if(e?.message==='conflict'){conflict=null;setTimeout(sync,300)}}
    finally{busy=false}
  }
  function download(name,content){
    const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  async function exportCard(){
    const m=readMeta();if(!m)return;
    const {aes}=await derive(parseCode(m.code));
    const body=await seal(snapshot(),aes);
    download('말랑마을-비밀복원카드.malang',JSON.stringify({format:FORMAT,code:m.code,body}));
    announce('비밀 복원 카드 파일을 안전한 곳에 보관해 주세요.');
  }
  async function connect(){
    if(readMeta())return;
    const code=codeOf(random(32));
    await derive(parseCode(code)); snapshot();
    writeMeta({code,rev:0,hash:null});
    announce('보호자 연결을 만들었어요. 비밀 복원 카드를 꼭 보관해 주세요.');
    await sync(); render();
  }
  let staged=null;
  async function stageRecovery(code,body){
    const {aes,access}=await derive(parseCode(code));
    let remote=null, values=null;
    if(vault()){
      try{remote=await vault().load(access)}catch(_){if(!body)throw Error('offline');remote=null}
      if(remote)values=await unseal(remote.body,aes);
    }
    if(!values&&body)values=await unseal(body,aes);
    if(!values)throw Error('offline');
    staged={code,values,rev:remote?.rev||0,remote:!!remote};
    announce('복원할 기록을 확인해 주세요.');
  }
  async function applyStaged(){
    if(!staged)return;
    const s=staged;
    // A restore point is required even on the first recovery on a new device.
    replace(s.values);
    const hash=await digest(snapshot());
    writeMeta({code:s.code,rev:s.rev,hash:s.remote?hash:null});
    staged=null;conflict=null;badge();close();w.location.reload();
  }
  async function unlink(removeServer){
    const m=readMeta();if(!m)return;
    if(removeServer){
      const v=vault();if(!v||typeof v.remove!=='function')throw Error('offline');
      const {access}=await derive(parseCode(m.code)), r=await v.load(access);
      if(r&&r.rev!==m.rev)throw Error('conflict');
      if(r)await v.remove(access,m.rev);
    }
    // Keep the game and restore point. Only the connection is cleared.
    localStorage.removeItem(META);conflict=null;badge();
    announce(removeServer?'서버 기록을 지우고 연결을 끊었어요. 이 기기 기록은 남아 있어요.':'이 기기의 보호자 연결을 끊었어요. 게임 기록은 남아 있어요.');if(box?.open)render();
  }
  function ensureBox(){
    if(box)return;
    box=document.createElement('dialog');box.className='mf-dialog';box.setAttribute('aria-label','보호자 연결과 복원');
    document.body.append(box);
    box.addEventListener('close',()=>{staged=null;if(stale)setTimeout(open,0)});
    box.addEventListener('cancel',e=>{if(stale)e.preventDefault()});
  }
  function close(){if(stale)return;if(box?.open)box.close();staged=null}
  function action(fn){return async()=>{
    try{await fn()}catch(e){
      announce(e?.name==='QuotaExceededError'?'기기 저장 공간이 부족해요. 원래 기록은 그대로 두었어요. 공간을 확보한 뒤 다시 시도해 주세요.':e?.message==='crypto'?'이 기기에서는 보안 연결을 사용할 수 없어요. HTTPS로 열어 주세요.':
        e?.message==='offline'?'서버 기록을 읽을 수 없어요. 보관한 복원 카드 파일을 사용해 주세요.':
        e?.message==='conflict'?'다른 기기에서 기록이 바뀌었어요. 다시 확인해 주세요.':
        '작업을 마치지 못했어요. 카드와 기기 기록을 다시 확인해 주세요.');
    }
  }}
  function bind(id,fn){const el=box.querySelector('[data-mf="'+id+'"]');if(el)el.onclick=action(fn)}
  function render(){
    if(!box)return;
    const m=readMeta();
    const button=(id,label,cls='')=>'<button type="button" data-mf="'+id+'" class="'+cls+'">'+label+'</button>';
    let html='<div class="mf-head"><div><small>말랑마을 · 보호자 전용</small><h2>보호자 연결과 복원</h2></div>'+button('close','닫기','mf-quiet')+'</div>';
    if(stale){
      html='<div class="mf-head"><div><small>말랑마을 · 보호자 전용</small><h2>다른 창에서 기록을 복원했어요</h2></div></div><p>이 창은 이전 기록을 열고 있어요. 새 기록을 불러오려면 창을 새로고침해 주세요.</p>'+button('reload','새 기록 열기');
    } else if(conflict){
      html+='<p>두 기기의 기록이 달라요. 선택하기 전에는 어느 쪽도 덮어쓰지 않아요.</p><p class="mf-card"><b>이 기기</b><br><span data-preview="local"></span></p><p class="mf-card"><b>서버 기록</b><br><span data-preview="remote"></span></p>'+
        button('local','이 기기 기록으로 저장')+(conflict.remote?button('remote','서버 기록으로 복원','mf-secondary'):'')+button('later','나중에 고르기','mf-quiet');
    } else if(staged){
      html+='<p>이 기록을 이 기기에 복원할까요? 지금 기록은 복원점에 먼저 보관해요.</p><p class="mf-card" data-preview="staged"></p>'+
        button('apply','이 기록으로 복원')+button('cancel','취소','mf-quiet');
    } else {
      html+='<p>이름이나 이메일 없이 보호자가 한 번 연결해요. 비밀 복원 카드를 가진 사람은 기록을 열 수 있어요. 친구에게 보내지 말고 보호자만 보관해 주세요.</p>';
      if(m){
        html+='<p class="mf-card" data-mf-connection></p>'+
          button('file','비밀 복원 카드 파일 보관')+button('copy','비밀 복원 코드 복사','mf-secondary')+
          (typeof w.giftQR==='function'?button('qr','비밀 코드 QR 보기','mf-secondary')+'<div class="mf-qr" hidden></div>':'')+
          button('sync','지금 저장 확인','mf-quiet')+button('unlink','이 기기 연결 끊기','mf-quiet')+
          (typeof vault()?.remove==='function'?button('remove','서버 기록 지우기','mf-quiet'):'');
      } else html+=button('connect','보호자 연결 만들기');
      html+='<details class="mf-more"><summary>새 기기에서 복원하기</summary><p>보관한 비밀 카드 파일을 고르거나 비밀 코드를 붙여넣어 주세요. 친구 초대 링크는 사용할 수 없어요.</p><label>복원 카드 파일<input type="file" accept=".malang,application/json" data-mf="upload"></label><label>비밀 복원 코드<textarea data-mf="code" rows="2" autocomplete="off" spellcheck="false" placeholder="MALANG-RECOVERY-1. 로 시작"></textarea></label>'+
        button('recover','코드로 기록 찾기','mf-secondary')+'</details>';
      try{
        const p=JSON.parse(localStorage.getItem(POINT)||'null');
        if(p?.values)html+=button('undo','이전 기기 기록으로 되돌리기','mf-quiet');
        const damaged=damagedIndex();
        if(damaged.length){
          html+='<p class="mf-card">읽을 수 없던 원문을 이 기기에 따로 보관했어요. 파일에는 비밀 기록이 있을 수 있어요.</p><label>보관 원문 선택<select data-mf="raw-select"></select></label>'+button('raw-file','선택한 원문 파일 보관','mf-quiet');
        }
      }catch(_){}
    }
    html+='<p class="mf-status" role="status"></p>';
    box.innerHTML=html;
    updateStatus();
    if(!stale&&conflict){
      box.querySelector('[data-preview="local"]').textContent=preview(snapshot());
      box.querySelector('[data-preview="remote"]').textContent=conflict.remote?preview(conflict.values):'서버에 기록이 없어요.';
    }
    if(staged)box.querySelector('[data-preview="staged"]').textContent=preview(staged.values);
    const rawSelect=box.querySelector('[data-mf="raw-select"]');
    if(rawSelect)for(const id of damagedIndex().reverse()){
      const o=document.createElement('option');o.value=id;
      o.textContent=new Date(Number(id.split('-')[0])).toLocaleString('ko-KR');rawSelect.append(o);
    }
    bind('raw-file',()=>{
      const id=box.querySelector('[data-mf="raw-select"]').value;
      if(!damagedIndex().includes(id))throw Error('data');
      const raw=localStorage.getItem(RAW+id);if(!raw)throw Error('data');
      download('말랑마을-비공개-원문백업.json',raw);
      announce('원문 파일을 보관했어요. 보호자만 열어 주세요.');
    });
    bind('reload',()=>w.location.reload());
    bind('close',close);bind('later',close);bind('cancel',()=>{staged=null;message='';render()});
    bind('connect',connect);bind('file',exportCard);bind('sync',async()=>{
      await sync();
      if(!conflict)announce(availability==='online'?'저장 상태를 확인했어요.':'서버 연결이 안 돼요. 카드 파일로 보관해 주세요.');
    });
    bind('copy',async()=>{const code=readMeta().code;if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(code);announce('비밀 코드를 복사했어요. 보호자만 보관해 주세요.')});
    bind('qr',()=>{const el=box.querySelector('.mf-qr');if(!el)return;el.hidden=!el.hidden;if(!el.hidden){el.innerHTML=w.giftQR(readMeta().code);el.querySelector('svg')?.setAttribute('aria-label','비밀 복원 코드 QR')}});
    bind('recover',async()=>{await stageRecovery(box.querySelector('[data-mf="code"]').value);render()});
    const upload=box.querySelector('[data-mf="upload"]');
    if(upload)upload.onchange=action(async()=>{
      const f=upload.files[0];if(!f||f.size>MAX+1024)throw Error('file');
      const card=JSON.parse(await f.text());if(card.format!==FORMAT||typeof card.body!=='string')throw Error('file');
      await stageRecovery(card.code,card.body);render();
    });
    bind('apply',applyStaged);
    bind('local',()=>chooseRemote(false));bind('remote',()=>{
      // The selected server state replaces only the listed keys and retains a restore point.
      if(w.confirm('서버 기록으로 복원할까요? 이 기기의 현재 기록은 복원점에 보관해요.'))return chooseRemote(true);
    });
    bind('unlink',()=>{if(w.confirm('이 기기의 보호자 연결만 끊을까요? 비밀 카드를 먼저 보관해 주세요.'))return unlink(false)});
    bind('remove',()=>{if(w.confirm('서버의 암호화된 기록을 지울까요? 이 기기의 게임 기록은 남아요.'))return unlink(true)});
    bind('undo',()=>{if(!w.confirm('복원점의 기록으로 되돌릴까요? 현재 기록도 새 복원점으로 남겨요.'))return;
      const p=JSON.parse(localStorage.getItem(POINT));replace(p.values);
      // Prevent an undo from silently overwriting the server.
      conflict=null;const m=readMeta();if(m)writeMeta({...m,hash:null});
      close();w.location.reload();
    });
  }
  function open(){ensureBox();message='';render();if(!box.open)box.showModal()}
  w.MalangFamily={open, sync};
  w.addEventListener('pagehide',()=>{clearTimeout(timer);sync()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);sync()}else schedule()});
  w.addEventListener('pageshow',schedule);
  setInterval(()=>{if(!document.hidden)schedule()},60000);
  schedule();
})(window);
