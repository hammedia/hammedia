'use strict';
const calculate = function(v) {
      const num=(k,min,max,int=false)=>{
        const s=String(v[k]??'').trim(), n=Number(s);
        if(!s||!Number.isFinite(n)||n<min||n>max||(int&&!Number.isInteger(n))) throw Error('영상 길이, 사진 수, 인사 시간을 다시 입력해 주세요.');
        return n;
      };
      const total=num('total',0.1,3600), count=num('count',1,1000,true), opening=num('opening',0,3600), ending=num('ending',0,3600);
      const available=total-opening-ending;
      if(available<=0) throw Error('앞뒤 인사 시간을 빼고 사진을 보여 줄 시간이 남아야 해요.');
      const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
      const per=available/count;
      const perLabel=per<0.01?'0.01초 미만':fmt(per)+'초';
      return {headline:'사진당 약 '+perLabel,lines:['사진 '+count+'장','사진 구간 '+fmt(available)+'초','인사 '+fmt(opening+ending)+'초'],text:'기념 영상 제작 안내\n전체 '+fmt(total)+'초 중 첫 인사 '+fmt(opening)+'초, 마지막 인사 '+fmt(ending)+'초를 사용합니다. 남은 '+fmt(available)+'초에 사진 '+count+'장을 넣으면 한 장당 약 '+perLabel+'입니다. 전환 효과를 겹쳐 넣을 경우 최종 길이를 다시 확인해 주세요.'};
    };
