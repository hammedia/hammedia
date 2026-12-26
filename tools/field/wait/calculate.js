'use strict';
const calculate = function (v) {
      function integer(key, min, max, label) {
        const raw = String(v[key] ?? '').trim();
        if (!/^\d+$/.test(raw)) throw Error(label + '을 숫자로 입력해 주세요.');
        const n = Number(raw);
        if (!Number.isSafeInteger(n) || n < min || n > max) throw Error(label + '은 ' + min + '~' + max + ' 사이로 입력해 주세요.');
        return n;
      }
      const ahead = integer('ahead', 0, 999, '앞 팀 수');
      const capacity = integer('capacity', 1, 100, '수용 팀 수');
      const turn = integer('turn', 1, 240, '머무는 시간');
      // With all seats occupied, the next opening is between now and one turn away.
      const waves = Math.floor(ahead / capacity);
      const low = waves * turn;
      const high = (waves + 1) * turn;
      const range = low + '~' + high + '분';
      return {
        headline: ('약 ' + range + ' 예상').length <= 16 ? '약 ' + range + ' 예상' : '대기 시간 예상',
        lines: ['앞 ' + ahead + '팀 대기', '한 번에 ' + capacity + '팀 입장', '예상 대기 ' + range],
        text: (ahead === 0 ? '현재 앞에서 기다리는 팀은 없어요.' : '현재 앞에 ' + ahead + '팀이 기다리고 있어요.') + ' 예상 대기 시간은 약 ' + range + '이에요. 자리 상황에 따라 달라질 수 있어요. 순서가 되면 안내해 드릴게요.'
      };
    };
