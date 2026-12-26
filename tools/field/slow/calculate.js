'use strict';
const calculate = function(v){
 const n=Number(v.length),a=Number(v.camera),b=Number(v.timeline);
 if(!Number.isFinite(n)||n<0.1||n>3600)throw Error('촬영 시간은 0.1~3,600초 사이로 적어 주세요.');
 if(a<b)throw Error('느린 화면을 만들려면 촬영 fps를 편집 fps 이상으로 올려 주세요.');
 const secs=Math.round(n*a/b*100)/100,pct=Math.round(1000*b/a)/10,ratio=Math.round(a/b*100)/100;
 return {headline:'약 '+secs+'초 재생',lines:[a+'fps 촬영 → '+b+'fps 편집','재생 속도 약 '+pct+'%','원래 길이의 약 '+ratio+'배'],text:n+'초 동안 '+a+'fps로 촬영한 장면을 '+b+'fps로 한 프레임씩 재생하면 약 '+secs+'초가 됩니다. 편집할 때 원래 속도의 약 '+pct+'%로 확인해 주세요.'}
 };
