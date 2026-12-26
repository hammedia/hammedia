'use strict';
const $ = id => document.getElementById(id);
const editor = $('editor');
const buttons = [$('copy'), $('save')];
function render(){
  const values = Object.fromEntries(new FormData(editor));
  try {
    const result = calculate(values);
    $('caption').textContent = values.name.trim() || document.querySelector('h1').textContent;
    $('head').textContent = result.headline;
    $('lines').textContent = result.lines.join('\n');
    $('text').textContent = (values.name.trim()?values.name.trim()+'\n':'')+result.text;
    $('msg').textContent = '';
    for (const b of buttons) b.disabled = false;
  } catch(error) {
    $('head').textContent='입력을 확인해 주세요';
    $('lines').textContent=error.message;
    $('text').textContent='';
    $('msg').textContent='';
    for (const b of buttons) b.disabled = true;
  }
}
editor.addEventListener('input',render);
editor.addEventListener('reset',()=>setTimeout(render));
editor.addEventListener('submit',e=>e.preventDefault());
window.addEventListener('pageshow',render);
$('copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText($('text').textContent);
    $('msg').textContent='아래 문구를 복사했어요. 필요한 곳에 붙여 넣으세요.';
  } catch{
    const range=document.createRange(); range.selectNodeContents($('text'));
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    $('msg').textContent='아래 선택한 내용을 길게 눌러 복사해 주세요.';
    $('text').scrollIntoView({block:'center'});
  }
};
$('save').onclick=()=>{
  const blob=new Blob(['\ufeff',$('text').textContent],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.download=document.querySelector('h1').textContent+'.txt';
  a.href=URL.createObjectURL(blob);
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  $('msg').textContent='브라우저의 다운로드 목록에서 TXT 파일을 확인하세요.';
};
render();
