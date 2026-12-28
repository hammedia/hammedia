'use strict';
const $=s=>document.querySelector(s), page=$('#page'),stage=$('#stage');
let msgTimer;
function tell(s){clearTimeout(msgTimer);$('#toast').textContent=s;msgTimer=setTimeout(()=>$('#toast').textContent='',4200)}
function show(mode,html){
  stopLine();stage.className=mode; page.innerHTML=html;
  page.style.animation='none';void page.offsetWidth;page.style.animation='';
  window.scrollTo(0,0);page.focus({preventScroll:true})
}
const btn=(id,what,cls='primary')=>'<button type="button" id="'+id+'" class="'+cls+'">'+what+'</button>';
const act=(id,fn)=>document.getElementById(id).onclick=fn;
const snd=Object.fromEntries(['rain','bell','hello','noodles','debt','luck'].map(s=>[s,new Audio('media/'+s+'.mp3')]));
let line,on=true,ambient=false;
for(const a of Object.values(snd))a.volume=.95;
snd.rain.loop=true;snd.rain.volume=.42;snd.bell.volume=.53;
function play(a){a.play().catch(()=>{})}
function stopLine(){if(line){line.pause();line=null}}
function speak(name){stopLine();line=snd[name];line.currentTime=0;if(on)play(line)}
function bell(){if(on){snd.bell.currentTime=0;play(snd.bell)}}
function rain(active){ambient=active;if(on&&active)play(snd.rain);else snd.rain.pause()}
act('sound',()=>{
 on=!on;$('#sound').setAttribute('aria-pressed',on);$('#sound').setAttribute('aria-label',on?'소리 끄기':'소리 켜기');
 Object.values(snd).forEach(a=>a.muted=!on);
 if(on){if(line){line.currentTime=0;play(line)}else bell();rain(ambient)}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){snd.rain.pause();stopLine();snd.bell.pause()}else rain(ambient)
});
(function weather(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const c=$('#rain').getContext('2d');
 const drops=Array.from({length:94},()=>[Math.random()*560,Math.random()*920,Math.random()*15+8]);
 let t=0;
 function tick(now){
  if(!['gate','hello'].includes(stage.className)){setTimeout(()=>requestAnimationFrame(tick),350);return}
  requestAnimationFrame(tick);if(now-t<28)return;t=now;
  c.clearRect(0,0,500,900);c.lineWidth=1;c.strokeStyle='rgba(201,228,248,.4)';c.beginPath();
  for(const d of drops){let [x,y,l]=d;c.moveTo(x,y);c.lineTo(x-l/7,y+l);d[0]-=l/7;d[1]+=l;if(y>900){d[0]=Math.random()*600;d[1]=-22}}
  c.stroke();
 }
 requestAnimationFrame(tick)
})();
function gate(){
 rain(false);
 show('gate','<h1 class="logo"><img src="media/title.png" alt="달빛객잔"><span class="seal">월하</span></h1><p class="subtitle">외상값 받으러 왔습니다</p>'+btn('enter','객잔에 들기'));
 act('enter',()=>{
  rain(true);bell();
  show('hello','<p class="eyebrow">십 년 만에 돌아온 밤</p><p class="tale">“아이고, 대협. 드디어 오셨군요.<br>외상값 받으러 왔습니다.”</p><div class="stack">'+btn('paid','어? 나 밥값 다 냈는데?')+btn('who','누구랑 먹었더라…','secondary')+'</div>');
  speak('hello');act('paid',()=>ledger(true));act('who',()=>ledger(false))
 })
}
function ledger(paid){
 const lines=['눈 오던 날, 국수 두 그릇.','한 그릇은 대협이 드셨고,','나머지 한 그릇은…'];
 show('inside','<p class="eyebrow">'+(paid?'그럼 장부를 보시지요':'그분 성함이 번졌네요')+'</p>'+
 '<div id="book" class="paper"><img class="ink" alt="외상 장부" src="media/debt.png">'+
 lines.map((s,i)=>'<button class="rune" aria-label="먹자국 '+(i+1)+' 비추기" style="--pos:'+ [24,73,43][i]+'%"><span>'+s+'</span></button>').join('')+
 '<svg id="lamp" viewBox="0 0 54 98" aria-hidden="true"><path d="M27 1v96M21 82l-2 13m14-13 2 13" stroke="#bc3b14" stroke-width="3"/><path d="M14 20q13-33 26 0" stroke="#392117" fill="none" stroke-width="3"/><rect x="10" y="16" width="34" height="59" rx="4" fill="#572714"/><ellipse cx="27" cy="45" rx="25" ry="26" fill="#ce3612"/><ellipse cx="27" cy="45" rx="19" ry="26" fill="#ff8024"/><ellipse cx="27" cy="45" rx="11" ry="26" fill="#ffdc5a"/><path d="M4 35H50M3 45H51M4 55H50" stroke="#a03c19" opacity=".5"/></svg></div>'+
 '<p id="guide">등불을 끌어 세 꽃을 비춰 보세요.<br><small>꽃을 하나씩 눌러도 돼요.</small></p>');
 const b=$('#book'),r=[...b.querySelectorAll('.rune')];let n=0;
 function light(el){
  if(el.classList.contains('lit'))return;
  el.classList.add('lit');el.removeAttribute('aria-label');bell();n++;
  $('#guide').innerHTML=n===3?btn('read','남은 한 줄 읽기'):'등불로 비춘 꽃　'+n+' / 3<br><small>남은 꽃도 비춰 보세요.</small>';
  if(n===3){b.classList.add('done');act('read',noodles)}
 }
 function drag(e){
  if(n===3)return;
  const bounds=b.getBoundingClientRect(),clamp=x=>Math.max(3,Math.min(x,97));
  b.style.setProperty('--x',clamp(100*(e.clientX-bounds.left)/bounds.width)+'%');
  b.style.setProperty('--y',clamp(100*(e.clientY-bounds.top)/bounds.height)+'%');
  for(const el of r){
   const a=el.getBoundingClientRect();
   if(Math.hypot(e.clientX-a.left-a.width*parseFloat(el.style.getPropertyValue('--pos'))/100,e.clientY-a.top-a.height/2)<53)light(el)
  }
 }
 b.onpointerdown=e=>{(e.target.closest(".rune")||b).setPointerCapture(e.pointerId);drag(e)};
 b.onpointermove=e=>{if(e.buttons===1)drag(e)};
 r.forEach(el=>el.onclick=()=>light(el))
}
function noodles(){
 show('inside','<article class="paper fold"><img class="food" src="media/bowl.webp" alt="눈 오는 창가의 국수 두 그릇"><p>눈 오던 날, 국수 두 그릇.<br>한 그릇은 대협이 드셨고,<br>다른 한 그릇은 대협이<br>돌아올 때까지 <strong>기다린 분</strong>이<br>드셨습니다.</p></article>'+btn('turn','장부 뒤집기'));
 speak('noodles');
 act('turn',()=>{
  show('inside','<article class="paper flip"><img class="food" src="media/bowl.webp" alt="그날의 두 그릇"><p>밥값은 그분이 다 내셨죠.<br>대협이 아직 못 갚은 건,<br><strong>“같이 밥 먹자.”</strong><br>그 한마디요.</p></article>'+btn('draw','오늘의 운세 뽑기'));
  speak('debt');act('draw',draw)
 })
}
const fortunes=['해 질 무렵 전한 한마디에 답이 옵니다.','따뜻한 국물 한 술에 긴 공백이 녹습니다.','둘만 아는 별명으로 불러 보세요.'];
function draw(){
 show('inside','<h2>누구 얼굴이 떠올랐나요?</h2><div class="twigs">'+['달','눈','별'].map((s,i)=>btn('twig'+i,s,'')).join('')+'</div><p>마음 가는 패를 하나 뽑아 보세요.</p>');
 fortunes.forEach((s,i)=>act('twig'+i,()=>fortune(i,true)))
}
function fortune(i,voice){
 const text='오늘은 귀인을 만날 운입니다. 단, 먼저 연락하셔야 합니다. '+fortunes[i];
 show('inside','<article class="paper fold"><img class="ink" src="media/luck.png" alt="오늘의 운세"><p>오늘은 귀인을 만날 운입니다.<br><strong>단, 먼저 연락하셔야 합니다.</strong></p><hr style="width:42%;border:1px solid #bd8f57;margin:22px auto"><p>'+fortunes[i]+'</p></article><div class="stack">'+btn('write','그 사람에게 수배장 쓰기')+btn('sendluck','운세만 나누기','secondary')+btn('again','다시 한 판','quiet')+'</div>');
 if(voice)speak('luck');
 act('again',gate);act('sendluck',()=>sendText(text+(online?'\n'+base:'')));act('write',()=>compose(i))
}
