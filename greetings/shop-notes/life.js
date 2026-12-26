// Shop windows, painted in a 1080 × 500 frame.
window.lifeArt = function lifeArt(c, key) {
  const pi = Math.PI, ivory = '#ffefc8', gold = '#efb55d', ink = '#193a38',
    leaf = '#416e54', sage = '#90a76c', red = '#cd5036', wine = '#772e30'
  const fill = (path, color) => { c.fillStyle = color; c.fill(path) }
  const draw = (d, color) => fill(new Path2D(d), color)
  function line(d, color, w = 4) {
    c.strokeStyle = color; c.lineWidth = w; c.stroke(new Path2D(d))
  }
  function rect(x, y, w, h, color, r = 0) {
    const p = new Path2D()
    p.roundRect(x, y, w, h, r); fill(p, color)
  }
  function oval(x, y, a, b, color, angle = 0) {
    const p = new Path2D()
    p.ellipse(x, y, a, b, angle, 0, 2*pi); fill(p, color)
  }
  function at(x, y, angle, s, fn) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(s, s)
    fn(); c.restore()
  }
  function fade(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i/(colors.length-1), color))
    return g
  }
  const sky = (a, b) => rect(0, 0, 1080, 500, fade(0,0,0,500,a,b))
  function star(x, y, s, color = ivory) {
    at(x,y,0,s,()=>draw('M0 -30 Q2 -1 21 0 Q2 2 0 30 Q-3 1 -21 0 Q-2 -2 0 -30',color))
  }
  function blade(x,y,a,s,color) {
    at(x,y,a,s,()=>{
      draw('M0 0 Q-44 -46 0 -111 Q42 -54 0 0',color)
      draw('M0 0 Q4 -47 0 -111 Q-44 -46 0 0','#ffe49838')
      line('M0 0 L0 -78','#15322c61',2)
    })
  }
  function plant(x,y,s) {
    at(x,y,0,s,()=>{
      for(let i=-3;i<=3;i++) {
        const a=i*.39, t=135-(i*i*6), u=t*Math.sin(a), v=-t*Math.cos(a)
        line('M0 0 Q0 -80 '+u+' '+v,ink,4)
        blade(u,v,a,1.25+(i%2)*.15,[leaf,ink,sage,ink,leaf,sage,ink][i+3])
      }
      oval(0,-8,79,12,ink)
      draw('M-76 -8 Q0 11 76 -8 L55 90 Q0 110 -55 90Z',fade(-70,0,60,0,'#f98a4b',red,wine))
      draw('M-81 -13 Q0 6 81 -13 L79 13 Q0 33 -79 13Z','#e37545')
      line('M-73 -7 Q-45 0 -13 0 M-53 33 L-47 68','#ffd17e',5)
    })
  }
  function salon() {
    sky('#286663','#9bb090')
    for(let x=0;x<1080;x+=66) rect(x,0,2,500,'#0c333632')
    draw('M0 0 H343 L758 500 H257 L0 198Z M399 0 H478 L893 500 H814Z','#ffdf8d46')
    rect(322,15,452,422,ink,[226,226,0,0])
    rect(312,7,452,422,fade(300,0,710,320,ivory,gold,'#a26730',gold),[226,226,0,0])
    rect(325,20,426,412,ink,[213,213,0,0])
    rect(330,25,416,400,fade(400,20,680,318,'#83b7af','#ffebb5'),[208,208,0,0])
    draw('M331 280 L558 27 Q609 33 643 56 L335 399Z M380 394 L663 67 L681 85 L415 394Z','#fffada75')
    for(const x of [207,869]){
      line('M'+x+' 0 v83',ink,6); rect(x-24,65,48,54,gold,9)
      const g=c.createRadialGradient(x,131,23,x,131,130)
      g.addColorStop(0,'#ffe48ea8'); g.addColorStop(1,'#ffe57e00')
      oval(x,131,130,130,g); oval(x,131,47,47,ivory)
    }
    rect(0,401,1080,99,'#945133')
    rect(0,363,1080,39,'#60312a')
    rect(0,353,1080,14,'#ffce83')
    for(const x of [144,267,828,943]) {
      rect(x-40,418,80,10,gold,5)
      rect(x+57,403,4,100,'#592928')
    }
    for(const [x,h,col] of [[276,69,ink],[331,53,red],[783,84,'#fbdfa6'],[837,62,ink]]){
      rect(x-20,353-h,40,h,col,9);rect(x-10,336-h,20,18,gold,2)
      rect(x-20,365-h,40,24,'#efaf62'); rect(x-13,356-h,6,37,'#ffedbf66')
    }
    plant(22,415,1.28); plant(1040,324,.94)
    // Upholstered chair and curved brass armrests.
    rect(477,163,126,115,ink,23)
    rect(455,115,170,77,wine,26);rect(456,110,166,65,red,24)
    rect(411,434,258,90,ink,18)
    rect(345,368,390,91,wine,28); rect(346,365,388,63,red,25)
    for(const x of [309,771]){
      rect(x-16,320,32,116,ink,14)
      rect(x-9,330,18,100,gold,7)
      rect(x-38,289,76,54,wine,21)
      rect(x-38,286,76,32,'#eb6840',16)
      rect(x-51,429,102,14,gold,7)
    }
    const shape='M351 257 Q344 198 404 198 H676 Q736 198 729 257 L702 426 Q698 456 667 456 H413 Q382 456 378 426Z'
    draw(shape,fade(350,220,714,343,'#ff8750',red,'#932d27'))
    line(shape,'#702b26',8)
    line('M371 253 Q366 216 407 216 H665 M383 334 L376 273','#ffb869',5)
    for(let x=425;x<=655;x+=46) {
      line('M'+x+' 245 v165','#81231e66',5);line('M'+(x+5)+' 245 v165','#ffaf6259',3)
    }
    rect(398,448,284,26,'#773126',9);rect(403,446,274,14,gold,6)
    star(439,106,.96);star(409,149,.43);star(692,165,.61)
  }
  function flower() {
    sky('#153f3c','#487a61')
    oval(436,283,342,342,'#e5a350')
    oval(436,283,314,314,fade(10,0,200,345,ivory,'#f8cb7a'))
    draw('M1047 27 L695 469 L425 298 L662 14Z','#cf9060')
    draw('M318 474 L478 135 L859 423 L493 551Z','#efc296')
    for(const [x,y,a,s] of [[266,171,-1.12,1.85],[299,110,-.74,1.4],[478,128,-.4,1.54],[587,80,.55,1],[213,282,-2,1.25],[390,308,-2.22,1.8],[648,270,.92,2],[678,216,.19,1.6]]) {
      blade(x,y,a,s,leaf);blade(x+10,y+14,a+.55,s*.94,ink)
    }
    function bloom(x,y,s,col,light,center,n) {
      at(x,y,x/33,s,()=>{
        oval(4,7,76,76,'#682d2f50')
        for(let i=0;i<n;i++) at(0,0,i*2*pi/n,1,()=>{
          oval(0,-45,n>10?16:35,43,col)
          oval(-6,-55,n>10?6:18,32,light,-.11)
        })
        oval(0,0,32,32,center)
        for(let j=0;j<12;j++) oval(24*Math.cos(j*pi/6),24*Math.sin(j*pi/6),4,4,gold)
        oval(0,0,10,10,'#30172270')
      })
    }
    bloom(220,198,.88,ivory,'#fff9de',wine,15)
    bloom(390,111,1.1,'#bc2d41','#ee4b47',ink,7)
    bloom(560,129,.87,'#ff987a','#ffc7a2',wine,8)
    bloom(673,204,.65,ivory,'#fff9de',wine,14)
    bloom(327,302,.9,'#e45b40','#f8845a',wine,7)
    bloom(487,259,1.1,ivory,'#fffbdf',ink,17)
    bloom(611,291,.85,'#b51d39','#f14147',wine,8)
    blade(458,332,-2.72,1.55,leaf);blade(484,323,-2.1,1.15,ink)
    draw('M501 423 Q690 349 824 109 L834 300 L1050 489 L1040 557 L737 518Z','#f4d3a0')
    draw('M477 427 L790 349 L1060 532 L727 514Z','#dc985f')
    draw('M653 496 L839 293 L889 337 L724 519Z','#f7d9b4')
    draw('M770 398 Q714 260 592 473 L625 449 L627 483 Q699 364 770 398 M773 413 Q900 244 1048 284 L1004 300 L1036 335 Q918 294 773 413',wine)
    line('M765 397 C767 179 940 243 766 399 C490 366 701 260 765 397','#ad253a',24)
    oval(766,397,30,22,'#ee5045',-.55)
    for(const [x,y] of [[91,108],[73,153],[160,345],[543,24],[702,99],[764,50],[395,222],[387,393]]){
      for(let i=0;i<4;i++)oval(x+13*Math.cos(5*i),y+17*Math.sin(5*i),6,8,ivory,i)
    }
    star(947,126,1.1); star(987,85,.56); star(62,387,.68)
  }
  function pottery() {
    sky('#b35637','#ec9455')
    rect(66,-80,481,425,'#6f392d',[220,220,0,0])
    rect(95,-70,452,400,fade(0,0,0,319,'#669f99','#ffeaae'),[226,226,0,0])
    oval(238,121,69,69,'#ffefae')
    draw('M95 241 Q253 125 376 219 L547 144 V345 H95Z','#7a9974')
    draw('M95 259 Q219 268 351 207 T547 222 V350 H95Z','#336052')
    rect(0,321,1080,180,fade(0,320,0,500,'#d29250','#ffcc81'))
    draw('M97 321 H545 L1000 500 H507Z','#ffe7a666')
    // A thrown jar, a footed cup and a celadon serving bowl.
    oval(637,405,279,32,'#72342d96')
    draw('M425 67 L557 67 Q547 103 565 116 C772 183 703 340 602 400 Q486 423 376 400 C269 321 225 175 414 116 Q435 108 425 67',fade(292,240,672,180,'#f3bb74','#ffedbf','#d8ae7d','#945439'))
    oval(491,66,72,17,ivory); oval(491,65,60,10,'#78462f')
    line('M397 127 Q488 157 583 127 M378 136 Q487 174 603 137',leaf,5)
    line('M311 293 Q475 357 670 294 M321 314 Q479 374 658 314',leaf,7)
    for(let i=-3;i<=3;i++){
      const x=490+51*i, y=299-i*i*3
      at(x,y,-i*.1,1,()=>{
        line('M0 0 Q12 -55 0 -95',leaf,4)
        blade(5,-22,-.85,.48,leaf);blade(6,-43,.87,.42,leaf)
        oval(3,-92,11,15,red)
      })
    }
    line('M355 183 Q332 204 330 237','#fff8dbad',11)
    oval(282,454,222,25,'#7436288a')
    oval(827,438,209,24,'#7436288a')
    line('M231 335 C354 283 318 424 232 420',wine,28)
    draw('M83 303 H253 L240 441 Q179 469 99 444Z',fade(85,330,229,330,'#e56737','#c6492a','#842d22'))
    oval(168,303,85,18,'#faac64');oval(168,303,74,12,'#622e24')
    line('M89 357 Q176 383 247 357 M93 376 Q176 403 245 376',gold,6)
    rect(103,329,10,19,'#ffb75b',5)
    at(839,279,.28,1,()=>{
      rect(-8,-170,16,214,gold,7)
      rect(-9,-196,18,39,ink,4)
      draw('M-9 -193 Q-22 -213 4 -243 Q0 -235 9 -193',wine)
    })
    at(872,292,.58,1,()=>{
      rect(-9,-204,18,215,'#602d22',9);rect(-10,-186,20,35,'#f3ad67')
    })
    rect(714,395,147,50,ink,15)
    draw('M575 273 Q618 435 787 432 Q956 435 999 273Z',fade(587,270,954,380,'#6c9d83','#34786e','#153636'))
    oval(787,273,213,39,'#a6c3a0');oval(787,273,192,30,'#244f48')
    line('M591 314 Q789 391 983 314 M601 335 Q789 411 973 335','#b6c398',5)
    line('M646 370 L665 385','#ecdeb1',8)
    star(770,133,.77);star(802,91,.41)
  }
  function parking() {
    sky('#469eaa','#f5e7a3')
    oval(246,134,96,96,'#ffecac')
    for(let i=0;i<4;i++) oval(45+61*i,125,88-i*10,16+i*2,ivory)
    draw('M0 284 Q122 142 348 232 L545 149 V318 H0Z','#639280')
    rect(0,252,490,91,'#327b82')
    for(let i=0;i<13;i++)rect(92+Math.sin(i*21)*94,256+6*i,61,3,'#ffdc906a')
    rect(466,0,614,353,'#e6a45c')
    rect(497,0,583,347,'#f8cf8b')
    rect(527,78,510,269,ink)
    rect(547,102,260,216,'#42706b')
    rect(852,108,163,215,'#38645d')
    draw('M551 113 H668 L547 246 V120 M695 111 H783 L596 318 H547 V280 M854 230 L971 110 H1015 V141 L852 307Z','#e1e8b233')
    for(const x of [615,739,934]){
      line('M'+x+' 107 V186',ink);oval(x,188,23,23,'#ffdb84')
    }
    rect(864,243,7,39,gold,4)
    for(let i=0;i<11;i++){
      const col=i%2===0?red:ivory, x=463+56*i
      draw('M'+x+' 99 L'+(521+46*i)+' 9 h47 L'+(x+57)+' 99Z',col)
      rect(x,98,56,29,i%2===0?'#ac3929':'#ffdc9f',[0,0,27,27])
    }
    rect(432,0,648,11,wine)
    rect(0,347,1080,153,'#c48a5b')
    rect(0,347,1080,26,ivory);rect(0,373,1080,12,'#895c40')
    plant(1004,314,.61)
    draw('M720 393 H806 L950 500 H915 L804 414 H736Z M18 397 H41 L0 467 V421Z',ivory)
    oval(417,448,368,26,'#623d30a6')
    // A little golden city car.
    draw('M82 401 L78 326 Q76 287 109 281 L163 270 L225 179 Q253 149 343 149 H407 Q470 151 505 186 L579 262 L691 283 Q741 291 746 374 L738 401 Q467 440 82 401',fade(0,155,0,410,'#ffdf83','#f8ae32','#d75b24'))
    draw('M191 265 L245 189 Q254 172 341 172 H351 V258Z M372 172 H414 Q459 173 492 208 L537 258 H372Z',ink)
    draw('M201 258 L251 192 Q262 178 342 178 L340 250Z M380 178 H413 Q452 179 488 216 L519 250 H380Z','#47797a')
    draw('M223 257 L300 179 H335 L259 255Z M382 234 L437 181 L463 192 L407 250 H382Z','#e1f1c84d')
    line('M361 180 V385 H502 M538 270 V337','#ad521d',3)
    rect(276,278,49,10,ink,5);rect(389,278,49,10,ink,5)
    rect(74,304,25,43,wine,7);oval(710,315,21,26,ivory,-.45)
    rect(59,376,699,26,'#f9daa0',12)
    for(const x of [210,609]){
      oval(x,395,68,68,'#282d2b')
      oval(x,395,46,46,ivory);oval(x,395,30,30,'#966340');oval(x,395,20,20,gold)
      oval(x-6,388,11,8,'#ffdd93',-.5)
    }
    star(680,270,.7);star(176,238,.54)
  }
  function pause() {
    sky('#28545b','#77918a')
    oval(817,216,251,251,'#ffc679')
    draw('M0 284 Q210 185 419 284 T804 235 T1080 178 V406 H0Z','#b36848')
    draw('M0 364 Q233 214 470 334 T810 302 T1080 264 V478 H0Z','#673c35')
    draw('M85 0 H245 L0 295 V101Z M273 0 H320 L0 369 V309Z','#ffeda52e')
    for(const x of [44,245,827,1024]){
      rect(x,0,34,500,'#3b2826')
      rect(x+5,0,22,500,'#915135')
      rect(x+23,0,5,500,'#e89952')
    }
    rect(0,92,1080,24,'#613324');rect(0,112,1080,6,'#ebac62')
    rect(0,428,1080,72,'#613324');rect(0,428,1080,19,'#eba360')
    line('M347 211 L544 31 L748 162','#442928',10)
    line('M347 211 L544 31 L748 162',gold,5)
    oval(544,31,11,11,ink);oval(541,27,5,5,ivory)
    at(533,268,-.092,1,()=>{
      rect(-242,-115,500,264,'#221c1b8c',32)
      rect(-250,-132,500,264,'#ac592f',28)
      rect(-250,-141,500,264,'#f7cf87',28)
      rect(-236,-127,472,236,ink,19)
      rect(-229,-120,458,222,fade(0,-140,0,110,'#163544','#38585a'),18)
      for(const x of [-198,198]) oval(x,-92,8,8,gold)
      // Crescent moon and a curled-up cat.
      draw('M-90 -103 C-137 -47 -89 19 -28 -3 A69 69 0 1 1 -90 -103',gold)
      star(12,-72,.72); star(150,-49,.85);star(112,-86,.37);star(-181,13,.49)
      oval(49,62,140,21,'#162f34')
      oval(64,23,100,55,'#e77838',.13)
      line('M72 -21 q22 8 23 26 M107 -16 q17 8 21 23',wine,10)
      draw('M-72 32 L-81 -36 L-42 -12 L-7 -16 L29 -41 L22 32 Q-14 86 -72 32', '#f69348')
      line('M-59 12 q7 9 17 1 M-10 12 q7 9 17 -1 M-29 23 h8',wine,5)
      line('M146 19 Q167 72 97 68 L-17 62','#f8b55f',25)
      line('M67 57 l0 16 M92 58 l0 16 M118 56 l4 14',red,7)
    })
    plant(119,354,1.06);plant(962,347,1.14);plant(847,406,.59)
    star(313,64,.51);star(742,49,.78)
  }
  c.save()
  try {
    const frame = new Path2D()
    frame.rect(0,0,1080,500); c.clip(frame)
    c.lineCap='round'; c.lineJoin='round'
    const paint = {salon, flower, class: pottery, parking, break: pause}[key]
    if(typeof paint !== 'function') return
    paint()
    // Seeded flecks keep the same paper texture in thumbnails and exports.
    let seed=1984
    const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
    for(const tone of ['#ffedbd25','#491e1821']){
      const flecks=new Path2D()
      for(let i=0;i<10700;i++) flecks.rect(rand()*1080,rand()*500,.6+rand()*2,1.3)
      fill(flecks,tone)
    }
  } finally { c.restore() }
}
