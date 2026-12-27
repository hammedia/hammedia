(function(){
 const output=document.querySelector('#output'),copy=document.querySelector('#copyResult'),save=document.querySelector('#saveResult'),feedback=document.querySelector('#feedback');
 const slug=location.pathname.split('/').filter(Boolean)[2];
 function reportOutput(action){
  if(slug==='pickup') window.HAMPrivacy?.trackToolOutput?.(action,'txt');
 }
 window.showResult=function(text){
  output.textContent=text||'입력값을 확인하면 이곳에 결과가 나타나요.';
  save.disabled=copy.disabled=!text;
  feedback.textContent='';
 };
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(output.textContent);feedback.textContent='복사했어요.'}
  catch{const r=document.createRange();r.selectNodeContents(output);const s=getSelection();s.removeAllRanges();s.addRange(r);feedback.textContent='선택된 결과를 직접 복사해 주세요.';return;}
  reportOutput('copy');
 };
 save.onclick=()=>{
  const url=URL.createObjectURL(new Blob([output.textContent],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='hammedia-'+slug+(slug==='subtitle'?'.srt':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  reportOutput('download_request');
 };
 showResult('');
})();
