(() => {
  'use strict';
  const KEY='ham-malang-friends-v1', HEX=/^[0-9a-f]{12}$/, TOKEN=/^[0-9a-f]{48}$/, ROOM=/^[-_A-Za-z0-9]{12}$/;
  const games={bell:'빵! 잡았다',tako:'타코야키',fruit:'탕후루',claw:'인형 뽑기'};
  const codes=Object.keys(games), adjectives=['포근한','반짝이는','달콤한','산뜻한','폭신한','노릇한','별빛의','명랑한'];
  const animals=['토끼','곰','고양이','여우','오리','다람쥐','병아리','수달'];
  const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
  const room=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(9)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
  const num=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;
  const validFriend=f=>f&&TOKEN.test(f.token)&&HEX.test(f.id);
  let initial=null,raw={},now=Date.now(),persistent=true;
  try{
    initial=localStorage.getItem(KEY);
    if(initial!==null){
      const v=JSON.parse(initial);
      if(v?.v!==1||!HEX.test(v.id)||!Array.isArray(v.friends)||v.friends.length>8||!v.friends.every(validFriend)||
        !Array.isArray(v.blocked)||!v.blocked.every(x=>HEX.test(x))||!Array.isArray(v.pending)||
        !v.pending.every(p=>p&&TOKEN.test(p.token)&&Number.isFinite(p.at)))throw Error('damaged');
      raw=v;
    }
  }catch{persistent=false}
  let state={v:1,id:HEX.test(raw.id)?raw.id:hex(6),friends:[],blocked:[],pending:[]};
  if(Array.isArray(raw.blocked))state.blocked=[...new Set(raw.blocked.filter(x=>HEX.test(x)))].slice(-32);
  if(Array.isArray(raw.friends))state.friends=raw.friends.filter(validFriend).filter(f=>f.id!==state.id&&!state.blocked.includes(f.id)).slice(0,8).map(f=>({token:f.token,id:f.id}));
  if(Array.isArray(raw.pending))state.pending=raw.pending.filter(p=>p&&TOKEN.test(p.token)&&Number.isFinite(p.at)&&now-p.at>=0&&now-p.at<86400000).slice(-3).map(p=>({token:p.token,at:p.at}));
  function save(){
    if(!persistent)return;
    try{
      if(localStorage.getItem(KEY)!==initial)throw Error('stale');
      const data=JSON.stringify(state);
      if(data!==initial)localStorage.setItem(KEY,data);
      if(localStorage.getItem(KEY)!==data)throw Error('not saved');
      initial=data;
    }catch{persistent=false}
  }
  if(initial===null)save();
  function name(id){return adjectives[parseInt(id.slice(0,2),16)%8]+' '+animals[parseInt(id.slice(2,4),16)%8]}
  function shop(){const v=read('ham-malang-village-v2',{});return ['theme','table','sign','tool'].map(k=>num(v[k],2))}
  function scores(){return codes.map(k=>{let v;try{v=Number(localStorage.getItem('malang-fair-best-'+k))}catch{}return num(v,99999)})}
  function cleanShop(v){return Array.isArray(v)&&v.length===4&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=2)?v:null}
  function cleanScores(v){return Array.isArray(v)&&v.length===4&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=99999)?v:null}
  const channels=new Map(), peers=new Map(), requests=new Map(), offers=new Map();
  let ws=null, serial=0, reconnect=0, invite='', inviteAccepted=false, dialog=null, page='list', selected='', message='', mission=null, duel=null, lastStatus='';
  const pending=t=>state.pending.some(p=>p.token===t);
  const friend=t=>state.friends.find(f=>f.token===t);
  const allowed=t=>!!friend(t)||pending(t)||t===invite;
  const topic=t=>'realtime:moon-friends-'+t;
  function packet(t,type,extra={}){
    const c=channels.get(t);if(!c?.joined||ws?.readyState!==1)return;
    ws.send(JSON.stringify({topic:topic(t),event:'broadcast',payload:{type:'broadcast',event:'friends',payload:{v:1,type,src:state.id,...extra}},ref:String(++serial),join_ref:c.ref}));
  }
  function hello(t){packet(t,'hello',friend(t)?{shop:shop(),scores:scores()}:{})}
  function join(t){
    if(ws?.readyState!==1||channels.has(t))return;
    const ref=String(++serial);channels.set(t,{ref,joined:false});
    ws.send(JSON.stringify({topic:topic(t),event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false}},ref,join_ref:ref}));
  }
  function sync(){
    const wanted=new Set([...state.friends.map(f=>f.token),...state.pending.map(p=>p.token),...(invite?[invite]:[])]);
    for(const [t,c] of channels)if(!wanted.has(t)){
      if(ws?.readyState===1)ws.send(JSON.stringify({topic:topic(t),event:'phx_leave',payload:{},ref:String(++serial),join_ref:c.ref}));
      channels.delete(t);peers.delete(t);requests.delete(t);offers.delete(t);
    }
    if(!wanted.size){if(ws){const old=ws;ws=null;old.close()}clearTimeout(reconnect);return}
    if(!ws)connect(); else if(ws.readyState===1)wanted.forEach(join);
  }
  function connect(){
    let s;try{s=new WebSocket('wss://jhdcznxbebekgninpdnt.supabase.co/realtime/v1/websocket?apikey=sb_publishable_5bNIQB2iil31WejPIJhftQ_i0FgMr7k&vsn=1.0.0')}catch{return}
    ws=s;
    s.onopen=()=>{if(ws!==s)return;for(const t of [...state.friends.map(f=>f.token),...state.pending.map(p=>p.token),...(invite?[invite]:[])])join(t)};
    s.onmessage=e=>{
      if(ws!==s||typeof e.data!=='string'||e.data.length>4096)return;
      let m;try{m=JSON.parse(e.data)}catch{return}
      if(typeof m.topic!=='string'||!m.topic.startsWith('realtime:moon-friends-'))return;
      const t=m.topic.slice('realtime:moon-friends-'.length), c=channels.get(t);if(!c||!allowed(t))return;
      if(m.event==='phx_reply'&&m.ref===c.ref){if(m.payload?.status==='ok'){c.joined=true;hello(t);if(t===invite&&inviteAccepted)packet(t,'request') }return}
      if(m.event==='broadcast'&&m.payload?.event==='friends')receive(t,m.payload.payload);
      if(m.event==='phx_close'||m.event==='phx_error'){channels.delete(t);setTimeout(()=>{if(allowed(t))join(t)},1200)}
    };
    s.onclose=()=>{if(ws!==s)return;ws=null;channels.clear();peers.clear();if(state.friends.length||state.pending.length||invite)reconnect=setTimeout(sync,3000);refresh()};
    s.onerror=()=>{};
  }
  function addFriend(t,id){
    if(state.blocked.includes(id)||id===state.id)return false;
    const old=friend(t);if(old)return old.id===id;
    if(state.friends.length>=8||state.friends.some(f=>f.id===id))return false;
    state.friends.push({token:t,id});state.pending=state.pending.filter(p=>p.token!==t);save();return true;
  }
  function receive(t,m){
    if(!m||m.v!==1||typeof m.src!=='string'||!HEX.test(m.src)||m.src===state.id||state.blocked.includes(m.src)||!allowed(t))return;
    if(m.to!==undefined&&m.to!==state.id)return;
    const f=friend(t), p=peers.get(t);
    if(f&&m.src!==f.id)return;
    if(m.type==='hello'){
      const sh=cleanShop(m.shop), sc=cleanScores(m.scores);
      if(f&&(!sh||!sc))return;
      if(f||pending(t)||t===invite){
        const changed=!p||!online(t)||p.id!==m.src||JSON.stringify([p.shop,p.scores])!==JSON.stringify([sh,sc]);
        peers.set(t,{id:m.src,shop:f?sh:null,scores:f?sc:null,at:Date.now()});if(changed){hello(t);refresh()}
      }
      return;
    }
    if(m.type==='request'&&pending(t)&&!f){
      if(state.friends.length<8&&!state.friends.some(x=>x.id===m.src)){
        if(requests.get(t)!==m.src){requests.set(t,m.src);message='친구가 수락을 기다리고 있어!';refresh()}
      }return;
    }
    if(m.type==='request'&&f){packet(t,'grant',{to:m.src});return}
    if(m.type==='grant'&&t===invite&&inviteAccepted&&!f){
      if(addFriend(t,m.src)){packet(t,'ack',{to:m.src});hello(t);invite='';inviteAccepted=false;page='detail';selected=t;message='서로 친구가 됐어!';sync();refresh()}return;
    }
    if(m.type==='deny'&&t===invite){invite='';inviteAccepted=false;message='초대가 끝났어. 새 링크를 받아 줘.';page='list';sync();refresh();return}
    if(!f)return;
    if(m.type==='remove'){remove(t,false,false);message='친구 연결이 끝났어.';refresh();return}
    if(m.type==='offer'&&typeof m.room==='string'&&ROOM.test(m.room)&&((m.kind==='duel'&&codes.includes(m.game))||m.kind==='mission')){
      if((duel?.token===t&&duel.room===m.room&&!duel.host&&duel.accepted)||(mission?.token===t&&mission.room===m.room&&mission.accepted)){
        packet(t,'accept',{to:f.id,room:m.room});return;
      }
      const prev=offers.get(t);if(prev?.room!==m.room){offers.set(t,{kind:m.kind,room:m.room,game:m.kind==='duel'?m.game:null});message='친구가 놀이를 제안했어!';refresh()}return;
    }
    if(m.type==='decline'){
      if(duel?.token===t&&duel.room===m.room&&!duel.accepted)duel=null;
      if(mission?.token===t&&mission.room===m.room&&!mission.accepted)mission=null;
      message='친구가 이번에는 쉬기로 했어.';if(page==='duel'||page==='mission')page='detail';refresh();return;
    }
    if(m.type==='accept'&&duel?.token===t&&duel.room===m.room){duel.accepted=true;message='친구가 수락했어. 대결에 들어가자!';refresh();return}
    if(m.type==='accept'&&mission?.token===t&&mission.room===m.room){mission.accepted=true;message='함께 별을 모아 보자!';refresh();return}
    if(m.type==='progress'&&mission?.token===t&&mission.room===m.room&&mission.accepted&&Number.isInteger(m.n)&&m.n>=0&&m.n<=3){
      if(m.n>mission.theirs){mission.theirs=m.n;refresh()}return;
    }
  }
  function remove(t,block,notify=true){
    const f=friend(t);if(!f)return;
    if(notify)packet(t,'remove',{to:f.id});
    state.friends=state.friends.filter(x=>x.token!==t);
    if(block)state.blocked=[...new Set([...state.blocked,f.id])].slice(-32);
    offers.delete(t);if(mission?.token===t)mission=null;if(duel?.token===t)duel=null;
    save();page='list';sync();refresh();
  }
  function urlFor(t){const u=new URL('./',location.href);u.search='?play=6';u.hash='friend='+t;return u.href}
  function createInvite(){
    if(state.friends.length>=8){message='친구가 가득 찼어. 친구 한 명을 지우면 초대할 수 있어.';refresh();return}
    if(state.pending.length>=3){message='기다리는 초대가 많아. 하나를 취소해 줘.';refresh();return}
    selected=hex(24);state.pending.push({token:selected,at:Date.now()});save();page='invite';message='';sync();refresh();
  }
  async function share(t){const url=urlFor(t);
    if(navigator.share)try{await navigator.share({title:'말랑마을 친구 초대',url});return}catch(e){if(e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(url);message='초대 링크를 복사했어!'}catch{message='아래 주소를 길게 눌러 복사해 줘.'}refresh();
  }
  function acceptRequest(t){const id=requests.get(t);if(!id||!pending(t)||!addFriend(t,id))return;
    packet(t,'grant',{to:id});hello(t);requests.delete(t);selected=t;page='detail';message='친구가 됐어! 상대가 연결되면 함께 놀 수 있어.';sync();refresh();
  }
  function offer(t,kind,game){const f=friend(t);if(!f)return;
    const r=room();if(kind==='duel'){duel={token:t,room:r,game,host:true,accepted:false};page='duel'}
    else{mission={token:t,room:r,accepted:false,mine:0,theirs:0};page='mission'}
    packet(t,'offer',{to:f.id,kind,room:r,...(game?{game}:{})});message='친구가 수락하면 시작해.';refresh();
  }
  function acceptOffer(t){const o=offers.get(t),f=friend(t);if(!o||!f)return;
    if(o.kind==='duel'){duel={token:t,room:o.room,game:o.game,host:false,accepted:true};page='duel'}
    else{mission={token:t,room:o.room,accepted:true,mine:0,theirs:0};page='mission'}
    packet(t,'accept',{to:f.id,room:o.room});offers.delete(t);message='';refresh();
  }
  function gameUrl(){if(!duel?.accepted)return '';return './fair.html?play=6&game='+duel.game+'#'+(duel.host?'host=':'r=')+duel.room}
  function progress(){if(!mission?.accepted||mission.mine>=3)return;
    const f=friend(mission.token);if(!f)return;mission.mine++;packet(mission.token,'progress',{to:f.id,room:mission.room,n:mission.mine});refresh();
  }
  function online(t){return Date.now()-(peers.get(t)?.at||0)<14000&&channels.get(t)?.joined}
  function art(sh){const a=cleanShop(sh)||[0,0,0,0];try{return window.VArt.shop(...a)}catch{return '<span class="mf-house">⌂</span>'}}
  const button=(act,label,extra='',style='')=>'<button type="button" class="mf-btn '+style+'" data-mf="'+act+'" '+extra+'>'+label+'</button>';
  const tag=t=>'data-token="'+t+'"';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function list(){
    let out='<p class="mf-lead">서로 초대를 수락한 친구와 빵집을 구경하고 함께 놀아요.</p>';
    for(const [t,id] of requests)if(pending(t))out+='<div class="mf-card mf-alert"><b>'+esc(name(id))+'의 친구 신청</b><p>이 친구와 서로 빵집을 볼까요?</p>'+button('accept-friend','친구로 수락',tag(t))+button('decline','거절',tag(t),'quiet')+'</div>';
    if(!state.friends.length)out+='<div class="mf-empty"><span>✦</span><p>아직 친구가 없어요.<br>초대 링크를 보내 서로 수락해 봐요.</p></div>';
    for(const f of state.friends){const p=peers.get(f.token),o=offers.get(f.token);
      out+='<div class="mf-card"><div class="mf-row"><b>'+esc(name(f.id))+'</b><small class="mf-status">'+(online(f.token)?'● 접속 중':'○ 쉬는 중')+'</small></div>'+(o?button('offer-in','놀이 제안 보기',tag(f.token)): '')+button('detail','빵집 구경',tag(f.token),'quiet')+'</div>';
    }
    out+=button('new','＋ 친구 초대하기');
    if(state.pending.length)out+='<p class="mf-sub">기다리는 초대</p>'+state.pending.map(t=>button('pending','초대 링크 보기',tag(t.token),'quiet')).join('');
    return out;
  }
  function detail(){const f=friend(selected);if(!f)return list();const p=peers.get(selected),on=online(selected);
    let out='<div class="mf-shop">'+art(p?.shop)+'</div><h3>'+esc(name(f.id))+'의 빵집</h3><p class="mf-sub">'+(on?'● 지금 접속 중':'○ 지금은 쉬는 중 · 마지막으로 본 빵집')+'</p>';
    if(!p)out='<div class="mf-empty">친구가 다시 접속하면 빵집을 볼 수 있어요.</div>';
    if(offers.has(selected))out+=button('offer-in','친구의 놀이 제안 보기',tag(selected));
    if(on){out+='<h3>최고 기록에 도전</h3><p class="mf-sub">친구의 최고점을 보고 게임을 골라요. 둘 다 수락하면 같은 판에서 겨뤄요.</p><div class="mf-grid">'+codes.map((k,i)=>button('challenge',games[k]+' · '+(p?.scores?.[i]||0)+'점','data-game="'+k+'"','quiet')).join('')+'</div>';
      out+=button('mission-new','✦ 별빵 함께 만들기');}
    out+='<div class="mf-row mf-tools">'+button('remove','친구 삭제','','quiet')+button('block','차단','','quiet')+'</div>';return out;
  }
  function render(){if(!dialog)return;let content='', title='친구 만나기';
    if(page==='list')content=list();
    if(page==='detail')content=detail();
    if(page==='invite'){
      title='친구 초대';content='<p class="mf-lead">친구가 링크를 열고 수락하면 여기서 한 번 더 확인해요.</p><input class="mf-link" aria-label="친구 초대 링크" readonly value="'+esc(urlFor(selected))+'">'+button('share','초대 링크 보내기')+button('cancel-invite','초대 취소','','quiet');
      if(requests.has(selected))content+='<div class="mf-card mf-alert"><b>'+esc(name(requests.get(selected)))+'의 친구 신청</b>'+button('accept-friend','친구로 수락',tag(selected))+'</div>';
    }
    if(page==='incoming'){
      title='친구 초대가 왔어';const p=peers.get(invite);
      content='<p class="mf-lead">'+(p?esc(name(p.id))+'에게 친구 신청을 보낼까요? 서로 수락하면 빵집을 볼 수 있어요.':'친구를 찾는 중이에요. 초대한 친구도 마을에 접속해 있어야 해요.')+'</p>'+button('request',inviteAccepted?'수락을 기다리는 중…':'친구 신청하기',inviteAccepted||!p?'disabled':'')+button('cancel-incoming','돌아가기','','quiet');
    }
    if(page==='offer'){
      const o=offers.get(selected);title='친구의 놀이 제안';content=o?'<p class="mf-lead">'+esc(name(friend(selected)?.id||state.id))+' 친구가 '+(o.kind==='duel'?games[o.game]+' 대결':'별빵 만들기')+'을 제안했어.</p>'+button('accept-offer','함께할래!')+button('decline-offer','이번엔 쉬기','','quiet'):list();
    }
    if(page==='duel'&&duel){title='기록 대결';content='<p class="mf-lead">'+games[duel.game]+' · 두 사람이 준비하면 함께 시작해요.</p>'+(duel.accepted?'<p class="mf-sub">'+(duel.host?'초대한 사람이 먼저 대결 창을 열어요.':'친구가 먼저 대결 창을 열면 들어가요.')+' 새 창에서 놀고 이 창으로 돌아와요.</p><a class="mf-btn" data-mf="enter-duel" target="_blank" rel="noopener" href="'+esc(gameUrl())+'">대결에 들어가기 ↗</a>':'<p class="mf-wait">친구가 수락하기를 기다리는 중…</p>');
      if(duel.enteredAt)try{const at=Number(localStorage.getItem('malang-fair-last-at-'+duel.game)),n=Number(localStorage.getItem('malang-fair-last-'+duel.game));
        content+='<p class="mf-win">'+(at>=duel.enteredAt&&Number.isInteger(n)&&n>=0&&n<=99999?'내 최근 대결 점수 '+n+'점':'대결을 마치면 이 창에서 최근 점수를 볼 수 있어요.')+'</p>';
      }catch{}
    }
    if(page==='mission'&&mission){title='별빵 함께 만들기';const m=mission,done=m.mine===3&&m.theirs===3;
      content='<p class="mf-lead">각자 별 조각 3개를 모아 한 개의 별빵을 완성해요.</p><div class="mf-stars">'+('★'.repeat(m.mine)+'☆'.repeat(3-m.mine))+'</div><p>나의 조각 '+m.mine+'/3 · 친구 조각 '+m.theirs+'/3</p>'+(done?'<div class="mf-win">✦ 별빵 완성! 함께 해냈어!</div>':m.accepted?button('star','별 조각 줍기',m.mine>=3?'disabled':''):'<p class="mf-wait">친구가 수락하기를 기다리는 중…</p>');
    }
    if(['detail','offer','duel','mission','invite'].includes(page))content+=button('list','← 친구 목록','','quiet');
    dialog.querySelector('.mf-body').innerHTML='<header class="mf-head"><div><small>☾ 말랑마을</small><h2>'+title+'</h2></div>'+button('close','×','aria-label="닫기"','close')+'</header><main class="mf-content">'+content+'</main><p class="mf-note" role="status">'+esc(message)+'</p>'+(persistent?'':'<p class="mf-note">이 브라우저에서는 친구를 저장할 수 없어요.</p>');
  }
  function refresh(){if(dialog?.open)render()}
  function open(){
    if(!dialog){dialog=document.createElement('dialog');dialog.className='malang-friends';dialog.innerHTML='<div class="mf-body"></div>';document.body.append(dialog);
      dialog.addEventListener('click',e=>{const b=e.target.closest('[data-mf]');if(!b||b.disabled)return;const a=b.dataset.mf,t=b.dataset.token||selected;
        if(a==='enter-duel'){if(duel)duel.enteredAt=Date.now();return}
        if(a==='close'){dialog.close();return}if(a==='list'){page='list';message='';refresh();return}
        if(a==='new')return createInvite();if(a==='pending'){selected=t;page='invite'}
        else if(a==='detail'){selected=t;page='detail';message=''}
        else if(a==='share')return void share(selected);
        else if(a==='cancel-invite'){state.pending=state.pending.filter(p=>p.token!==selected);requests.delete(selected);save();page='list';sync()}
        else if(a==='accept-friend')return acceptRequest(t);
        else if(a==='decline'){const id=requests.get(t);if(id)packet(t,'deny',{to:id});requests.delete(t);state.pending=state.pending.filter(p=>p.token!==t);save();sync()}
        else if(a==='request'){inviteAccepted=true;packet(invite,'request');message='친구가 수락하면 연결돼.'}
        else if(a==='cancel-incoming'){invite='';inviteAccepted=false;page='list';message='';sync()}
        else if(a==='remove'||a==='block'){
          const label=a==='block'?'차단':'삭제';if(message!==label+'할까요? 다시 누르면 진행해요.') {message=label+'할까요? 다시 누르면 진행해요.';refresh();return}
          remove(selected,a==='block');message='친구를 '+label+'했어.';
        }
        else if(a==='challenge')return offer(selected,'duel',b.dataset.game);
        else if(a==='mission-new')return offer(selected,'mission');
        else if(a==='offer-in'){page='offer';message=''}
        else if(a==='accept-offer')return acceptOffer(selected);
        else if(a==='decline-offer'){const o=offers.get(selected),f=friend(selected);if(o&&f)packet(selected,'decline',{to:f.id,room:o.room});offers.delete(selected);page='detail';message=''}
        else if(a==='star')return progress();refresh();
      });
    }
    page=invite?'incoming':'list';message='';render();if(!dialog.open)dialog.showModal();sync();
  }
  function consume(){
    const u=new URL(location.href),h=new URLSearchParams(u.hash.slice(1)), t=h.get('friend')||u.searchParams.get('friend');
    if(!t)return;h.delete('friend');u.searchParams.delete('friend');u.hash=h.toString();history.replaceState(history.state,'',u.href);
    if(TOKEN.test(t)&&!friend(t)&&!pending(t)){invite=t;inviteAccepted=false;setTimeout(open,0)}
  }
  window.MalangFriends=Object.freeze({open});
  consume();sync();
  window.addEventListener('hashchange',consume);
  window.addEventListener('storage',e=>{
    if(e.key?.startsWith('malang-fair-last-')){refresh();return}
    if(e.key!==KEY||!e.newValue)return;
    let v;try{v=JSON.parse(e.newValue)}catch{return}
    if(!v||v.v!==1||typeof v.id!=='string'||!HEX.test(v.id)||v.id!==state.id)return;
    initial=e.newValue;
    const blocked=Array.isArray(v.blocked)?[...new Set(v.blocked.filter(x=>typeof x==='string'&&HEX.test(x)))].slice(-32):[];
    state={v:1,id:v.id,blocked,
      friends:Array.isArray(v.friends)?v.friends.filter(validFriend).filter(f=>f.id!==v.id&&!blocked.includes(f.id)).slice(0,8).map(f=>({token:f.token,id:f.id})):[],
      pending:Array.isArray(v.pending)?v.pending.filter(p=>p&&typeof p.token==='string'&&TOKEN.test(p.token)&&Number.isFinite(p.at)&&Date.now()-p.at>=0&&Date.now()-p.at<86400000).slice(-3).map(p=>({token:p.token,at:p.at})):[]};
    if(selected&&!friend(selected)&&!pending(selected)&&selected!==invite)page='list';
    sync();refresh();
  });
  window.addEventListener('focus',refresh);
  setInterval(()=>{
    if(ws?.readyState===1){ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++serial)}));
      for(const [t,c] of channels)if(c.joined){hello(t);if(t===invite&&inviteAccepted)packet(t,'request');
        const f=friend(t);
        if(f&&duel?.token===t&&duel.host&&!duel.accepted)packet(t,'offer',{to:f.id,kind:'duel',room:duel.room,game:duel.game});
        if(f&&mission?.token===t){
          if(mission.accepted)packet(t,'progress',{to:f.id,room:mission.room,n:mission.mine});
          else packet(t,'offer',{to:f.id,kind:'mission',room:mission.room});
        }
      }
    }
    const status=[...channels.keys()].map(t=>t+':'+!!online(t)).join(',');
    if(status!==lastStatus){lastStatus=status;refresh()}
  },10000);
  window.addEventListener('pagehide',()=>{if(ws){const s=ws;ws=null;s.close()}channels.clear();clearTimeout(reconnect)});
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
})();
