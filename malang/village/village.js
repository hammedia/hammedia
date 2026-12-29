'use strict';
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('#dialog'), A=window.VArt;
// Older cached pages do not have the credit elements or the credit script.
const legacyCreditMarkup=!$('#brandSubtitle');
const subtitle=$('#brandSubtitle')||$('.brand small')||document.createElement('small');
subtitle.id='brandSubtitle';
if(!subtitle.isConnected)($('.brand span:last-child')||$('.brand')||app.parentElement||document.body).append(subtitle);
if(!$('#creditName')){
  const details=document.createElement('details'),summary=document.createElement('summary');
  details.className='maker-credit';
  const star=document.createElement('span'),name=document.createElement('span'),idea=document.createElement('p');
  star.className='credit-star';star.setAttribute('aria-hidden','true');star.textContent='✦';
  name.id='creditName';idea.id='creditIdea';
  idea.textContent='내 제빵사부터 꾸미고, 빵을 팔아 새 재료를 사는 아이디어를 더했어요.';
  summary.append(star,name);details.append(summary,idea);app.insertAdjacentElement('afterend',details);
}
let footer=$('footer');
if(!footer){footer=document.createElement('footer');(app.parentElement||document.body).append(footer)}
for(const [id,route,label] of [['bakeryLink','bakery','빵집 · 친구 편지'],['marketLink','market','달빛 야시장']]){
  const el=document.getElementById(id)||footer.querySelector('a[href$="#'+route+'"]')||document.createElement('a');
  el.id=id;
  if(!el.isConnected){el.href='/malang/bakery/#'+route;el.textContent=label;footer.append(el)}
}
if(legacyCreditMarkup){
  const style=document.createElement('style');
  style.textContent='.brand small.named-credit{font-size:12px;letter-spacing:-.02em;color:#884b38;line-height:1.25}.maker-credit{width:fit-content;max-width:100%;margin:15px auto 0;color:#77513b;font-size:13px}.maker-credit summary{display:flex;align-items:center;gap:6px;cursor:pointer;list-style:none;border:1px solid #e5c39f;border-radius:20px;padding:6px 10px;background:#fff7e5;font-weight:700}.maker-credit summary::after{content:"⌄"}.maker-credit[open] summary::after{content:"⌃"}.maker-credit p{padding:8px 10px 2px;line-height:1.5}.credit-star{color:#a76b28}';
  document.head.append(style);
}
const fallbackCredit={read:async()=>null,suffix:(_credit,route='')=>route?'#'+route:''};
let creditTools=window.MalangCredit||fallbackCredit;
const creditScriptBase=document.currentScript?.src||location.href;
const creditToolsReady=window.MalangCredit?Promise.resolve(creditTools):new Promise(resolve=>{
  const script=document.createElement('script');
  const finish=()=>{clearTimeout(timer);creditTools=window.MalangCredit||fallbackCredit;resolve(creditTools)};
  const timer=setTimeout(finish,5000);
  script.onload=finish;script.onerror=finish;
  try{
    script.src=new URL('./credit.js?v=3',creditScriptBase).href;
    document.head.append(script);
  }catch{finish()}
});
let credit=null,creditVersion=0,creditReady;
function showCredit(){
  $('#brandSubtitle').textContent=credit?'기획 참여 '+credit.name:'MOONLIGHT BAKERY';
  $('#brandSubtitle').classList.toggle('named-credit',!!credit);
  $('#creditName').textContent=credit?'어떤 아이디어를 냈을까?':'기획 참여 · 어린이 기획자';
  if($('#newFair'))$('#newFair').href='./fair.html?play=6'+creditTools.suffix(credit);
  $('#bakeryLink').href='/malang/bakery/'+(credit?'?play=6':'')+creditTools.suffix(credit,'bakery');
  $('#marketLink').href='/malang/bakery/'+(credit?'?play=6':'')+creditTools.suffix(credit,'market');
}
function refreshCredit(){
  const version=++creditVersion,hash=location.hash;
  credit=null;showCredit();
  creditReady=creditToolsReady.then(tools=>tools.read(hash)).then(next=>{
    if(version===creditVersion&&hash===location.hash){credit=next;showCredit()}
  });
}
refreshCredit();
window.addEventListener('hashchange',refreshCredit);
for(const id of ['#bakeryLink','#marketLink'])$(id).addEventListener('click',async e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const el=e.currentTarget;await creditReady;location.assign(el.href);
});
// A returning browser can mix a cached four-recipe art file with the new script.
if(!A?.recipes){
  const next=new URL(location.href);
  if(!next.searchParams.has('refresh4')){next.searchParams.set('refresh4','1');location.replace(next.href)}
  app.textContent='새 빵을 준비 중이야. 잠시 후 다시 열어 줘.';
}
if(A?.recipes){
const recipes=A.recipes, breads=recipes.map(r=>r.name), ingredients=recipes.map(r=>r.ingredient), prices=recipes.map(r=>r.price);
const labels={face:['토끼','곰','고양이'],hat:['제빵사 모자','딸기 베레모','별 고깔'],apron:['산호','민트','보라'],theme:['크림 밤','딸기 밤','민트 밤'],table:['나무','딸기','민트'],sign:['달','하트','별'],tool:['나무 도구','딸기 도구','민트 도구']};
const keys=Object.keys(labels), defaults=()=>({v:1,face:0,hat:0,apron:0,theme:0,table:0,sign:0,tool:0,coins:0,owned:[0],unlocked:[0],turn:0,next:null,last:null,ready:false,sound:true,buzz:true,music:true});
const storageKey='ham-malang-village-v2'; let state=defaults(), persistent=true, storedRaw=null;
try{
  if(window.malangStorageReady!==true)throw Error('migration');
  storedRaw=localStorage.getItem(storageKey);
  if(storedRaw!==null){
    const o=JSON.parse(storedRaw);
    if(!o||o.v!==1)throw Error('unknown save');
    for(const k of ['coins','turn']){
      if(typeof o[k]==='string'&&/^\d+$/.test(o[k]))o[k]=Number(o[k]);
      if(o[k]!==undefined&&(!Number.isSafeInteger(o[k])||o[k]<0))throw Error('damaged');
    }
    if(o.unlocked!==undefined&&(!Array.isArray(o.unlocked)||!o.unlocked.every(n=>Number.isInteger(n)&&n>=0&&n<breads.length)))throw Error('newer recipes');
    state={...state,...o};
    for(const k of keys)if(!Number.isInteger(state[k])||state[k]<0||state[k]>2)state[k]=0;
    state.unlocked=Array.isArray(state.unlocked)?[...new Set([0,...state.unlocked.filter(n=>Number.isInteger(n)&&n>=0&&n<breads.length)])]:[0];
    state.owned=Array.isArray(state.owned)?state.owned:[0];
    state.coins=Number.isSafeInteger(state.coins)&&state.coins>=0?state.coins:0;
    state.turn=Number.isSafeInteger(state.turn)&&state.turn>=0?state.turn:0;
  }
}catch{persistent=false}
function save(){
  if(!persistent){saveWarning();return false}
  try{
    // Another tab may have advanced the same save. Never overwrite its work.
    if(localStorage.getItem(storageKey)!==storedRaw){persistent=false;queueMicrotask(saveConflict);return false}
    const raw=JSON.stringify(state);localStorage.setItem(storageKey,raw);
    if(localStorage.getItem(storageKey)!==raw)throw Error('save failed');
    storedRaw=raw;return true;
  }catch{persistent=false;saveWarning();return false}
}
function saveWarning(){
 let warning=document.getElementById('saveWarning');
 if(!warning){warning=document.createElement('p');warning.id='saveWarning';warning.className='save-warning';warning.setAttribute('role','status');document.body.append(warning)}
 warning.textContent='저장하지 못했어요. 이 창을 닫으면 지금 진행한 내용이 남지 않을 수 있어요.';
}
let conflictShown=false;
function saveConflict(){
 if(conflictShown)return;conflictShown=true;persistent=false;stop();
 modal('<h2>다른 창의 기록이 바뀌었어요</h2><p>새 기록을 지키려고 여기서 잠깐 멈췄어요. 새로 열면 저장된 기록으로 돌아가요.</p><button class="primary" id="reloadSave">저장된 기록 다시 열기</button>');
 $('#reloadSave').onclick=()=>location.reload();
}
function checkStored(){
 try{if(localStorage.getItem(storageKey)!==storedRaw)saveConflict()}catch{persistent=false;saveWarning()}
}
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)checkStored()});
window.addEventListener('pageshow',e=>{if(e.persisted)checkStored()});
dlg.addEventListener('cancel',e=>{if(conflictShown)e.preventDefault()});
// Give collectors of the original four a new recipe immediately, including on return.
function unlockCollectionGift(){
  if([0,1,2,3].every(i=>state.unlocked.includes(i))&&!state.unlocked.includes(4)){
    state.unlocked.push(4);save();return true;
  }
  return false;
}
if(state.parcel&&(!Number.isInteger(state.parcel.id)||!recipes[state.parcel.id]||!Array.isArray(state.parcel.path)))delete state.parcel;
if(!Number.isInteger(state.style)||state.style<0||state.style>6)delete state.style;
if(unlockCollectionGift()&&state.next==null){state.next=4;save()}

const sounds={};let music=null,activated=false,background=document.hidden;
function syncMusic(){if(!music)return;if(background||document.hidden||!state.music||!activated){music.pause();return}music.play().catch(()=>{})}
function activate(){activated=true;if(!music){music=new Audio('./audio/bgm.mp3');music.loop=true;music.volume=.22}syncMusic()}
for(const event of ['pointerdown','keydown'])document.addEventListener(event,activate,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{background=document.hidden;syncMusic();if(background)for(const a of Object.values(sounds))a.pause()});
window.addEventListener('pagehide',()=>{background=true;syncMusic();for(const a of Object.values(sounds))a.pause()});window.addEventListener('pageshow',()=>{background=document.hidden;syncMusic()});
function fx(k){if(state.buzz&&['dough','oven','stamp'].includes(k)){try{navigator.vibrate?.(k==='oven'?[15,25,20]:15)}catch{}}if(!state.sound)return;try{if(!sounds[k]){sounds[k]=new Audio('./audio/'+k+'.mp3');sounds[k].volume=.65}const a=sounds[k];a.currentTime=0;a.volume=.65;a.play().catch(()=>{})}catch{}}
const art=(s,c='')=>'<div class="'+c+'">'+s+'</div>';
// A sale packs one parcel. The route and the coin award share the shop save.
const themes=[
 ['기본',0,'#fff3ce','#da9868','✧'],['벚꽃 소풍',5,'#ffb1c9','#ffebd5','✿'],
 ['바다 유리',8,'#69dacd','#b2f4fa','❉'],['보랏빛 꿈',12,'#b79af2','#faf2c2','☾'],
 ['레몬 정원',16,'#ffc844','#cbef8e','❀'],['오로라',24,'#86ebe4','#fda9ed','✦'],
 ['별의 궁전',32,'#fdc65c','#fff2ae','♛']
];
const jobs=['손님에게 빵 팔기','빵 배달하기','상점에서 등불 달기','별 셋으로 빵 팔기'];
const levels=['easy','normal','hard'];
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const step=()=>count(state.quest)%jobs.length;
function advance(event){
 if(step()!==event)return;
 state.quest=count(state.quest)+1;
 if(step()===0)state.coins+=5;
}
function mission(){
 return '<button class="mission" id="mission">☆ '+(Math.floor(count(state.quest)/4)+1)+'장 · '+(step()+1)+'/4　'+jobs[step()]+' ›</button>';
}
function journal(){
 modal('<p class="eyebrow">별빛 퀘스트 · '+(Math.floor(count(state.quest)/4)+1)+'장</p><h2>마을에 별을 밝혀요</h2>'+
 jobs.map((n,i)=>'<p class="task '+(i===step()?'current':'')+'">'+(i<step()?'✓ ':i===step()?'▶ ':'○ ')+n+'</p>').join('')+
 '<p>한 장을 마칠 때마다 보너스 5코인!<br>배달 '+count(state.delivered)+'회 · 완성한 이야기 '+Math.floor(count(state.quest)/4)+'장</p>'+
 '<button class="primary" id="goTask">'+(step()===2?'장식 고르기':step()===1&&state.parcel?'배달 출발':'빵 구우러 가기')+'</button><button id="close" class="minor">닫기</button>');
 $('#close').onclick=close;
 $('#goTask').onclick=()=>{close();if(step()===2)boutique();else if(step()===1&&state.parcel)delivery();else bake(selected,false)};
}
function trim(id){
 if(!id||!themes[id])return '';
 const [, ,a,b,mark]=themes[id];
 return '<svg class="festival" viewBox="0 0 360 215" aria-hidden="true"><path d="M0 6 Q90 52 180 6 Q270 52 360 6" fill="none" stroke="#774150" stroke-width="2"/>'+
 Array.from({length:14},(_,i)=>{
  const t=(i%7+.5)/7,x=(i+.5)*180/7,y=6+92*t*(1-t);
  return '<g transform="translate('+x+' '+y+')"><path d="M-10 0H10L7 15 0 21 -7 15Z" fill="'+(i%2?a:b)+'" stroke="#924e5e"/><text text-anchor="middle" y="12" font-size="12" fill="#74384c">'+mark+'</text></g>';
 }).join('')+[19,341].map(x=>'<g transform="translate('+x+' 116)"><path d="M0 -85V30" stroke="#8a4a4a" stroke-width="2"/>'+[-38,4,46].map(y=>'<g transform="translate(0 '+y+')"><ellipse rx="16" ry="19" fill="'+a+'" stroke="#883e51" stroke-width="2"/><circle r="12" fill="'+b+'"/><text text-anchor="middle" y="6" font-size="18" fill="#753253">'+mark+'</text></g>').join('')+'</g>').join('')+'</svg>';
}
function ownedStyle(i){return i===0||Array.isArray(state.styles)&&state.styles.includes(i)}
function boutique(i=state.style||1){
 mode='boutique';
 const [name,price]=themes[i],owned=ownedStyle(i);
 page('<div class="layout">'+scene(state,false,i)+'<section class="panel"><button class="minor" id="back">← 가게 꾸미기</button><h2>등불과 깃발 상점</h2><p class="sub">눌러서 미리 봐요. 한 번 사면 언제든 다시 달 수 있어요.</p><div class="styles">'+themes.map(([n,p,a,b,m],k)=>
 '<button data-style="'+k+'" aria-pressed="'+(k===i)+'"><span style="background:linear-gradient(120deg,'+a+','+b+')">'+m+'</span>'+n+'<small>'+((state.style||0)===k?'✓ 사용 중':ownedStyle(k)?'보유':p+'코인')+'</small></button>').join('')+'</div>'+
 '<button class="primary" id="wear" '+(!owned&&price>state.coins?'disabled':'')+'>'+name+(owned?' 달기':price>state.coins?' · '+(price-state.coins)+'코인 부족':' 사서 달기 · '+price+'코인')+'</button><button class="secondary" id="home">빵집으로</button></section></div>');
 bind('[data-style]',el=>boutique(+el.dataset.style));$('#back').onclick=decorate;$('#home').onclick=home;
 $('#wear').onclick=()=>{
  if(!ownedStyle(i)){
   if(state.coins<price)return;
   state.coins-=price;state.styles=[...(state.styles||[]),i];
  }
  state.style=i;if(i)advance(2);save();fx('stamp');home();window.scrollTo(0,0);
 };
}
const roads=['....H.##...S.#....#.B#...','.#..H.#.#....#..##S.B....','..#.H#.#...S..#.#.#.B....'];
function delivery(){
 const box=state.parcel;
 if(!box)return home();
 mode='delivery';
 const n=count(state.delivered),map=roads[n%roads.length],flip=n%6>=3;
 const tile=i=>map[flip?i+4-2*(i%5):i];
 const start=flip?24:20, trail=Array.isArray(box.path)?box.path:[], here=trail.at(-1)??start;
 const star=trail.some(i=>tile(i)==='S'),limit=12;
 const near=i=>Math.abs(i%5-here%5)+Math.abs(Math.floor(i/5)-Math.floor(here/5))===1;
 page('<section class="panel route"><button class="minor" id="home">← 나중에 배달</button><h2>'+['꽃길','달빛 숲','호숫가'][n%3]+' 배달 · '+(n+1)+'</h2><p>'+breads[box.id]+' → 🏠　<b>남은 칸 '+(limit-trail.length)+'</b></p><div class="map">'+
 Array.from({length:25},(_,i)=>{
  const t=tile(i),ok=near(i)&&t!=='#'&&trail.length<limit;
  const icon=i===here?'🚲':t==='#'?'🌲':t==='H'?'🏠':t==='S'&&!star?'⭐':trail.includes(i)||i===start?'·':ok?'✧':'';
  return '<button aria-label="'+(Math.floor(i/5)+1)+'행 '+(i%5+1)+'열 '+icon+'" data-cell="'+i+'" '+(ok?'':'disabled')+'>'+icon+'</button>';
 }).join('')+'</div><p role="status">'+(trail.length===limit?'길을 다시 골라 봐! 코인은 그대로야.':'빛나는 옆 칸을 눌러 집까지 가요.<br>배달 +3코인 · '+(star?'⭐ 챙겼어!':'⭐ 들르면')+' +2코인')+'</p><button class="secondary" id="reset">출발지로 돌아가기</button></section>');
 $('#home').onclick=home;$('#reset').onclick=()=>{box.path=[];save();delivery()};
 bind('[data-cell]:enabled',el=>{
  if(!el.isConnected||state.parcel!==box)return;
  const i=+el.dataset.cell;
  if(tile(i)!=='H'){box.path=[...trail,i];save();fx('tap');delivery();return}
  const tip=star?5:3;delete state.parcel;state.delivered=n+1;state.coins+=tip;advance(1);save();fx('stamp');
  page('<section class="panel result"><p class="eyebrow">배달 '+(n+1)+'회 · '+(star?'별도 찾았어!':'도착!')+'</p><h2>따끈할 때 왔네, 고마워!</h2>'+art(bunArt(box.id,box.tops),'giftart')+'<p>배달 보상 +'+tip+'코인</p><button class="primary" id="shop">장식 고르기</button><button id="home" class="secondary">빵집으로</button></section>');
  $('#shop').onclick=()=>boutique();$('#home').onclick=home;
 });
}
function scene(look=state,guest=false,style=look.style){return '<section class="hero"><div class="scene">'+art(A.shop(look.theme,look.table,look.sign,look.tool),'shopart')+trim(style)+art(A.chef(look.face,look.hat,look.apron),'chef')+(guest?art(A.chef((state.turn+1)%3,1,1),'guest'):'')+'<span class="glow">✦ · ✧</span></div><div class="hero-caption"><span>☾ '+(look===state?'나의':'친구의')+' 달빛 빵집</span><span class="pill">'+(guest?'손님 도착':'별빛 마을')+'</span></div></section>'}
function coin(){const el=$('#coins');if(!el)return;el.innerHTML='<span class="coin-gold" aria-hidden="true">✦</span> '+state.coins;el.setAttribute('aria-label','내 코인 '+state.coins+'개') }
function bind(sel,fn){document.querySelectorAll(sel).forEach(el=>el.onclick=()=>fn(el))}
function page(html){coin();app.innerHTML=html}
function choice(k){return '<div class="choices">'+labels[k].map((n,i)=>'<button class="choice" data-k="'+k+'" data-i="'+i+'" aria-pressed="'+(state[k]===i)+'">'+(k==='face'||k==='hat'||k==='apron'?A.chef(k==='face'?i:state.face,k==='hat'?i:state.hat,k==='apron'?i:state.apron):'<span class="swatch" style="background:'+['#eaa27d','#94c9b0','#bd9cce'][i]+'"></span>')+n+'</button>').join('')+'</div>'}
let mode='choose', cleanup=null, selected=0, decorKey='theme', gift=null;
function stop(){if(cleanup){cleanup();cleanup=null}}
function choices(){bind('[data-k]',el=>{state[el.dataset.k]=+el.dataset.i;save();fx('tap');if(mode==='choose')choose();else decorate()})}
let chooseKey='face';
function choose(){stop();mode='choose';page('<div class="layout">'+scene()+'<section class="panel choose-panel"><p class="eyebrow">첫 번째 만남 · 제빵사</p><h1>어떤 제빵사가 될까?</h1><p class="sub">마음에 드는 친구를 골라 줘.</p><div class="tabs">'+['face','hat','apron'].map((k,i)=>'<button data-choose-tab="'+k+'" aria-pressed="'+(chooseKey===k)+'">'+['제빵사','모자','앞치마'][i]+'</button>').join('')+'</div><div id="chooseOptions">'+choice(chooseKey)+'</div><button class="primary enter-sticky" id="enter">빵집 문 열기　→</button></section></div>');bindChoose();$('#enter').onclick=()=>{state.ready=true;save();fx('stamp');window.scrollTo(0,0);home()}}
function bindChoose(){bind('[data-choose-tab]',el=>{chooseKey=el.dataset.chooseTab;document.querySelectorAll('[data-choose-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===el)));$('#chooseOptions').innerHTML=choice(chooseKey);bindChoose()});bind('[data-k]',el=>{state[el.dataset.k]=+el.dataset.i;save();fx('tap');const y=window.scrollY;const old=$('.hero');old.outerHTML=scene();$('#chooseOptions').innerHTML=choice(chooseKey);bindChoose();const target=document.querySelector('[data-k="'+el.dataset.k+'"][data-i="'+el.dataset.i+'"]');target?.focus({preventScroll:true});window.scrollTo(0,y)})}
function nav(){return (state.parcel?'<button class="secondary" id="ride">🚲 '+breads[state.parcel.id]+' 배달하기</button>':'')+mission()+'<div class="nav"><button id="decor">✦ 가게 꾸미기</button><button id="sup">▣ 재료 상점</button><button id="share">♡ 친구 선물</button></div><button class="secondary" id="collection">🏅 내 모음판 · 기록과 인형</button>'}
function navbind(){$('#mission').onclick=journal;if($('#ride'))$('#ride').onclick=()=>delivery();if($('#decor'))$('#decor').onclick=()=>decorate();if($('#sup'))$('#sup').onclick=()=>supplies();if($('#share'))$('#share').onclick=()=>giftLast();if($('#collection'))$('#collection').onclick=collection}
function drafts(){return state.drafts&&typeof state.drafts==='object'&&!Array.isArray(state.drafts)?state.drafts:{}}
function validDraft(d){return d&&Number.isInteger(d.id)&&d.id>=0&&d.id<breads.length&&Number.isInteger(d.phase)&&d.phase>=0&&d.phase<=3&&Array.isArray(d.tops)&&d.tops.length<=3&&d.tops.every(n=>Number.isInteger(n)&&n>=0&&n<=2)&&(!d.reply||d.gift&&Number.isInteger(d.gift.id)&&d.gift.id>=0&&d.gift.id<breads.length)}
function recentDraft(reply){return Object.entries(drafts()).filter(([,d])=>validDraft(d)&&!!d.reply===reply).sort((a,b)=>(Number(b[1].time)||0)-(Number(a[1].time)||0))[0]}
function clearDraft(key){const all={...drafts()};delete all[key];if(Object.keys(all).length)state.drafts=all;else delete state.drafts}
const phaseNames=['반죽','토핑','오븐','완성'];
function orderId(){return Number.isInteger(state.next)&&state.unlocked.includes(state.next)?state.next:(state.unlocked[state.turn%state.unlocked.length]??0)}
function home(){stop();window.scrollTo(0,0);mode='home';const pending=recentDraft(false),replyPending=recentDraft(true);selected=pending?pending[1].id:orderId();const id=selected;page('<div class="layout">'+scene(state,true)+'<section class="panel"><p class="eyebrow">'+(pending?'저장한 주문':state.turn?'오늘의 주문':'오늘의 첫 주문')+' · '+(state.turn+1)+'</p><h2>'+(pending?'하던 빵이 기다려!':'손님이 왔어!')+'</h2><div class="order">'+art(A.bun(id),'bun')+'<div><strong>'+breads[id]+'</strong><small>'+(pending?(pending[1].phase===3&&pending[1].score===1?'재도전':phaseNames[pending[1].phase])+'부터 이어가요':'맛있게 구워 주세요!')+'</small></div></div><button class="primary" id="bake">'+(pending?'하던 빵 이어 굽기':'반죽하러 가기')+'　→</button>'+(replyPending?'<button class="secondary" id="resumeReply">답장빵 이어 굽기　→</button>':'')+nav()+(persistent?'':'<p class="hint">이 브라우저에 저장할 수 없어요. 창을 닫으면 진행이 사라질 수 있어요.</p>')+'</section></div>');$('#bake').onclick=()=>bake(id,false);if(replyPending)$('#resumeReply').onclick=()=>{gift=replyPending[1].gift;bake(replyPending[1].id,true,replyPending[0])};navbind()}
function bake(id,reply,resumeKey){
 stop();mode='bake';const key=resumeKey||(reply?'r'+(gift?.code||'gift')+'-'+id:'b'+id), old=drafts()[key], snapshot=validDraft(old)?old:{};
 const giftCopy=reply&&gift?{...gift}:null;let finished=false;
 page('<section class="panel"><button class="minor back" id="back">← '+(reply?'선물로 돌아가기':'빵집으로')+'</button><p class="eyebrow">'+(reply?'친구에게 답장빵':'주문 만들기')+'</p><h2>'+breads[id]+'</h2><p class="mv-keep">같은 브라우저로 돌아오면 이어서 구울 수 있어.</p><div class="bake-area" id="bakeRoot"></div></section>');
 $('#back').onclick=()=>{stop();reply&&gift?showGift():home()};
 if(typeof window.startBake!=='function'){$('#bakeRoot').innerHTML='<p>빵 만들기를 불러오지 못했어요.</p>';return}
 cleanup=window.startBake($('#bakeRoot'),id,fx,(stars,tops)=>{
   if(finished||![2,3].includes(stars))return;finished=true;cleanup=null;tops=validTops(tops);
   clearDraft(key);
   const bonus=!reply&&step()===3&&stars===3;
   if(!reply){
     const n=Math.max(1,Math.min(3,Number(stars)||1));state.turn++;state.next=null;state.coins+=2+n;state.last={id,tops};
     if(!state.parcel)state.parcel={id,tops,path:[]};
     if(step()===0)advance(0);else if(n===3)advance(3);
     const best=Math.max(Number(state.history?.best)||0,n);state.history={...(state.history||{}),best,recent:{id,tops,stars:n}};
   }
   save();reward(id,stars,reply,tops,bonus)
 },reply,{snapshot,difficulty:state.difficulty,onProgress:p=>{
   if(finished)return;state.drafts={...drafts(),[key]:{...p,id,reply:!!reply,...(reply?{gift:giftCopy}:{}),time:Date.now()}};save();
 }});
}
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function fairScore(kind){
 const number=key=>{try{const raw=localStorage.getItem(key);if(raw===null||raw.trim()==='')return null;const n=Number(raw);return Number.isFinite(n)&&n>=0?n:null}catch{return null}};
 return {last:number('malang-fair-last-'+kind),best:number('malang-fair-best-'+kind)};
}
function fairHref(room=false){return './fair.html?play=6'+(room?'&room=1':'')+creditTools.suffix(credit)}
function collection(){
 stop();mode='collection';
 const room=readLocal('ham-malang-arcade-room-v2'), toys=room?.toys&&typeof room.toys==='object'?room.toys:{};
 const ownedToys=Object.entries(toys).filter(([k,v])=>/^\d+$/.test(k)&&+k<27&&Number.isSafeInteger(v)&&v>0).sort((a,b)=>+a[0]-+b[0]);
 const fair=[['claw','인형 뽑기'],['fruit','탕후루 가게'],['tako','타코야키'],['bell','빵! 잡았다']];
 const rows=fair.map(([k,name])=>{const s=fairScore(k);return '<li><b>'+name+'</b><span>최근 '+(s.last===null?'—':s.last+'점')+' · 최고 '+(s.best===null?'—':s.best+'점')+'</span></li>'}).join('');
 const toyHtml=ownedToys.length?ownedToys.map(([k,v])=>'<div class="collect-toy">'+A.chef(Math.floor(+k/9)%3,Math.floor(+k/3)%3,+k%3)+'<small>×'+v+'</small></div>').join(''):'<p class="hint">인형 뽑기에서 친구를 데려와요.</p>';
 const recent=state.history?.recent||state.last, best=Number(state.history?.best)||0;
 const breadName=recent&&Number.isInteger(recent.id)&&breads[recent.id]?breads[recent.id]:'없음';
 page('<section class="panel collection-panel"><button class="minor" id="home">← 빵집으로</button><p class="eyebrow">내가 모은 이야기</p><h1>내 모음판</h1><div class="collect-links"><button id="collectSup">▣ 재료점</button><a id="collectRoom" href="'+fairHref(true)+'">⌂ 내 방</a><a id="collectPlay" href="'+fairHref()+'">✦ 놀이 골목</a></div><h2>놀이 기록</h2><ul class="collect-scores"><li><b>달빛 빵집</b><span>최근 '+breadName+' · 최고 '+(best?best+'별':'—')+'</span></li>'+rows+'</ul><h2>인형 모음 · '+ownedToys.length+'종</h2><div class="collect-toys">'+toyHtml+'</div><h2>재료 수집 · '+state.unlocked.length+' / '+recipes.length+'</h2><div class="collect-ingredients">'+state.unlocked.filter(i=>recipes[i]).map(i=>'<span>✓ '+ingredients[i]+'</span>').join('')+'</div></section>');
 $('#home').onclick=home;$('#collectSup').onclick=()=>supplies();
 for(const [id,isRoom] of [['#collectRoom',true],['#collectPlay',false]])$(id).onclick=async e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();await creditReady;location.assign(fairHref(isRoom))};
}
function affordable(){return recipes.findIndex((r,i)=>!state.unlocked.includes(i)&&state.coins>=r.price)===-1?undefined:recipes.findIndex((r,i)=>!state.unlocked.includes(i)&&state.coins>=r.price)}
function reward(id,stars,reply,tops,bonus){mode='reward';selected=id;const n=Math.max(1,Math.min(3,Number(stars)||1)),offer=reply?undefined:affordable();page('<section class="panel result"><p class="eyebrow">갓 구운 빵</p><h2>'+(reply?'답장빵 완성!':'손님이 활짝 웃었어!')+'</h2>'+art(bunArt(id,tops),'giftart')+'<div class="stars" aria-label="별 '+n+'개">'+'★'.repeat(n)+'☆'.repeat(3-n)+'</div><p>'+breads[id]+(reply?'을 친구에게 보낼 수 있어요.':' 서빙 완료 · 🪙 +'+(2+n))+(bonus?'<br>✦ 퀘스트 한 장 완성! +5코인':'')+'</p><button class="primary" id="again">'+(reply?'답장 링크 만들기':'다음 손님 만나기')+'</button>'+(offer!==undefined?'<button class="secondary" id="offer">'+ingredients[offer]+' 사러 가기 · '+prices[offer]+'코인</button>':'')+(!reply?'<button class="secondary" id="ride">🚲 '+breads[state.parcel.id]+' 배달하기</button>':'')+'<button class="secondary" id="send">♡ 이 빵 선물하기</button></section>');if(!reply)$('#ride').onclick=()=>delivery();$('#again').onclick=()=>reply?share(id,true,tops):home();$('#send').onclick=()=>share(id,reply,tops);if($('#offer'))$('#offer').onclick=()=>supplies(offer)}
function decorate(){mode='decor';page('<div class="layout">'+scene()+'<section class="panel"><p class="eyebrow">나만의 공간</p><h2>가게 꾸미기</h2><button class="secondary" id="boutique">✦ 등불과 깃발 상점 · 5코인부터</button><div class="tabs">'+['theme','table','sign','tool','face','hat','apron'].map((k,i)=>'<button data-tab="'+k+'" aria-pressed="'+(k===decorKey)+'">'+['빵집','테이블','간판','도구','제빵사','모자','앞치마'][i]+'</button>').join('')+'</div>'+choice(decorKey)+'<button class="primary" id="done">꾸미기 완료</button><button class="secondary" id="gift">친구에게 가게 선물</button></section></div>');bind('[data-tab]',el=>{decorKey=el.dataset.tab;decorate()});choices();$('#boutique').onclick=()=>boutique();$('#done').onclick=home;$('#gift').onclick=()=>giftLast()}
function supplies(pick=affordable()??0){
  mode='supplies';
  if(!Number.isInteger(pick)||!recipes[pick])pick=0;
  const owned=state.unlocked.includes(pick), canBuy=state.coins>=prices[pick];
  page('<section class="panel supply-panel"><p class="eyebrow">재료 상점 · '+state.unlocked.length+' / '+recipes.length+' 모았어요</p><h2>새 빵 재료를 골라요</h2><p class="sub">재료를 골라 빵을 살펴봐요. 빵을 팔아 모은 코인으로 새 재료를 살 수 있어요.</p><div id="supplyPreview" class="supply-preview"><div class="order">'+art(A.bun(pick),'bun')+'<div><strong>'+breads[pick]+'</strong><small>'+ingredients[pick]+'으로 만드는 빵</small></div></div>' +
    (owned?'<button class="primary" data-make="'+pick+'">이 빵 바로 굽기　→</button>':'<button class="primary" data-buy="'+pick+'" '+(canBuy?'':'disabled')+'>'+(canBuy?ingredients[pick]+' 사기 · '+prices[pick]+'코인':'코인이 더 필요해요 · '+prices[pick]+'코인')+'</button>')+
    '</div><div class="supply-grid">'+recipes.map((r,i)=>'<button class="supply-card" data-pick="'+i+'" aria-pressed="'+(pick===i)+'">'+A.bun(i)+'<strong>'+r.ingredient+'</strong><small>'+r.name+'</small><span>'+(state.unlocked.includes(i)?'✓ 사용 가능':r.price+'코인')+'</span></button>').join('')+'</div><button class="secondary" id="home">빵집으로</button></section>');
  bind('[data-pick]',el=>{supplies(+el.dataset.pick);$('#supplyPreview').scrollIntoView({block:'nearest',behavior:'auto'});document.querySelector('[data-pick="'+el.dataset.pick+'"]')?.focus({preventScroll:true})});
  bind('[data-buy]',el=>{const i=+el.dataset.buy;if(!state.unlocked.includes(i)&&state.coins>=prices[i]){state.coins-=prices[i];state.unlocked.push(i);state.next=i;unlockCollectionGift();save();fx('stamp');supplyOrder(i)}});
  bind('[data-make]',el=>bake(+el.dataset.make,false));$('#home').onclick=home;
}
function supplyOrder(i){page('<section class="panel result"><p class="eyebrow">재료를 샀어요!</p><h2>새 주문이 왔어!</h2>'+art(A.bun(i),'giftart')+'<p>손님이 '+breads[i]+'을 기다리고 있어요.</p><button class="primary" id="make">바로 반죽하러 가기　→</button><button class="secondary" id="home">빵집으로</button></section>');$('#make').onclick=()=>bake(i,false);$('#home').onclick=home}
function checksum(s){return String([...s].reduce((a,c,i)=>a+(i+3)*Number(c),0)%97).padStart(2,'0')}
function validTops(t){return Array.isArray(t)&&t.length===3&&t.every(n=>Number.isInteger(n)&&n>=0&&n<=2)?t:[0,1,2]}
function bunArt(id,tops){
 const t=validTops(tops);
 return '<div class="bun-art" role="img" aria-label="'+breads[id]+' · '+t.map(v=>recipes[id].toppings[v]).join(', ')+'">'+A.finished(id,t)+'</div>';
}
// Keep the existing artwork helper available to the local compatibility checks.
window.bunArt=bunArt;
function giftLast(){const last=state.last;if(!last||!Number.isInteger(last.id)||last.id<0||last.id>=breads.length){modal('<p class="eyebrow">♡ 친구 선물</p><h2>먼저 빵을 하나 구워 줘!</h2><p class="sub">내가 구운 빵과 꾸민 가게를 함께 보낼 수 있어.</p><button class="primary" id="firstBake">지금 빵 굽기　→</button><button class="minor" id="close">닫기</button>');$('#close').onclick=close;$('#firstBake').onclick=()=>{close();bake(orderId(),false)};return}share(last.id,false,validTops(last.tops))}
function encode(id,tops){const s=(id<4?'2':'3')+keys.map(k=>state[k]).join('')+(id<4?String(id):String(id).padStart(2,'0'))+validTops(tops).join('');return s+checksum(s)}
function safeStyle(raw){return String(raw).match(/[?&]d=([1-6])(?:&|#|\s|$)/)?.[1]||0}
function decode(raw){
 let s=String(raw).trim();const url=s.match(/https?:\/\/[^\s]+/i);
 if(url&&!/^https?:\/\/(?:www\.)?hammedia\.co\.kr\/malang\/village\/(?:\?|$)/i.test(url[0]))return null;
 const match=s.match(/[?&]v=([a-z0-9]+)(?:\b|$)/i)||s.match(/(?:마을 코드|선물 코드)\s*[:：]?\s*(\d{15}|\d{14}|\d{11})/);
 if(match)s=match[1];
 if(/^g[0-9a-z]{6,12}$/i.test(s)){const n=parseInt(s.slice(1),36);if(!Number.isSafeInteger(n))return null;s=String(n)}
 if(!/^(?:3[0-2]{7}\d{2}[0-2]{3}\d{2}|2[0-2]{7}[0-3][0-2]{3}\d{2}|1[0-2]{7}[0-3]\d{2})$/.test(s)||checksum(s.slice(0,-2))!==s.slice(-2))return null;
 const id=s[0]==='3'?Number(s.slice(8,10)):+s[8];if(id>=breads.length)return null;
 const look={};keys.forEach((k,i)=>look[k]=+s[i+1]);const style=Number(safeStyle(raw));return {...look,...(style?{style}:{}),id,tops:s[0]==='3'?[...s.slice(10,13)].map(Number):s[0]==='2'?[...s.slice(9,12)].map(Number):[0,1,2],code:s}
}
function link(code){return 'https://hammedia.co.kr/malang/village/?v=g'+Number(code).toString(36)+(state.style?'&d='+state.style:'')+(credit?'&play=6':'')+creditTools.suffix(credit)}
function modal(html){dlg.innerHTML=html;if(!dlg.hasAttribute('open')){if(typeof dlg.showModal==='function')dlg.showModal();else{dlg.setAttribute('open','');dlg.classList.add('dialog-fallback')}}}
function close(){if(typeof dlg.close==='function')dlg.close();else{dlg.removeAttribute('open');dlg.classList.remove('dialog-fallback')}}
function copyFallback(field){field.focus();field.select();try{return document.execCommand('copy')}catch{return false}}
async function share(id,reply=false,tops=[0,1,2]){
 await creditReady;
 const url=link(encode(id,tops)),qr=typeof window.giftQR==='function';
 modal('<p class="eyebrow">♡ 친구에게 보내기</p><h2>'+(reply?'답장빵 선물':'빵집 선물')+'</h2>'+art(bunArt(id,tops),'giftart')+'<p>친구가 받은 링크를 톡 누르면 빵과 가게를 볼 수 있어요.</p><textarea id="sharetext" hidden readonly></textarea><button class="primary" id="native">친구에게 보내기</button><button class="secondary" id="copy">링크 복사</button>'+(qr?'<button class="secondary" id="qr">옆 친구에게 QR 보여주기</button><div id="qrbox" hidden></div>':'')+'<button class="minor" id="close">닫기</button><p class="status" id="msg" role="status"></p>');
 const field=$('#sharetext');field.value=url;$('#close').onclick=close;
 const manual=()=>{field.hidden=false;field.className='field';field.rows=2;field.focus();field.select();$('#msg').textContent='링크를 길게 눌러 복사해 주세요.'};
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('#msg').textContent='링크를 복사했어요.'}catch{field.hidden=false;if(copyFallback(field)){field.hidden=true;$('#msg').textContent='링크를 복사했어요.'}else manual()}};
 $('#native').onclick=async()=>{if(navigator.share){try{await navigator.share({url})}catch(e){if(e.name!=='AbortError')$('#copy').click()}}else $('#copy').click()};
 if(qr)$('#qr').onclick=()=>{const box=$('#qrbox');if(!box.hidden){box.hidden=true;return}try{box.innerHTML=window.giftQR(url);const svg=box.querySelector('svg');if(!svg)throw Error('QR');box.style.cssText='background:white;padding:16px;width:min(100%,280px);margin:12px auto;';svg.style.cssText='display:block;width:100%;height:auto';box.hidden=false}catch{$('#msg').textContent='QR을 열 수 없어요. 링크를 복사해 주세요.'}}
}
function restore(){
 modal('<p class="eyebrow">친구의 선물</p><h2>선물이 안 열려?</h2><p class="sub">받은 링크나 메시지를 통째로 붙여넣어 줘. 예전 선물도 열 수 있어요.</p><textarea id="paste" class="field" rows="4" placeholder="받은 링크 또는 메시지"></textarea><button class="primary" id="openGift">선물 열기</button><button class="minor" id="close">닫기</button><p class="status" id="msg" role="status"></p>');
 $('#close').onclick=close;$('#openGift').onclick=async()=>{const raw=$('#paste').value,g=decode(raw);if(!g){$('#msg').textContent='링크를 찾을 수 없어요. 받은 링크나 문자를 다시 확인해 주세요.';return}try{const url=raw.match(/https?:\/\/[^\s]+/i);const incomingCredit=url&&await creditTools.read(new URL(url[0]).hash);if(incomingCredit){creditVersion++;credit=incomingCredit;showCredit()}}catch{}gift=g;close();showGift()}
}
function showGift(){if(!gift)return home();mode='gift';page('<div class="layout">'+scene(gift)+'<section class="panel result"><p class="eyebrow">친구가 보낸 빵집</p><h1>선물이 도착했어!</h1>'+art(bunArt(gift.id,gift.tops),'giftart')+'<p>친구의 '+breads[gift.id]+'</p><button class="primary" id="reply">답장빵 굽기　→</button><button class="secondary" id="own">내 빵집으로</button><p class="hint">친구의 가게를 구경해도 내 저장은 그대로예요.</p></section></div>');$('#reply').onclick=()=>{modal('<h2>어떤 답장빵을 구울까?</h2><div class="choices reply-choices">'+breads.map((n,i)=>'<button class="choice" data-reply="'+i+'">'+A.bun(i)+n+'</button>').join('')+'</div><button class="minor" id="close">닫기</button>');$('#close').onclick=close;bind('[data-reply]',el=>{const id=+el.dataset.reply;close();bake(id,true)})};$('#own').onclick=()=>{gift=null;clearGiftUrl();state.ready?home():choose()}}
function clearGiftUrl(){try{if(location.search)history.replaceState(null,'',location.pathname+(credit?'?play=6':'')+location.hash)}catch{}}
function settings(){modal('<h2>소리와 진동</h2><label class="setting">오븐 난이도<select id="difficulty">'+levels.map((k,i)=>'<option value="'+k+'" '+((state.difficulty||'normal')===k?'selected':'')+'>'+['쉬움','보통','어려움'][i]+'</option>').join('')+'</select></label><p class="hint">다음에 굽기를 열 때부터 적용돼요. 어려울수록 빠르고 성공 칸이 좁아요.</p><label class="setting">배경 음악<input id="musicOn" type="checkbox" '+(state.music?'checked':'')+'></label><label class="setting">효과음<input id="soundOn" type="checkbox" '+(state.sound?'checked':'')+'></label><label class="setting">진동<input id="buzzOn" type="checkbox" '+(state.buzz?'checked':'')+'></label><p class="hint">진동은 지원하는 기기에서만 작동해요.</p><button class="primary" id="close">완료</button>');$('#difficulty').onchange=e=>{state.difficulty=e.target.value;save()};$('#musicOn').onchange=e=>{state.music=e.target.checked;save();syncMusic()};$('#soundOn').onchange=e=>{state.sound=e.target.checked;if(!state.sound)for(const a of Object.values(sounds))a.pause();save()};$('#buzzOn').onchange=e=>{state.buzz=e.target.checked;save()};$('#close').onclick=close}
if($('#settings'))$('#settings').onclick=settings;if($('#restore'))$('#restore').onclick=restore;
if($('.brand'))$('.brand').onclick=e=>{e.preventDefault();gift=null;clearGiftUrl();state.ready?home():choose()};
const incoming=decode(location.search);if(incoming){gift=incoming;showGift()}else {state.ready?home():choose();if(new URLSearchParams(location.search).has('v'))modal('<h2>선물 링크를 열 수 없어요</h2><p>친구가 보낸 링크나 문자를 붙여넣어 다시 열어 줘.</p><button class="primary" id="recover">받은 링크 붙여넣기</button><button class="minor" id="dismiss">닫기</button>'),$('#recover').onclick=restore,$('#dismiss').onclick=close}

} // recipes ready
