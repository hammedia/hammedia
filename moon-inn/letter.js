'use strict';
const online=/^https?:$/.test(location.protocol),base=location.href.split(/[?#]/)[0];
const art={};
for(const id of ['hunt','bowl']){
 art[id]=new Image(); art[id].src='media/'+id+(id==='bowl'?'.webp':'.png')
}
let draft=['','','',''],voice=null,urls=[],take,stopTimer,clock,mic;
function release(){urls.forEach(s=>URL.revokeObjectURL(s));urls=[]}
function objectURL(blob){const s=URL.createObjectURL(blob);urls.push(s);return s}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);tell('복사했어요. 친구와의 대화에 붙여 넣으세요.')}
 catch{window.prompt('길게 눌러 복사하세요.',s)}
}
async function sendText(s){
 if(navigator.share)try{return await navigator.share({text:s})}catch(e){if(e.name==='AbortError')return}
 return copyText(s)
}
function supports(f){try{return !!(navigator.share&&navigator.canShare?.({files:[f]}))}catch{return false}}
function fileActions(f,tag,label){
 const url=objectURL(f), el=document.createElement('a');el.href=url;el.download=f.name;el.className='quiet';el.textContent=label+' 저장';
 if(supports(f)){
  const b=document.createElement('button');b.className='secondary';b.textContent=label+' 공유';b.onclick=async()=>{
   try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')tell('파일을 저장한 다음 대화창에 첨부해 보세요.')}
  };tag.append(b)
 }else el.className='secondary btn';
 tag.append(el)
}
function letterURL(fields){
 const bytes=new TextEncoder().encode(JSON.stringify(fields));
 return base+'#invite='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function readURL(){
 const data=location.hash.slice(8);
 if(!data||data.length>2500||!/^[a-zA-Z0-9_-]+$/.test(data))throw Error();
 const result=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(data.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
 if(!Array.isArray(result)||result.length!==4||result.some((s,i)=>typeof s!=='string'||s.length>[10,10,48,38][i]||!s.trim()||/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(s)))throw Error();
 return result
}
function clean(s){return s.replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()}
function controls(active){
 for(const el of page.querySelectorAll('button:not(#record),input,textarea'))el.disabled=active
}
function review(){
 const tray=$('#review');tray.replaceChildren();
 if(!voice)return;
 const a=document.createElement('audio');a.controls=true;a.src=objectURL(voice);tray.append(a);
 const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent='녹음 지우기';
 b.onclick=()=>{a.pause();voice=null;release();review()};tray.append(b)
}
function endMic(){
 clearInterval(clock);clearTimeout(stopTimer);
 if(take?.state==='recording')take.stop();
 mic?.getTracks().forEach(t=>t.stop());mic=null
}
addEventListener('pagehide',endMic);
document.addEventListener('visibilitychange',()=>{if(document.hidden)endMic()});
async function record(){
 if(take?.state==='recording'){endMic();return}
 const b=$('#record');controls(true);b.disabled=true;
 try{
  $('#review audio')?.pause();snd.bell.pause();
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();
  mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(document.hidden)throw Error();
  const chunks=[];take=new MediaRecorder(mic);
  take.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  take.onstop=()=>{
   endMic();controls(false);b.classList.remove('recording');b.textContent='목소리 녹음';
   if(chunks.length){voice=new Blob(chunks,{type:take.mimeType||chunks[0].type});release();review()}
   else tell('소리가 담기지 않았어요. 다시 녹음해 주세요.')
  };
  take.onerror=()=>{endMic();tell('녹음이 중단됐어요.')};take.start();
  b.classList.add('recording');b.textContent='■ 마치기 · 15초';let left=15;
  clock=setInterval(()=>b.textContent='■ 마치기 · '+(--left)+'초',1000);
  stopTimer=setTimeout(endMic,15000)
 }catch{endMic();controls(false);tell('마이크를 쓸 수 없어요. Safari에서 열거나 녹음 파일을 골라 주세요.')}
 finally{b.disabled=false}
}
function compose(i){
 rain(false);release();
 show('desk','<h2>누구를 수배할까요?</h2><form id="form">'+
 '<div class="pair"><label>내 별명<input id="me" maxlength="10" required placeholder="나그네"></label><label>친구 별명<input id="friend" maxlength="10" required placeholder="왕만두"></label></div>'+
 '<label>둘만 아는 추억 한 줄<textarea id="memory" required rows="2" maxlength="48" placeholder="막차 놓치고 같이 먹은 포장마차 국수, 기억나?"></textarea></label>'+
 '<label>밥 먹자는 한마디<textarea id="invite" required rows="2" maxlength="38" placeholder="금요일 저녁 어때? 이번엔 내가 살게."></textarea></label>'+
 '<div>목소리도 담을까요? <small>선택 · 최대 15초</small></div>'+
 '<div id="take">'+btn('record','목소리 녹음','secondary')+btn('choose','파일 고르기','secondary')+'<input type="file" id="file" hidden accept="audio/*,.m4a"></div>'+
 '<div id="review" class="stack"></div><small>녹음은 이 기기에서만 영상에 담아요. 파일은 앞 15초까지 써요. 새로고침하면 작성한 내용이 사라져요.</small>'+
 '<button class="primary" type="submit">수배장 미리 보기</button></form>'+btn('back','운세로 돌아가기','quiet'));
 const fields=['#me','#friend','#memory','#invite'].map($);
 fields.forEach((f,n)=>f.value=draft[n]);
 function save(){draft=fields.map(f=>clean(f.value))}
 review();act('record',record);act('choose',()=>$('#file').click());
 $('#file').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  if(!f.size||f.size>16000000){tell('16MB 안의 짧은 녹음 파일을 골라 주세요.');return}
  voice=f;release();review()
 };
 act('back',()=>{save();release();fortune(i,false)});
 $('#form').onsubmit=e=>{
  e.preventDefault();save();const bad=draft.indexOf('');
  if(bad>=0){fields[bad].focus();tell('빈칸에 둘만의 이야기를 적어 주세요.');return}
  preview(i)
 }
}
function fit(ctx,text,y,size,max,weight=700){
 ctx.font=weight+' '+size+'px "AppleMyungjo","Nanum Myeongjo","Batang",serif';
 ctx.fillText(text,450,y,max)
}
function paragraph(ctx,s,mid,limit){
 const parts=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(s)].map(t=>t.segment):Array.from(s);
 const lines=[];
 while(parts.length>limit){
  const n=Math.ceil(parts.length/limit),goal=Math.round(parts.length/n);
  let end=goal;
  for(let d=0;d<6;d++){
   const gap=[goal+d,goal-d].find(j=>j>=parts.length-limit*(n-1)-1&&j<=limit&&parts[j]===' ');
   if(gap!=null){end=gap;break}
  }
  lines.push(parts.splice(0,end).join('').trim());
  if(parts[0]===' ')parts.shift()
 }
 lines.push(parts.join('').trim());
 lines.forEach((line,i)=>fit(ctx,line,mid+(i-(lines.length-1)/2)*55,44,755,600))
}
async function paint(c,data){
 await Promise.all(Object.values(art).map(im=>im.decode()));
 const [me,friend,memory,invite]=data;
 c.width=900;c.height=1350;const p=c.getContext('2d');
 const paper=p.createRadialGradient(435,800,100,450,620,840);
 paper.addColorStop(0,'#fff2cf');paper.addColorStop(.74,'#f6dea8');paper.addColorStop(1,'#cc9656');
 p.fillStyle=paper;p.fillRect(0,0,900,1350);
 let seed=43;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 p.fillStyle='#63351414';for(let i=0;i<26000;i++)p.fillRect(rand()*900,rand()*1350,rand()*5,1.2);
 p.fillStyle='#711e11';p.fillRect(0,0,900,17);p.fillRect(0,1333,900,17);
 p.strokeStyle='#94471d';p.lineWidth=4;p.strokeRect(25,35,850,1280);p.lineWidth=1.5;p.strokeRect(34,44,832,1262);
 p.textAlign='center';p.textBaseline='middle';
 p.fillStyle='#812719';fit(p,'달 빛 객 잔    ·    무 림 첩',92,30,700);
 const title=art.hunt,w=425,h=title.height*w/title.width;

 // The letterhead is rendered as ink without embedding a font.
 const mark=document.createElement('canvas');mark.width=title.width;mark.height=title.height;
 const ink=mark.getContext('2d');ink.drawImage(title,0,0);ink.globalCompositeOperation='source-in';ink.fillStyle='#822312';ink.fillRect(0,0,mark.width,mark.height);
 p.drawImage(mark,450-w/2,198-h/2,w,h);
 p.fillStyle='#31251d';fit(p,friend+'  ·  '+me,335,58,741);fit(p,'밥 한 끼 미뤄 온 두 사람을 찾습니다',405,36,750,500);
 const b=art.bowl,sh=b.width*378/796;p.drawImage(b,0,(b.height-sh)*.77,b.width,sh,52,454,796,378);
 p.fillStyle='#822312';fit(p,'현상금    따끈한 국수 두 그릇',895,43,770);
 p.fillStyle='#372319';paragraph(p,memory,1024,17);
 p.fillStyle='#a76a37';p.fillRect(307,1130,286,2);
 p.fillStyle='#822312';paragraph(p,invite,1216,19);
 c.setAttribute('aria-label',friend+'와 '+me+'의 수배장. 현상금은 국수 두 그릇. '+memory+' '+invite)
}
const poster='<canvas id="poster" role="img" width="900" height="1350"></canvas>';
async function preview(i){
 release();
 show('desk',poster+'<div class="stack" id="options"></div>'+btn('edit','다시 고치기','quiet'));
 act('edit',()=>compose(i));
 const c=$('#poster'),box=$('#options');
 try{await paint(c,draft)}catch{tell('그림을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.');return}
 if(!c.isConnected)return;
 if(voice){
  box.insertAdjacentHTML('beforeend',btn('movie','내 목소리로 영상 만들기'));
  act('movie',async()=>{
   const button=$('#movie');controls(true);button.textContent='영상 만드는 중… 화면을 켜 두세요';
   try{
    const file=await window.makeMovie(c,voice);
    show('desk','<video playsinline controls id="film"></video><div class="stack" id="filmTools"></div>'+btn('return','수배장으로 돌아가기','quiet'));
    $('#film').src=objectURL(file);fileActions(file,$('#filmTools'),'목소리 영상');act('return',()=>preview(i))
   }catch(e){controls(false);button.textContent='영상 다시 만들기';tell(e.message||'이 기기에서 영상을 만들지 못했어요. 사진으로 보내 주세요.')}
  })
 }
 if(online){
  const link=letterURL(draft);
  box.insertAdjacentHTML('beforeend',btn('link',voice?'글만 담은 링크 보내기':'수배장 링크 보내기',voice?'secondary':'primary')+
   '<small>링크를 가진 사람은 별명과 글을 볼 수 있어요.<br>목소리는 영상으로만 보낼 수 있어요.</small>'+btn('copy','링크 복사','quiet'));
  act('link',async()=>{
   if(navigator.share)try{return await navigator.share({title:'달빛객잔 수배장',url:link})}catch(e){if(e.name==='AbortError')return}
   await copyText(link)
  });
  act('copy',()=>copyText(link))
 }
 c.toBlob(b=>{if(b&&c.isConnected)fileActions(new File([b],'달빛객잔_수배장.png',{type:'image/png'}),box,'사진')},'image/png')
}
function receive(fields){
 rain(false);
 show('gate','<h1 class="logo"><img src="media/hunt.png" alt="수배장"><span class="seal">객잔</span></h1><p class="subtitle" id="recipient"></p>'+btn('open','수배장 펼치기'));
 $('#recipient').textContent=fields[1]+' 대협을 찾습니다';
 const sender=document.createElement('p');sender.className='sender';sender.textContent=fields[0]+' 님이 보낸 밥 한 끼 초대장';$('#recipient').after(sender);
 act('open',async()=>{
  bell();show('desk',poster+'<div class="stack">'+btn('reply','밥 먹을 날 답하기')+btn('start','나도 객잔에 들기','secondary')+'</div>');
  act('start',()=>{history.replaceState(null,'',location.pathname);gate()});
  act('reply',()=>{
   show('desk','<h2>언제 만날까요?</h2><form><label>돌려줄 한마디<textarea id="answer" rows="3" maxlength="100" required></textarea></label><button class="primary">답장 나누기</button><small>보낸 친구의 대화방을 직접 골라 주세요. 공유가 안 되면 답장이 복사돼요.</small></form>'+btn('return','수배장 다시 보기','quiet'));
   $('h2').textContent=fields[0]+' 대협에게 보낼 답장';
   $('#answer').placeholder='예를 들면, 목요일은 안 되고 금요일 어때?';
   $('form').onsubmit=e=>{e.preventDefault();const answer=clean($('#answer').value);if(answer)sendText(answer);else tell('친구에게 보낼 말을 적어 주세요.')};
   act('return',()=>receive(fields))
  });
  try{await paint($('#poster'),fields)}catch{tell('연결을 확인하고 다시 열어 주세요.')}
 })
}
function boot(){
 if(location.hash.startsWith('#invite=')){
  try{return receive(readURL())}catch{tell('수배장 주소가 끊겼어요. 원래 링크를 다시 받아 주세요.')}
 }
 gate()
}
addEventListener('hashchange',()=>location.reload());boot()
