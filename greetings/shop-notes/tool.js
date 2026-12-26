'use strict';
const $=id=>document.getElementById(id);
const item=catalog.find(x=>x[0]===document.body.dataset.key);
const fields=[...document.querySelectorAll('input')],canvas=$('card');
const count=f=>Array.from(f.value.trim()).length;
const tooLong=f=>count(f)>Number(f.dataset.limit);
const sample=f=>f.dataset.sample==='yes'&&f.value===f.placeholder;
function update(){
  for(const f of fields){
    const remaining=Number(f.dataset.limit)-count(f);
    let badge=f.labels[0].querySelector('.limit');
    if(!badge){
      badge=document.createElement('small');badge.className='limit';badge.id=f.id+'-limit';
      f.labels[0].appendChild(badge);f.setAttribute('aria-describedby',badge.id);
    }
    f.setAttribute('aria-invalid',String(remaining<0));
    badge.textContent=remaining<0?(-remaining)+'자 초과 · 줄여 주세요':sample(f)?'예시 · 확인해 주세요':count(f)+' / '+f.dataset.limit;
  }
  const values=fields.map((f,i)=>f.value.trim()||(i===3?'':f.placeholder));
  const caption=[values[0]+' · '+item[1],item[7][0]+'  '+values[1],item[8][0]+'  '+values[2],values[3]].filter(Boolean).join('\n');
  paint(canvas,item,values.map((v,i)=>tooLong(fields[i])?'글자 수를 확인해 주세요':v));
  canvas.setAttribute('aria-label',caption);$('caption').textContent=caption;
  $('status').textContent='';$('backup').hidden=true;$('backup').open=false;
  $('state').textContent=fields.some(tooLong)?'긴 문장을 줄이면 그림에 들어가요.':fields.some(sample)?'예시가 남아 있어요 · 저장 전에 확인하세요':fields.slice(0,3).some(f=>!f.value.trim())?'예시 포함 · 빈칸을 채워 주세요':'내 가게 미리보기';
}
function ready(){
  const over=fields.find(tooLong);
  if(over){over.focus();over.setCustomValidity('입력한 내용이 길어요. '+over.dataset.limit+'자 안으로 줄여 주세요.');over.reportValidity();over.setCustomValidity('');return false;}
  const missing=fields.slice(0,3).find(f=>!f.value.trim());
  if(!missing){
    const labels=fields.filter(sample).map(f=>f.labels[0].firstChild.textContent);
    return !labels.length||confirm(labels.join(', ')+' 항목에 예시가 남아 있어요. 이대로 사용하시겠어요?');
  }
  missing.focus();missing.setCustomValidity('실제 내용을 입력해 주세요.');missing.reportValidity();missing.setCustomValidity('');return false;
}
for(const f of fields)f.addEventListener('input',update);
$('save').onclick=()=>{
 if(!ready())return;
 const src=canvas.toDataURL('image/png');
 $('file').src=src;$('backup').hidden=false;
 const a=document.createElement('a');a.href=src;a.download='ham-'+item[0]+'.png';document.body.appendChild(a);a.click();a.remove();
};
$('copy').onclick=async()=>{
 if(!ready())return;
 try{await navigator.clipboard.writeText($('caption').textContent);$('status').textContent='안내 글을 복사했어요.';}
 catch{const r=document.createRange();r.selectNodeContents($('caption'));getSelection().removeAllRanges();getSelection().addRange(r);$('status').textContent='선택한 글을 복사해 주세요.'}
};
$('example').onclick=()=>{
 [item[4],item[7][1],item[8][1],item[9][1]].forEach((v,i)=>{if(!fields[i].value.trim()){fields[i].value=v;fields[i].dataset.sample='yes';}});
 update();
};
update();
