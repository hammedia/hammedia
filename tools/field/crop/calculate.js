'use strict';
const calculate = function(v) {
      const pixel=k=>{
        const s=String(v[k]??'').trim(), n=Number(s);
        if(!s||!Number.isInteger(n)||n<1||n>32768) throw Error('원본 가로와 세로를 1~32,768 사이의 정수 픽셀로 입력해 주세요.');
        return n;
      };
      const w=pixel('width'), h=pixel('height'), ratio=String(v.ratio??'');
      if(!['16:9','9:16','1:1','4:5','4:3','3:2'].includes(ratio)) throw Error('목록에서 화면 비율을 골라 주세요.');
      const [a,b]=ratio.split(':').map(Number), scale=Math.floor(Math.min(w/a,h/b));
      if(scale<1) throw Error('원본이 너무 작아 선택한 비율을 만들 수 없어요.');
      const cw=a*scale, ch=b*scale, dx=w-cw, dy=h-ch;
      const left=Math.floor(dx/2), right=dx-left, top=Math.floor(dy/2), bottom=dy-top;
      const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
      const size=fmt(cw)+' × '+fmt(ch)+' px';
      return {headline:size.length<=16?size:'남는 화면 크기',lines:[...(size.length<=16?[]:[size]),'좌 '+fmt(left)+' · 우 '+fmt(right)+' px','상 '+fmt(top)+' · 하 '+fmt(bottom)+' px','면적 '+fmt(100*cw*ch/(w*h))+'% 유지'],text:'영상 화면비 편집 안내\n원본 '+fmt(w)+' × '+fmt(h)+' px에서 '+ratio+' 비율을 적용합니다. 가운데 기준 왼쪽 '+fmt(left)+' px, 오른쪽 '+fmt(right)+' px, 위 '+fmt(top)+' px, 아래 '+fmt(bottom)+' px를 자르면 '+fmt(cw)+' × '+fmt(ch)+' px가 남습니다. 피사체 위치를 확인하고 필요하면 자르는 위치를 조정해 주세요.'};
    };
