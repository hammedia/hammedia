(()=>{
 const app=document.getElementById('app');
 app.innerHTML='<label>슬라이드 상단 제목 (최대 22자)<input maxlength="22" value="AI 업무 실습 · 첫 번째 미션"></label><label>진행 방식<select><option>한 명씩 각자</option><option>두 명씩 짝을 지어</option></select></label><canvas width="1920" height="1080" aria-label="실습 참여용 QR이 있는 수업 슬라이드"></canvas><button disabled>슬라이드 PNG 저장</button> <a href="/work/room-change/">실습 열기 ↗</a><p class="hint">QR은 공통 실습 주소예요. 제목은 저장 이미지에만 들어갑니다. 실제 강의실 안내로 쓰지 마세요.</p>';
 const canvas=app.querySelector('canvas'),g=canvas.getContext('2d'),button=app.querySelector('button'),image=new Image();
 function draw(){
 const name=app.querySelector('input').value.trim()||'오늘의 실습';
 const pair=app.querySelector('select').selectedIndex===1;
 const line=(s,x,y,size,color,max=1080)=>{g.font='bold '+size+'px system-ui';g.fillStyle=color;g.fillText(s,x,y,max)};
 g.fillStyle='#103b32';g.fillRect(0,0,1920,1080);
 line(name,108,150,58,'#b1e8ce');
 line('강의실이 바뀌었어요.',108,360,104,'#ffffff');
 line('301호 → 502호',108,516,120,'#ffcd73');
 line('AI에게 뭐라고 맡기시겠어요?',108,660,66,'#ffffff');
 line(pair?'두 명이 한 팀 · 한 분만 먼저 찍으세요':'각자 QR을 찍고 하나를 고르세요',108,815,54,'#b1e8ce');
 line('HAM MEDIA     /     hammedia.co.kr/work/room-change/',108,982,39,'#ffffff',1540);
 if(image.naturalWidth){g.imageSmoothingEnabled=false;g.drawImage(image,1230,246,555,555);button.disabled=false}
 showResult('① “교실이 301호에서 502호로 바뀌었습니다. 평소처럼 AI에게 맡겨 보세요.”\n\n② '+(pair?'한 분이 고르면 옆 분이 그 폰에 뜬 두 번째 QR을 찍고 수강생 역할을 해 주세요.':'고른 다음 ‘혼자라면’을 눌러 수강생 입장에서 길찾기를 열어 보세요.')+'\n\n③ “문자를 읽은 분과 길찾기를 누른 분이 같은 곳에 도착했나요?” 문구와 목적지를 나란히 비교하세요.\n\n④ 둘째 날에는 확정표가 비었습니다. “무엇부터 거두고 누구에게 물어야 할까요?”\n\n실습 열기 https://hammedia.co.kr/work/room-change/');
 }
 image.onload=draw;image.onerror=()=>{button.textContent='QR을 불러오지 못했어요. 새로고침해 주세요.'};image.src='join.png';app.oninput=draw;draw();
 button.onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL();a.download='hammedia-class.png';a.click()};
})();
