/* A small, self-contained bakery game. The host owns sound and rewards. */
(function () {
  'use strict';
  const recipes=window.VArt.recipes, names=recipes.map(r=>r.name);
  const shapes = [
    'M46 107 Q29 74 64 62 Q87 46 111 60 Q150 52 157 84 Q177 111 148 132 Q101 155 59 134 Q43 128 46 107Z',
    'M100 142 C80 129 39 105 40 80 Q43 48 72 55 Q89 57 100 72 Q117 52 136 55 Q164 57 160 86 Q158 110 100 142Z',
    'M100 46 Q104 42 109 54 L123 75 L150 79 Q164 81 154 92 L135 110 L140 134 Q142 145 130 140 L100 126 L72 141 Q60 146 62 133 L67 110 L46 92 Q35 81 50 79 L77 75 L92 51Z',
    'M46 90 L48 52 Q49 45 56 49 L79 66 Q99 57 122 66 L145 48 Q153 44 153 56 L155 88 Q174 123 138 137 Q99 153 61 135 Q33 120 46 90Z'
  ];
  const toppings=recipes.map(r=>r.toppings);
  const marks = {
    '솜사탕':'<path d="M-8 2 Q-11 -4 -6 -6 Q-2 -12 3 -7 Q10 -8 10 -2 Q13 4 6 7 Q-2 10 -8 2Z" fill="#fff5e6" stroke="#e1b7aa" stroke-width="1.8"/>',
    '꿀방울':'<path d="M0 -10 Q12 1 7 7 Q0 13 -7 7 Q-12 1 0 -10Z" fill="#efb844" stroke="#ac692f" stroke-width="1.8"/><path d="M-4 1 Q-5 4 -2 5" fill="none" stroke="#fff2a5" stroke-width="2" stroke-linecap="round"/>',
    '민트별':'<path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#72c9ad" stroke="#428b75" stroke-width="1.6"/>',
    '딸기':'<path d="M-8 -4 Q0 -10 8 -4 Q9 2 0 10 Q-9 3 -8 -4Z" fill="#f47b76" stroke="#b94e51" stroke-width="1.7"/><path d="M-6 -5 L0 -9 L6 -5 L0 -3Z" fill="#68ae80"/><path d="M-3 0 l1 2 M3 1 l-1 2" stroke="#ffe2a1" stroke-width="1.5" stroke-linecap="round"/>',
    '생크림':'<path d="M-9 5 Q-11 1 -6 -2 Q-5 -6 0 -7 L3 -11 Q9 -5 6 -3 Q12 1 9 5 Q4 10 -5 8Z" fill="#fff8ed" stroke="#d9ad99" stroke-width="1.7"/>',
    '초코칩':'<path d="M0 -9 Q10 0 8 5 Q0 11 -8 5 Q-10 0 0 -9Z" fill="#875039" stroke="#623626" stroke-width="1.8"/>',
    '별가루':'<path d="M0 -10 L3 -4 L9 -3 L5 2 L6 9 L0 6 L-7 9 L-5 2 L-10 -3 L-3 -4Z" fill="#ffe28a" stroke="#bf8135" stroke-width="1.6"/>'
  };
  Object.assign(marks,window.VArt.extraMarks);
  const points = [[72,83],[104,78],[132,89],[88,108],[119,116],[64,109],[100,132],[143,108],[84,68]];
  const raw = (id, toppingsOn) => {
    if(id>=4)return window.VArt.finished(id,toppingsOn.map(t=>toppings[id].indexOf(t)));
    const shape = shapes[id];
    let decor = '';
    toppingsOn.forEach((t,i) => {
      const p=points[i%points.length];
      decor += '<g transform="translate('+p[0]+' '+p[1]+') rotate('+((i%3-1)*12)+')">'+marks[t]+'</g>';
    });
    return '<svg viewBox="0 0 200 164" aria-hidden="true"><ellipse cx="100" cy="147" rx="73" ry="9" fill="#9b6250" opacity=".18"/><path d="'+shape+'" fill="#e5a17e" stroke="#9e6047" stroke-width="3" transform="translate(0 5)"/><path d="'+shape+'" fill="#ffdaa6" stroke="#a9694b" stroke-width="2.5"/><path d="M54 84 Q63 65 78 65" fill="none" stroke="#fff0d0" stroke-width="5" stroke-linecap="round"/>'+decor+'</svg>';
  };
  const starsMarkup = n => '<span class="mv-bake-stars" aria-label="'+n+'점 별">'+[1,2,3].map(i=>'<span class="'+(i<=n?'lit':'')+'">★</span>').join('')+'</span>';
  window.startBake = function(root, id, fx, onDone, reply=false, options={}) {
    id = Math.max(0,Math.min(names.length-1,Number(id)||0));
    const sound = typeof fx === 'function' ? fx : function(){};
    const snapshot=options.snapshot||{};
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
      checkpoint(2);
      layout(2,'오븐에서 굽기','움직이는 불빛이 별에 닿을 때 꺼내요.',
        '<div class="mv-bake-board mv-bake-oven"><div class="mv-bake-window">'+raw(id,decor)+'</div><span class="mv-bake-heat">♨</span></div><div class="mv-bake-track" role="meter" aria-label="굽기 온도" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><b>★</b><i></i></div>',
        btn('지금 꺼내기','data-stop data-focus'));
      let stopped=false;
      const stop=()=>{
        if(stopped||!active)return;
        stopped=true;cleanFrame();detachVisibility();
        const p=Math.min(1,Math.max(0,(performance.now()-began)/5200));
        score=p>=.62&&p<=.78?3:p>=.42&&p<=.9?2:1;
        sound('paper');result();
      };
      bind('[data-stop]',stop);
      began=performance.now();let pausedAt=document.hidden?began:null;
      const tick=now=>{
        if(!active||stopped)return;
        const p=Math.min(1,(now-began)/5200);
        q('.mv-bake-track i').style.left=(p*100)+'%';
        q('.mv-bake-track').setAttribute('aria-valuenow',Math.round(p*100));
        if(p>=1){stop();return;} raf=requestAnimationFrame(tick);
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
      const art=raw(id,decor);
      layout(3,'노릇노릇 완성!',score===3?(reply?'별에 딱 맞춰 구웠어요! 친구에게 보내요.':'별에 딱 맞춰 구웠어요! 손님에게 건네요.'):'맛있는 빵이 나왔어요. 다시 구워도 좋아요.',
        '<div class="mv-bake-board mv-bake-finished">'+art+'</div>'+starsMarkup(score),
        btn('다시 굽기','data-retry')+btn(reply?'친구에게 답장빵 건네기':'손님에게 주기','data-give data-focus'));
      bind('[data-retry]',()=>{sound('tap');oven();focus();});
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
