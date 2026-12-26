'use strict';
const calculate = function(v) {
      const num = (key,min,max,integer=false) => {
        const raw = String(v[key] ?? '').trim(), n = Number(raw);
        if (!raw || !Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) throw Error('비트레이트, 시간, 대수와 여유 공간을 허용 범위 안에 입력해 주세요.');
        return n;
      };
      const rate=num('rate',0.1,10000), minutes=num('minutes',0.1,10080), cams=num('cams',1,100,true), extra=num('extra',0,200);
      const raw=rate*60*minutes*cams/8/1000, required=raw*(1+extra/100);
      const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
      const lines=['원본 '+fmt(raw)+' GB','여유분 포함 '+fmt(required)+' GB',cams+'대 · '+fmt(minutes)+'분'];
      const heading='필요 공간 '+fmt(required)+' GB';
      return {headline:heading.length<=16?heading:'필요 저장 공간',lines,text:'촬영 준비 안내\n카메라 '+cams+'대, 대당 '+fmt(rate)+' Mbps로 '+fmt(minutes)+'분 녹화할 예정입니다. 원본은 약 '+fmt(raw)+' GB이며, 여유 '+fmt(extra)+'%를 더해 약 '+fmt(required)+' GB가 필요합니다. 실제 용량은 녹화 설정과 파일 구성에 따라 달라집니다. 촬영 전 카드와 백업 공간을 확인해 주세요.'};
    };
