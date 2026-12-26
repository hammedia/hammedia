(() => {
  const app = document.getElementById('app');
  app.innerHTML = `
    <label>수업 시작 시각<input id="start" type="time" value="14:00" required></label>
    <div class="pair"><label>전체 시간(분)<input id="total" type="number" min="5" max="1440" value="90"></label>
    <label>쉬는 시간 합계(분)<input id="breaks" type="number" min="0" max="600" value="10"></label></div>
    <label>진행할 내용과 배분 비율<textarea id="topics" rows="5">도입,1
시범,2
실습,4
질문과 정리,1</textarea></label>
    <p class="hint">한 줄에 내용,비율 순서로 적어 주세요. 비율이 2인 활동은 1인 활동의 두 배 시간을 받습니다. 쉬는 시간은 활동 사이에 고르게 나눕니다.</p>
    <p id="run-error" role="status"></p>`;
  const get = id => app.querySelector('#'+id).value;
  const error = app.querySelector('#run-error');
  function fail(s) {error.textContent=s; showResult('');}
  function clock(n) {
    const day=Math.floor(n/1440), m=n%1440;
    return (day ? '+'+day+'일 ' : '')+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  }
  function update() {
    error.textContent='';
    const total=Number(get('total')), rest=Number(get('breaks'));
    const lines=get('topics').split('\n').map(s=>s.trim()).filter(Boolean);
    if (!/^\d\d:\d\d$/.test(get('start')) || !Number.isInteger(total) || total<5 || total>1440 ||
        get('breaks')==='' || !Number.isInteger(rest) || rest<0 || rest>=total) return fail('시작 시각과 전체 시간, 전체보다 짧은 쉬는 시간을 확인해 주세요.');
    if (lines.length<1 || lines.length>30) return fail('활동을 1~30개 적어 주세요.');
    const rows=lines.map(s=>{const i=s.lastIndexOf(',');return [s.slice(0,i).trim(),Number(s.slice(i+1).trim()),i];});
    if(rows.some(([name,w,i])=>i<1 || !name || !Number.isFinite(w) || w<=0 || w>1000)) return fail('각 줄을 ‘실습,2’처럼 내용과 양수 비율로 적어 주세요.');
    const available=total-rest;
    if(available<rows.length) return fail('각 활동에 최소 1분이 필요해요.');
    const sum=rows.reduce((a,r)=>a+r[1],0);
    const exact=rows.map(r=>available*r[1]/sum);
    const mins=exact.map(x=>Math.max(1,Math.floor(x)));
    let left=available-mins.reduce((a,b)=>a+b,0);
    while(left>0){
      let best=0;
      for(let i=1;i<mins.length;i++) if(exact[i]-mins[i]>exact[best]-mins[best]) best=i;
      mins[best]++; left--;
    }
    while(left<0){
      let best=-1;
      for(let i=0;i<mins.length;i++) if(mins[i]>1 && (best<0 || mins[i]-exact[i]>mins[best]-exact[best])) best=i;
      if(best<0) return fail('활동 시간을 배분할 수 없어요.');
      mins[best]--; left++;
    }
    const gaps=Math.max(1,rows.length-1);
    if(rows.length===1 && rest>0) return fail('활동이 하나일 때는 쉬는 시간을 0분으로 적어 주세요.');
    const [h,m]=get('start').split(':').map(Number);
    let at=h*60+m;
    const out=['강의 진행 시간표',''];
    rows.forEach(([name],i)=>{
      out.push(clock(at)+'–'+clock(at+mins[i])+'  '+name+' ('+mins[i]+'분)');
      at+=mins[i];
      if(i<rows.length-1 && rest) {
        const b=Math.floor(rest/gaps)+(i<rest%gaps?1:0);
        if(b) out.push(clock(at)+'–'+clock(at+b)+'  휴식 ('+b+'분)');
        at+=b;
      }
    });
    out.push('','전체 '+total+'분 · 활동 '+available+'분 · 휴식 '+rest+'분');
    showResult(out.join('\n'));
  }
  app.addEventListener('input',update); update();
})();
