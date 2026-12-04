const lang = new URLSearchParams(location.search).get('lang');
const messages = {
  ko: ['화분 곁','상영 벽','사진 선반','가까이 인사하기','한 발 물러서기','마당 1화 보기','서울 단편 보기','아홉 별 열기','드래그하거나 ← → 키로 시선을 돌려 보세요.','사진으로 둘러보기','창가를 불러오는 중…','둘러볼 곳'],
  en: ['Plants','Screening wall','Photos','Step closer','Step back','Watch Madang','Watch Seoul','Explore nine stars','Drag or use the arrow keys to look around.','Explore in photos','Opening the courtyard…','Places'],
  ja: ['鉢植え','上映の壁','写真棚','近づいて挨拶','一歩下がる','中庭 第1話','ソウルの短編','九つの星へ','ドラッグか左右のキーで見回せます。','写真で見て回る','中庭を開いています…','散策する場所']
};
const l = messages[lang] || messages.ko;
document.documentElement.lang = messages[lang] ? lang : 'ko';
const body = document.body;
const canvas = document.querySelector('#garden');
const photo = document.querySelector('#still');
const hint = document.querySelector('#hint');
const near = document.querySelector('#near');
const places = [...document.querySelectorAll('[data-to]')];
const actions = [...document.querySelectorAll('[data-select]')];
const photographs = {garden:'../assets/doyoon-welcome.webp',film:'/share/studio-cut-20261203/media/seoul-02.webp',photos:'/share/studio-cut-20261203/worlds-media/dellacasa-interior.webp'};
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
let place = 'garden', close = false, angle = 0, targetAngle = 0, active = true;
let live;
hint.textContent=l[10];
canvas.setAttribute('aria-label',l[8]);
document.querySelector('nav').setAttribute('aria-label',l[11]);
places.forEach((button,i)=>{button.textContent=l[i];button.addEventListener('click',()=>selectPlace(button.dataset.to));});
actions.forEach((link,i)=>{
  link.textContent=l[5+i];
  link.addEventListener('click',ev=>{
    if (window.parent===window || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    window.parent.postMessage({type:'dellacasa-select',place:link.dataset.select},location.origin);
  });
});
function selectPlace(next) {
  place=next;
  close=false;
  angle=targetAngle=0;
  body.dataset.place=place;
  places.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.to===place)));
  near.hidden=place!=='garden' || body.dataset.render!=='3d';
  near.textContent=l[3];
  actions.forEach(a=>{a.hidden=place==='garden' || (a.dataset.select==='stars' ? place!=='photos' : place!=='film');});
  if (body.dataset.render!=='3d') photo.src=photographs[place];
  live?.change(place);
}
function usePhotos() {
  live?.stop();
  live=null;
  body.dataset.render='photos';
  photo.hidden=false;
  hint.textContent=l[9];hint.hidden=false;
  canvas.tabIndex=-1;
  selectPlace(place);
}
near.addEventListener('click',()=>{
  close=!close;
  near.textContent=l[close?4:3];
  live?.approach(close);
});
function rotate(value) {
  targetAngle=Math.max(-0.58,Math.min(.58,value));
  body.dataset.angle=targetAngle.toFixed(2);
  hint.hidden=true;
}
let drag;
canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:targetAngle};});
canvas.addEventListener('pointermove',e=>{
  if (!drag || e.pointerId!==drag.id) return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if (Math.abs(dx)>5 && Math.abs(dx)>Math.abs(dy)) {
    canvas.setPointerCapture(e.pointerId);
    rotate(drag.start-dx/Math.max(220,canvas.clientWidth)*1.8);
  }
});
['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,()=>{drag=null;}));
canvas.addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
  e.preventDefault();
  rotate(e.key==='Home'?0:targetAngle+(e.key==='ArrowLeft'?.14:-.14));
});
window.addEventListener('message',ev=>{
  if (ev.source===window.parent && ev.origin===location.origin && ev.data?.type==='dellacasa-visibility') {
    active=Boolean(ev.data.visible);
  }
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();usePhotos();});

async function makeRoom() {
  const [engine, { createDoyoonSmile }] = await Promise.all([
    import('./engine/room-engine.js?v=smile-1'), import('./smile.js?v=1')
  ]);
  const {createWorld,applyModelManifest,FLOOR_Y,groundHeight,DefaultLoadingManager,Vector3,Mesh,CylinderGeometry,MeshBasicMaterial,TextureLoader,SRGBColorSpace}=engine;
  const pictures={
    'stories-pens-ink-test.jpg':'star-pen.webp','stories-cameras-portrait.jpg':'star-camera.webp',
    'stories-audio-jarrett-cd.jpg':'star-music.webp','stories-travel-car-stay.jpg':'star-travel.webp',
    'stories-spaces-waiting-chair.jpg':'star-space.webp','stories-food-plate.jpg':'star-food.webp',
    'stories-bicycles-terrace-parking.jpg':'star-bicycle.webp','stories-cars-night-direction.jpg':'star-car.webp',
    'stories-motorcycles-coffee-stop.jpg':'star-motorcycle.webp','place-dellacasa-exterior.jpg':'dellacasa-exterior.webp',
    'place-dellacasa-counter.jpg':'dellacasa-interior.webp'
  };
  DefaultLoadingManager.setURLModifier(url=>{
    const image=pictures[url.split('/').pop()];
    return image?'/share/studio-cut-20261203/worlds-media/'+image:url;
  });
  const world=createWorld({canvas,quality:'low',calm:false});
  const modelResponse=await fetch('models/doyoon.json?v=smile1');
  if (!modelResponse.ok) throw new Error('Missing Doyoon configuration');
  const loaded=await applyModelManifest(world.director,{doyoon:await modelResponse.json()},'./');
  if (!loaded[0]?.ok) throw new Error('Doyoon is unavailable');
  const host=world.director.byId.doyoon;
  const smile = createDoyoonSmile(host.visual.root);
  for (const actor of world.director.actors) if (actor!==host) {actor.visible=false;actor.greetArmed=false;}
  world.director.car.visible=false;world.director.passer.visible=false;
  const neutral={forward:0,strafe:0,turn:0,lookYaw:0,lookPitch:0};
  const player=world.player;
  player.eye=1.52;player.seated=null;player.travel=null;
  let distance=3.85, desiredDistance=3.85, portrait=0;
  const target=new Vector3(),cam=new Vector3();
  const waterGeometry=new CylinderGeometry(.009,.013,1,5);
  const waterMaterial=new MeshBasicMaterial({color:0xc8e9f5,transparent:true,opacity:.72,depthWrite:false});
  const water=Array.from({length:6},()=>{const m=new Mesh(waterGeometry,waterMaterial);world.scene.add(m);return m;});
  const nozzle=new Vector3(),pot=new Vector3(3.08,FLOOR_Y+.47,1.98),a=new Vector3(),b=new Vector3(),direction=new Vector3(),up=new Vector3(0,1,0);
  const setPoint=(out,t)=>{out.lerpVectors(nozzle,pot,t);out.y-=.54*t*(1-t);};
  function waterStep() {
    const running=host.state==='water' && host.can.holder.visible;
    body.dataset.water=running?'on':'off';
    water.forEach((seg,i)=>{
      seg.visible=running;
      if (!running) return;
      if (i===0){host.can.holder.updateWorldMatrix(true,false);host.can.holder.localToWorld(nozzle.set(0,-.04,.29));}
      setPoint(a,i/water.length);setPoint(b,(i+1)/water.length);
      direction.subVectors(b,a);
      seg.position.addVectors(a,b).multiplyScalar(.5);
      seg.scale.y=direction.length();seg.quaternion.setFromUnitVectors(up,direction.normalize());
    });
  }
  // The two films share the screening wall. Its frame faces the room, as in the original shop.
  const poster=new TextureLoader().load('/share/studio-cut-20261203/media/seoul-02.webp');
  poster.colorSpace=SRGBColorSpace;
  const screen = world.scene.getObjectByName('film-screen');
  screen.material.map.dispose();
  screen.material.map = poster;
  screen.material.needsUpdate = true;

  const handheld = innerWidth <= 600 && matchMedia('(pointer: coarse)').matches;
  let ratio=handheld ? .8 : 1,last=0,fpsStart=0,frames=0,request=0;
  function resize() {world.renderer.setPixelRatio(ratio);world.resize(innerWidth,innerHeight);world.camera.aspect=innerWidth/Math.max(1,innerHeight);world.camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(document.documentElement);resize();
  function change(next) {
    if (next==='garden') {
      host.state='water';host.stateT=2.6;host.greetArmed=true;
      distance=desiredDistance=3.85;portrait=0;
    }
  }
  function approach(inward) {
    desiredDistance=inward?2.43:3.85;
    if (inward && host.state==='water') host.greetArmed=true;
  }
  function tick(now) {
    request=requestAnimationFrame(tick);
    if (!active || document.hidden) {last=0;fpsStart=0;frames=0;return;}
    const dt=last?Math.min(.12,(now-last)/1000):.016;last=now;
    angle=noMotion.matches?targetAngle:angle+(targetAngle-angle)*(1-Math.exp(-dt*9));
    if (place==='garden') {
      distance=noMotion.matches?desiredDistance:distance+(desiredDistance-distance)*(1-Math.exp(-dt*2.7));
      const aim = close ? 1 : 0;
      portrait = noMotion.matches ? aim : portrait + (aim - portrait) * (1 - Math.exp(-dt * 2));
      const yaw=-.27+.39*portrait+angle;
      player.x=host.x+Math.sin(yaw)*distance;player.z=host.z+Math.cos(yaw)*distance;player.yaw=yaw;
      // The visitor stays within greeting distance while the lens frames their shared glance.
      const lensDistance=distance-.56*portrait;
      cam.set(host.x+Math.sin(yaw)*lensDistance,groundHeight(player.x,player.z)+1.47+.16*portrait,host.z+Math.cos(yaw)*lensDistance);
      target.set(host.x+.09*(1-portrait),FLOOR_Y+1.11+.38*portrait,host.z);
      world.camera.fov=innerWidth<500?44-13*portrait:35-9*portrait;
    } else {
      const film=place==='film',side=film?1:-1;
      if (film) target.copy(screen.position);
      else target.set(-3.34,FLOOR_Y+1.68,-2.31);
      const d=film?1.72:2.18;
      cam.set(target.x-side*d*Math.cos(angle-.08),FLOOR_Y+1.58,target.z+d*Math.sin(angle-.08));
      player.x=cam.x;player.z=cam.z;player.yaw=film?-Math.PI/2:Math.PI/2;
      world.camera.fov=innerWidth<500?57:45;
    }
    player.y=groundHeight(player.x,player.z);
    // This visit stays at the plant. In the full shop Doyoon later walks to the counter.
    // Keep the watering pose running until a guest actually chooses to approach.
    if (host.state==='water' && host.stateT>8) host.stateT=2.6;
    world.step(dt,neutral);
    smile(host.state==='encounter' ? host.stateT : -1, .65);
    world.camera.position.copy(cam);world.camera.lookAt(target);world.camera.updateProjectionMatrix();
    waterStep();body.dataset.host=host.state;world.render();
    if (!fpsStart) fpsStart=now;
    frames++;
    if(now-fpsStart>3000){
      const fps=frames*1000/(now-fpsStart);body.dataset.fps=String(Math.round(fps));
      if(fps<24 && ratio>.61){ratio=Math.max(.6,ratio-.2);resize();}
      frames=0;fpsStart=now;
    }
  }
  function stop(){cancelAnimationFrame(request);observer.disconnect();world.dispose();}
  live={change,approach,stop};
  body.dataset.render='3d';photo.hidden=true;
  hint.textContent=l[8];
  selectPlace(place);
  tick(performance.now());
}
selectPlace('garden');
makeRoom().catch(error=>{
  console.warn('Della Casa is using its photo tour.',error.message);
  usePhotos();
});
