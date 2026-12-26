(() => {
  const app=document.getElementById('app');
  app.innerHTML=`
    <label>참가자 번호나 별칭 (한 줄에 한 명)<textarea id="people" rows="7">참가자 01
참가자 02
참가자 03
참가자 04
참가자 05
참가자 06
참가자 07
참가자 08
참가자 09
참가자 10</textarea></label>
    <div class="pair"><label>테이블 수<input id="count" type="number" min="1" max="50" value="3"></label>
    <label>테이블당 최대 인원<input id="capacity" type="number" min="1" max="100" value="4"></label></div>
    <label>편성 방식<select id="mode"><option value="order">입력 순서대로 균등 배분</option><option value="shuffle">고정 번호로 섞어서 배분</option></select></label>
    <label id="seed-label" hidden>섞기 번호<input id="seed" type="number" min="1" max="999999" value="27"></label>
    <p class="hint">번호나 별칭만 사용하세요. 같은 목록과 섞기 번호를 쓰면 같은 편성이 나옵니다.</p>
    <p id="team-error" role="status"></p>`;
  const val=id=>app.querySelector('#'+id).value;
  const fail=s=>{app.querySelector('#team-error').textContent=s;showResult('');};
  function update(){
    app.querySelector('#team-error').textContent='';
    app.querySelector('#seed-label').hidden=val('mode')!=='shuffle';
    const names=val('people').split('\n').map(x=>x.trim()).filter(Boolean);
    const n=Number(val('count')), cap=Number(val('capacity'));
    if(!names.length || names.length>500) return fail('참가자를 1~500명 적어 주세요.');
    if(new Set(names).size!==names.length) return fail('같은 번호나 별칭이 있어요. 각 참가자를 구분해 주세요.');
    if(!Number.isInteger(n)||n<1||n>50||!Number.isInteger(cap)||cap<1||cap>100) return fail('테이블 수와 최대 인원을 확인해 주세요.');
    if(n>names.length) return fail('모든 테이블에 한 명 이상 배정되도록 테이블 수를 줄여 주세요.');
    if(n*cap<names.length) return fail('테이블 정원이 부족해요. 테이블 수나 최대 인원을 늘려 주세요.');
    if(val('mode')==='shuffle'){
      let seed=Number(val('seed'));
      if(!Number.isInteger(seed)||seed<1||seed>999999) return fail('섞기 번호는 1~999999 정수로 적어 주세요.');
      for(let i=names.length-1;i>0;i--){
        seed=(seed*48271)%2147483647;
        const j=seed%(i+1); [names[i],names[j]]=[names[j],names[i]];
      }
    }
    const groups=Array.from({length:n},()=>[]);
    names.forEach((name,i)=>groups[i%n].push(name));
    const out=['워크숍 조 편성표','총 '+names.length+'명 · '+n+'개 테이블',''];
    groups.forEach((g,i)=>out.push((i+1)+'번 테이블 ('+g.length+'명)  '+g.join(' · ')));
    showResult(out.join('\n'));
  }
  app.addEventListener('input',update);app.addEventListener('change',update);update();
})();
