'use strict';
const calculate = function(v){
 if([v.people,v.extra,v.slots].some(x=>!/^\d+$/.test(x)||+x>10000)||+v.people<1||+v.slots<1||+v.slots>100)throw Error('참석자는 1~10,000명, 여분은 0~10,000개, 한 장은 1~100칸으로 넣어 주세요.');
 const total=+v.people + +v.extra,sheets=Math.ceil(total/v.slots),left=sheets*v.slots-total;
 return {headline:'용지 '+sheets+'장',lines:['명찰 총 '+total+'개','여분 '+v.extra+'개 포함','마지막 장 미사용 '+left+'칸'],text:'명찰 '+total+'개를 준비해 주세요. 참가자용 '+v.people+'개와 현장 작성용 '+v.extra+'개입니다. '+v.slots+'칸 용지 '+sheets+'장이 필요하고, 마지막 장에는 '+left+'칸이 남아요.'}
 };
