// First light through a pair of sliding doors. All geometry uses print pixels.
window.drawCard = function drawCard(canvas, {shop, date, time, note, theme}) {
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext("2d");
  const night = theme === "night", snow = theme === "snow";
  const [paper, ink, accent, brass, sky, haze, sun, far, middle, water, dark, shine] =
    night ? ["#10253d","#fff2cd","#ffbd64","#d99953","#101b39","#735779","#ffdd83","#4c476a","#253857","#253f60","#081b2e","#ffd281"] :
    snow ? ["#eef5f5","#183c51","#a12b2e","#af8659","#7fb5ce","#ffe6d5","#f26349","#9dbdcc","#507d93","#70a5ba","#15394b","#fff9eb"] :
      ["#fff4dd","#143e3d","#ab3721","#be8841","#f5b278","#ffe6ad","#e94321","#c78159","#54827a","#43837e","#123d3c","#ffdd90"];
  let seed = 2027;
  function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  function rect(x,y,w,h,color) { c.fillStyle=color; c.fillRect(x,y,w,h); }
  function oval(x,y,w,h,color,angle=0) {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,2*Math.PI); c.fillStyle=color; c.fill();
  }
  function path(d,color,width=0) {
    const p = new Path2D(d);
    if (width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(p); }
    else { c.fillStyle=color; c.fill(p); }
  }
  function gradient(y1,y2,top,bottom) {
    const g=c.createLinearGradient(0,y1,0,y2);
    g.addColorStop(0,top); g.addColorStop(1,bottom); return g;
  }
  function label(value,x,y,size,weight,max,color,serif=false) {
    const s=String(value ?? "").trim();
    if (!s) return 0;
    const family = serif ? '"AppleMyungjo","Batang","Noto Serif CJK KR",serif' :
      '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif';
    c.font=weight+" "+size+"px "+family;
    const shrink=Math.min(1,max/Math.max(c.measureText(s).width,1));
    c.font=weight+" "+(size*shrink)+"px "+family;
    const m=c.measureText(s);
    c.textAlign="center"; c.textBaseline="alphabetic"; c.fillStyle=color;
    c.fillText(s,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max);
    return Math.min(m.width,max);
  }
  rect(0,0,1080,1350,paper);
  c.lineCap="round"; c.lineJoin="round";
  const shopWidth=label(shop,540,91,51,700,812,ink);
  for (const side of [-1,1]) {
    const edge=540+side*(shopWidth/2+35);
    rect(edge,90,540+side*475-edge,2,brass);
    oval(edge,91,5,5,brass);
  }
  label("새해 첫 영업",498,217,132,700,772,ink,true);
  path("M902 163 L963 161 L965 268 L901 270 Z",accent);
  label("20",933,193,38,800,49,paper);
  label("27",933,239,38,800,49,paper);

  c.save();
  c.beginPath(); c.rect(65,325,950,518); c.clip();
  rect(65,325,950,518,gradient(325,633,sky,haze));
  const halo=c.createRadialGradient(540,536,96,540,536,260);
  halo.addColorStop(0,night?"#ffc97659":"#ffeda799"); halo.addColorStop(1,"#fff3d000");
  rect(245,325,590,420,halo);
  if (night) {
    for(let i=0;i<70;i++){
      const x=220+rnd()*630,y=336+rnd()*215;
      oval(x,y,1.7,1.7,shine);
      if(i%6===0) { oval(x,y,1.5,9,shine); oval(x,y,6,1.5,shine); }
    }
  }
  oval(540,541,117,117,sun);
  // Long auspicious clouds and a pair of gulls.
  if (!night) {
    path("M190 485H281 C278 464 308 459 316 473 C324 428 390 442 382 474 H419 Q438 474 438 485 Z M658 536H724 Q726 516 746 523 C746 490 798 490 798 521 H887 V536 Z", "#fff6daac");
    path("M289 497H476 M608 548H751 M352 509H403",shine,3);
    path("M680 445 Q698 435 716 451 Q724 430 745 430 M621 407 Q633 400 646 411 Q655 397 664 398",dark,5);
  }
  path("M80 551 Q202 460 321 540 T528 612 Q622 585 705 559 T921 516 L990 700H80Z",far);
  path("M70 502 C290 477 325 637 558 627 Q660 627 763 572 T1020 510 V704 H70Z",middle);
  if(snow) path("M70 502 C290 477 325 637 558 627 Q660 627 763 572 T1020 510",shine,10);
  rect(65,638,950,205,gradient(638,843,water,dark));
  for(let i=0;i<130;i++) {
    const y=641+rnd()*200;
    oval(215+rnd()*650,y,4+rnd()*38,1.1,"#fff9de4a");
  }
  for(let i=0;i<41;i++) {
    const y=640+i*5;
    oval(540+(rnd()-.5)*(40+i*3),y,9+rnd()*(83-i*1.6),1+rnd()*2, i%4===0 ? sun : shine);
  }
  function shore() {
    path("M65 519 Q213 526 280 595 T462 680 Q336 703 65 701Z",dark);
    for(let i=0;i<20;i++){
      const x=235+i*7, y=577+i*5;
      rect(x,y-21,3,23,dark);
      oval(x,y-22,8+rnd()*11,6+rnd()*7,dark);
      if(snow) oval(x,y-27,9,3,shine);
    }
    if(night){
      for(let i=0;i<5;i++){
        const x=286+i*27,y=623+i*9;
        rect(x,y,23,17,dark); rect(x+6,y+3,9,10,shine);
        path("M"+(x-5)+" "+y+" l16 -11 l17 11Z",dark);
      }
    }
  }
  shore(); c.save(); c.translate(1080,31); c.scale(-1,1); shore(); c.restore();
  if(snow) for(let i=0;i<99;i++) {
    const r=1+rnd()*3.2; oval(198+rnd()*700,335+rnd()*488,r,r,"#ffffffcd");
  }
  function door() {
    rect(65,325,154,518,dark);
    rect(77,340,123,485,gradient(340,825,night?"#ffb74f":haze,night?"#bc5532":far));
    for(let i=0;i<5;i++) rect(91+24*i,340,5,485,dark);
    for(let y=371;y<820;y+=83) {
      rect(77,y,123,6,dark); rect(77,y+16,123,5,dark);
    }
    rect(206,325,3,518,brass);
    rect(65,578,143,23,dark); rect(65,732,144,110,dark);
    oval(189,589,14,14,brass); oval(189,589,8,8,dark);
  }
  door(); c.save(); c.translate(1080,0); c.scale(-1,1); door(); c.restore();
  rect(65,325,950,13,dark); rect(65,828,950,15,dark);
  rect(65,834,950,2,brass);
  // A single silk lamp beside the door.
  rect(267,333,4,63,dark);
  rect(267,479,4,19,brass);
  path("M269 491 L262 531 L277 531 Z",brass);
  oval(269,434,39,52,night?"#ffb832":"#d84525");
  oval(269,434,26,51,night?"#ffdb67":"#f96530");
  oval(269,434,10,50,night?"#fff2ab":"#ff9450");
  for (const y of [381,478]) rect(249,y,40,10,dark);
  function flower(x,y,r) {
    c.save(); c.translate(x,y); c.scale(r,r);
    for(let i=0;i<5;i++) {
      c.rotate(Math.PI*2/5);
      oval(0,-.49,.53,.56,night?"#ff9857":snow?"#c9202c":"#e64323");
      oval(0,-.34,.18,.34,"#ff876866");
    }
    oval(0,0,.29,.29,"#ffcc57");
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);oval(0,-.21,.055,.055,"#fff4cf");}
    c.restore();
  }
  function branch(x,y,scale) {
    c.save(); c.translate(x,y); c.scale(scale,Math.abs(scale));
    path("M0 0 Q84 -75 201 -105 L305 -106 M116 -69 Q183 -121 176 -217 M213 -106 L267 -164",dark,10);
    for(const [u,v,a] of [[50,-79,1.15],[94,-40,.1],[119,-125,.94],[216,-62,.44],[221,-171,-.9],[273,-124,-.36],[139,-190,.7],[292,-68,.7],[65,-155,1.35]]) {
      c.save(); c.translate(u,v); c.rotate(a);
      path("M-57 0Q0 -51 57 0Q0 47 -57 0",night?"#276665":"#176053");
      path("M-47 0H41 M0 0L15 -11 M-21 0L-7 10",brass,2); c.restore();
    }
    flower(81,-87,38); flower(181,-120,48); flower(175,-209,24); flower(305,-108,27);
    c.restore();
  }
  branch(1010,862,-1.11); branch(69,860,.73);
  c.restore();

  const hasNote=Boolean(String(note ?? "").trim());
  label(date,540,hasNote?954:977,106,800,932,ink);
  label(time,540,hasNote?1072:1122,96,800,920,accent);
  if(hasNote) label(note,540,1193,47,600,934,ink);
  rect(65,1284,371,2,brass); rect(644,1284,371,2,brass);
  label("HAM MEDIA",540,1285,26,700,165,ink);
};
