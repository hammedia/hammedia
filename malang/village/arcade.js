/* 말랑마을 놀이방 · 원화는 VArt, 진행 시계는 호출자가 관리한다. */
(function (global) {
  'use strict';
  const KEY = 'ham-malang-arcade-room-v2';
  const breads = ['구름토끼빵','딸기하트빵','별꿀빵','초코고양이빵'];
  const animals = ['토끼','곰','고양이'], hats = ['제빵사','딸기','별'];
  let memory = { toys: {}, slots: [-1,-1,-1,-1,-1,-1], wall: 0, floor: 0 };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const art = () => global.VArt;
  let raw=null,writable=true;
  function load() {
    try {
      if(!global.malangStorageReady)throw Error('migration');
      raw=global.localStorage.getItem(KEY);
      writable=true;
      if(raw===null)memory={toys:{},slots:Array(6).fill(-1),wall:0,floor:0};
      else {
        const v=JSON.parse(raw);
        if(!v||!v.toys||typeof v.toys!=='object'||Array.isArray(v.toys)||!Array.isArray(v.slots)||
           ![5,6].includes(v.slots.length)||!v.slots.every(n=>Number.isInteger(n)&&n>=-1&&n<27)||
           !Object.entries(v.toys).every(([id,num])=>/^([0-9]|1[0-9]|2[0-6])$/.test(id)&&Number.isSafeInteger(num)&&num>=0))throw Error('invalid');
        memory={...v,slots:v.slots.length===5?[...v.slots,-1]:v.slots,wall:v.wall||0,floor:v.floor||0};
      }
    } catch (_) { writable=false; }
    return memory;
  }
  function changed(){try{return global.localStorage.getItem(KEY)!==raw}catch{return true}}
  function save() {
    if(!writable||changed())return false;
    try {
      const next=JSON.stringify(memory);
      global.localStorage.setItem(KEY,next);
      if(global.localStorage.getItem(KEY)!==next)return false;
      raw=next;return true;
    }catch(_){return false}
  }
  function collect(id) {
    const m = load(); m.toys[id] = (Number(m.toys[id]) || 0) + 1;
    const empty = m.slots.indexOf(-1); if (empty >= 0) m.slots[empty] = id;
    return save();
  }
  function toy(id) { return art().chef(Math.floor(id / 9) % 3, Math.floor(id / 3) % 3, id % 3); }
  function toyName(id) { return animals[Math.floor(id / 9) % 3] + ' · ' + hats[Math.floor(id / 3) % 3] + ' 모자 · ' + ['산호','민트','보라'][id%3]; }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function shell(ctx, html, cls) {
    const root = ctx.root; root.innerHTML = '<section class="ma-arcade '+cls+'">'+html+'</section>';
    return root.querySelector('.ma-arcade');
  }
  function clock(ctx) {
    const start = performance.now();
    return () => typeof ctx.remaining === 'function' ? Math.max(0, (ctx.ms || 30000) - ctx.remaining()) : performance.now() - start;
  }
  function life(ctx, el, tick) {
    let frame = 0, alive = true;
    function loop() { if (!alive) return; tick(); frame = requestAnimationFrame(loop); }
    frame = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(frame); el.remove(); };
  }
  function fx(ctx, name) { if (ctx.fx) ctx.fx(name); }
  function buzz(ctx, ms) { if (ctx.buzz) ctx.buzz(ms); }
  function machine() {
    return `<svg class="ma-machine" viewBox="0 0 360 390" preserveAspectRatio="none" aria-hidden="true">
      <defs>
       <linearGradient id="ma-case" x2=".9" y2="1"><stop stop-color="#ffd49e"/><stop offset=".48" stop-color="#f18d80"/><stop offset="1" stop-color="#b65352"/></linearGradient>
       <linearGradient id="ma-glass" x2=".7" y2="1"><stop stop-color="#efffe9"/><stop offset=".58" stop-color="#c8e8d9"/><stop offset="1" stop-color="#9dc9c2"/></linearGradient>
       <linearGradient id="ma-metal" x2="0" y2="1"><stop stop-color="#fff1bf"/><stop offset=".45" stop-color="#dfae69"/><stop offset=".7" stop-color="#a86e47"/><stop offset="1" stop-color="#f8cd8d"/></linearGradient>
       <pattern id="ma-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.2" fill="#fff1cd" opacity=".55"/></pattern>
      </defs>
      <rect x="3" y="3" width="354" height="383" rx="25" fill="url(#ma-case)" stroke="#75463a" stroke-width="3"/>
      <rect x="9" y="10" width="342" height="370" rx="19" fill="url(#ma-dots)"/>
      <rect x="18" y="42" width="324" height="263" rx="13" fill="url(#ma-glass)" stroke="#75463a" stroke-width="3"/>
      <path d="M20 236 Q180 220 340 236 V291 Q340 303 327 303 H32 Q20 303 20 290Z" fill="#eac99b" stroke="#987158" stroke-width="2"/>
      <path d="M25 246 Q180 230 334 246 M31 286 Q177 275 330 286" fill="none" stroke="#bd9472" stroke-width="1.5" stroke-dasharray="4 5"/>
      <rect x="28" y="55" width="304" height="10" rx="5" fill="url(#ma-metal)" stroke="#815644" stroke-width="1.5"/>
      <path d="M35 76 L72 76 L33 163Z M295 75 L315 75 L266 199Z" fill="#fff" opacity=".24"/>
      <rect x="23" y="309" width="314" height="60" rx="14" fill="#f8ba92" stroke="#805044" stroke-width="2"/>
      <rect x="35" y="320" width="112" height="37" rx="9" fill="#75463b" stroke="#ad6955" stroke-width="2"/>
      <path d="M43 347 Q90 335 139 347" stroke="#bd846b" stroke-width="3" fill="none"/>
      <circle cx="303" cy="338" r="19" fill="url(#ma-metal)" stroke="#744538" stroke-width="2"/>
      <circle cx="303" cy="338" r="12" fill="#e87e71" stroke="#a55849" stroke-width="2"/>
      <path d="M298 332 q5 -4 10 0" stroke="#ffd5ac" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g fill="#ffe5ae" stroke="#a5684b" stroke-width="1.3"><circle cx="20" cy="22" r="4"/><circle cx="340" cy="22" r="4"/><circle cx="20" cy="369" r="4"/><circle cx="340" cy="369" r="4"/></g>
      <g fill="#fff0bd"><path d="M40 17 l3 5 6 2 -6 2 -3 5 -2 -5 -6 -2 6 -2Z"/><path d="M320 17 l3 5 6 2 -6 2 -3 5 -2 -5 -6 -2 6 -2Z"/></g>
    </svg>`;
  }
  const clawArt = `<svg viewBox="0 0 80 110" aria-hidden="true">
    <defs><linearGradient id="ma-claw-metal" x2="1" y2="1"><stop stop-color="#fff4c5"/><stop offset=".4" stop-color="#d6a669"/><stop offset=".7" stop-color="#896145"/><stop offset="1" stop-color="#efc385"/></linearGradient></defs>
    <g stroke="#70463a" stroke-width="2.5" stroke-linejoin="round">
     <path d="M35 0 H45 V45 H35Z" fill="url(#ma-claw-metal)"/>
     <rect x="25" y="31" width="30" height="22" rx="7" fill="url(#ma-claw-metal)"/>
     <g class="ma-jaw-left"><path d="M29 48 Q10 55 9 76 Q10 91 27 101 L32 96 Q19 81 21 72 Q22 63 34 56Z" fill="url(#ma-claw-metal)"/><circle cx="30" cy="51" r="4" fill="#f6ce8a"/></g>
     <g class="ma-jaw-right"><path d="M51 48 Q70 55 71 76 Q70 91 53 101 L48 96 Q61 81 59 72 Q58 63 46 56Z" fill="url(#ma-claw-metal)"/><circle cx="50" cy="51" r="4" fill="#f6ce8a"/></g>
     <path d="M31 36 h18" stroke="#fff2c5" stroke-width="3"/>
    </g></svg>`;
  function claw(ctx) {
    const rand = rng(ctx.seed), now = clock(ctx);
    const el = shell(ctx, `<div class="ma-heading"><b>인형 뽑기</b><span>집게가 인형 위에 올 때 눌러요!</span></div>
      <div class="ma-machinebox">${machine()}<div class="ma-machine-title">말랑 뽑기방</div>
       <div class="ma-toys"></div><div class="ma-claw">${clawArt}</div>
       <div class="ma-chute">배출구</div><div class="ma-machine-msg" role="status"></div></div>
      <button class="ma-action" type="button">집게 내리기 ↓</button><div class="ma-hint">뽑은 인형은 내 방에 쌓여요.</div>`, 'ma-claw-game');
    const toys = el.querySelector('.ma-toys'), arm = el.querySelector('.ma-claw'), btn = el.querySelector('.ma-action'), msg = el.querySelector('.ma-machine-msg');
    let round = -1, prizes = [], drop = null, scored = 0, lastX = null, shownPhase = -1, lastPeer = -1;
    const duration = ctx.ms>30000?3000:4000, travel = ctx.ms>30000?1900:2500;
    function setRound(r) {
      round = r; drop = null; lastX = null; shownPhase = -1; btn.disabled = false; arm.classList.remove('ma-closed');
      const shift = Math.floor(rand() * 27);
      prizes = [0,1,2,3].map((_,i) => ({ x: 48 + i*86, y: i%2 ? 250 : 239, id:(shift+i*7)%27 }));
      toys.innerHTML = prizes.map((p,i) => `<div class="ma-plush" data-i="${i}" style="left:${p.x/3.6}%;top:${p.y/3.9}%">${toy(p.id)}</div>`).join('');
      msg.textContent = '집게의 가운데를 맞춰요';
    }
    function press(e) {
      if(e.type==='pointerdown'&&(e.button!==0||e.isPrimary===false))return;
      if(e.type==='click'&&e.detail!==0)return;
      const t = now(), r = Math.floor(t/duration), phase = t % duration;
      if (r !== round || drop || lastX===null || shownPhase>travel || phase>travel) return;
      const x=lastX;
      const hit = prizes.findIndex(p => Math.abs(p.x-x) <= 29);
      drop = {phase, x, hit}; btn.disabled = true;
      fx(ctx,'tap'); buzz(ctx,20); msg.textContent='집게가 내려가요';
      if (ctx.duel && ctx.send) ctx.send({round:r,elapsed:Math.round(t),hit:hit>=0});
    }
    btn.addEventListener('pointerdown',press);btn.addEventListener('click',press);
    if (ctx.duel && ctx.onPeer) ctx.onPeer(o => {
      if (o && Number.isInteger(o.round) && o.round !== lastPeer) {
        lastPeer=o.round; msg.textContent=o.hit?'친구가 인형을 잡았어요!':'친구도 집게를 내렸어요';
      }
    });
    const stop = life(ctx,el,() => {
      const t=now(), r=Math.floor(t/duration), phase=t%duration;
      if (r !== round) setRound(r);
      const wave = 180 + 142*Math.sin(Math.min(phase,travel)/travel*Math.PI*2 - Math.PI/2);
      if(!drop){lastX=wave;shownPhase=phase;}
      let x=wave, y=0, closed=false;
      if (drop) {
        const age=phase-drop.phase; x=drop.x;
        if (age<430) y=age/430*73;
        else if (age<580) { y=73; closed=true; }
        else if (age<1020) { y=(1-(age-580)/440)*73; closed=true; }
        else { closed=true; }
        if (age>=430 && drop.hit>=0) {
          const prize=toys.children[drop.hit];
          if (prize) { prize.style.visibility='hidden'; }
          let held=arm.querySelector('.ma-held');
          if (!held) { held=document.createElement('div'); held.className='ma-held'; held.innerHTML=toy(prizes[drop.hit].id); arm.append(held); }
        }
        if (age>=1020 && !drop.done) {
          drop.done=true;
          if (drop.hit>=0) { const kept=collect(prizes[drop.hit].id); scored++; if(ctx.score)ctx.score(scored); fx(ctx,'stamp'); buzz(ctx,45); msg.textContent=kept?'잡았다! 내 방에 보관했어요':'잡았다! 이 기기에 저장하지 못했어요'; }
          else { fx(ctx,'paper'); msg.textContent='아깝다! 다음 인형을 노려요'; }
        }
      } else {
        const held=arm.querySelector('.ma-held'); if(held) held.remove();
        btn.disabled=phase>travel;
      }
      arm.style.left=x/3.6+'%'; arm.style.top=(56+y)/3.9+'%';
      arm.classList.toggle('ma-closed',closed);
    });
    return stop;
  }
  function bell(ctx) {
    const rand=rng(ctx.seed), now=clock(ctx), rounds=[];
    for(let r=0;r<Math.ceil((ctx.ms||30000)/3000);r++) {
      const target=Math.floor(rand()*4), slot=Math.floor(rand()*4);
      const order=Array.from({length:4},()=> (target+1+Math.floor(rand()*3))%4); order[slot]=target;
      rounds.push({target,slot,order});
    }
    const el=shell(ctx,`<div class="ma-heading"><b>빵! 잡았다</b><span>손님이 원하는 빵을 먼저 눌러요!</span></div>
      <div class="ma-order"><span class="ma-customer">${toy(0)}</span><div><small>손님의 주문</small><strong></strong></div><div class="ma-target"></div></div>
      <div class="ma-counter"><div class="ma-counter-label">✦ 빵이 지나가요 ✦</div>
       <button class="ma-bread" type="button" aria-label="지나가는 빵 잡기"><span></span></button>
       <div class="ma-belt"></div></div>
      <div class="ma-bell-msg" role="status">주문한 빵이 보이면 바로 터치!</div>`, 'ma-bell-game');
    const target=el.querySelector('.ma-target'), name=el.querySelector('.ma-order strong'), bread=el.querySelector('.ma-bread'), artBox=bread.querySelector('span'), msg=el.querySelector('.ma-bell-msg');
    const dur=3000, beat=750, local={}, peer={}, failed={}; let lastRound=-1,lastBeat=-1,score=0;
    function tally() {
      let n=0;
      for (const k of Object.keys(local)) if (local[k]!==undefined && (!ctx.duel || peer[k]===undefined || local[k]<=peer[k])) n++;
      if(n!==score) {score=n; if(ctx.score)ctx.score(n);}
    }
    function display(t) {
      const r=Math.floor(t/dur), b=Math.floor((t%dur)/beat);
      if(r>=rounds.length) return;
      if(r!==lastRound) {
        lastRound=r; lastBeat=-1; name.textContent=breads[rounds[r].target];
        target.innerHTML=art().bun(rounds[r].target); msg.textContent='주문한 빵이 보이면 바로 터치!';
      }
      if(b!==lastBeat) {
        lastBeat=b; artBox.innerHTML=art().bun(rounds[r].order[b]);
        bread.setAttribute('aria-label',breads[rounds[r].order[b]]+' 잡기');
        bread.classList.remove('ma-pop'); void bread.offsetWidth; bread.classList.add('ma-pop');
      }
      bread.disabled=local[r]!==undefined||failed[r]===true;
    }
    function hit(e) {
      if(e.type==='pointerdown' && (e.button!==0 || e.isPrimary===false)) return;
      if(e.type==='click' && e.detail!==0) return;
      const t=now(), r=Math.floor(t/dur), b=Math.floor((t%dur)/beat), row=rounds[r];
      if(!row || local[r]!==undefined || failed[r]) return;
      display(t);
      if(row.order[b]!==row.target) {
        if(ctx.ms>30000){failed[r]=true;bread.disabled=true;msg.textContent='다른 빵이에요! 다음 손님을 기다려요.';}else msg.textContent='앗, 주문한 빵을 기다려요!'; fx(ctx,'paper'); buzz(ctx,15); return;
      }
      local[r]=Math.round(t); bread.disabled=true;
      if(ctx.duel && ctx.send) ctx.send({round:r,elapsed:local[r]});
      msg.textContent='잡았다!'; fx(ctx,'bite'); buzz(ctx,35); tally();
    }
    bread.addEventListener('pointerdown',hit); bread.addEventListener('click',hit);
    if(ctx.duel && ctx.onPeer) ctx.onPeer(o=>{
      if(!o || !Number.isInteger(o.round) || !rounds[o.round] || !Number.isFinite(o.elapsed)) return;
      const row=rounds[o.round], t=o.elapsed;
      if(t<o.round*dur+row.slot*beat || t>=o.round*dur+(row.slot+1)*beat) return;
      if(peer[o.round]===undefined) peer[o.round]=t;
      if(local[o.round]!==undefined && peer[o.round]<local[o.round]) msg.textContent='친구가 먼저 잡았어요!';
      else if(local[o.round]!==undefined && peer[o.round]===local[o.round]) msg.textContent='동시에 잡았어요!';
      else msg.textContent='친구가 잡았어요!';
      tally();
    });
    return life(ctx,el,()=>display(now()));
  }
  function room(ctx) {
    let m=load(), chosen=-1, source=-1;
    const el=shell(ctx,`<div class="ma-heading"><b>내 방</b><span>인형을 누르고 옮길 자리를 눌러요.</span></div>
      <div class="ma-room-scene"><div class="ma-room-window">☾</div><div class="ma-shelves"></div></div>
      <div class="ma-room-controls"><div class="ma-room-colors"></div><p class="ma-room-status" role="status"></p><div class="ma-inventory"></div></div>`, 'ma-room');
    const shelves=el.querySelector('.ma-shelves'), inv=el.querySelector('.ma-inventory'), colors=el.querySelector('.ma-room-colors'), status=el.querySelector('.ma-room-status');
    const walls=['#f2d7b6','#f3c4bd','#b9dcd0'], floors=['#bb815b','#d49a8a','#83b6a6'];
    function draw() {
      m=load(); el.querySelector('.ma-room-scene').style.setProperty('--wall',walls[m.wall]||walls[0]);
      el.querySelector('.ma-room-scene').style.setProperty('--floor',floors[m.floor]||floors[0]);
      shelves.innerHTML=m.slots.map((id,i)=>`<button type="button" class="ma-slot" aria-pressed="${source===i}" data-slot="${i}" aria-label="${i+1}번 자리">${id>=0&&id<27?toy(id):'<span>＋</span>'}</button>`).join('');
      inv.innerHTML=Object.keys(m.toys).filter(k=>+k>=0&&+k<27&&m.toys[k]>0).map(k=>`<button type="button" class="ma-inv ${chosen===+k?'selected':''}" data-toy="${k}">${toy(+k)}<small>${esc(toyName(+k))} ×${m.toys[k]}</small></button>`).join('') || '<p>아직 인형이 없어요. 뽑기에서 인형을 데려와요!</p>';
      inv.innerHTML+=`<button type="button" class="ma-remove ${chosen===-2?'selected':''}" data-remove="1">자리 비우기</button>`;
      colors.innerHTML=['벽','바닥'].map((label,j)=>`<div><b>${label}</b>${(j?floors:walls).map((c,i)=>`<button type="button" class="ma-color" data-color="${j},${i}" style="--sw:${c}" aria-label="${label} 색 ${i+1}" aria-pressed="${(j?m.floor:m.wall)===i}"></button>`).join('')}</div>`).join('');
    }
    function click(e) {
      const b=e.target.closest('button'); if(!b) return;
      if(!writable||changed()){updated();return}
      if(b.dataset.toy!==undefined) {source=-1; chosen=+b.dataset.toy; status.textContent='놓을 자리를 눌러요.'; fx(ctx,'tap'); draw();}
      else if(b.dataset.remove!==undefined) {source=-1; chosen=-2; status.textContent='비울 자리를 눌러요.'; draw();}
      else if(b.dataset.slot!==undefined) {
        const i=+b.dataset.slot;
        if(chosen===-1) {
          if(m.slots[i]===-1) {status.textContent='먼저 인형을 골라요.'; return;}
          source=i; chosen=m.slots[i]; status.textContent='옮길 자리를 눌러요.'; fx(ctx,'tap'); draw(); return;
        }
        if(chosen===-2) {m.slots[i]=-1; status.textContent='자리를 비웠어요.';}
        else {
          const used=m.slots.filter(v=>v===chosen).length;
          const from=source>=0 ? source : used>=m.toys[chosen] ? m.slots.indexOf(chosen) : -1;
          if(from>=0) m.slots[from]=m.slots[i];
          m.slots[i]=chosen;
          status.textContent=from>=0?'인형을 옮겼어요!':'인형을 놓았어요!';
        }
        source=-1; chosen=-1; if(!save())status.textContent='기록을 확인하고 다시 열어 주세요.'; fx(ctx,'paper'); draw();
      }
      else if(b.dataset.color!==undefined) {const [j,i]=b.dataset.color.split(',').map(Number); if(j) m.floor=i; else m.wall=i; if(!save())status.textContent='기록을 확인하고 다시 열어 주세요.'; fx(ctx,'paper'); draw();}
    }
    function updated(e){
      if(e&&e.key!==KEY&&e.key!==null)return;
      chosen=source=-1;draw();status.textContent=writable?'방이 달라져서 새로 불러왔어요.':'기존 기록을 보호하려고 저장을 멈췄어요.';
    }
    global.addEventListener('storage',updated);
    el.addEventListener('click',click); draw();
    if(!writable)updated();
    return ()=>{global.removeEventListener('storage',updated);el.removeEventListener('click',click);el.remove();};
  }
  global.MalangArcade=Object.freeze({claw,bell,room});
})(window);
