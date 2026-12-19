import {cover,tint} from './covers.js';
import {titles,themes,tracks,strings} from './words.js';
import {audioInfo} from './wave.js';

const $=id=>document.getElementById(id);
const languages=['ko','en','ja'];
const params=new URLSearchParams(location.search);
let lang=Math.max(0,languages.indexOf(params.get('lang')||location.hash.slice(1)));
let index=Math.max(0,tracks.findIndex(t=>t[0]===params.get('song')));
const tr=k=>strings[k][lang];
const group=()=>Math.floor(index/2);
const info=()=>audioInfo[tracks[index][0]];
const length=()=>pair?10.6:info().seconds;
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
let pair=false,step=0,answer=false,point=0,elapsed=0,seek=false,playing=false,waiting=false;
let ctx,master,bodyGain,lowGain,current,epoch=0,anim,copyTimer;
const cache=new Map();
function address(i){
 const u=new URL(location.href);
 u.hash=''; u.search='';
 if(lang)u.searchParams.set('lang',languages[lang]);
 u.searchParams.set('song',tracks[i][0]);
 return u.href;
}
function setLanguage(l){
 lang=l;
 document.documentElement.lang=languages[lang];
 document.title=tr('title')+' · '+tr('brand');
 languages.forEach((k,j)=>$(k).setAttribute('aria-pressed',l===j));
 document.querySelectorAll('[data-i]').forEach(el=>el.textContent=tr(el.dataset.i));
 document.querySelectorAll('[data-tip]').forEach(el=>el.setAttribute('aria-label',tr(el.dataset.tip)));
 $('back').href=$('original').href=lang===1?'../#en':'../';
 $('library').innerHTML=themes.map((theme,g)=>{
  let s='<section class="pair"><h3><span>0'+(g+1)+'</span>'+theme[lang]+'</h3>';
  for(let j=g*2;j<g*2+2;j++){
   const [id,label,voice]=tracks[j];
   s+='<button class="album" data-index="'+j+'">'+cover(j)+'<span><strong>'+label[lang]+'</strong><em>'+voice+'　·　'+clock(audioInfo[id].seconds)+'</em></span><i aria-hidden="true">▷</i></button>';
  }
  return s+'<button class="duo" data-pair="'+g+'">♫　'+tr('compare')+'　→</button></section>';
 }).join('');
 $('notice').textContent='';
 renderTrack();levels();
}
function renderTrack(){
 const [id,label,voice,line,title,note]=tracks[index];
 $('sleeve').innerHTML=cover(index,true);
 document.documentElement.style.setProperty('--label',tint[index]);
 $('tag').textContent='0'+(index+1)+'　/　'+label[lang]+'　·　'+voice;
 $('song').textContent=titles[group()===1?1:0][lang];
 $('line').textContent='“'+line+'”';
 $('line').lang=voice.toLowerCase();
 if(voice.toLowerCase()!==languages[lang]){
  const gloss=document.createElement('span');
  gloss.lang=languages[lang];gloss.textContent=themes[group()===1?1:0][lang];
  $('line').appendChild(gloss);
 }
 $('noteTitle').textContent=title[lang];$('note').textContent=note[lang];
 const data=info(),start=pair?data.start:0;
 let heights=data.peaks;
 if(pair){
  const first=128*start/data.seconds;
  heights=Array.from({length:90},(_,i)=>{
   const x=first+128*i*length()/90/data.seconds;
   const j=Math.floor(x);
   return data.peaks[j]+(data.peaks[j+1]-data.peaks[j])*(x-j);
  });
 }
 $('wave').innerHTML=heights.map(v=>'<b style="--v:'+Math.max(5,Math.min(100,(v/85)**2*92))+'%"></b>').join('');
 $('end').textContent=clock(length());
 $('one').textContent='▶ '+tracks[2*group()][1][lang];
 $('two').textContent='▶ '+tracks[2*group()+1][1][lang];
 state();draw();
}
function state(){
 $('play').textContent=waiting?'× '+tr('loading'):playing?tr('pause'):point>0||pair?tr('resume'):tr('play');
 $('duet').textContent=pair?tr('stop'):tr('duet');
 $('duet').setAttribute('aria-pressed',pair);
 $('vote').hidden=!answer;
 $('mode').textContent=pair?tr('clip')+'　'+(step+1)+' / 2':tr('full');
 document.body.classList.toggle('playing',playing);
 document.querySelectorAll('.album').forEach((item,i)=>{
  item.setAttribute('aria-pressed',i===index);
  item.lastElementChild.textContent=i===index&&playing?'Ⅱ':'▶';
 });
 document.querySelectorAll('.pair').forEach((item,g)=>item.classList.toggle('active',group()===g));
}
function here(){return playing?Math.max(0,Math.min(length(),ctx.currentTime-elapsed)):point}
function draw(){
 const sec=here(),x=sec/length();
 $('time').textContent=clock(sec);
 $('seek').value=x*1000;
 $('seek').setAttribute('aria-valuetext',clock(sec)+' / '+clock(length()));
 $('wave').style.setProperty('--x',100*x+'%');
 const bars=$('wave').children;
 for(let j=0;j<bars.length;j++)bars[j].classList.toggle('lit',j<bars.length*x);
}
function tick(){
 draw();
 if(playing)anim=requestAnimationFrame(tick);
}
function levels(){
 const db=Number($('amp').value),vol=Number($('volume').value);
 const fixed=$('b').getAttribute('aria-pressed')==='true';
 $('a').setAttribute('aria-pressed',!fixed);
 $('b').setAttribute('aria-pressed',fixed);
 $('knob').style.transform='rotate('+(135+270*db/22)+'deg)';
 $('db').textContent=db+' dB'; $('level').textContent=vol+'%';
 $('night').textContent=db===-22?tr('reset'):tr('night');
 $('night').setAttribute('aria-pressed',db===-22);
 $('hint').textContent=tr(db===0?'hint':fixed?'fixed':'together');
 if(!master)return;
 const ratio=10**(db/20);
 // Mix g * original + (1-g) * low. At unity the source is untouched.
 master.gain.setTargetAtTime(vol/100,ctx.currentTime,.014);
 bodyGain.gain.setTargetAtTime(ratio,ctx.currentTime,.021);
 lowGain.gain.setTargetAtTime(fixed?1-ratio:0,ctx.currentTime,.021);
}
function setup(){
 if(ctx)return;
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();bodyGain=ctx.createGain();lowGain=ctx.createGain();
 master.gain.value=lowGain.gain.value=0;
 bodyGain.connect(master);lowGain.connect(master);master.connect(ctx.destination);levels();
}
// Forward and reverse Butterworth sections keep the low layer in time with the original.
function isolateLow(input){
 const {numberOfChannels:channels,length:n,sampleRate:sr}=input;
 const output=ctx.createBuffer(channels,n,sr);
 const w=Math.tan(Math.PI*120/sr),norm=1/(1+Math.SQRT2*w+w*w);
 const b=w*w*norm,a1=2*(w*w-1)*norm,a2=(1-Math.SQRT2*w+w*w)*norm;
 for(let ch=0;ch<channels;ch++){
  const x=input.getChannelData(ch),y=output.getChannelData(ch);
  for(const dir of [1,-1]){
   let z1=0,z2=0;
   for(let i=dir>0?0:n-1;i>=0&&i<n;i+=dir){
    const v=(dir>0?x[i]:y[i])*b;
    const sample=v+z1;
    z1=2*v-a1*sample+z2;z2=v-a2*sample;y[i]=sample;
   }
  }
 }
 return output;
}
async function loadSong(id){
 if(cache.has(id))return cache.get(id);
 const task=(async()=>{
  const response=await fetch('tracks/'+id+'.mp3');
  if(!response.ok)throw Error('Audio unavailable');
  const data=await ctx.decodeAudioData(await response.arrayBuffer());
  return [data,isolateLow(data)];
 })();
 cache.set(id,task);
 if(cache.size>2)cache.delete(cache.keys().next().value);
 try{return await task}catch(err){cache.delete(id);throw err}
}
function silence(){
 epoch++;cancelAnimationFrame(anim);
 if(current){
  const now=ctx.currentTime;
  for(const [s,g] of current){
   s.onended=null;g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.006);
   s.stop(now+.035);
  }
  current=null;
 }
 waiting=false;playing=false;
}
function pause(){
 point=here();silence();state();draw();
}
async function start(){
 silence();
 const token=epoch;
 answer=false;waiting=true;$('notice').textContent='';state();
 try{
  setup();
  if(ctx.state!=='running')await ctx.resume();
  if(epoch!==token)return;
  const buffers=await loadSong(tracks[index][0]);
  if(epoch!==token)return;
  if(point>=length()-.05)point=0;
  const offset=point+(pair?info().start:0),startTime=ctx.currentTime+.045;
  const duration=Math.min(length()-point,buffers[0].duration-offset),gain=pair?10**(info().trim/20):1;
  current=buffers.map((buffer,n)=>{
   const s=ctx.createBufferSource(),g=ctx.createGain();
   s.buffer=buffer;s.connect(g).connect(n?lowGain:bodyGain);
   g.gain.setValueAtTime(0,startTime);
   g.gain.linearRampToValueAtTime(gain,startTime+Math.min(.02,duration/4));
   g.gain.setValueAtTime(gain,startTime+duration-Math.min(pair ? .38 : .04,duration/3));
   g.gain.linearRampToValueAtTime(0,startTime+duration);
   s.start(startTime,offset,duration);return [s,g];
  });
  current[0][0].onended=()=>{
   if(token!==epoch)return;
   current=null;cancelAnimationFrame(anim);playing=false;point=0;
   if(pair&&!step){index++;step=1;renderTrack();start();return}
   answer=pair;pair=false;renderTrack();
  };
  elapsed=startTime-point;waiting=false;playing=true;state();tick();
  if(pair&&!step)loadSong(tracks[index+1][0]).catch(()=>{});
 }catch(e){
  if(epoch!==token)return;
  silence();state();$('notice').textContent=tr('error');
 }
}
function choose(i,go=true){
 silence();index=(i+tracks.length)%tracks.length;
 pair=false;point=0;answer=false;renderTrack();
 if(go)start();
}
$('library').onclick=e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.pair!==undefined){
  compare(Number(button.dataset.pair));
 }else{
  const i=Number(button.dataset.index);
  if(index===i&&!pair&&!answer){toggle()}else{choose(i)}
 }
 if(document.querySelector('.primary').getBoundingClientRect().top<0||window.innerWidth<711)document.querySelector('.primary').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
};
function toggle(){if(waiting||playing)pause();else start()}
$('play').onclick=toggle;
function compare(g){
 silence();index=2*g;step=0;point=0;pair=true;answer=false;renderTrack();start();
}
$('duet').onclick=()=>pair?choose(index,false):compare(group());
$('prev').onclick=()=>choose(index-1);
$('next').onclick=()=>choose(index+1);
$('one').onclick=()=>choose(2*group());
$('two').onclick=()=>choose(2*group()+1);
$('solo').onclick=()=>choose(index);
$('seek').oninput=e=>{
 const x=Number(e.target.value)/1000;
 if(playing||waiting){seek=true;pause()}
 point=Math.min(length()-.05,length()*x);state();draw();
};
$('seek').onchange=()=>{if(seek){seek=false;start()}};
$('volume').oninput=$('amp').oninput=levels;
$('night').onclick=()=>{$('amp').value=+$('amp').value===-22?0:-22;levels()};
for(const k of ['a','b'])$(k).onclick=()=>{$('b').setAttribute('aria-pressed',k==='b');levels()};
const knob=$('knob');let drag;
knob.onpointerdown=e=>{knob.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,Number($('amp').value)]};
knob.onpointermove=e=>{
 if(!knob.hasPointerCapture(e.pointerId)||!drag)return;
 $('amp').value=drag[2]+(e.clientX-drag[0]+drag[1]-e.clientY)/4;levels();
};
$('share').onclick=async()=>{
 const url=address(index);clearTimeout(copyTimer);
 try{await navigator.clipboard.writeText(url);$('notice').textContent=tr('copied');copyTimer=setTimeout(()=>$('notice').textContent='',2800)}
 catch{window.prompt(tr('share'),url)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(playing||waiting))pause()});
window.addEventListener('pagehide',pause);
languages.forEach((k,i)=>$(k).onclick=()=>{setLanguage(i);history.replaceState(null,'',address(index))});
setLanguage(lang);
