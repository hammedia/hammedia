'use strict';
const el=id=>document.getElementById(id);
const card=el('card'),shop=el('shop'),note=el('note'),day=el('day'),hour=el('hour'),minute=el('minute');
const weekday=n=>'일월화수목금토'[new Date(2027,0,n).getDay()];
const clock=h=>(h<12?'오전 ':'오후 ')+(h%12||12)+'시';
for(let d=1;d<=31;d++)day.add(new Option(d+'일 ('+weekday(d)+')',d));
for(let h=0;h<24;h++)hour.add(new Option(clock(h),h));
for(let m=0;m<60;m++)minute.add(new Option(String(m).padStart(2,'0')+'분',m));
day.value='2';hour.value='10';
let theme='sunrise';
function render(){
  const name=shop.value.trim()||'골목식당';
  const date='1월 '+day.value+'일 '+weekday(+day.value)+'요일';
  const time=clock(+hour.value)+(+minute.value?' '+minute.value+'분':'');
  const line=note.value.trim();
  drawCard(card,{shop:name,date,time,note:line,theme});
  const text=name+' 새해 첫 영업 안내\n2027년 '+date+' '+time+'에 문을 엽니다.'+(line?'\n'+line:'');
  el('text').textContent=text;
  card.setAttribute('aria-label',text);
  el('message').textContent='';
  el('fallback').hidden=true;
  el('fallback').open=false;
}
for(const field of [shop,note,day,hour,minute])field.addEventListener('input',render);
for(const b of document.querySelectorAll('[data-theme]'))b.onclick=()=>{
  document.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
  b.setAttribute('aria-pressed','true');theme=b.dataset.theme;render();
};
function check(){
  if(shop.value.trim())return true;
  shop.focus();
  shop.setCustomValidity('예시 대신 가게 이름을 먼저 적어 주세요.');
  shop.reportValidity();shop.setCustomValidity('');return false;
}
function fallback(open=true){
  el('fallback').open=open;
  el('after-save').hidden=false;
  el('exported').src=card.toDataURL('image/png');
  el('fallback').hidden=false;
}
function file(){
  return new Promise((resolve,reject)=>card.toBlob(blob=>blob?resolve(new File([blob],'2027-01-'+day.value.padStart(2,'0')+'-open.png',{type:'image/png'})):reject(),'image/png'));
}
el('save').onclick=async()=>{
  if(!check())return;
  try{
    const f=await file(),a=document.createElement('a');
    a.download=f.name;a.href=URL.createObjectURL(f);
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    fallback(false);
  }catch{fallback();}
};
if(navigator.share && navigator.canShare?.({files:[new File([''],'card.png',{type:'image/png'})]})){
  el('share').hidden=false;
  el('share').onclick=async()=>{
    if(!check())return;
    try{await navigator.share({files:[await file()]});}
    catch(e){if(e.name!=='AbortError')fallback();}
  };
}
el('copy').onclick=async()=>{
  if(!check())return;
  try{await navigator.clipboard.writeText(el('text').textContent);el('message').textContent='안내 문구를 복사했어요.';}
  catch{
    const r=document.createRange();r.selectNodeContents(el('text'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(r);
    el('message').textContent='선택한 문구를 복사해 주세요.';
  }
};
render();
