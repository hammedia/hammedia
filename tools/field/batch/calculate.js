'use strict';
const calculate = function(v){
 const values=[v.count,v.grams,v.pack];if(values.some(x=>!/^\d+$/.test(x)||+x<1||+x>10000))throw Error('수량과 무게는 1~10,000 사이의 정수로 넣어 주세요.');
 const total=v.count*v.grams,packs=Math.ceil(total/v.pack),left=packs*v.pack-total;
 return {headline:packs.toLocaleString('ko-KR')+'팩 준비',lines:['총 '+total/1000+'kg 필요',v.pack+'g씩 '+packs+'팩','예상 잔량 '+left+'g'],text:'도시락 '+v.count+'개에 재료를 각각 '+v.grams+'g씩 담습니다. 총 '+total/1000+'kg이 필요하니 '+v.pack+'g짜리 '+packs+'팩을 준비해 주세요. 계량 후 '+left+'g이 남을 예정입니다.'}
 };
