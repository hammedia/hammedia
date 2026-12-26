(()=>{
'use strict';
const root=document.getElementById('app');
root.innerHTML=`
<style>
#app .choices{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#app .choices button{text-align:left;white-space:normal;font-size:1.08rem;line-height:1.45;padding:20px;min-width:0;align-items:start;display:block;background:white}
#app .choices button b{font-size:1.3rem;color:var(--blue);display:block;margin-bottom:6px}
#app .choices button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--blue)}
#app .why{padding:1em;background:#fff;border-left:5px solid #f6b74d;margin-top:16px}
#app .why.good{border-color:#27976c}
#app .quiz-q{font-size:clamp(21px,3vw,32px);margin:10px 0 22px;letter-spacing:-.04em}
#app .quiz label{margin:0 0 10px}
#app .quiz textarea{min-height:75px}
#app .quiz summary{cursor:pointer;font-size:1.08rem;font-weight:800;padding:12px 0}
@media(max-width:520px){#app .choices{grid-template-columns:1fr;gap:10px}#app .choices button{padding:14px}#app .choices button b{display:inline;margin-right:10px}}
</style>
<section class="result">
<span class="pill">내가 담당자라면?</span>
<h2 class="quiz-q"></h2><div class="choices"><button><b>A</b><span></span></button><button><b>B</b><span></span></button></div>
<div class="why no-print" role="status" hidden></div><p class="print-only">어느 쪽을 골랐나요? 그 이유를 옆 사람에게 설명해 보세요.</p>
<div class="row no-print" style="margin-top:16px"><button id="retry">다시 풀기</button><button class="primary" id="get-quiz">학생용 퀴즈 파일 저장 ↓</button></div>
<p class="muted no-print">인터넷 없이도 브라우저에서 열리는 HTML 한 파일입니다. 정답과 해설이 파일에 들어 있으니 연습용으로 쓰세요. 풀이 결과는 수집하지 않아요.</p>
</section>
<details class="controls quiz" open><summary>내 문제와 해설로 바꾸기</summary>
<form autocomplete="off">
<label>상황과 질문<textarea maxlength="230" required></textarea></label>
<div class="fields"><label>선택 A<input maxlength="92" required></label><label>선택 B<input maxlength="92" required></label></div>
<label>추천 답<select><option value="0">A</option><option value="1">B</option></select></label>
<div class="fields"><label>A를 눌렀을 때 해설<textarea maxlength="230" required></textarea></label><label>B를 눌렀을 때 해설<textarea maxlength="230" required></textarea></label></div>
<button class="primary">내 문제로 교체하기 ↑</button>
<p class="muted">위 퀴즈에 반영한 다음 파일로 저장하세요. 실명과 연락처는 넣지 마세요.</p></form></details>`;
const $=s=>root.querySelector(s);
const form=$('form'),inputs=Array.from(form.querySelectorAll('input, textarea, select'));
const buttons=[...root.querySelectorAll('.choices button')];
let data=['점심 도시락 12개를 준비했는데 추가 신청이 3명 더 왔어요. 단체방에 공지를 어떻게 바꿀까요?','신청 인원을 15명으로 고쳐 바로 보낸다.','수량을 더 준비할 수 있는지 먼저 확인한다.','1','신청 인원만 바꾸면 늦게 온 세 명에게 드릴 도시락이 없을 수도 있어요.','신청 인원과 준비 수량은 따로 움직입니다. 수량을 확인한 뒤 추가 신청자에게 결과를 알려 주세요.'];
function reset(){
 $('.quiz-q').textContent=data[0];
 buttons.forEach((b,i)=>{b.setAttribute('aria-pressed','false');b.querySelector('span').textContent=data[1+i]});
 $('.why').hidden=true;
}
inputs.forEach((el,i)=>{el.value=data[i];el.oninput=()=>el.setCustomValidity('')});
buttons.forEach((b,i)=>b.onclick=()=>{
 const correct=Number(data[3])===i;
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const why=$('.why'); why.classList.toggle('good',correct);
 why.textContent=(correct?'추천한 선택이에요. ':'한 번 더 생각해 볼까요? ')+data[4+i];why.hidden=false;
});
$('#retry').onclick=()=>{reset();buttons[0].focus()};
form.onsubmit=e=>{
 e.preventDefault();
 const blank=inputs.find(x=>!x.value.trim());
 if(blank){blank.setCustomValidity('내용을 입력해 주세요.');blank.reportValidity();return}
 if(inputs[1].value.trim()===inputs[2].value.trim()){inputs[2].setCustomValidity('두 선택을 다르게 써 주세요.');inputs[2].reportValidity();return}
 data=inputs.map(x=>x.value.trim());reset();buttons[0].focus();$('.result').scrollIntoView({block:'start'});
};
const escapeHtml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
$('#get-quiz').onclick=()=>{
 if(inputs.some((v,i)=>v.value.trim()!==data[i])){form.requestSubmit();if(inputs.some((v,i)=>v.value.trim()!==data[i]))return}
 const d=data.map(escapeHtml);
 const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>나라면 어떻게 할까? · 선택 연습</title>
<style>body{background:#faf8ef;color:#142540;font:18px/1.6 system-ui,sans-serif;max-width:640px;margin:8vh auto;padding:20px;word-break:keep-all;overflow-wrap:anywhere}h1{font-size:clamp(24px,5vw,36px);line-height:1.4}button{cursor:pointer;display:block;color:#13263f;text-align:left;padding:16px;background:white;border:2px solid #c7d2ef;border-radius:16px;margin:12px 0;font:inherit;width:100%;overflow-wrap:anywhere}button[aria-pressed=true]{border-color:#214dca;background:#eaf1ff}b,a{color:#214dca}p{background:#ffdf84;padding:20px;border-radius:10px}footer{margin-top:3rem;font-size:15px}</style>
<main><b>나의 선택　/　A 또는 B</b><h1>${d[0]}</h1>${[0,1].map(i=>'<button aria-pressed="false"><b>'+('AB'[i])+'　</b>'+d[i+1]+'</button><p role="status" hidden>'+(+d[3]===i?'추천한 선택이에요. ':'다시 생각해 볼까요? ')+d[4+i]+'</p>').join('')}<button id="again">다시 풀기</button></main>
<footer>햄미디어 수업 준비실에서 만든 연습 문제<br><a href="https://hammedia.co.kr/tools/class-kit/choice/" rel="noreferrer">내 문제 만들기 ↗</a></footer>
<script>const btns=document.querySelectorAll('button:not(#again)');function pick(active){btns.forEach(b=>{b.setAttribute('aria-pressed',String(b===active));b.nextElementSibling.hidden=b!==active})}btns.forEach(b=>b.onclick=()=>pick(b));document.getElementById('again').onclick=()=>{pick(null);btns[0].focus()};<\/script></html>`;
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='선택연습.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
};
reset();
window.kitReady(()=>[data[0],'A. '+data[1],'B. '+data[2],'추천 답 '+('AB'[+data[3]]),'A를 골랐다면 '+data[4],'B를 골랐다면 '+data[5]].join('\n'));
})();
