(() => {
  const app=document.getElementById('app');
  app.innerHTML=`
    <label>행사 자기소개 원고<textarea id="script" rows="6">안녕하세요. 동네 공방에서 도자기를 가르치는 강사입니다. 처음 오신 분도 한 시간 안에 자기 컵을 만들 수 있도록 돕고 있어요. 오늘은 흙을 만지며 작은 실험을 함께 해 봐요. 만나서 반갑습니다.</textarea></label>
    <div class="pair"><label>허용 시간(초)<input id="seconds" type="number" min="5" max="600" value="18"></label>
    <label>말하는 속도(글자/초)<input id="speed" type="number" min="1" max="12" step=".5" value="4"></label></div>
    <p class="hint">공백과 문장부호를 제외한 글자 수로 시간을 추정하고 쉼표와 문장 끝의 쉼을 더해요. 실제 발음과 호흡에 따라 달라지니 소리 내어 읽어 보세요.</p>
    <p id="intro-error" role="status"></p>`;
  const val=id=>app.querySelector('#'+id).value;
  const err=app.querySelector('#intro-error');
  const duration=(s,speed)=>{
    const chars=(s.match(/[\p{L}\p{N}]/gu)||[]).length;
    const commas=(s.match(/[,，:;]/g)||[]).length;
    const ends=(s.match(/[.!?。！？]+/g)||[]).length;
    return chars/speed+commas*.25+ends*.45;
  };
  function update(){
    err.textContent='';
    const script=val('script').trim(), seconds=Number(val('seconds')), speed=Number(val('speed'));
    const fail=s=>{err.textContent=s;showResult('');};
    if(!script || !(script.match(/[\p{L}\p{N}]/u))) return fail('자기소개 원고를 적어 주세요.');
    if(script.length>10000) return fail('원고는 10,000자 이내로 적어 주세요.');
    if(!Number.isFinite(seconds)||seconds<5||seconds>600||!Number.isFinite(speed)||speed<1||speed>12)
      return fail('허용 시간은 5~600초, 말하는 속도는 초당 1~12글자로 적어 주세요.');
    const actual=duration(script,speed);
    let short=script;
    if(actual>seconds){
      const sentences=(script.match(/[^.!?。！？\n]+[.!?。！？]*|[.!?。！？]+/g)||[script]).map(s=>s.trim()).filter(Boolean);
      const chosen=new Set();
      // 인사와 마무리를 우선 남기고 사이 문장을 시간 안에서 채웁니다.
      const fits=ids=>duration([...ids].sort((a,b)=>a-b).map(i=>sentences[i]).join(' '),speed)<=seconds;
      if(sentences.length){
        chosen.add(0);
        if(!fits(chosen)) {
          let words=sentences[0].split(/\s+/), kept=[];
          for(const word of words){
            if(duration([...kept,word].join(' '),speed)>seconds) break;
            kept.push(word);
          }
          short=kept.join(' ');
        } else {
          const last=sentences.length-1;
          if(last>0){chosen.add(last);if(!fits(chosen)) chosen.delete(last);}
          for(let i=1;i<last;i++){chosen.add(i);if(!fits(chosen)) chosen.delete(i);}
          short=[...chosen].sort((a,b)=>a-b).map(i=>sentences[i]).join(' ');
        }
      }
    }
    const fmt=n=>n.toFixed(1);
    showResult(['행사 자기소개 시간 점검','원고 약 '+fmt(actual)+'초 · 허용 '+seconds+'초',
      actual>seconds?'약 '+fmt(actual-seconds)+'초 초과':'허용 시간 안에 들어와요.',
      '', '줄인 원고 약 '+fmt(duration(short,speed))+'초',short,'',
      '글자 수와 쉼을 바탕으로 한 추정입니다. 현장에서 읽으며 확인해 주세요.'].join('\n'));
  }
  app.addEventListener('input',update);update();
})();
