(()=>{
'use strict';
const by=id=>document.getElementById(id), status=by('note');
const url=document.querySelector('link[rel=canonical]').href;
async function copy(text){
 if(!text)return;
 try{await navigator.clipboard.writeText(text)}
 catch{
   const area=by('manual');area.hidden=false;area.value=text;area.focus();area.select();
   try{if(!document.execCommand('copy'))throw Error();area.hidden=true}
   catch{status.textContent='선택된 문장을 직접 복사해 주세요.';return}
 }
 by('manual').hidden=true;status.textContent='복사했어요.';
}
by('link').onclick=()=>copy(url);
const name=document.querySelector('h1').textContent;
window.kitReady=read=>{
 by('print').onclick=()=>window.print();
 by('copy').onclick=()=>copy(read());
 by('save').onclick=()=>{
  const text=read();if(!text){status.textContent='입력한 내용을 확인해 주세요.';return}
  const file=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.download=name+'.txt';a.href=file;a.click();setTimeout(()=>URL.revokeObjectURL(file),30000);
  status.textContent='저장을 요청했어요. 브라우저의 다운로드 목록을 확인하세요.';
 };
 by('tools').hidden=false;
};
})();
