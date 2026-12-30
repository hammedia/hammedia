/* Malang Village — original, self-contained illustrated SVG artwork. */
(function (root) {
  'use strict';
  let serial = 0;
  const ink = '#633e38', softInk = '#92584c', cream = '#fff1d4';
  const pick = (n, max) => Number.isInteger(Number(n)) && Number(n) >= 0 && Number(n) < max ? Number(n) : 0;
  const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const ellipse = (x,y,rx,ry,fill,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const circle = (x,y,r,fill,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const group = (s, transform='', extra='') => `<g ${transform ? `transform="${transform}"` : ''} ${extra}>${s}</g>`;
  const star = (x,y,r,fill) => path(`M${x} ${y-r} Q${x+r*.22} ${y-r*.2} ${x+r*.83} ${y} Q${x+r*.23} ${y+r*.18} ${x} ${y+r} Q${x-r*.22} ${y+r*.2} ${x-r*.83} ${y} Q${x-r*.2} ${y-r*.2} ${x} ${y-r}Z`,fill);
  const heart = (x,y,s,fill) => group(path('M0 3 C-8 -5 -14 2 -9 9 Q-5 14 0 17 Q8 11 10 6 C13 -2 5 -4 0 3Z',fill),`translate(${x} ${y}) scale(${s})`);
  const wrap = (box, defs, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="100%" height="100%" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs><g stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
  function paints() {
    const id = 'mv-art-' + (++serial) + '-';
    const grad = (name, stops, x2='75%', y2='100%') => `<linearGradient id="${id+name}" x1="15%" y1="0%" x2="${x2}" y2="${y2}">${stops.map(([at,c])=>`<stop offset="${at}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const defs = [
      grad('milk',[['0%','#fff9e8'],['57%','#ffe5bd'],['100%','#efb985']]),
      grad('rose',[['0%','#ffac9b'],['55%','#f47f75'],['100%','#d45f59']]),
      grad('mint',[['0%','#b9ead1'],['55%','#77c6ae'],['100%','#4e9d8a']]),
      grad('lilac',[['0%','#e0c6ee'],['60%','#b69ad7'],['100%','#8b74b6']]),
      grad('gold',[['0%','#ffe6a5'],['48%','#efb65f'],['100%','#bd7441']]),
      grad('cocoa',[['0%','#a96d56'],['55%','#75483d'],['100%','#53352f']]),
      grad('sky',[['0%','#83bfc4'],['55%','#cbe5d4'],['100%','#ffe2bd']],'40%','100%'),
      grad('glass',[['0%','#a7d7cd'],['50%','#d5ead3'],['100%','#f8dbad']]),
      grad('wood',[['0%','#e6a679'],['55%','#bb7657'],['100%','#95553f']]),
      grad('fur',[['0%','#f1c49a'],['60%','#c78c65'],['100%','#a46a50']]),
      grad('cat',[['0%','#ffe3aa'],['55%','#e5ad72'],['100%','#c58355']])
    ].join('');
    return {defs, p: name => `url(#${id+name})`};
  }
  function sparkles(x,y,s=1) {
    return group(star(0,0,5,'#fff5cd')+star(10,-7,2.6,'#fff5cd')+circle(8,6,1.2,'#fff5cd'),`translate(${x} ${y}) scale(${s})`,'stroke="none"');
  }
  function chef(face,hat,apron,happy=false) {
    face=pick(face,3); hat=pick(hat,3); apron=pick(apron,3);
    const {defs,p}=paints(), fur=p(['milk','fur','cat'][face]), ap=p(['rose','mint','lilac'][apron]);
    let s=ellipse(81,149,47,7,'#85564a','stroke="none" opacity=".22"');
    // Ears and small tail sit behind the body.
    if(face===0) {
      s+=path('M46 52 C39 35 35 13 44 8 C54 3 60 24 61 43 L65 53Z',fur);
      s+=path('M73 43 C71 25 78 7 88 8 C100 10 92 37 88 53Z',fur);
      s+=path('M47 16 Q44 23 53 44 Q52 26 47 16Z','#ed9b94','stroke="none"');
      s+=path('M87 15 Q81 23 80 42 Q88 26 87 15Z','#ed9b94','stroke="none"');
    } else if(face===1) {
      s+=circle(44,49,14,fur)+circle(105,49,14,fur);
      s+=circle(44,48,7,'#e7a18d','stroke="none"')+circle(105,48,7,'#e7a18d','stroke="none"');
    } else {
      s+=path('M40 59 Q36 42 40 29 Q53 34 63 47 L57 61Z',fur)+path('M87 48 Q99 33 109 30 Q113 43 107 61Z',fur);
      s+=path('M44 36 L54 48 L44 49Z','#df9586','stroke="none"')+path('M105 37 L95 48 L105 49Z','#df9586','stroke="none"');
      s+=path('M112 127 Q136 119 125 107 Q121 104 118 110 Q126 120 110 119Z',fur);
    }
    // Puffed sleeves, paws and little shoes.
    s+=path('M51 104 Q40 101 35 113 Q31 122 39 126 Q47 129 56 119Z',p('milk'));
    s+=path('M104 104 Q116 101 123 114 Q128 123 120 127 Q112 130 101 119Z',p('milk'));
    s+=ellipse(39,126,8,7,fur)+ellipse(119,126,8,7,fur);
    s+=path('M35 126 l4 1 m-1 3 l4 0 M116 127 l4 0 m-2 3 l4 -1','none','stroke-width=".85"');
    s+=path('M54 106 Q79 94 103 106 Q110 122 110 138 Q100 147 79 147 Q57 147 48 138 Q48 120 54 106Z',p('milk'));
    s+=path('M54 137 Q46 137 44 145 Q45 151 59 151 Q72 151 74 143Z',fur);
    s+=path('M86 143 Q89 151 101 151 Q115 151 115 145 Q113 137 103 137Z',fur);
    s+=path('M48 145 q5 -3 9 -2 M102 143 q5 -1 9 2','none','stroke-width="1" opacity=".7"');
    // Apron straps and scalloped hem.
    s+=path('M60 103 L65 101 L72 113 L66 116Z',ap)+path('M94 101 L100 104 L94 116 L88 113Z',ap);
    s+=path('M66 109 Q79 113 94 109 L98 123 L105 138 Q101 141 97 139 Q92 145 87 141 Q81 146 76 142 Q70 146 65 141 Q59 144 55 139 Q60 126 62 119Z',ap);
    s+=path('M67 126 Q79 129 91 126 L90 135 Q80 139 68 134Z',ap,'stroke-width="1.1"');
    s+=heart(79,127,.30,'#ffefce');
    s+=path('M60 136 l4 2 M96 136 l4 -1 M70 114 q9 3 20 0','none','stroke="#fff0d4" stroke-width="1.1" opacity=".8"');
    // Broad cheeks and a softly irregular silhouette.
    s+=path('M38 69 Q42 51 57 47 Q75 42 94 47 Q112 51 119 69 Q127 82 117 94 Q107 106 83 107 Q57 108 44 96 Q33 87 38 69Z',fur);
    if(face===1) s+=path('M59 87 Q62 78 73 78 Q80 79 85 79 Q98 78 101 88 Q100 99 80 100 Q63 100 59 87Z',p('milk'),'stroke="none"');
    if(face===2) s+=path('M60 88 Q67 80 78 86 Q88 80 99 88 Q97 101 80 102 Q64 102 60 88Z',p('milk'),'stroke="none"');
    if(face===2) s+=path('M69 47 l3 10 4 -10 M79 46 l2 10 4 -9 M90 47 l-1 8 5 -7','none','stroke="#ad704c" stroke-width="2.2"');
    if(face===0) s+=path('M75 50 q3 4 5 0 q3 4 6 0','none','stroke="#d6a078" stroke-width="1.3"');
    s+=ellipse(55,87,9,5,'#e78d87','stroke="none" opacity=".72"')+ellipse(105,87,9,5,'#e78d87','stroke="none" opacity=".72"');
    if(happy){
      s+=path('M55 78 q7 -12 14 0 M90 78 q7 -12 14 0','none','stroke-width="3"');
      s+=path('M70 88 Q80 91 90 88 Q88 102 80 102 Q72 102 70 88Z','#873941');
      s+=ellipse(80,98,5,2.8,'#ffaba3','stroke="none"');
    }else{
    s+=ellipse(62,76,3.5,5.5,ink,'stroke="none"')+ellipse(97,76,3.5,5.5,ink,'stroke="none"');
    s+=circle(61,74,1.15,'#fff6dc','stroke="none"')+circle(96,74,1.15,'#fff6dc','stroke="none"');
    s+=path('M57 66 q5 -3 9 -1 M93 65 q5 -2 9 1','none','stroke-width="1.3"');
    s+=path('M76 84 Q80 81 84 84 Q83 87 80 88 Q77 87 76 84Z','#b56a64','stroke-width="1"');
    s+=path('M80 88 q-1 5 -6 3 M80 88 q2 5 7 3','none','stroke-width="1.35"');
    }
    if(face===2) s+=path('M43 83 l10 2 M42 89 l10 -1 M108 85 l10 -2 M108 89 l10 1','none','stroke-width="1"');
    s+=path('M48 80 q0 -9 5 -13 M107 64 q5 4 7 11','none','stroke="#fff1d4" stroke-width="2" opacity=".65"');
    // Hat silhouettes remain distinct at small sizes.
    if(hat===0) {
      s+=path('M51 51 Q45 46 48 39 Q50 34 57 33 Q56 23 67 21 Q75 19 80 25 Q87 19 97 24 Q104 28 103 35 Q113 38 110 46 Q107 51 103 53Z',p('milk'));
      s+=path('M53 46 Q80 42 106 47 L104 56 Q80 52 55 57Z',p('milk'));
      s+=path('M61 35 q-2 5 2 9 M80 27 q-3 5 -2 13 M98 34 q3 4 1 9 M59 51 q22 -3 43 0','none','stroke-width="1" opacity=".7"');
    } else if(hat===1) {
      s+=path('M49 45 Q50 29 69 25 Q89 20 103 31 Q113 37 109 47 Q102 52 95 52 L54 51Z',p('rose'));
      s+=path('M52 46 Q76 43 104 47 L102 55 Q79 52 54 56Z',p('rose'));
      s+=path('M77 25 q-1 -6 4 -7 q4 1 3 6',p('mint'));
      s+=heart(94,33,.40,'#ffdbb0')+path('M58 38 q7 -7 16 -8','none','stroke="#ffd4b8" stroke-width="2"');
    } else {
      s+=path('M53 50 Q66 35 78 13 Q80 10 82 14 Q93 34 106 50Z',p('lilac'));
      s+=path('M54 46 Q81 42 106 47 L104 55 Q80 52 55 56Z',p('lilac'));
      s+=star(81,13,7,'#ffdb84')+star(74,33,4,'#ffe4a5')+star(91,40,3,'#ffe4a5');
      s+=path('M64 43 q8 -9 12 -18','none','stroke="#f2dbfa" stroke-width="1.8"');
    }
    return wrap('0 0 160 160',defs,s);
  }
  // Shared recipes keep the shop, baking board and gift viewer in agreement.
  const recipes = [
    ['구름토끼빵','밀가루',0,['솜사탕','꿀방울','민트별']],
    ['딸기하트빵','딸기',3,['딸기','생크림','초코칩']],
    ['별꿀빵','별꿀',7,['꿀방울','별가루','민트별']],
    ['초코고양이빵','초콜릿',10,['초코칩','딸기','생크림']],
    ['달빛크루아상','버터',5,['버터조각','꿀방울','별가루']],
    ['포도구름빵','포도',6,['포도알','솜사탕','민트별']],
    ['말차거북빵','말차',8,['말차잎','초코칩','별가루']],
    ['레몬조개빵','레몬',10,['레몬조각','생크림','꿀방울']],
    ['복숭아꽃빵','복숭아',12,['복숭아꽃','딸기','솜사탕']],
    ['블루베리소용돌이빵','블루베리',14,['블루베리알','민트별','생크림']],
    ['단호박버섯빵','단호박',16,['호박씨','꿀방울','초코칩']],
    ['무지개롤빵','무지개슈가',18,['무지개설탕','별가루','딸기']],
    ['별꼬리빵','별똥별',null,['별가루','솜사탕','민트별']]
  ].map(([name,ingredient,price,toppings])=>({name,ingredient,price,toppings}));
  const extraMarks = {
    '버터조각':path('M-9 -3 L3 -9 L10 -5 L10 4 L-2 10 L-9 5Z','#ffdc78')+path('M-9 -3 L-2 2 L10 -5 M-2 2 V10','none'),
    '포도알':circle(-4,-3,5,'#996cb6')+circle(4,-4,5,'#b48bd0')+circle(0,4,5,'#8054a3')+path('M0 -9 q2 -4 5 -3','none'),
    '말차잎':path('M-9 7 Q-10 -5 9 -9 Q10 7 -9 7Z','#75ab72')+path('M-8 7 L7 -7 M-3 2 l-1 -5 M1 -2 l5 0','none'),
    '레몬조각':path('M-10 4 Q-7 -10 9 -7 Q10 7 -10 4Z','#f8d854')+path('M-6 2 L6 -4 M0 -1 l-1 -5 M1 -1 l5 3','none'),
    '복숭아꽃':path('M0 -7 Q-8 -13 -8 -5 Q-15 -2 -8 3 Q-9 11 -1 7 Q5 13 8 5 Q15 1 8 -4 Q8 -12 0 -7Z','#f2a7a1')+circle(0,0,3,'#f5ce6e'),
    '블루베리알':circle(-4,1,6,'#687cb8')+circle(5,-3,6,'#8796ca')+path('M2 -5 l3 2 3 -2 M-7 -1 l3 2 3 -2','none'),
    '호박씨':path('M-9 1 Q-3 -9 9 -3 Q5 8 -9 1Z','#91b47a')+path('M-6 1 L6 -2','none'),
    '무지개설탕':path('M-9 -5 l5 -3 4 5 -5 4Z','#ed827e')+path('M-1 -8 l5 -2 4 5 -5 4Z','#8cb8dc')+path('M-4 3 l5 -3 4 5 -5 4Z','#9bc58f')+path('M5 1 l4 -2 3 4 -4 4Z','#e8bb65')
  };
  const baseMarks = {
    '솜사탕':'<path d="M-8 2 Q-11 -4 -6 -6 Q-2 -12 3 -7 Q10 -8 10 -2 Q13 4 6 7 Q-2 10 -8 2Z" fill="#fff5e6" stroke="#e1b7aa" stroke-width="1.8"/>',
    '꿀방울':'<path d="M0 -10 Q12 1 7 7 Q0 13 -7 7 Q-12 1 0 -10Z" fill="#efb844" stroke="#ac692f" stroke-width="1.8"/><path d="M-4 1 Q-5 4 -2 5" fill="none" stroke="#fff2a5" stroke-width="2" stroke-linecap="round"/>',
    '민트별':'<path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#72c9ad" stroke="#428b75" stroke-width="1.6"/>',
    '딸기':'<path d="M-8 -4 Q0 -10 8 -4 Q9 2 0 10 Q-9 3 -8 -4Z" fill="#f47b76" stroke="#b94e51" stroke-width="1.7"/><path d="M-6 -5 L0 -9 L6 -5 L0 -3Z" fill="#68ae80"/><path d="M-3 0 l1 2 M3 1 l-1 2" stroke="#ffe2a1" stroke-width="1.5" stroke-linecap="round"/>',
    '생크림':'<path d="M-9 5 Q-11 1 -6 -2 Q-5 -6 0 -7 L3 -11 Q9 -5 6 -3 Q12 1 9 5 Q4 10 -5 8Z" fill="#fff8ed" stroke="#d9ad99" stroke-width="1.7"/>',
    '초코칩':'<path d="M0 -9 Q10 0 8 5 Q0 11 -8 5 Q-10 0 0 -9Z" fill="#875039" stroke="#623626" stroke-width="1.8"/>',
    '별가루':'<path d="M0 -10 L3 -4 L9 -3 L5 2 L6 9 L0 6 L-7 9 L-5 2 L-10 -3 L-3 -4Z" fill="#ffe28a" stroke="#bf8135" stroke-width="1.6"/>'
  };
  // Raw dough is pale and unbaked. Each recipe gets its own silhouette.
  function dough(id,tops=[]) {
    id=pick(id,recipes.length);
    const outlines=[
      'M31 77 Q23 59 32 46 Q42 39 51 57 Q59 52 68 55 Q72 39 82 43 Q91 51 83 66 Q109 70 108 89 Q102 104 65 105 Q26 104 22 90 Q19 83 31 77Z',
      'M64 105 Q39 97 23 80 Q11 62 24 49 Q38 37 53 47 L64 56 Q77 42 92 46 Q111 49 111 65 Q112 82 94 92Z',
      'M64 32 Q68 29 72 40 L82 54 L104 57 Q115 60 106 69 L92 82 L96 99 Q97 108 87 102 L64 93 L42 104 Q31 109 33 99 L37 82 L21 69 Q12 61 24 58 L47 54 L58 36Z',
      'M24 64 L27 41 Q29 35 36 42 L49 52 Q65 45 81 52 L98 40 Q106 35 106 45 L108 65 Q116 80 106 94 Q94 105 64 106 Q31 104 22 91 Q16 79 24 64Z',
      'M17 76 Q23 51 49 44 Q67 33 86 43 Q109 50 113 74 Q101 70 92 78 Q74 96 64 100 Q48 99 35 81 Q25 75 17 80Z',
      'M23 78 Q10 68 22 56 Q27 47 41 51 Q45 36 61 39 Q76 30 87 44 Q106 43 110 56 Q120 70 104 83 Q85 98 62 99 Q37 100 23 78Z',
      'M19 77 Q19 64 35 64 Q46 46 69 46 Q94 48 103 67 Q115 68 117 77 Q115 88 103 89 L95 96 L85 93 L45 96 L34 93 Q19 95 19 77Z',
      'M19 77 Q25 47 62 40 Q99 45 111 74 Q102 93 67 101 Q32 96 19 77Z',
      'M64 36 Q80 31 88 47 Q108 47 109 63 Q119 80 101 90 Q91 108 73 101 Q53 113 43 99 Q21 99 21 80 Q10 61 29 51 Q39 33 53 41Z',
      'M19 74 Q17 48 43 42 Q65 30 90 44 Q111 55 109 76 Q107 99 76 103 Q41 109 24 92Z',
      'M52 67 L79 67 L85 96 Q70 105 48 97Z M15 71 Q22 39 63 35 Q105 37 114 71 Q94 82 65 80 Q29 82 15 71Z',
      'M20 71 Q21 48 44 43 L90 43 Q111 47 113 69 Q116 94 94 102 L45 104 Q19 101 20 71Z',
      'M53 42 Q75 40 108 17 Q119 13 110 31 L97 50 L113 46 Q124 45 113 59 L92 79 L96 96 Q99 111 83 104 L61 96 L41 106 Q28 112 32 94 L35 79 L15 63 Q5 52 22 50 L41 48 L49 27 Q55 13 62 26 L69 37Z'
    ];
    const {defs}=paints();
    let s=ellipse(64,106,48,8,'#805d44','stroke="none" opacity=".18"');
    s+=path(outlines[id],'#edcca4','stroke="#a77f59" stroke-width="2"');
    s+=path(outlines[id],'#f9e5c3','transform="translate(0 -3)" stroke="#b39069" stroke-width="1.3"');
    s+=path('M36 65 Q45 55 58 56 M70 48 q6 -1 12 2','none','stroke="#fff1d8" stroke-width="3.5"');
    for(const [x,y] of [[36,76],[47,89],[62,72],[78,85],[89,64],[95,84],[60,94]])s+=ellipse(x,y,1.6,.8,'#d8b991','stroke="none"');
    return addToppings(wrap('0 0 128 128',defs,s),id,tops);
  }
  function newBun(id,p) {
    let s='';
    switch(id) {
      case 4:
        s+=path('M16 71 Q22 44 48 38 Q65 27 83 37 Q110 42 113 71 Q100 65 91 74 Q74 95 64 97 Q48 95 35 77 Q25 69 16 76Z',p('gold'));
        s+=path('M36 46 Q32 58 42 78 M49 39 Q46 63 60 91 M69 34 Q64 62 73 89 M88 40 Q78 56 91 74 M104 51 Q94 58 99 69','none','stroke="#b57745" stroke-width="2.2"'); break;
      case 5:
        s+=path('M23 76 Q10 65 22 53 Q27 44 41 47 Q45 32 61 35 Q76 26 87 40 Q106 39 110 53 Q120 67 104 80 Q85 96 62 96 Q37 97 23 76Z',p('lilac'));
        for(const [x,y] of [[36,60],[52,49],[67,45],[82,51],[97,61],[49,69],[66,65],[82,73],[63,83]])s+=circle(x,y,8,p('lilac'),'stroke="#8666a5" stroke-width="1.2"');break;
      case 6:
        s+=path('M19 75 Q19 61 35 61 Q46 42 69 42 Q94 44 103 64 Q115 65 117 75 Q115 86 103 86 L95 94 L85 90 L45 93 L34 90 Q19 92 19 75Z',p('mint'));
        s+=path('M33 74 Q38 42 68 39 Q94 42 102 74 Q73 89 33 74Z',p('mint'));
        s+=path('M53 52 l17 -7 15 11 -5 14 -21 1 -9 -9Z M33 74 l17 -12 M59 71 l-7 10 M80 70 l14 8','none','stroke="#4d8b72"');s+=circle(108,72,2.5,ink);break;
      case 7:
        s+=path('M19 75 Q25 42 62 35 Q99 40 111 72 Q102 91 67 99 Q32 94 19 75Z',p('gold'));
        s+=path('M23 72 Q34 43 62 39 Q88 42 105 72 Q84 88 65 91 Q40 90 23 72Z','#f9df77');
        for(const x of [35,48,63,78,91])s+=path('M64 90 Q'+x+' 66 '+x+' 49','none','stroke="#cba44b" stroke-width="1.8"');break;
      case 8:
        for(let i=0;i<5;i++){const a=i*Math.PI*2/5;s+=ellipse(64+23*Math.sin(a),64+23*Math.cos(a),16,17,p('rose'),'stroke="#a85d55"');}
        s+=circle(64,64,15,p('gold'));s+=sparkles(56,56,.55);break;
      case 9:
        s+=path('M19 71 Q17 44 43 37 Q65 25 90 39 Q111 52 109 73 Q107 98 76 101 Q41 108 24 89Z',p('lilac'));
        s+=path('M92 75 C88 95 42 97 33 72 C22 46 67 35 88 53 C108 70 75 90 56 78 C42 69 54 55 68 57 Q83 59 75 70 Q69 76 61 68','none','stroke="#79569c" stroke-width="4"');
        s+=path('M36 51 q13 -13 31 -10','none','stroke="#e8d4f4" stroke-width="3"');break;
      case 10:
        s+=path('M52 64 L79 64 L85 94 Q70 103 48 94Z',p('milk'));
        s+=path('M15 68 Q22 34 63 30 Q105 32 114 68 Q94 79 65 77 Q29 79 15 68Z',p('gold'));
        for(const [x,y] of [[38,59],[59,43],[82,52],[97,65]])s+=ellipse(x,y,5,3,'#ffda8b','stroke="none"');break;
      case 12:
        s+=path('M53 42 Q75 40 108 17 Q119 13 110 31 L97 50 L113 46 Q124 45 113 59 L92 79 L96 96 Q99 111 83 104 L61 96 L41 106 Q28 112 32 94 L35 79 L15 63 Q5 52 22 50 L41 48 L49 27 Q55 13 62 26 L69 37Z',p('gold'));
        s+=path('M73 43 Q93 35 105 23 L87 44 M94 60 L111 52 L95 68','#fff0bc','stroke="none"');
        s+=path('M23 62 L41 77 L38 96 L59 87 L84 96 L80 76 L95 61 L72 59 L56 30 L45 58Z','#ffe38b','stroke="none"');
        for(const x of [48,70])s+=ellipse(x,72,2,3,ink)+ellipse(x,78,5,2,'#f49978','stroke="none"');
        s+=path('M55 76 q4 6 8 0');break;
      case 11:
        s+=path('M20 68 Q21 43 44 37 L90 37 Q111 41 113 66 Q116 91 94 99 L45 101 Q19 98 20 68Z',p('gold'));
        for(const [x,c] of [[30,'#e994a0'],[45,'#e9af67'],[60,'#e5d16e'],[75,'#83bc9c'],[90,'#9992cb']])s+=path('M'+x+' 44 q15 20 1 50 l8 0 q15 -26 0 -50Z',c,'stroke="none"');break;
    }
    return s;
  }
  function addToppings(svg,id,tops) {
    const recipe=recipes[id];
    const positions=[
      [[35,65],[64,61],[94,70]], [[35,58],[62,72],[92,58]],
      [[51,56],[75,54],[64,79]], [[34,57],[64,51],[94,58]],
      [[39,60],[64,49],[87,60]], [[37,61],[62,47],[94,61]],
      [[41,66],[67,52],[91,66]], [[37,65],[64,49],[89,65]],
      [[41,58],[65,53],[88,69]], [[35,65],[65,50],[92,67]],
      [[37,57],[63,43],[90,57]], [[35,61],[64,51],[94,64]], [[36,58],[57,45],[83,57]]
    ][id];
    const marks=(Array.isArray(tops)?tops:[0,1,2]).slice(0,3).map((n,i)=>{
      const [x,y]=positions[i],mark=baseMarks[recipe.toppings[n]]||extraMarks[recipe.toppings[n]];
      return mark?group(mark,`translate(${x} ${y}) rotate(${[-10,8,14][i]}) scale(.85)`,'data-topping="'+recipe.toppings[n]+'" stroke="#855740" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"'):'';
    }).join('');
    return svg.replace('</svg>',marks+'</svg>');
  }
  function finished(id,tops) {
    id=pick(id,recipes.length);
    return addToppings(bun(id),id,tops);
  }
  // Four small bakery illustrations, sharing the same lighting and linework.
  function bun(id) {
    id=pick(id,recipes.length);
    const {defs,p}=paints();
    let s=ellipse(64,105,47,10,'#71463b','stroke="none" opacity=".18"');
    if(id>=4) {
      s+=newBun(id,p);
    } else if(id===0) {
      s+=path('M39 65 Q29 42 36 24 Q40 15 47 20 Q56 24 57 50 Q59 31 67 23 Q75 18 80 25 Q88 36 77 60Z',p('milk'));
      s+=path('M43 28 q-3 13 5 29 M73 29 q-6 11 -7 23','none','stroke="#e8a39a" stroke-width="4"');
      s+=path('M21 75 Q24 56 43 53 Q58 48 75 54 Q96 55 105 73 Q114 93 94 101 Q77 109 50 105 Q26 102 20 89 Q17 82 21 75Z',p('milk'));
      s+=ellipse(39,82,7,4,'#eb9a93','stroke="none"')+ellipse(86,82,7,4,'#eb9a93','stroke="none"');
      s+=ellipse(48,74,2.7,4,'#654038','stroke="none"')+ellipse(78,74,2.7,4,'#654038','stroke="none"');
      s+=path('M60 79 q3 4 6 0 M63 78 l0 3','none','stroke-width="1.4"');
      s+=star(99,51,5,'#f5bf62');
    } else if(id===1) {
      s+=path('M63 107 Q37 96 22 79 Q10 61 20 47 Q31 33 49 40 Q58 43 64 51 Q72 41 84 39 Q104 36 111 51 Q120 68 105 83 Q87 100 63 107Z',p('gold'));
      s+=path('M64 98 Q40 89 26 74 Q17 60 26 49 Q37 39 51 45 Q59 49 64 56 Q74 43 87 44 Q103 43 107 56 Q112 68 98 80 Q83 93 64 98Z',p('rose'));
      s+=path('M32 55 q7 -7 16 -5 M74 53 q8 -8 17 -6','none','stroke="#ffcfac" stroke-width="2.4"');
      for(const [x,y] of [[35,65],[49,56],[48,75],[63,69],[79,58],[94,66],[71,84],[57,88],[83,76]]) s+=path(`M${x} ${y} l1 3`,'none','stroke="#ffe4ad" stroke-width="1.6"');
    } else if(id===2) {
      s+=path('M63 17 Q66 14 69 22 L80 43 L104 47 Q115 49 108 58 L91 76 L95 100 Q96 108 87 105 L64 94 L42 105 Q32 108 34 98 L38 76 L20 58 Q14 50 24 47 L49 43Z',p('gold'));
      s+=path('M64 29 L76 51 L101 53 L83 72 L88 96 L64 85 L41 97 L46 72 L28 54 L54 51Z','#f7c875','stroke="#b87944" stroke-width="1.3"');
      s+=path('M59 42 q4 -8 6 -10 M33 55 l15 -2 M78 88 l9 5','none','stroke="#fff0b4" stroke-width="2.4"');
      s+=path('M53 71 q5 6 10 1 q6 5 12 -1','none','stroke-width="1.5"');
      s+=star(103,31,5,'#ffdc90');
    } else {
      s+=path('M23 56 L25 28 Q26 23 32 28 L49 42 Q64 37 81 42 L99 27 Q105 23 106 32 L108 57 Q117 71 106 89 Q96 104 65 106 Q36 104 24 90 Q13 75 23 56Z',p('gold'));
      s+=path('M27 52 L29 32 L46 46 Q65 40 84 46 L102 32 L103 53 Q111 66 104 81 Q94 98 65 100 Q35 99 26 84 Q19 69 27 52Z',p('cocoa'));
      s+=path('M33 40 l9 8 -11 4Z M98 40 l-10 8 12 4Z','#d99480','stroke="none"');
      s+=ellipse(48,70,3,4,'#ffe2a2','stroke="none"')+ellipse(82,70,3,4,'#ffe2a2','stroke="none"');
      s+=path('M59 77 q5 7 10 0 M64 74 l0 4','none','stroke="#ffe3bb" stroke-width="1.6"');
      s+=path('M30 77 l10 2 M31 83 l9 -1 M91 79 l10 -2 M91 83 l9 1','none','stroke="#f3b58e" stroke-width="1.2"');
      s+=path('M37 59 q10 -10 21 -9','none','stroke="#d89876" stroke-width="2"');
    }
    s+=path('M39 99 q10 4 18 4 M88 98 l7 -3','none','stroke="#aa6c49" stroke-width="1" opacity=".7"');
    return wrap('0 0 128 128',defs,s);
  }
  function emblem(n,x,y,k,p) {
    let a='';
    if(n===0) {
      a=path('M-11 3 Q-12 -4 -6 -7 Q0 -12 7 -7 Q13 -4 11 3 Q8 9 0 9 Q-8 9 -11 3Z',p('gold'));
      a+=path('M-5 -5 l-2 5 M1 -7 l-2 5 M7 -5 l-2 4','none','stroke="#fff0bd" stroke-width="1.7"');
    } else if(n===1) {
      a=heart(0,-7,.86,p('rose'))+path('M-6 -3 q3 -3 6 -1','none','stroke="#ffd2b1" stroke-width="1.5"');
    } else {
      a=star(0,0,12,p('gold'))+path('M-3 -2 l3 -5','none','stroke="#fff4c4" stroke-width="1.6"');
    }
    return group(a,`translate(${x} ${y}) scale(${k})`);
  }
  function tree(x,y,k,p) {
    let a=ellipse(0,4,19,4,'#7e6351','stroke="none" opacity=".2"');
    a+=path('M-3 3 L-2 -35 L2 -40 L5 3Z',p('wood'));
    a+=path('M0 -18 l-8 -10 M2 -25 l9 -10','none','stroke-width="1.3"');
    a+=path('M-17 -27 Q-25 -34 -19 -43 Q-20 -51 -11 -54 Q-8 -65 2 -63 Q12 -62 15 -53 Q24 -51 24 -40 Q29 -30 19 -25 Q11 -19 3 -24 Q-8 -18 -17 -27Z',p('mint'));
    a+=path('M-16 -40 q4 -6 10 -7 M-6 -53 q5 -5 11 -4 M8 -33 q5 1 9 -4','none','stroke="#d8f0c9" stroke-width="2" opacity=".8"');
    for(const [u,v] of [[-11,-34],[5,-46],[15,-40]]) a+=circle(u,v,2.2,p('rose'),'stroke-width=".8"');
    return group(a,`translate(${x} ${y}) scale(${k})`);
  }
  function cottage(x,y,k,p,flip=false) {
    let a=path('M-22 0 L-22 -29 L0 -42 L22 -29 L22 0Z',p('milk'));
    a+=path('M-27 -28 L-3 -48 Q0 -50 3 -48 L27 -29 L23 -24 L0 -41 L-23 -24Z',p(flip?'lilac':'rose'));
    a+=path('M12 -37 L12 -45 L18 -45 L18 -32Z',p('wood'));
    a+=path('M-16 0 L-16 -14 Q-10 -21 -5 -14 L-5 0Z',p('wood'));
    a+=path('M3 -19 h12 v11 h-12Z',p('glass'))+path('M9 -19 v11 M3 -14 h12','none','stroke-width="1"');
    a+=path('M-18 -26 l12 -8 M-12 -27 l10 -6','none','stroke="#fff0d2" stroke-width="1.3"');
    return group(a,`translate(${x} ${y}) scale(${k})`);
  }
  function utensil(n,x,y,k,p) {
    let a='';
    if(n===0) {
      a+=path('M-3 14 L-2 0 L2 0 L3 14 Q0 18 -3 14Z',p('wood'));
      a+=path('M0 1 C-13 -9 -6 -18 0 -19 C6 -18 13 -9 0 1Z','none','stroke-width="1.4"');
      a+=path('M0 1 C-5 -8 -4 -15 0 -19 C4 -15 5 -8 0 1Z','none','stroke-width="1"');
    } else if(n===1) {
      a+=path('M-3 -17 L3 -17 L3 -11 L-3 -11Z',p('wood'))+path('M-3 11 L3 11 L3 17 L-3 17Z',p('wood'));
      a+=path('M-6 -11 Q0 -14 6 -11 L6 11 Q0 14 -6 11Z',p('gold'));
      a+=path('M-3 -7 l0 14','none','stroke="#ffe2a1" stroke-width="1.5"');
    } else {
      a+=path('M-2 15 L-2 -3 L2 -3 L2 15 Q0 19 -2 15Z',p('wood'));
      a+=path('M-8 -17 Q0 -20 8 -17 L7 -7 Q0 -2 -7 -7Z',p('mint'));
      a+=path('M-4 -15 l0 7 M0 -16 l0 8 M4 -15 l0 7','none','stroke-width="1"');
    }
    return group(a,`translate(${x} ${y}) rotate(16) scale(${k})`);
  }
  function shop(theme,table,sign,tool) {
    theme=pick(theme,3); table=pick(table,3); sign=pick(sign,3); tool=pick(tool,3);
    const {defs,p}=paints();
    const roof=p(['gold','rose','mint'][theme]), wall=p(['milk','milk','mint'][theme]);
    let s='';
    // The distant light, clouds and hills.
    s+=path('M0 0 H360 V215 H0Z',p('sky'),'stroke="none"');
    s+=circle(294,25,18,'#ffe5a4','stroke="#c78d60" stroke-width="1.3"');
    s+=path('M298 9 Q285 19 292 30 Q297 37 307 35 Q300 43 290 41 Q277 38 276 26 Q275 15 286 10 Q292 7 298 9Z','#fff2c1','stroke="#d59c67" stroke-width="1.1"');
    s+=sparkles(266,14,.65)+sparkles(318,35,.55)+sparkles(95,19,.55)+sparkles(151,11,.48);
    const cloud=(x,y,k)=>group(path('M-19 5 Q-22 0 -16 -3 Q-13 -5 -9 -4 Q-7 -13 0 -13 Q8 -14 12 -5 Q20 -6 23 0 Q26 7 17 8 L-13 8 Q-17 8 -19 5Z','#fff0d4','stroke="#d2b699" stroke-width="1.1" opacity=".85"'),`translate(${x} ${y}) scale(${k})`);
    s+=cloud(43,26,.8)+cloud(205,21,.7);
    s+=path('M0 94 Q30 59 60 82 Q92 56 121 81 Q161 50 199 78 Q230 52 267 78 Q302 56 331 78 Q350 65 360 70 V143 H0Z','#a7cbb3','stroke="#90b39d" stroke-width="1.2"');
    s+=path('M0 108 Q42 77 80 97 Q114 80 153 95 Q194 75 237 95 Q283 75 319 94 Q345 83 360 86 V149 H0Z','#8cbb9f','stroke="#759e87" stroke-width="1.2"');
    s+=cottage(38,113,1.05,p)+cottage(324,111,.92,p,true);
    s+=tree(5,128,.85,p)+tree(69,122,.72,p)+tree(287,120,.72,p)+tree(354,128,1.06,p);
    // Street and little stones establish the floor at y=191.
    s+=path('M0 124 Q48 120 86 129 Q155 136 224 128 Q302 118 360 124 V215 H0Z','#b5c694','stroke="#819776" stroke-width="1.2"');
    s+=path('M80 143 Q148 139 216 143 Q259 147 279 163 Q308 181 360 187 V215 H0 V196 Q47 181 80 143Z','#e7c595','stroke="#bb9a76" stroke-width="1.2"');
    s+=path('M0 177 Q45 170 77 151 M291 149 q34 12 69 9','none','stroke="#9baa7e" stroke-width="1.4"');
    for(const [x,y,rx] of [[14,199,6],[36,188,5],[58,204,7],[82,187,5],[110,204,8],[135,191,5],[157,210,7],[179,201,5],[235,209,7],[260,195,5],[286,209,8],[317,193,7],[345,207,8]]) {
      s+=path(`M${x-rx} ${y} q${rx} -3 ${rx*2} 0 q-${rx} 3 -${rx*2} 0Z`,'#d7b488','stroke="#b99a75" stroke-width=".7" opacity=".72"');
    }
    const sprig=(x,y,k)=>group(path('M0 0 q-1 -6 -5 -8 M0 0 q2 -7 5 -9 M0 0 q4 -3 7 -3','none','stroke="#668e70" stroke-width="1.3"')+circle(-5,-8,1.5,'#f4bd79','stroke="none"'),`translate(${x} ${y}) scale(${k})`);
    for(const [x,y,k] of [[10,152,1],[28,160,.8],[53,144,1],[74,160,.8],[296,140,.8],[322,153,1],[347,145,.9]]) s+=sprig(x,y,k);
    // Bakery shadow, base and timber walls.
    s+=ellipse(179,174,98,12,'#795444','stroke="none" opacity=".22"');
    s+=path('M91 69 L261 69 L261 166 Q178 173 91 166Z',wall);
    s+=path('M91 147 Q174 150 261 147 L261 166 Q179 174 91 166Z',p('wood'));
    for(const x of [98,109,120,131,142,153,164,175,186,197,208,219,230,241,252])
      s+=path(`M${x} 151 v13`,'none','stroke="#87543f" stroke-width=".75" opacity=".6"');
    s+=path('M92 72 L98 72 L98 165 L91 166Z',p('wood'))+path('M254 72 L261 72 L261 166 L254 167Z',p('wood'));
    // Layered roof, tiles and warm ridge.
    s+=path('M81 62 Q91 47 109 38 Q133 32 158 34 Q190 28 215 35 Q247 38 270 61 L267 69 Q178 76 84 70Z',roof);
    s+=path('M86 59 Q172 65 266 59 M94 51 Q172 57 257 51 M106 42 Q171 48 242 43','none','stroke-width="1.15" opacity=".72"');
    for(const [x,y] of [[105,52],[126,54],[149,55],[174,56],[199,55],[224,54],[245,52],[119,43],[140,45],[163,46],[187,45],[212,45],[233,43]]) {
      s+=path(`M${x} ${y} l-3 5`,'none','stroke-width="1" opacity=".6"');
    }
    s+=path('M81 62 Q176 68 270 61 L268 68 Q177 75 83 70Z',p('wood'));
    s+=path('M105 42 Q125 36 144 37 M164 35 q20 -3 39 0','none','stroke="#fff1cb" stroke-width="1.7" opacity=".8"');
    // Chimney behind the edge of the roof.
    s+=path('M233 40 L232 26 L244 25 L246 43Z',p('wood'))+path('M229 25 l18 -1 0 5 -17 1Z',p('gold'));
    s+=path('M238 20 q-5 -4 0 -8 q4 -4 0 -8','none','stroke="#fff0d5" stroke-width="2.4" opacity=".8"');
    // Door, round pane and doorstep.
    s+=path('M101 161 L101 115 Q102 101 115 100 Q130 101 132 115 L132 162Z',p('wood'));
    s+=path('M105 160 L105 116 Q105 105 116 105 Q127 106 128 116 L128 160Z',p(['gold','rose','mint'][theme]));
    s+=circle(116,119,7,p('glass'))+path('M110 119 h12 M116 113 v12','none','stroke-width="1"');
    s+=circle(124,140,2,p('gold'),'stroke-width=".9"')+path('M110 133 v20 M114 134 v18','none','stroke="#fff0c9" stroke-width=".85" opacity=".7"');
    s+=path('M98 161 Q116 164 135 161 L137 166 Q116 170 97 167Z',p('gold'));
    // Glass display and shelves.
    s+=path('M141 108 Q194 105 249 108 L249 151 Q194 155 141 151Z',p('wood'));
    s+=path('M145 111 Q194 108 245 111 L245 147 Q194 150 145 147Z',p('glass'));
    s+=path('M147 131 Q194 129 243 131 L243 135 Q194 133 147 135Z',p('wood'));
    const loaf=(x,y,k,kind)=>group(path('M-8 2 Q-9 -4 -3 -6 Q4 -8 8 -3 Q12 3 6 5 L-4 5 Q-7 5 -8 2Z',p(kind))+path('M-3 -5 l-2 5 M2 -6 l-2 5 M6 -4 l-2 4','none','stroke="#fff0b7" stroke-width="1.1"'),`translate(${x} ${y}) scale(${k})`);
    for(const [x,y,k,c] of [[157,125,.85,'gold'],[177,124,.85,'rose'],[197,124,.85,'gold'],[219,124,.9,'gold'],[236,124,.65,'rose'],[160,142,.9,'rose'],[181,142,.9,'gold'],[202,142,.9,'gold'],[225,142,.95,'rose']]) s+=loaf(x,y,k,c);
    s+=path('M192 111 v36 M145 137 Q194 135 245 137','none','stroke="#8f634e" stroke-width="1.2"');
    s+=path('M150 114 l9 -3 M162 115 l7 -3 M207 115 l10 -4 M218 115 l7 -3','none','stroke="#faffdf" stroke-width="1.5" opacity=".85"');
    // Awning fabric and its scalloped edge.
    s+=path('M96 91 Q177 87 257 91 L261 105 Q178 111 92 105Z',p('milk'));
    for(let i=0;i<12;i++) {
      const x=94+i*13.8;
      const col=i%2===0?p(['gold','rose','mint'][theme]):p('milk');
      s+=path(`M${x+3} 91 L${x+16.8} 90.8 L${x+13.8} 105 Q${x+7} 112 ${x} 105Z`,col,'stroke-width=".9"');
    }
    s+=path('M92 105 Q177 110 261 105','none','stroke-width="1.3"');
    // Icon sign above the awning, with small brass studs.
    s+=path('M143 72 Q194 68 246 72 L245 88 Q194 91 143 88Z',p('wood'));
    s+=path('M148 75 Q193 72 241 75 L241 85 Q195 88 148 85Z','#f8d69a','stroke-width=".9"');
    s+=circle(194,80,10,p('gold'),'stroke-width="1.1"')+emblem(sign,194,80,.64,p);
    s+=circle(151,80,1.3,'#895740','stroke="none"')+circle(238,80,1.3,'#895740','stroke="none"');
    s+=path('M158 80 q10 -3 20 0 M210 80 q10 -3 20 0','none','stroke="#a76f48" stroke-width="1.1"');
    // A hanging tool beside the door.
    s+=path('M95 111 l-5 0 M95 111 l0 4','none','stroke-width="1.2"');
    s+=utensil(tool,94,127,.52,p);
    // Pavement planter and flowers.
    s+=path('M137 157 L146 157 L145 165 Q141 167 138 165Z',p('rose'));
    s+=path('M141 157 q0 -9 -3 -13 M142 157 q3 -9 5 -12','none','stroke="#5d8c69" stroke-width="1.4"');
    s+=circle(138,144,2.7,p('rose'),'stroke-width=".8"')+circle(147,145,2.7,p('lilac'),'stroke-width=".8"');
    // Three table arrangements, kept in the middle of the scene.
    if(table===0) {
      s+=ellipse(207,191,26,4,'#84614b','stroke="none" opacity=".2"');
      s+=path('M204 169 L211 169 L210 188 Q216 188 218 191 Q207 195 197 191 Q199 188 204 188Z',p('wood'));
      s+=ellipse(207,168,24,7,p('wood'))+ellipse(207,165,24,6,p('milk'));
      s+=path('M195 164 q4 -3 8 0 q-3 3 -8 0Z',p('gold'),'stroke-width=".9"');
      s+=path('M215 160 l1 -9 M216 158 l5 -5','none','stroke="#658c69" stroke-width="1.3"');
      s+=path('M212 158 h8 l-2 6 h-4Z',p('rose'))+circle(216,151,2.7,p('rose'),'stroke-width=".8"');
    } else if(table===1) {
      s+=ellipse(207,191,29,4,'#84614b','stroke="none" opacity=".2"');
      s+=path('M186 172 l4 0 1 18 -4 0Z M223 172 l4 0 -1 18 -4 0Z',p('wood'));
      s+=path('M181 167 L229 165 L235 171 L186 175Z',p('wood'));
      s+=path('M183 166 L230 164 L234 168 L186 172Z',p('milk'));
      s+=path('M188 168 l39 -2','none','stroke="#ba835b" stroke-width=".9"');
      s+=path('M202 163 q4 -7 9 -3 q4 1 4 5 l-13 1Z',p('gold'));
      s+=path('M204 161 l3 2 M209 159 l3 3','none','stroke="#fff0c1" stroke-width="1"');
    } else {
      s+=ellipse(205,192,24,4,'#84614b','stroke="none" opacity=".2"');
      s+=path('M189 172 l4 0 0 19 -4 0Z M217 172 l4 0 0 19 -4 0Z',p('wood'));
      s+=path('M185 168 L220 164 L227 170 L190 175Z',p('wood'));
      s+=path('M185 166 L220 162 L226 168 L190 173Z',p('rose'));
      s+=path('M191 168 l24 -3 M197 170 l24 -3','none','stroke="#ffd4ad" stroke-width="1"');
      s+=path('M204 164 L204 151','none','stroke-width="1.3"')+star(204,151,4,p('gold'));
    }
    return wrap('0 0 360 215',defs,s);
  }
  function visitor(id,happy=false) {
    if(id<3)return chef(id,id,id,happy);
    const {defs,p}=paints(), coat=p(['lilac','gold','mint'][id-3]);
    let s=ellipse(64,116,43,7,'#624135','opacity=".18" stroke="none"');
    s+=ellipse(64,89,34,28,coat)+ellipse(64,96,21,19,cream);
    if(id===4)s+=path('M23 59 L19 12 Q18 6 29 13 L55 34 M75 33 L104 10 Q112 7 109 22 L104 62',coat);
    if(id===3)s+=path('M27 49 L18 22 L57 33 M71 33 L110 22 L101 52',coat);
    s+=ellipse(64,57,45,35,coat);
    if(id===3){
      for(const x of [46,82])s+=circle(x,54,18,cream);
      s+=path('M57 66 L64 74 L71 66Z','#ffac3d');
    }else{
      s+=path(id===4?'M22 62 Q46 56 64 72 Q87 54 106 62 Q97 90 64 92 Q31 90 22 62Z':'M38 76 Q42 53 64 64 Q87 53 90 76 Q64 99 38 76Z',cream,'stroke="none"');
      s+=ellipse(64,69,5,3,ink)+path('M55 74 q4 6 9 0 q5 6 9 0');
      if(id===5)s+=path('M34 69 L10 64 M35 75 L13 80 M94 69 L118 64 M93 75 L115 80');
    }
    for(const x of [46,82]){
      s+=happy?path('M'+(x-6)+' 56 q6 -10 12 0'):ellipse(x,54,4,6,ink)+circle(x-1,52,1.7,'white','stroke="none"');
      s+=ellipse(x,65,6,3,'#fa9385','stroke="none"');
      s+=ellipse(x,102,10,8,coat);
    }
    s+=star(64,99,10,'#ffcc50');
    if(id===5)s+=path('M39 25 Q55 3 83 20 L92 29 Q64 21 39 31Z','#ee8375')+circle(66,12,5,cream);
    return wrap('0 0 128 128',defs,s);
  }
  root.VArt = Object.freeze({visitor,chef,bun,shop,recipes,extraMarks,baseMarks,dough,finished});
})(typeof window !== 'undefined' ? window : globalThis);
