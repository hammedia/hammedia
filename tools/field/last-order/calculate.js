'use strict';
const calculate = function (v) {
      const close = String(v.close ?? '');
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(close)) throw Error('영업 마감 시각을 올바르게 입력해 주세요.');
      const raw = String(v.prep ?? '').trim();
      if (!/^\d+$/.test(raw)) throw Error('준비 시간을 숫자로 입력해 주세요.');
      const prep = Number(raw);
      if (!Number.isSafeInteger(prep) || prep < 1 || prep > 720) throw Error('준비 시간은 1~720분 사이로 입력해 주세요.');
      const [hour, minute] = close.split(':').map(Number);
      const minutes = hour * 60 + minute - prep;
      const day = minutes < 0 ? '전날 ' : '';
      const remainder = ((minutes % 1440) + 1440) % 1440;
      const last = day + String(Math.floor(remainder / 60)).padStart(2, '0') + ':' + String(remainder % 60).padStart(2, '0');
      return {
        headline: '마지막 주문 ' + last,
        lines: ['영업 마감 ' + close, '준비 시간 ' + prep + '분', '마지막 주문 ' + last],
        text: '오늘 영업은 ' + close + '에 마감해요. 준비 시간 ' + prep + '분을 고려해 마지막 주문은 ' + last + '까지 받아요. 이용에 참고해 주세요.'
      };
    };
