'use strict';
const calculate = function(v) {
      function number(s,label,min,max) {
        if (typeof s !== 'string' || !/^\d+$/.test(s.trim())) throw Error(label + '를 정수로 적어 주세요.');
        const n = Number(s);
        if (!Number.isSafeInteger(n) || n<min || n>max) throw Error(label + '를 ' + min + '~' + max + ' 범위로 적어 주세요.');
        return n;
      }
      const n = number(v.people,'인원',1,100), rows = number(v.rows,'줄 수',1,6);
      if (rows>n) throw Error('각 줄에 적어도 한 명은 있어야 해요.');
      const base=Math.floor(n/rows), extra=n%rows;
      let next=1;
      const layout=[];
      for (let i=0;i<rows;i++) {
        const count=base + (i>=rows-extra ? 1 : 0);
        const last=next+count-1;
        layout.push({count, range:next===last ? String(next) : next+'~'+last});
        next=last+1;
      }
      const label = i => i===0 ? '1줄 (앞줄)' : (i+1)+'줄';
      const rowCounts = layout.map(r=>r.count).join(' / ') + '명';
      const countSummary = rowCounts.length <= 24 ? rowCounts :
        (rows-extra) + '줄 ' + base + '명 · ' + extra + '줄 ' + (base+1) + '명';
      return {
        headline: rows + '줄 배치 완료',
        lines: [countSummary, '앞줄 ' + layout[0].range + '번', rows>1 ? '뒷줄 '+layout[rows-1].range+'번' : '한 줄로 서 주세요'],
        text: '카메라 가까운 쪽부터 차례로 서 주세요. 각 줄은 카메라에서 봤을 때 왼쪽부터 번호순이에요.\n' +
          layout.map((r,i)=>label(i) + ' · ' + r.range + '번 ('+r.count+'명)').join('\n') +
          '\n앞사람 사이로 얼굴이 보이는지 확인하고, 통로와 계단은 비워 주세요.'
      };
    };
