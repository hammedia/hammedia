/* Moonlit market. Original illustrations and independent timed games. */
(function(){
'use strict';
let serial=0;
const names=['딸기','포도','귤','청포도'];
const pal=[['#ff9981','#df453f','#a92f35'],['#bb8bee','#8654b5','#56377e'],['#ffd279','#f49a38','#c56527'],['#c5e997','#82b956','#518449']];
const spark=(x,y,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 -8 Q2 -2 7 0 Q2 2 0 8 Q-2 2 -7 0 Q-2 -2 0 -8Z" fill="#fff6d2" stroke="none"/>';
function art(kind,glaze=false){
 const id='ms'+(++serial), p=pal[kind];
 const berry=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+'f)" stroke="'+p[2]+'" stroke-width="1.2"/><ellipse cx="'+(x-r*.32)+'" cy="'+(y-r*.42)+'" rx="'+r*.33+'" ry="'+r*.16+'" fill="#fff4d9" opacity=".83" stroke="none" transform="rotate(-27 '+x+' '+y+')"/>';
 let body='';
 if(kind===0){
 body='<path d="M21 30 Q14 10 31 9 Q41 7 48 16 Q59 7 69 14 Q82 21 71 42 Q63 61 48 76 Q36 69 24 48 Q18 38 21 30Z" fill="url(#'+id+'f)" stroke="'+p[2]+'"/><path d="M25 20 Q38 17 44 22 Q42 12 49 5 Q53 12 52 21 Q65 14 72 20 Q61 24 55 29 L45 24 Q36 28 25 20Z" fill="#60944e" stroke="#426e42"/>';
 for(const [x,y] of [[30,33],[45,36],[60,32],[35,47],[53,48],[44,61],[64,41]])body+='<ellipse cx="'+x+'" cy="'+y+'" rx="1.5" ry="2.7" fill="#ffcf82" stroke="none" transform="rotate(19 '+x+' '+y+')"/>';
 body+='<path d="M27 28 Q24 33 28 40" fill="none" stroke="#ffe2c7" stroke-width="3" stroke-linecap="round"/>';
 }else if(kind===1||kind===3){
 body='<path d="M47 22 Q48 9 57 5 M48 15 Q34 3 25 10 Q32 21 46 20" fill="#6b9b55" stroke="#4b7446" stroke-width="2"/>';
 for(const [x,y,r] of [[38,28,12],[57,28,12],[29,44,12],[48,45,13],[67,44,12],[38,59,12],[57,59,12],[47,73,10]])body+=berry(x,y,r);
 }else{
 body='<circle cx="48" cy="45" r="31" fill="url(#'+id+'f)" stroke="'+p[2]+'"/><path d="M47 16 Q47 9 52 6 M48 17 Q36 6 25 14 Q34 24 47 20 Q62 9 72 16 Q61 25 48 20" fill="#65994d" stroke="#4b7446" stroke-width="2"/><path d="M26 34 Q30 24 39 22" fill="none" stroke="#fff0bc" stroke-width="4" stroke-linecap="round"/>';
 for(const [x,y] of [[35,52],[52,59],[62,42],[40,65],[67,53]])body+='<circle cx="'+x+'" cy="'+y+'" r="1.5" fill="#bd6e30" opacity=".65"/>';
 }
 if(glaze)body+='<path d="M24 28 Q28 12 44 12 M62 20 Q74 27 68 42" fill="none" stroke="#fff9de" stroke-width="3.5" stroke-linecap="round" opacity=".86"/>'+spark(70,22,.7)+spark(27,50,.42);
 return '<svg viewBox="0 0 96 88" aria-hidden="true"><defs><radialGradient id="'+id+'f" cx="32%" cy="23%" r="78%"><stop stop-color="'+p[0]+'"/><stop offset=".58" stop-color="'+p[1]+'"/><stop offset="1" stop-color="'+p[2]+'"/></radialGradient></defs><g stroke-width="1.4" stroke-linejoin="round">'+body+'</g></svg>';
}
function ball(state,angle,sauced=false){
 const id='tb'+(++serial);
 return '<svg viewBox="0 0 88 88" aria-hidden="true"><defs><radialGradient id="'+id+'" cx="32%" cy="24%" r="75%"><stop stop-color="#ffe4a0"/><stop offset=".52" stop-color="'+(state?'#dc883d':'#efbe72')+'"/><stop offset="1" stop-color="#a6572d"/></radialGradient></defs><g transform="rotate('+angle+' 44 44)"><circle cx="44" cy="44" r="33" fill="url(#'+id+')" stroke="#874a2c" stroke-width="1.6"/><path d="M20 35 Q26 17 43 16" fill="none" stroke="#fff0bd" stroke-width="4" stroke-linecap="round"/>'+[[32,38],[46,27],[58,45],[39,55],[54,60],[24,47]].map(([x,y],i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(2+i%3)+'" ry="2" fill="#a35d34" opacity=".7"/>').join('')+(sauced?'<g fill="none" stroke="#854222" stroke-width="3.8" stroke-linecap="round"><path d="M18 33 Q40 23 67 30 M15 43 Q40 33 72 41 M19 54 Q43 43 70 51 M28 65 Q45 55 62 60"/></g><g fill="#f6d7a0"><path d="M27 28 l7 -6 3 5 -7 3Z M45 32 l8 -7 4 4 -7 5Z M38 49 l6 -5 5 4 -8 4Z M54 56 l7 -6 3 5 -7 4Z"/></g><g fill="#57884d"><circle cx="32" cy="42" r="1.8"/><circle cx="52" cy="39" r="1.6"/><circle cx="45" cy="61" r="1.7"/></g>':'')+'</g></svg>';
}
function setup(ctx,cls){
 const root=ctx.root; root.innerHTML=''; root.classList.add('ms-game',cls);
 let raf=0,live=true;
 const sound=(s)=>{if(ctx.fx)ctx.fx(s);};
 const buzz=()=>{if(ctx.buzz)ctx.buzz(18);};
 const score=(n)=>ctx.score(n);
 const finish=()=>{live=false;cancelAnimationFrame(raf);root.removeEventListener('click',click);root.classList.remove('ms-game',cls);root.innerHTML='';};
 let click=()=>{};
 const onClick=(fn)=>{click=fn;root.addEventListener('click',click);};
 const loop=(fn)=>{const tick=()=>{if(!live)return;if(ctx.remaining()<=0){return;}fn(performance.now());raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);};
 return {root,sound,buzz,score,finish,onClick,loop};
}
function fruit(ctx){
 const g=setup(ctx,'ms-fruit'); let total=0,order=[],picked=[],stage=0,started=0,notice='';
 const rand=()=>Math.min(3,Math.floor(ctx.random()*4));
 function next(message=''){order=Array.from({length:3},rand);picked=[];stage=0;notice=message;render();}
 function render(){
 const coated=stage>0;
 g.root.innerHTML='<section class="ms-card"><div class="ms-kicker">✦ 달빛 야시장 · 과일 가게</div><h2>반짝 탕후루</h2><p class="ms-guide">'+(stage===0?'주문 순서대로 과일을 꼬치에 꽂아요.':stage===1?'설탕에 꼬치를 담가 반짝 코팅해요.':'빛이 별에 닿을 때 바삭 깨요! 너무 늦으면 설탕이 타요.')+'</p><div class="ms-order"><small>손님 주문</small><div class="ms-recipe">'+order.map((n,i)=>'<span class="'+(i<picked.length?'is-done':'')+'">'+art(n,coated)+'</span>').join('')+'</div></div><div class="ms-skewer '+(coated?'is-glazed':'')+'"><i></i>'+[0,1,2].map((_,i)=>picked[i]===undefined?'<b class="ms-empty"></b>':'<b>'+art(picked[i],coated)+'</b>').join('')+'</div>'+
 (stage===0?'<div class="ms-fruits">'+names.map((n,i)=>'<button data-fruit="'+i+'">'+art(i)+'<span>'+n+'</span></button>').join('')+'</div>':stage===1?'<button class="ms-action" data-dip>설탕 코팅하기 ✦</button>':'<div class="ms-meter"><b>★</b><i></i></div><button class="ms-action" data-crack>바삭 깨기</button>')+
 '<div class="ms-note" aria-live="polite">'+(notice||'완성할 때마다 손님이 바뀌어요')+'</div></section>';
 }
 g.onClick(e=>{
 const b=e.target.closest('button');if(!b||!g.root.contains(b))return;
 if(b.hasAttribute('data-fruit')&&stage===0){
 const n=Number(b.dataset.fruit);
 if(n!==order[picked.length]){picked=[];notice='순서가 달라요! 주문을 보고 처음부터 다시 꽂아요.';g.sound('tap');g.buzz();render();return;}
 picked.push(n);notice='좋아요! '+picked.length+'/3';g.sound('tap');g.buzz();
 if(picked.length===3){stage=1;notice='꼬치가 완성됐어요';}render();
 }else if(b.hasAttribute('data-dip')&&stage===1){stage=2;started=performance.now();notice='빛을 맞춰요!';g.sound('dough');g.buzz();render();}
 else if(b.hasAttribute('data-crack')&&stage===2){
 const pos=(performance.now()-started)/2200;
 if(pos>1||pos<.3){g.sound('tap');g.buzz();next(pos>1?'설탕이 탔어요. +0점 · 새 주문!':'아직 끈적해요. +0점 · 새 주문!');return;}
 const bonus=pos>=.56&&pos<=.76,gain=bonus?4:2;total+=gain;g.score(total);g.sound('bite');g.buzz();next((bonus?'별에 딱! ':'바삭! ')+'+'+gain+'점');
 }
 });
 next();g.loop(now=>{if(stage===2){const pos=(now-started)/2200,i=g.root.querySelector('.ms-meter i');if(i)i.style.left=Math.min(100,Math.max(0,pos*100))+'%';if(pos>1.15){g.sound('tap');next('설탕이 탔어요. +0점 · 새 주문!');}}});
 return g.finish;
}
function tako(ctx){
 const g=setup(ctx,'ms-tako');let total=0,holes=[],stage=0,notice='',start=0,turned=0;
 function next(){stage=0;turned=0;start=performance.now();holes=Array.from({length:6},(_,i)=>({delay:Math.floor(ctx.random()*400)+i*95,done:false,grade:0,shown:''}));render();}
 function age(h,now){return now-start-h.delay;}
 function grade(a){return a<650?'raw':a<=2000?'good':a<=2850?'dark':'burnt';}
 const labels={raw:'굽는 중',good:'굴려요',dark:'진하게',burnt:'탔어요'};
 function render(){
 g.root.innerHTML='<section class="ms-card"><div class="ms-kicker">✦ 달빛 야시장 · 철판 가게</div><h2>동글 타코야키</h2><p class="ms-guide">'+(stage===0?'노릇할 때 굴려요. 늦으면 타서 판매 점수가 줄어요.':'소스를 뿌리고 손님에게 건네요!')+'</p><div class="ms-pan">'+holes.map((h,i)=>'<button data-hole="'+i+'" aria-label="'+(i+1)+'번 타코야키" class="'+(h.done?'grade-'+h.grade:'')+'" '+(h.done?'disabled':'')+'><span>'+ball(h.done,h.done?120:0,stage===2)+'</span><small>'+(h.done?['','잘 구움','진하게','탔어요'][h.grade]:'굽는 중')+'</small></button>').join('')+'</div>'+
 (stage===1?'<button class="ms-action" data-sauce>소스 뿌리기</button>':stage===2?'<div class="ms-sauce">〰 소스와 가쓰오부시 ✦</div><button class="ms-action" data-sell>손님에게 판매</button>':'<div class="ms-progress">굴리기 '+turned+' / 6</div>')+
 '<div class="ms-note" aria-live="polite">'+(notice||'초록 테두리가 켜지면 돌려요')+'</div></section>';
 }
 g.onClick(e=>{
 const b=e.target.closest('button');if(!b||!g.root.contains(b))return;
 if(b.hasAttribute('data-hole')&&stage===0){
 const h=holes[Number(b.dataset.hole)];if(!h||h.done)return;
 const kind=grade(age(h,performance.now()));
 if(kind==='raw'){notice='아직 설익었어요! 노릇할 때 다시 눌러요.';g.sound('tap');}
 else {h.done=true;h.grade=kind==='good'?1:kind==='dark'?2:3;turned++;g.sound('dough');g.buzz();notice=kind==='good'?'노릇하게 굴렸어요!':kind==='dark'?'조금 진해졌어요.':'탔어요! 이 알은 점수가 없어요.';if(turned===6){stage=1;notice='모두 굴렸어요!';}}
 render();
 }else if(b.hasAttribute('data-sauce')&&stage===1){stage=2;g.sound('paper');g.buzz();notice='향긋한 소스가 올라갔어요';render();}
 else if(b.hasAttribute('data-sell')&&stage===2){const good=holes.filter(h=>h.grade===1).length,dark=holes.filter(h=>h.grade===2).length,burnt=holes.filter(h=>h.grade===3).length;
 const gain=good+dark===0?0:Math.max(0,2+Math.round(good/2)-burnt);total+=gain;g.score(total);g.sound('bite');g.buzz();next();notice='판매 완료! +'+gain+'점 · 탔어요 '+burnt+'개';const n=g.root.querySelector('.ms-note');if(n)n.textContent=notice;}
 });
 next();g.loop(now=>{
 if(stage!==0)return;
 g.root.querySelectorAll('[data-hole]').forEach(b=>{
 const h=holes[Number(b.dataset.hole)];if(h.done)return;
 const kind=grade(age(h,now));if(h.shown===kind)return;h.shown=kind;
 b.classList.toggle('is-ready',kind==='good');b.classList.toggle('is-hot',kind==='dark');b.classList.toggle('is-burnt',kind==='burnt');
 b.querySelector('small').textContent=labels[kind];
 });
 });
 return g.finish;
}
window.MalangStalls={fruit,tako};
})();
