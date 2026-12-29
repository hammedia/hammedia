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
    let failure='';
    let active=true, done=false, phase=0, knead=Math.max(0,Math.min(100,Number(snapshot.knead)||0)),
      decor=Array.isArray(snapshot.tops)?snapshot.tops.filter(n=>Number.isInteger(n)&&n>=0&&n<3).slice(0,3).map(n=>toppings[id][n]):[],
      score=Math.max(1,Math.min(3,Number(snapshot.score)||1)), raf=0, began=0, dragging=null, lastX=0, lastY=0, lastSound=0, visibilityHandler=null;
    function checkpoint(step){
      if(typeof options.onProgress==='function')options.onProgress({phase:step,knead,tops:decor.map(t=>toppings[id].indexOf(t)),score});
    }
    const cleanFrame=()=>{ if(raf) cancelAnimationFrame(raf); raf=0; };
    const detachVisibility=()=>{if(visibilityHandler)document.removeEventListener('visibilitychange',visibilityHandler);visibilityHandler=null};
    const cancel=()=>{active=false;cleanFrame();detachVisibility();root.replaceChildren();root.classList.remove('mv-bake');};
    root.classList.add('mv-bake');
    function layout(step, title, hint, body, controls) {
      phase=step;
      root.innerHTML='<section class="mv-bake-card"><div class="mv-bake-top"><span class="mv-bake-tag">말랑 제빵실</span><span class="mv-bake-count">'+Math.min(step+1,4)+' / 4</span></div><div class="mv-bake-steps" aria-hidden="true">'+['반죽','꾸미기','굽기','전달'].map((s,i)=>'<span class="'+(i<=step?'on':'')+'">'+s+'</span>').join('')+'</div><h2>'+title+'</h2><p class="mv-bake-hint">'+hint+'</p>'+body+'<div class="mv-bake-actions">'+controls+'</div></section>';
    }
    const btn=(s,attr,disabled=false)=>'<button type="button" '+attr+(disabled?' disabled':'')+'>'+s+'</button>';
    const q=s=>root.querySelector(s);
    const bind=(s,fn)=>{const el=q(s);if(el)el.addEventListener('click',fn);};
    const focus=()=>{const el=q('[data-focus]');if(el)el.focus({preventScroll:true});};
    function dough() {
      layout(0,names[id]+' 반죽하기','반죽을 누르거나 손가락으로 문질러 말랑하게 만들어요.',
        '<div class="mv-bake-board"><button type="button" class="mv-bake-knead" data-focus aria-label="반죽 누르기, 스페이스 또는 엔터">'+raw(id,[])+'</button></div><div class="mv-bake-meter" role="progressbar" aria-label="반죽 상태" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(knead)+'"><i style="width:'+knead+'%"></i></div>',
        btn('꾸미러 가기','data-next',knead<100));
      checkpoint(0);
      const pad=q('.mv-bake-knead');
      function add(n) {
        if(!active||phase!==0||knead>=100)return;
        knead=Math.min(100,knead+n);
        q('.mv-bake-meter i').style.width=knead+'%';
        q('.mv-bake-meter').setAttribute('aria-valuenow',Math.round(knead));
        pad.style.setProperty('--squish',String(.94+knead*.0006));
        q('[data-next]').disabled=knead<100;
        checkpoint(0);
        if(Date.now()-lastSound>140){sound('dough');lastSound=Date.now();}
      }
      pad.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        dragging=e.pointerId;lastX=e.clientX;lastY=e.clientY;
        pad.setPointerCapture(e.pointerId);add(20);
      });
      pad.addEventListener('pointermove',e=>{
        if(dragging!==e.pointerId)return;
        const d=Math.hypot(e.clientX-lastX,e.clientY-lastY);
        if(d>=9){add(Math.min(15,d*.23));lastX=e.clientX;lastY=e.clientY;}
      });
      const end=()=>{dragging=null;pad.style.removeProperty('--squish');};
      pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);pad.addEventListener('lostpointercapture',end);
      pad.addEventListener('click',e=>{if(e.detail===0)add(20);});
      bind('[data-next]',()=>{if(knead>=100){sound('tap');decorate();focus();}});
    }
    function decorate() {
      layout(1,'토핑을 올려요','좋아하는 토핑을 골라 세 번 꾸며요.',
        '<div class="mv-bake-board mv-bake-preview">'+raw(id,decor)+'</div><div class="mv-bake-toppings">'+toppings[id].map((t,i)=>'<button type="button" data-top="'+i+'" '+(i===0?'data-focus':'')+'><svg viewBox="-14 -14 28 28" aria-hidden="true">'+marks[t]+'</svg><span>'+t+'</span></button>').join('')+'</div>',
        btn('오븐으로 · '+decor.length+'/3','data-next',decor.length<3));
      checkpoint(1);
      if(decor.length===3)root.querySelectorAll('[data-top]').forEach(x=>x.disabled=true);
      root.querySelectorAll('[data-top]').forEach(b=>b.addEventListener('click',()=>{
        if(decor.length>=3)return;
        decor.push(toppings[id][Number(b.dataset.top)]);sound('stamp');
        checkpoint(1);
        q('.mv-bake-preview').innerHTML=raw(id,decor);
        q('[data-next]').textContent='오븐으로 · '+decor.length+'/3';
        q('[data-next]').disabled=decor.length<3;
        if(decor.length===3)root.querySelectorAll('[data-top]').forEach(x=>x.disabled=true);
      }));
      bind('[data-next]',()=>{if(decor.length===3){sound('oven');oven();focus();}});
    }
    function oven() {
      cleanFrame();detachVisibility();
      score=1;failure='';
      checkpoint(2);
      const pct=n=>(n*100)+'%';
      layout(2,'오븐에서 굽기','불빛이 초록 구간에 오면 직접 꺼내요. 별 가까이에서 꺼내면 별 셋이에요.',
        '<div class="mv-bake-board mv-bake-oven"><div class="mv-bake-window">'+raw(id,decor)+'</div><span class="mv-bake-heat">♨</span></div>'+
        '<div class="mv-bake-track" role="meter" aria-label="굽기 온도" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="--low:'+pct(timing.low)+';--high:'+pct(timing.high)+';--best-low:'+pct(timing.bestLow)+';--best-high:'+pct(timing.bestHigh)+';--best-mid:'+pct((timing.bestLow+timing.bestHigh)/2)+'"><b>★</b><i></i></div><p class="mv-bake-legend">설익음 · 초록에서 꺼내기 · 탐</p>',
        btn('지금 꺼내기','data-stop data-focus'));
      let stopped=false, bakedArt=false;
      const stop=(elapsed=false)=>{
        if(stopped||!active)return;
        stopped=true;cleanFrame();detachVisibility();
        const p=elapsed?1:Math.min(1,Math.max(0,(performance.now()-began)/timing.duration));
        if(p<timing.low){score=1;failure='설익었어요';}
        else if(p>timing.high){score=1;failure='빵이 탔어요';}
        else score=p>=timing.bestLow&&p<=timing.bestHigh?3:2;
        sound('paper');result();
      };
      bind('[data-stop]',()=>stop());
      began=performance.now();let pausedAt=document.hidden?began:null;
      const tick=now=>{
        if(!active||stopped)return;
        const p=Math.min(1,(now-began)/timing.duration);
        q('.mv-bake-track i').style.left=(p*100)+'%';
        q('.mv-bake-track').setAttribute('aria-valuenow',Math.round(p*100));
        if(p>=timing.low&&!bakedArt){q('.mv-bake-window').innerHTML=raw(id,decor,true);bakedArt=true;}
        q('.mv-bake-window').classList.toggle('is-scorching',p>timing.high);
        if(p>=1){stop(true);return;} raf=requestAnimationFrame(tick);
      };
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
        layout(3,failure||'이번 빵은 받기 어려워요','손님이 빵을 거절했어요. 주문 금액은 환불되고 코인은 들어오지 않아요. 같은 빵을 다시 구워요.',
          '<div class="mv-bake-board mv-bake-finished mv-bake-failed '+(failure==='빵이 탔어요'?'mv-bake-burnt':'')+'">'+raw(id,decor, failure==='빵이 탔어요')+'</div>'+starsMarkup(1),
          btn('오븐 다시 도전','data-retry data-focus'));
        bind('[data-retry]',()=>{sound('tap');oven();focus();});
        return;
      }
      const art=raw(id,decor,true);
      layout(3,'노릇노릇 완성!',score===3?(reply?'별에 딱 맞춰 구웠어요! 친구에게 보내요.':'별에 딱 맞춰 구웠어요! 손님에게 건네요.'):'손님이 받기 좋은 빵이에요.',
        '<div class="mv-bake-board mv-bake-finished">'+art+'</div>'+starsMarkup(score),
        btn(reply?'친구에게 답장빵 건네기':'손님에게 주기','data-give data-focus'));
      bind('[data-give]',()=>{
        if(!active||done)return;
        done=true;sound('bite');cleanFrame();
        root.querySelectorAll('button').forEach(b=>b.disabled=true);
        if(typeof onDone==='function')onDone(score,decor.map(t=>toppings[id].indexOf(t)));
      });
    }
    if(snapshot.phase===3&&decor.length===3)result();
    else if(snapshot.phase===2&&decor.length===3)oven();
    else if(snapshot.phase===1){knead=100;decorate();}
    else dough();
    return cancel;
  };
})();
