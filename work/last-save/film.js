// A pocket seascape, drawn locally at the same resolution for preview and export.
const Film = (() => {
  const W = 960, H = 720;
  const layer = document.createElement('canvas');
  layer.width = W;
  layer.height = H;
  const base = layer.getContext('2d', { alpha: false });
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
  const split = text => segmenter ? Array.from(segmenter.segment(text), v => v.segment) : Array.from(text);
  const tau = Math.PI * 2;
  let seed = 915;
  function noise() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function path(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(points));
  }
  function dot(ctx, color, x, y, rx, ry = rx) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function stroke(ctx, color, points, weight = 2) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke(new Path2D(points));
  }
  function gradient(y, end, stops) {
    const g = base.createLinearGradient(0, y, 0, end);
    for (const [offset,color] of stops) g.addColorStop(offset, color);
    return g;
  }

  function coast() {
    const c = base;
    c.fillStyle = gradient(0, 468, [[0,'#9ecfdb'],[.43,'#dfeddf'],[.75,'#ffe4ba'],[1,'#fbb386']]);
    c.fillRect(0, 0, W, 468);
    const halo = c.createRadialGradient(615,378,36,615,378,236);
    halo.addColorStop(0, '#fff7adbc');
    halo.addColorStop(1, '#fff3be00');
    dot(c,halo,615,378,236);
    dot(c,'#fff9d2',615,378,68);
    path(c,'#fff6dfbf','M0 328V283q43-14 75 14 25-19 60 9 22-2 45 10l95 8Z');
    path(c,'#ffefd2a6','M960 252q-37-10-68 18-29-11-49 11-17-1-36 8l-115 7 268-1Z');
    path(c,'#fff1cbcb','M420 383 516 379 566 381 660 385 493 386Z');
    path(c,'#ffce99','M678 432 757 426 833 429 793 433Z');
    path(c,'#dfa689','M0 407q63-21 95-11l65 17q38-21 64-19 65 4 140 46l154 25H0Z');
    path(c,'#adaca0','M960 389q-49-23-104-5t-117 41l-57 8-44 16-125 15h447Z');
    path(c,'#809c99','M0 369q51 13 95 38l34 6 35 20q25 4 44 13l91 18H0Z');
    path(c,'#628588','M960 382q-21-6-42 7l-29 18-76 22-32 24-74 11h253Z');

    c.fillStyle = gradient(462,H,[[0,'#85b8af'],[.31,'#52a4a5'],[1,'#126173']]);
    c.fillRect(0,462,W,H-462);
    stroke(c,'#ffe4aa','M267 462h495',2);
    for (let i=0; i<145; i++) {
      const x = noise()*W, y = 466 + noise()*252;
      dot(c, i%3 ? '#f7ffdb44' : '#073f592e', x, y, 4 + noise()*(y-429)*.21, .5 + noise()*1.3);
    }
    for (let i=0; i<55; i++) {
      const f = noise();
      dot(c,'#ffdc8a8a', 615+(noise()-.5)*(110+200*f), 464+f*185,
        8+noise()*41, 1.1 + noise()*1.8);
    }
    // Foreground rocks, keeper's cottage, lantern and railing.
    path(c,'#355960','M960 428 920 431 899 418 879 420 844 424 790 433 762 451 749 473 711 481 695 494 960 494Z');
    path(c,'#243f47','M752 472 793 450 853 456 878 442 941 444 960 461V495H773L733 483Z');
    path(c,'#64806b','M748 467Q763 429 802 426L847 416 901 411 922 419 960 403V436L880 431 826 445 786 441Z');
    path(c,'#a1a270','M777 436 801 426 837 424 811 435Z');
    for (let i=0; i<19; i++) {
      const x = 871+noise()*97, h = 15+noise()*41, y = 421+noise()*7;
      path(c,i%3 ? '#245254' : '#376661',`M${x-10} ${y}l10 -${h} 9 ${h}Z`);
    }
    path(c,'#fff1c9','M853 425v-23l22-17 20 16v24Z');
    path(c,'#e1b188','M875 385v40h20v-24Z');
    path(c,'#bc4d32','M845 402l21-20h20l18 20h-20l-15-13-14 13Z');
    path(c,'#3b4852','M865 425v-14h8v14M882 410h6v7h-6Z');
    path(c,'#fff7d4','M807 427l11-87h24l12 87Z');
    path(c,'#dcc39f','M833 340h9l12 87h-15Z');
    path(c,'#bd4e38','M813 379l3-19h29l3 19Z');
    path(c,'#2a4346','M810 341v-6h40v6ZM819 334v-23h22v23Z');
    path(c,'#ffe198','M822 314h6v17h-6ZM831 314h7v17h-7Z');
    stroke(c,'#3e5552','M810 336v-9h40v9m-20-32v-10',2);
    path(c,'#b6452d','M813 311l17-13 17 13Z');
    dot(c,'#304946',830,294,3);
    path(c,'#3b4852','M825 427v-17q5-8 10 0v17ZM826 389h6v9h-6Z');
    path(c,'#234751','M0 426Q21 423 43 443l34 6 49 26H0Z');
    path(c,'#39675f','M0 422Q29 413 69 449L0 441Z');
    for (let i=0; i<18; i++) {
      const x = 720+noise()*270;
      dot(c,'#c3e6cba6',x,495+noise()*9,4+noise()*22,1.6);
    }
    // A very light, fixed paper grain. It never flickers across frames.
    const paper = c.getImageData(0,0,W,H);
    const p = paper.data;
    for (let i=0; i<p.length; i+=4) {
      const grain = (noise()+noise()-1)*8;
      p[i]+=grain; p[i+1]+=grain; p[i+2]+=grain;
    }
    c.putImageData(paper,0,0);
  }
  coast();
  const glints = Array.from({length:32}, () => {
    const f = noise();
    return [615+(noise()-.5)*(105+f*230), 466+f*211, 4+noise()*25, noise()*tau];
  });
  function boat(c,t) {
    const x = 288+124*t, y = 587+4*Math.sin(t*tau*1.33);
    c.save();
    c.translate(x,y);
    dot(c,'#07465566',-5,7,127,8);
    for(let i=0; i<6; i++) {
      const offset = Math.sin(t*tau+i*2);
      dot(c,'#fadfa868',offset*26-14,13+i*7,78-9*i+7*offset,2.2);
    }
    c.save();
    c.rotate(.035*Math.sin(t*tau*1.3+.3)-.03);
    path(c,'#d58b57','M-123-59 0-29 130-74 61 0H-62Z');
    path(c,'#fff9db','M-66-20 2-120 65-22Z');
    path(c,'#eed4a3','M-1-114 6-19 61-27 2-120Z');
    path(c,'#fffdf0','M-123-59 0-18 130-74 61 0H-62Z');
    path(c,'#ebc797','M-122-58 0-18 38 0H-62Z');
    path(c,'#bf5839','M-83-20-72-10H70L79-20 2-16Z');
    path(c,'#e27043','M0-17 78-20 70-10 15-10Z');
    c.restore();
    for(let i=0; i<6; i++) {
      const d = (t*1.8+i/6)%1;
      dot(c,'#ebf5df99',-73-d*137,4+Math.sin(i+t*7)*7,15*(1-d)+2,1.3);
    }
    dot(c,'#fff5caaa',75,0,31,1.7);
    c.restore();
  }
  function birds(c,t) {
    for(const [x,y,s,p] of [[210,341,1,0],[265,317,.76,2],[303,353,.55,3]]) {
      c.save();
      c.translate(x+56*t,y-12*t+Math.sin(t*6+p)*3);
      c.scale(s,s);
      const h = -13+Math.sin(t*10+p)*9;
      stroke(c,'#415859',`M-21 ${h}Q-8 ${h-1} 0 0Q8 ${h-4} 22 ${h-6}`,3.3);
      c.restore();
    }
  }

  function font(size) {
    return `700 ${size}px Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
  }
  // Never normalize or trim the input. Break only between grapheme clusters.
  function typeset(c,text) {
    const units = split(text);
    let rows;
    for (let size = 72; size >= 24; size -= 2) {
      c.font = font(size);
      const width = str => c.measureText(str).width;
      const total = width(text);
      const n = Math.max(1, Math.ceil(total/844));
      if (n > 3 || (n === 3 && size>56) || (n===2 && size>66)) continue;
      rows = [];
      let left = units.slice();
      while (left.length && rows.length < n) {
        const target = width(left.join(''))/(n-rows.length);
        let best = 0, score = Infinity;
        for(let i=1; i<=left.length; i++) {
          const part = left.slice(0,i).join('');
          const w = width(part);
          if (w > 844) break;
          if (width(left.slice(i).join('')) > 844*(n-rows.length-1)) continue;
          const awkward = left[i] && /[,.?!…。，！？ )”’]/u.test(left[i]);
          const cost = Math.abs(w-target) + (awkward ? 180 : 0) - (/\s$/u.test(part) ? 92 : 0);
          if (cost < score) { score = cost; best = i; }
        }
        if (!best) break;
        rows.push(left.splice(0,best).join(''));
      }
      if (!left.length && rows.join('')===text) return { size, rows };
    }
    return { size: 24, rows: [text] };
  }
  function draw(c,layout,index=89) {
    const t = index/89;
    c.drawImage(layer,0,0);
    for (const [x,y,r,p] of glints) {
      const f = .5+.5*Math.sin(t*10+p);
      dot(c,'#fff5c0', x+6*f,y,1+r*f,1+f);
    }
    birds(c,t);
    boat(c,t);
    if (!layout) return;
    const {size,rows} = layout;
    c.save();
    const opacity = 1 - .22 * Math.pow(1 - Math.min(1, index/23),3);
    c.globalAlpha = opacity;
    c.font = font(size);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#153e45';
    rows.forEach((row,i) => {
      const y = 182 + (i - (rows.length-1)*.5) * size * 1.33;
      c.fillText(row,480, y + (1-opacity)*17,844);
    });
    c.restore();
  }
  return { draw, typeset, split };
})();
