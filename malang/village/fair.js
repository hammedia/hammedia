(() => {
'use strict';
const $=s=>document.querySelector(s), stage=$('#stage'), byId=id=>document.getElementById(id);
const games={
 fruit:['탕후루 가게','과일 꼬치 만들기','주문대로 과일을 꽂고 설탕 옷을 입혀 봐!','#ffd6c8','#ff9688','#e3696b'],
 tako:['타코야키','노릇하게 뒤집기','노릇할 때 콕! 뒤집고 소스를 뿌려 팔아 봐.','#ffe8a8','#ffbc73','#da7e4a'],
 claw:['인형 뽑기','내 방에 데려갈래','집게가 인형 위에 오면 내려 봐. 뽑은 친구는 내 방에 있어!','#efdbff','#c6acff','#9977d3'],
 bell:['빵! 잡았다','누가 먼저 잡을까?','주문과 같은 빵이 나타날 때만 콕! 친구보다 먼저 잡아 봐.','#d7ffdb','#8bdfc6','#43aca7']
};
const codes=Object.keys(games), ms=60000, legacyMs=30000, protocol=6;
const hash=new URLSearchParams(location.hash.slice(1)), ticket=hash.get('r');
let credit='', current, game, cleanup, timer, link, peer, round, remoteAction, passMatch;
const passMs=30000;
const bgm=new Audio('./audio/bgm.mp3'); bgm.loop=true; bgm.volume=.21;
let sound=true,buzzOn=true,musicOn=true;
try { const s=JSON.parse(localStorage.getItem('ham-malang-village-v2'))||{};sound=s.sound!==false; buzzOn=s.buzz!==false; musicOn=s.music!==false } catch {}
const note=s=>$('#notice').textContent=s;
function music(){ $('#music').textContent=sound||musicOn?'♫':'♪×';$('#music').setAttribute('aria-label',sound||musicOn?'소리 끄기':'소리 켜기'); if(musicOn&&!document.hidden)bgm.play().catch(()=>{});else bgm.pause() }
function fx(kind){if(!sound)return;const a=new Audio('./audio/'+kind+'.mp3');a.volume=.62;a.play().catch(()=>{})}
function buzz(n){if(buzzOn)try{navigator.vibrate?.(Math.min(100,n))}catch{}}
$('#music').textContent=sound||musicOn?'♫':'♪×';
$('#music').onclick=()=>{sound=musicOn=!(sound||musicOn);music()};
document.addEventListener('pointerdown',music,{once:true});
document.addEventListener('visibilitychange', music);
const btn=(id,text,secondary=false)=>'<button class="'+(secondary?'fair-row':'fair-btn')+'" id="'+id+'">'+text+'</button>';
function on(id,fn){byId(id).onclick=fn}
function view(mode,html){
 byId('fair').dataset.mode=mode;current=mode;clearInterval(timer);cleanup?.();cleanup=null;remoteAction=null;
 byId('fair').classList.toggle('playing',mode==='play');stage.innerHTML=html;note('');scrollTo(0,0)
}
function icon(k){
 let drawing='';
 if(k==='fruit')drawing=[0,1].map((a)=>'<g transform="translate('+(a?104:58)+' 50) rotate('+(a?14:-14)+')"><path d="M0 -38V46" stroke="#ae633b" stroke-width="6" stroke-linecap="round"/>'+[0,1,2].map((_,i)=>'<g transform="translate(0 '+(23-26*i)+')"><circle r="17" fill="'+['#f54655','#9d57c2','#7ac346','#ff9427'][(i+2*a)%4]+'" stroke="#fff0cf" stroke-width="2"/><path d="M-10 0Q-10 -9 -4 -10" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="5"/><circle cx="7" cy="7" r="3" fill="#fff8"/></g>').join('')+'</g>').join('');
 if(k==='tako') drawing='<path d="M13 49Q80 9 147 49L122 89Q80 100 37 89Z" fill="#fff4cd" stroke="#c47a49" stroke-width="4"/>'+[[55,36],[100,36],[36,57],[80,60],[124,57]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="22" fill="#e79038" stroke="#ae5229" stroke-width="3"/><path d="M-20 -4Q-13 -28 11 -17L21 -5Q13 -9 9 1L-6 -5Q-13 6 -20 -4" fill="#8e412b"/><path d="M-16 -2L-12 -14L-4 -2L2 -17L10 -3L14 -10" fill="none" stroke="#fff7b7" stroke-width="4"/><circle cx="3" cy="8" r="3" fill="#9bad45"/></g>').join('');
 if(k==='claw') drawing='<path d="M80 -8V16M69 11L43 34L56 52M91 11L117 34L104 52" stroke="#755083" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><rect x="64" y="3" width="32" height="18" rx="8" fill="#fc6e96"/>'+VArt.chef(1,0,0).replace('<svg ','<svg x="24" y="19" ').replace('width="100%" height="100%"','width="112" height="93"');
 if(k==='bell') drawing=VArt.bun(0).replace('<svg ','<svg x="23" y="3" ').replace('width="100%" height="100%"','width="114" height="94"')+'<path d="M25 44L9 32M33 26L24 10M135 44L151 32M127 26L136 10" stroke="#378a81" stroke-width="6" stroke-linecap="round"/>';
 return '<svg class="fair-icon" viewBox="0 0 160 100" aria-hidden="true">'+drawing+'</svg>'
}
function readPoints(prefix,k){
 try{const val=localStorage.getItem('malang-fair-'+prefix+'-'+k);
  if(val!==null && /^\d{1,5}$/.test(val))return Number(val);
 }catch{}
 return null
}
function recordLabel(k){
 const best=readPoints('best',k),last=readPoints('last',k);
 if(best===null)return '<em>첫 도전</em>';
 return '<em class="record">★ 최고 '+best+'점'+(last===null?'':' · 최근 '+last+'점')+'</em>'
}
function gallery(){
 disconnect(); round=null;passMatch=null;
 view('home','<div class="fair-marquee"><h1>오늘은 뭐 하고 놀까?</h1><p>혼자 연습하거나 친구랑 둘이서 60초!</p></div><div class="fair-grid">'+codes.map(k=>{
 const [title,line,,a,b,c]=games[k];return '<button class="fair-card" id="'+k+'" style="--light:'+a+';--tint:'+b+';--shadow:'+c+'">'+icon(k)+'<b>'+title+'</b><span>'+line+'</span>'+recordLabel(k)+'</button>'}).join('')+'</div><div class="fair-links">'+btn('room','내 인형 방',true)+'<a class="fair-row" href="../bakery/?play=6#market'+(credit?'&'+credit:'')+'">원래 야시장　›</a></div>');
 const links=stage.querySelector('.fair-links');links.insertAdjacentHTML('beforebegin','<div class="pass-entry">'+btn('pass','한 폰 둘이 · 30초씩')+'<small>폰 하나로 번갈아 놀아요. 인터넷이 필요 없어요.</small></div>');
 on('pass',passChoose);
 codes.forEach(k=>on(k,()=>select(k)));
 on('room',()=>{view('room',btn('back','‹　놀이 골목으로',true)+'<div id="playfield"></div>');on('back',gallery);cleanup=MalangArcade.room(context(1,false))});
}
function select(k){
 passMatch=null;game=k;const [title,,hint]=games[k];
 view('select','<section class="fair-panel">'+icon(k)+'<h1>'+title+'</h1><p>'+hint+'</p>'+btn('pair','각자 폰으로 둘이 · 인터넷 필요')+btn('same','한 폰 둘이 · 30초씩',true)+btn('solo','혼자 60초 놀기',true)+'</section>'+btn('back','다른 놀이 고르기',true));
 on('pair',()=>connect(true,token()));on('same',()=>passLobby(k));on('solo',solo);on('back',gallery)
}
function passChoose(){
 disconnect();passMatch=null;round=null;
 view('pass-choose','<section class="fair-panel pass-panel"><h1>한 폰 둘이</h1><p>같은 놀이를 30초씩 해요. 이름이나 인터넷은 필요 없어요.</p><div class="pass-choices">'+codes.map(k=>'<button class="fair-row" data-pass-game="'+k+'">'+games[k][0]+'</button>').join('')+'</div><p class="fair-sub">인형 뽑기에서 얻은 인형은 이 폰의 내 방에 함께 쌓여요.</p></section>'+btn('back','놀이 골목으로',true));
 stage.querySelectorAll('[data-pass-game]').forEach(b=>b.onclick=()=>passLobby(b.dataset.passGame));on('back',gallery);
}
function passLobby(k){
 disconnect();game=k;passMatch={seed:seed(),turn:0,scores:[]};round=null;
 passReady();
}
function passReady(){
 const second=passMatch.turn===1;
 view('pass-ready','<section class="fair-panel pass-panel">'+icon(game)+'<h1>'+games[game][0]+'</h1><p class="fair-mark">'+(second?'두 번째 사람 차례':'첫 번째 사람 차례')+'</p><p>'+(second?'폰을 건네 주세요. 첫 번째 사람과 같은 순서로 30초 동안 놀아요.':'두 사람이 같은 순서로 30초씩 놀아요. 준비되면 시작해요.')+'</p>'+(second?'<p>첫 번째 사람 '+passMatch.scores[0]+'점</p>':'')+btn('passReady',second?'폰을 건네고 두 번째 사람 준비':'첫 번째 사람 준비')+'</section>'+btn('back','놀이 골목으로',true));
 on('passReady',()=>{music();begin(passMatch.seed,clock()+2050,false,passMs)});on('back',gallery);
}
function passResult(){
 const [a,b]=passMatch.scores, winner=a===b?'무승부!':a>b?'첫 번째 사람 승리!':'두 번째 사람 승리!';
 view('pass-result','<section class="fair-panel pass-panel">'+icon(game)+'<h1>'+winner+'</h1><div class="pass-scores"><span>첫 번째 <b>'+a+'점</b></span><span>두 번째 <b>'+b+'점</b></span></div>'+btn('again','같은 놀이 다시 하기')+'</section>'+btn('back','놀이 골목으로',true));
 fx('stamp');on('again',()=>passLobby(game));on('back',gallery);
}
function token(n=9){return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
function seed(){return crypto.getRandomValues(new Uint32Array(1))[0]}
const clock=()=>performance.timeOrigin+performance.now();
function context(s,duel){
 return {root:byId('playfield'),seed:s,duel,ms:round?.ms||ms,fx,buzz,random:()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),
 remaining:()=>Math.max(0,Math.min(round.ms,round.start+round.ms-clock())),
 score:n=>{if(current!=='play'||!Number.isFinite(n))return;round.mine=Math.max(0,Math.min(99999,Math.round(n)));byId('points').textContent=round.mine;if(duel)tell('points',{n:round.mine})},
 send:data=>{if(duel)tell('touch',{data})},onPeer:fn=>{remoteAction=fn}}
}
function solo(){begin(seed(),clock()+2050,false)}
function begin(s,start,duel,duration=ms){
 round={seed:s,start,duel,ms:duration,mine:0,theirs:0,final:false,queue:[]};
 view('count','<section class="fair-panel">'+icon(game)+'<h2>'+games[game][0]+'</h2>'+(passMatch?'<p class="fair-mark">'+(passMatch.turn?'두 번째':'첫 번째')+' 사람 차례</p>':'')+'<p>'+games[game][2]+'</p><div id="count" class="fair-huge"></div></section>');
 const count=()=>{const t=Math.ceil((start-clock())/1000);if(t<=0)return play();byId('count').textContent=t};
 timer=setInterval(count,40);count()
}
function play(){
 view('play','<div class="fair-bar"><button class="fair-back" id="quit" aria-label="그만하기">×</button><span>'+(passMatch?(passMatch.turn?'두 번째':'첫 번째'):'나')+' <b id="points">0</b></span><b class="fair-clock" id="time">'+Math.ceil(round.ms/1000)+'초</b><span>'+(passMatch?'한 폰 둘이':round.duel?'친구 <b id="other">0</b>':'혼자 놀기')+'</span><button class="fair-back" id="mute" aria-label="소리 전환">'+(sound||musicOn?'♫':'♪×')+'</button></div><div id="playfield"></div>');
 on('mute',()=>{sound=musicOn=!(sound||musicOn);music();byId('mute').textContent=sound||musicOn?'♫':'♪×'});
 on('quit',()=>{gallery()});
 const ctx=context(round.seed,round.duel);fx('stamp');buzz(22);
 cleanup=(window.MalangStalls[game]||window.MalangArcade[game])(ctx);
 round.queue.forEach(d=>remoteAction?.(d));
 timer=setInterval(()=>{const t=ctx.remaining();byId('time').textContent=Math.ceil(t/1000)+'초';if(t<=0)finish()},50)
}
function finish(){
 clearInterval(timer);
 if(passMatch){
  passMatch.scores.push(round.mine);
  if(passMatch.turn===0){passMatch.turn=1;return passReady()}
  return passResult()
 }
 if(round.duel){tell('final',{n:round.mine}); if(!round.final){
 view('wait','<div class="fair-panel"><h2>시간 끝! 점수를 맞추고 있어…</h2></div>');
 const since=clock();timer=setInterval(()=>{if(round.final)return results();if(clock()-since>14000)return lost();tell('final',{n:round.mine})},450);return}}
 results()
}
function results(){
 const {mine,theirs,duel}=round;
 const title=duel?(mine===theirs?'무승부!':mine>theirs?'내가 이겼어!':'친구가 이겼어!'):'오늘의 기록';
 const tag='malang-fair-best-'+game;
 let best=mine,stored=false;
 try{best=Math.max(mine,readPoints('best',game)||0);localStorage.setItem(tag,String(best));localStorage.setItem('malang-fair-last-'+game,String(mine));localStorage.setItem('malang-fair-last-at-'+game,String(Date.now()));stored=localStorage.getItem(tag)===String(best)}catch{}
 view('result','<section class="fair-panel">'+icon(game)+'<h1>'+title+'</h1><h2>나 '+mine+'점'+(duel?' · 친구 '+theirs+'점':'')+'</h2><p>내 최고 기록 '+best+'점'+(stored?'':' · 이 기기에 저장하지 못했어')+'</p>'+btn('again','한 판 더!')+'<p id="rematch"></p></section>'+btn('back','놀이 골목으로',true));
 fx('stamp');buzz(30);on('back',gallery);
 if(duel){link.ready=false;on('again',ready);refreshReady()}else on('again',solo)
}

// Two seats, one random room. No account, chat text, or saved game is broadcast.
function disconnect(){
 const a=link;if(!a)return;
 if(peer)tell('leave');
 link=null;peer=null;clearInterval(a.tick);clearTimeout(a.retry);clearTimeout(a.dialTimeout);a.ws?.close()
}
function lost(msg='친구와 연결이 끊겼어. 새로 초대해서 다시 만나자.'){
 disconnect();view('lost','<section class="fair-panel"><h2>잠깐만!</h2><p>'+msg+'</p>'+btn('retry','다시 연결')+btn('back','놀이 골목으로',true)+'</section>');
 on('back',gallery);on('retry',()=>ticket&&currentTicket?connect(false,ticket):select(game||'bell'))
}
function wire(event,payload,channel){
 if(!link?.ws||link.ws.readyState!==WebSocket.OPEN)return;
 const ref=String(++link.serial);
 link.ws.send(JSON.stringify({topic:channel||link.topic,event,payload,ref,join_ref:channel?null:'1'}))
}
function tell(t,extra={},target=peer){
 if(!link?.joined)return;
 wire('broadcast',{type:'broadcast',event:'play',payload:{t,src:link.id,to:target,seq:link.seq,...extra}})
}
function refreshReady(){
 if(!link||!peer)return;
 const id=current==='result'?'again':'ready';
 if(!byId(id))return;
 byId(id).disabled=link.ready;
 byId(id).textContent=link.ready?'준비 완료!':current==='result'?'한 판 더!':'준비됐어!';
 note(link.otherReady?'친구가 준비됐어!':link.ready?'친구가 준비하면 시작해.':'두 사람 모두 누르면 시작해.')
}
function ready(){music();link.ready=true;tell('ready');refreshReady();launchIfReady()}
function launchIfReady(){
 if(!link.host||!link.ready||!link.otherReady||!['lobby','result'].includes(current))return;
 const s=seed(), start=clock()+3200;
 link.seq++;link.ready=false;link.otherReady=false;
 const duration=link.modern?ms:legacyMs;link.startInfo={s,start,duration};
 tell('start',link.startInfo);begin(s,start,true,duration)
}
function lobby(){
 view('lobby','<section class="fair-panel">'+icon(game)+'<h1>'+games[game][0]+'</h1><p>'+games[game][2]+'</p><p class="fair-mark">친구랑 만났어!</p>'+btn('ready','준비됐어!')+'</section>'+btn('back','나가기',true));
 on('ready',ready);on('back',gallery);refreshReady()
}
let currentTicket=false;
function invite(room){
 const url='https://hammedia.co.kr/malang/village/fair.html'+'#r='+room+(credit?'&'+credit:'');
 view('invite','<section class="fair-panel"><h2>'+games[game][0]+'</h2><p>친구 한 명을 초대해 줘!</p><div class="fair-qr" id="qr"></div><p class="fair-sub">옆에 있으면 친구 폰 카메라로 찍어 봐.</p><input aria-label="초대 링크" readonly id="invite">'+btn('share',navigator.share?'친구에게 보내기':'초대 링크 복사')+'<small>이 화면을 열어 두면 친구가 들어와.</small></section>'+btn('back','그만 기다리기',true));
 byId('invite').value=url;byId('invite').onclick=e=>e.target.select();
 try{ byId('qr').innerHTML=window.giftQR(url) }catch{byId('qr').parentElement.querySelector('.fair-sub').textContent='초대 링크를 보내 줘.';byId('qr').hidden=true}
 on('back',gallery);on('share',async()=>{
   if(navigator.share)try{await navigator.share({url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);note('복사했어! 친구에게 붙여 넣어 줘.')}catch{byId('invite')?.select();note('주소를 길게 눌러서 복사해 줘.')}
 })
}
function receive(m){
 const a=link;
 if(!a||!m||typeof m!=='object'||typeof m.src!=='string'||m.src===a.id||!/^[-_a-zA-Z0-9]{12}$/.test(m.src)||(m.to&&m.to!==a.id))return;
 if(m.t==='knock'&&a.host){
   if(peer&&m.src!==peer){tell('full',{},m.src);return}
   peer=m.src;a.seen=clock();tell('welcome',{game,v:protocol});return
 }
 if(m.t==='full'&&!a.host&&!peer){lost('이미 두 명이 놀고 있어. 다음 판에 초대해 달라고 해 봐.');return}
 if(m.t==='welcome'&&!a.host&&!peer&&codes.includes(m.game)){
   game=m.game;peer=m.src;a.modern=m.v===protocol;a.seen=clock();tell('ping',{at:clock()});return
 }
 if(!peer||peer!==m.src)return;
 a.seen=clock();
 if(m.t==='leave'&&current==='result'){disconnect();on('again',()=>select(game));byId('again').disabled=false;byId('again').textContent='친구 다시 초대하기';note('친구가 나갔어.');return}
 if(m.t==='leave'){lost('친구가 놀이를 마쳤어. 다른 가게도 가 볼까?');return}
 if(m.t==='ping'&&a.host){tell('pong',{at:m.at,time:clock()});return}
 if(m.t==='pong'&&!a.host&&current==='connecting'){
   const now=clock(),rtt=now-m.at;
   if(rtt<a.rtt){a.rtt=rtt;a.offset=m.time-(m.at+now)/2}
   if(++a.samples<3)tell('ping',{at:clock()});else{tell('joined',{v:protocol});lobby()}
   return
 }
 if(m.t==='joined'&&a.host&&current==='invite'){a.modern=m.v===protocol;lobby();return}
 if(m.t==='start'&&!a.host&&m.seq===a.seq+1&&a.ready&&Number.isInteger(m.s)&&Number.isFinite(m.start)){
   const start=m.start-a.offset;if(Math.abs(start-clock())>6000)return lost();
   a.seq=m.seq;a.ready=false;a.otherReady=false;begin(m.s,start,true,a.modern&&m.duration===ms?ms:legacyMs);return
 }
 if(m.t==='sync'){
   if(a.host&&m.seq===a.seq-1&&a.startInfo&&['count','play'].includes(current))tell('start',a.startInfo);
   if(a.ready)tell('ready');
   if(round?.duel&&m.seq===a.seq)tell(['wait','result'].includes(current)?'final':'points',{n:round.mine});
   return
 }
 if(m.seq!==a.seq)return;
 if(m.t==='ready'&&['lobby','result','wait'].includes(current)){a.otherReady=true;refreshReady();launchIfReady();return}
 if(!round||!round.duel)return;
 if(m.t==='touch'&&Number.isInteger(m.data?.round)&&Number.isFinite(m.data.elapsed)&&m.data.elapsed>=0&&m.data.elapsed<=round.ms){
   if(current==='count'&&round.queue.length<50)round.queue.push(m.data);else remoteAction?.(m.data)
 }
 if((m.t==='points'||m.t==='final')&&Number.isInteger(m.n)&&m.n>=0&&m.n<100000){
   round.theirs=m.n;if(byId('other'))byId('other').textContent=m.n;
   if(m.t==='final'){round.final=true;if(current==='wait')results();else if(current==='result')tell('points',{n:round.mine})}
 }
}
function connect(host,room){
 disconnect();round=null;currentTicket=!host;
 view('connecting','<section class="fair-panel"><h2>친구랑 만나는 중…</h2><p>조금만 기다려 줘.</p></section>'+btn('back','놀이 골목으로',true));on('back',gallery);
 const a=link={id:token(9),topic:'realtime:moon-fair-'+room,host,serial:0,seq:0,seen:clock(),rtt:Infinity,samples:0,offset:0};
 function retry(){
   if(a!==link||a.retry)return;
   a.joined=false;
   if(!a.until)a.until=clock()+11000;
   if(clock()>=a.until)return lost();
   note('잠깐! 다시 연결하고 있어. 이 화면에서 기다려 줘.');
   a.retry=setTimeout(()=>{a.retry=null;dial()},750)
 }
 function dial(){
 a.serial=0;
 let ws;try{ws=a.ws=new WebSocket('wss://jhdcznxbebekgninpdnt.supabase.co/realtime/v1/websocket?apikey=sb_publishable_5bNIQB2iil31WejPIJhftQ_i0FgMr7k&vsn=1.0.0')}catch{return lost()}
 ws.onopen=()=>{if(link===a)wire('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false}})};
 clearTimeout(a.dialTimeout);
 a.dialTimeout=setTimeout(()=>{if(link===a&&a.ws===ws&&!a.joined){ws.close();retry()}},4300);
 ws.onclose=()=>{if(link===a&&a.ws===ws)retry()};
 ws.onmessage=e=>{
  if(a!==link||a.ws!==ws||typeof e.data!=='string'||e.data.length>4096)return;
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.topic!==a.topic)return;
  if(m.event==='phx_reply'&&m.ref==='1'){
   if(m.payload?.status!=='ok')return lost();
   clearTimeout(a.dialTimeout);a.joined=true;a.until=0;a.seen=clock();note('');
   if(peer&&current!=='connecting'){
     tell('sync');if(a.ready)tell('ready');
     if(round?.duel)tell(['result','wait'].includes(current)?'final':'points',{n:round.mine});
     if(current==='lobby'||current==='result')refreshReady()
   }else if(host)invite(room);else if(peer)tell('ping',{at:clock()});else tell('knock')
  }else if(m.event==='broadcast'&&m.payload?.event==='play')receive(m.payload.payload)
  else if(m.event==='phx_close'||m.event==='phx_error')lost()
 };
 }
 dial();
 let ticks=0;
 a.tick=setInterval(()=>{
  if(a!==link)return;
  if(a.until){if(clock()>=a.until)lost();return}
  if(++ticks%18===0)wire('heartbeat',{},'phoenix');
  if(!a.joined||(!host&&!peer)){
    if(ticks>=15)return lost('친구가 기다리는 방을 찾지 못했어. 새 초대 링크로 만나자.');
    if(a.joined)tell('knock')
  }else if(peer){
    if(clock()-a.seen>18000)return lost();
    if(ticks%3===0){tell('here');if(a.ready)tell('ready');if(current==='result'&&round?.final)tell('final',{n:round.mine})}
  }else if(ticks>600)lost('기다리는 시간이 끝났어. 새로 초대해 줘.')
 },1000)
}
window.addEventListener('pagehide',()=>{disconnect();bgm.pause()});
window.addEventListener('pageshow',e=>{if(e.persisted)gallery()});
(async()=>{
 const c=await window.MalangCredit?.read('#p='+(hash.get('p')||''));
 byId('creator').textContent='기획 참여 함소율';
 if(c){credit='p='+c.token;byId('door').href='./?play=6#'+credit}
 const q=new URLSearchParams(location.search),g=q.get('game'),hostRoom=hash.get('host');
 const roomOk=x=>x&&/^[-_A-Za-z0-9]{12}$/.test(x);
 if(roomOk(hostRoom)||roomOk(ticket)){
   history.replaceState(null,'',location.pathname+'?play=6'+(credit?'#'+credit:''));
 }
 if(roomOk(ticket))connect(false,ticket);
 else if(roomOk(hostRoom)&&codes.includes(g)){game=g;connect(true,hostRoom)}
 else if(codes.includes(g))select(g);
 else{gallery();if(q.get('room')==='1')byId('room').click()}
})()
})();
