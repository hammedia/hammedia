/* A small, self-contained bakery game. The host owns sound and rewards. */
(function () {
  'use strict';
  const recipes=window.VArt.recipes, names=recipes.map(r=>r.name);
  const toppings=recipes.map(r=>r.toppings);
  const marks={...window.VArt.baseMarks,...window.VArt.extraMarks};
  const raw=(id,ts,baked=false)=> {
    const ns=ts.map(t=>toppings[id].indexOf(t));
    return baked?window.VArt.finished(id,ns):window.VArt.dough(id,ns);
  };
  // Duration and timing windows are chosen once per attempt.
  const timings={
    easy:{duration:7600,low:.35,high:.94,bestLow:.60,bestHigh:.78},
    normal:{duration:6200,low:.42,high:.90,bestLow:.62,bestHigh:.78},
    hard:{duration:4400,low:.64,high:.79,bestLow:.69,bestHigh:.74}
  };
  const starsMarkup = n => '<span class="mv-bake-stars" aria-label="'+n+'점 별">'+[1,2,3].map(i=>'<span class="'+(i<=n?'lit':'')+'">★</span>').join('')+'</span>';
  window.startBake = function(root, id, fx, onDone, reply=false, options={}) {
    id = Math.max(0,Math.min(names.length-1,Number(id)||0));
    const sound = typeof fx === 'function' ? fx : function(){};
    const snapshot=options.snapshot||{};
    const timing=timings[options.difficulty]||timings.normal;
    const order=options.order, favourite=order?toppings[id][order.guest]:'';
    let manual=(snapshot.manual??options.manual)===true;
    let heat=Number.isInteger(snapshot.heat)&&snapshot.heat>=0&&snapshot.heat<=5?snapshot.heat:0;
    let failure=snapshot.failure==='빵이 탔어요'||snapshot.failure==='설익었어요'?snapshot.failure:'';
    let previous=Math.min(100,Math.max(0,Number(snapshot.previous)||0));
    let active=true, done=false, phase=0, knead=Math.max(0,Math.min(100,Number(snapshot.knead)||0)),
      decor=Array.isArray(snapshot.tops)?snapshot.tops.filter(n=>Number.isInteger(n)&&n>=0&&n<3).slice(0,3).map(n=>toppings[id][n]):[],
      score=Math.max(1,Math.min(3,Number(snapshot.score)||1)), raf=0, began=0, dragging=null, lastX=0, lastY=0, lastSound=0, visibilityHandler=null;
    function checkpoint(step){
      if(typeof options.onProgress==='function')options.onProgress({phase:step,manual,heat,failure,previous,knead,tops:decor.map(t=>toppings[id].indexOf(t)),score});
    }
    const cleanFrame=()=>{ if(raf) cancelAnimationFrame(raf); raf=0; };
    const detachVisibility=()=>{if(visibilityHandler)document.removeEventListener('visibilitychange',visibilityHandler);visibilityHandler=null};
    const cancel=()=>{active=false;cleanFrame();detachVisibility();root.replaceChildren();root.classList.remove('mv-bake');};
    root.classList.add('mv-bake');
    function layout(step, title, hint, body, controls) {
      phase=step;
      if(order&&step===1){
        title=order.name+'의 '+names[id];
        hint=(decor.includes(favourite)?'♥ '+favourite+' 찾았다!':favourite+' 꼭 넣어 줘!')+' 나머지는 마음대로.';
      }
      window.scrollTo(0,0);
      root.innerHTML='<section class="mv-bake-card"><div class="mv-bake-top"><span class="mv-bake-tag">말랑 제빵실</span><span class="mv-bake-count">'+Math.min(step+1,4)+' / 4</span></div><div class="mv-bake-steps" aria-hidden="true">'+['반죽','꾸미기','굽기','전달'].map((s,i)=>'<span class="'+(i<=step?'on':'')+'">'+s+'</span>').join('')+'</div><h2>'+title+'</h2><p class="mv-bake-hint">'+hint+'</p>'+body+'<div class="mv-bake-actions">'+controls+'</div></section>';
    }
    const btn=(s,attr,disabled=false)=>'<button type="button" '+attr+(disabled?' disabled':'')+'>'+s+'</button>';
    const q=s=>root.querySelector(s);
    const bind=(s,fn)=>{const el=q(s);if(el)el.addEventListener('click',fn);};
    const focus=()=>{const el=q('[data-focus]');if(el)el.focus({preventScroll:true});};
    function dough() {
      layout(0,(order?order.name+'의 ':'')+names[id]+' 반죽하기','꾹꾹 누르거나 좌우로 쭉쭉!',
        '<div class="mv-bake-board"><button type="button" class="mv-bake-knead" data-focus aria-label="반죽 누르기, 스페이스 또는 엔터">'+raw(id,[])+'</button></div><div class="mv-bake-meter" role="progressbar" aria-label="반죽 상태" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(knead)+'"><i style="width:'+knead+'%"></i></div>',
        btn('꾸미러 가기','data-next',knead<100));
      checkpoint(0);
      if(options.memory)q('.mv-bake-card').insertAdjacentHTML('beforeend','<p class="memo">'+options.memory+'</p>');
      const pad=q('.mv-bake-knead');
      // A later order can be folded by following three moving flour stamps.
      // Ordinary presses, keyboard controls and dragging still work.
      let direction=0,streak=0;
      const stamp=options.fold?document.createElement('span'):null;
      const hint='반짝이는 별을 따라 톡톡! 문질러도 돼.';
      function positionStamp(){
        if(!stamp)return;
        stamp.hidden=knead>=100;
        const index=(id+Math.floor(knead/34))%3;
        stamp.style.left=[23,75,50][index]+'%';
        stamp.style.top=[59,53,28][index]+'%';
      }
      if(stamp){
        stamp.className='flourStar';stamp.textContent='★';stamp.setAttribute('aria-hidden','true');
        pad.append(stamp);positionStamp();
        if(knead<100)q('.mv-bake-hint').textContent=hint;
      }
      function press(e){
        const box=stamp?.getBoundingClientRect();
        const hit=box&&Math.hypot(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2)<31;
        if(hit){sound('stamp');lastSound=Date.now()}
        add(hit?34:20);
      }
      function add(n) {
        if(!active||phase!==0||knead>=100)return;
        knead=Math.min(100,knead+n);
        q('.mv-bake-meter i').style.width=knead+'%';
        q('.mv-bake-meter').setAttribute('aria-valuenow',Math.round(knead));
        pad.style.setProperty('--squish',String(.94+knead*.0006));
        q('[data-next]').disabled=knead<100;
        q('.mv-bake-hint').textContent=knead===100?'말랑말랑! 이제 토핑을 올려 봐.':streak?'쭉쭉! '+streak+'번 접었다!':knead>=40?'쫀득! 조금만 더…':'꾹꾹 누르거나 좌우로 쭉쭉!';
        if(knead===100)q('[data-next]').textContent='토핑 올리기 →';
        positionStamp();
        if(stamp&&knead<100&&!streak)q('.mv-bake-hint').textContent=hint;
        checkpoint(0);
        if(Date.now()-lastSound>140){sound('dough');lastSound=Date.now();}
      }
      pad.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        dragging=e.pointerId;lastX=e.clientX;lastY=e.clientY;
        pad.setPointerCapture(e.pointerId);press(e);
      });
      pad.addEventListener('pointermove',e=>{
        if(dragging!==e.pointerId)return;
        const d=Math.hypot(e.clientX-lastX,e.clientY-lastY);
        if(d>=9){
          const dx=e.clientX-lastX,flip=direction*dx<0&&Math.abs(dx)>6;
          if(Math.abs(dx)>6)direction=Math.sign(dx);
          if(flip){streak++;sound('stamp')}
          pad.style.transform='translateX('+Math.max(-20,Math.min(20,dx))+'px) scale(1.17,.82)';
          add(Math.min(18,d*.26)+(flip?18:0));lastX=e.clientX;lastY=e.clientY;}
      });
      const end=()=>{dragging=null;pad.style.transform='';pad.style.removeProperty('--squish');};
      pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);pad.addEventListener('lostpointercapture',end);
      pad.addEventListener('click',e=>{if(e.detail===0)add(20);});
      bind('[data-next]',()=>{if(knead>=100){sound('tap');decorate();focus();}});
    }
    function decorate() {
      layout(1,'토핑을 올려요','좋아하는 토핑을 골라 세 번 꾸며요.',
        '<div class="mv-bake-board mv-bake-preview">'+raw(id,decor)+'</div><div class="mv-bake-toppings">'+toppings[id].map((t,i)=>'<button type="button" data-top="'+i+'" '+(i===0?'data-focus':'')+'><svg viewBox="-14 -14 28 28" aria-hidden="true">'+marks[t]+'</svg><span>'+t+'</span></button>').join('')+'</div>',
        (decor.length?btn('↶ 한 칸 빼기','data-undo'):'')+btn(decor.length===3?(manual?'한 칸씩 굽기':'시간 도전 · 오븐으로'):'오븐으로 · '+decor.length+'/3','data-next',decor.length<3));
      if(!manual&&decor.length===3){
        q('.mv-bake-card').insertAdjacentHTML('beforeend',btn('천천히 한 칸씩 굽기','class="minor" data-slow'));
        bind('[data-slow]',()=>{sound('oven');oven(true);focus()});
      }
      checkpoint(1);
      bind('[data-undo]',()=>{decor.pop();sound('tap');decorate()});
      root.querySelectorAll('[data-top]').forEach(b=>{
        b.disabled=decor.length===3;
        const t=toppings[id][Number(b.dataset.top)];
        if(t===favourite)b.classList.add('wanted');
        b.onclick=()=>{if(decor.length<3){decor.push(t);sound('stamp');decorate()}};
      });
      bind('[data-next]',()=>{if(decor.length===3){sound('oven');oven();focus();}});
    }
    function oven(hand=manual,resume=false) {
      manual=hand;
      if(!resume)heat=0;
      const stages=[0,.19,.34,.52,.71,.86,1];
      cleanFrame();detachVisibility();
      score=1;failure='';
      checkpoint(2);
      const pct=n=>(n*100)+'%';
      layout(2,manual?'한 칸씩 굽기':'오븐에서 굽기',manual?'불을 올리고 ★에서 꺼내 봐. 기다려도 안 타!':'바늘이 초록에 오면 꺼내! ★는 별 셋!',
        '<div class="mv-bake-board mv-bake-oven"><div class="mv-bake-window">'+raw(id,decor)+'</div><span class="mv-bake-heat">♨</span></div>'+
        '<div class="mv-bake-track" role="meter" aria-label="굽기 온도" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="--low:'+pct(timing.low)+';--high:'+pct(timing.high)+';--best-low:'+pct(timing.bestLow)+';--best-high:'+pct(timing.bestHigh)+';--best-mid:'+pct((timing.bestLow+timing.bestHigh)/2)+'"><b>★</b><i></i></div><p class="mv-bake-legend">설익음 · 초록에서 꺼내기 · 탐</p>',
        (manual?btn('♨ 불 올리기','data-fire data-focus'):'')+btn('지금 꺼내기',manual?'data-stop':'data-stop data-focus'));
      if(previous)q('.mv-bake-track').insertAdjacentHTML('beforeend','<em style="left:'+previous+'%" title="지난번 위치">▾</em>');
      let stopped=false, bakedArt=false;
      const stop=(elapsed=false)=>{
        if(stopped||!active)return;
        stopped=true;cleanFrame();detachVisibility();
        const p=manual?stages[heat]:elapsed?1:Math.min(1,Math.max(0,(performance.now()-began)/timing.duration));
        previous=Math.max(1,Math.round(p*100));
        if(p<timing.low){score=1;failure='설익었어요';}
        else if(p>timing.high){score=1;failure='빵이 탔어요';}
        else score=p>=timing.bestLow&&p<=timing.bestHigh?3:2;
        sound('paper');result();
      };
      bind('[data-stop]',()=>stop());
      began=performance.now();let pausedAt=document.hidden?began:null;
      const tick=now=>{
        if(!active||stopped)return;
        const p=manual?stages[heat]:Math.min(1,(now-began)/timing.duration);
        q('.mv-bake-track i').style.left=(p*100)+'%';
        q('.mv-bake-track').setAttribute('aria-valuenow',Math.round(p*100));
        if(p>=timing.low&&!bakedArt){q('.mv-bake-window').innerHTML=raw(id,decor,true);bakedArt=true;sound('stamp');}
        q('.mv-bake-window').classList.toggle('is-scorching',p>timing.high);
        const zone=p<timing.low?'아직 말랑…':p>timing.high?'앗, 연기!':p>=timing.bestLow&&p<=timing.bestHigh?'★★★ 지금!':'★★ 노릇노릇!';
        const legend=q('.mv-bake-legend');
        if(legend.textContent!==zone){
          legend.textContent=zone;
          q('[data-stop]').textContent=p<timing.low?'일찍 꺼내기':p>timing.high?'꺼내기':'지금 꺼내기!';
          q('[data-stop]').classList.toggle('ripe',p>=timing.low&&p<=timing.high);
          if(zone.startsWith('★★★'))sound('paper');
        }
        if(p>=1){stop(true);return;}
        if(!manual)raf=requestAnimationFrame(tick);
      };
      if(manual){
        tick();
        bind('[data-fire]',()=>{if(stopped)return;heat++;sound('tap');tick();if(!stopped)checkpoint(2)});
        q('.mv-bake-card').insertAdjacentHTML('beforeend',btn('움직이는 오븐으로','class="minor" data-auto'));
        bind('[data-auto]',()=>oven(false));
        return;
      }
      visibilityHandler=()=>{
        if(stopped||!active)return;
        if(document.hidden){pausedAt=performance.now();cleanFrame()}
        else if(pausedAt!==null){began+=performance.now()-pausedAt;pausedAt=null;raf=requestAnimationFrame(tick)}
      };
      document.addEventListener('visibilitychange',visibilityHandler);
      if(pausedAt===null)raf=requestAnimationFrame(tick);
    }
    function result() {
      checkpoint(3);
      if(score===1){
        layout(3,failure||'이번 빵은 받기 어려워요',(failure==='빵이 탔어요'?'연기인 줄 알았는데 내 귀였어! 조금 더 일찍.':'아직 반죽이 내 이빨에 매달려 있어! 조금 더 늦게.')+' 초록에서 꺼내 줘.',
          '<div class="mv-bake-board mv-bake-finished mv-bake-failed '+(failure==='빵이 탔어요'?'mv-bake-burnt':'')+'">'+raw(id,decor, failure==='빵이 탔어요')+'</div>'+starsMarkup(1),
          btn('한 칸씩 굽기','data-hand data-focus')+btn('오븐 다시 도전','data-retry'));
        bind('[data-hand]',()=>{sound('oven');oven(true);focus()});
        bind('[data-retry]',()=>{sound('tap');oven(false);focus();});
        return;
      }
      const art=raw(id,decor,true);
      layout(3,'노릇노릇 완성!',score===3?(reply?'별에 딱 맞춰 구웠어요! 친구에게 보내요.':'별에 딱 맞춰 구웠어요! 손님에게 건네요.'):'손님이 받기 좋은 빵이에요.',
        '<div class="mv-bake-board mv-bake-finished">'+art+'</div>'+starsMarkup(score),
        btn(reply?'친구에게 답장빵 건네기':order?order.name+'에게 한 입!':'손님에게 주기','data-give data-focus')+(score===2?btn('별 셋 다시 도전','data-retry'):''));
      bind('[data-retry]',()=>{sound('oven');oven();focus()});
      bind('[data-give]',()=>{
        if(!active||done)return;
        done=true;sound('bite');cleanFrame();
        root.querySelectorAll('button').forEach(b=>b.disabled=true);
        if(typeof onDone==='function')onDone(score,decor.map(t=>toppings[id].indexOf(t)),manual);
      });
    }
    if(snapshot.phase===3&&decor.length===3)result();
    else if(snapshot.phase===2&&decor.length===3)oven(manual,true);
    else if(snapshot.phase===1){knead=100;decorate();}
    else dough();
    return cancel;
  };
})();
