'use strict';
const calculate = function(v) {
      function clock(s, label) {
        if (typeof s !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw Error(label + '을 시:분으로 골라 주세요.');
        const [h,m] = s.split(':').map(Number);
        return h*60+m;
      }
      function number(s,label,min,max) {
        if (typeof s !== 'string' || !/^\d+$/.test(s.trim())) throw Error(label + '를 정수로 적어 주세요.');
        const n = Number(s);
        if (!Number.isSafeInteger(n) || n<min || n>max) throw Error(label + '를 ' + min + '~' + max + ' 범위로 적어 주세요.');
        return n;
      }
      function show(m) {
        const day = Math.floor(m/1440), t = m%1440;
        return (day ? '다음 날 ' : '') + String(Math.floor(t/60)).padStart(2,'0') + ':' + String(t%60).padStart(2,'0');
      }
      const start = clock(v.start, '시작 시각');
      let end = clock(v.end, '종료 시각');
      const n = number(v.speakers,'발표자 수',1,20), change = number(v.change,'교체 시간',0,30);
      if (end === start) throw Error('시작과 종료 시각을 다르게 골라 주세요.');
      if (end < start) end += 1440;
      const available = end-start-(n-1)*change;
      if (available < n) throw Error('교체 시간을 빼고 발표자마다 최소 1분이 필요해요.');
      const base = Math.floor(available/n), extra = available%n;
      let current = start;
      const slots = [];
      for (let i=0;i<n;i++) {
        const duration = base + (i<extra ? 1 : 0), finish = current+duration;
        slots.push(show(current) + '~' + show(finish) + ' · ' + (i+1) + '번 발표 (' + duration + '분)');
        current = finish + change;
      }
      return {
        headline: '발표 ' + base + (extra ? '~' + (base+1) : '') + '분',
        lines: ['발표자 ' + n + '명 · 교체 ' + ((n-1)*change) + '분', show(start) + ' 시작', show(end) + ' 종료'],
        text: '발표는 안내된 순서대로 시작해 주세요. 발표 사이 교체 시간은 ' + change + '분이에요.\n' + slots.join('\n')
      };
    };
