const palettes = [
 ['#2a2545','#ff7862','#ffcf72','#633d67','#f4a38a'],
 ['#183e36','#e6ddaa','#f0612d','#839a52','#ffbc47'],
 ['#382126','#f6ad62','#ffdd99','#b35236','#ef784c'],
 ['#191b2d','#445ba9','#faca78','#923252','#f86a59'],
 ['#202c37','#89bbce','#fff0b9','#3a7393','#eb6631'],
 ['#132f36','#bbcfc4','#e6573b','#326b68','#f1d668']
];
const names=['City lights','Whistle','One swing','Run again','Halfway','木漏れ日'];
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function cover(n,large=false){
 const [ink,sky,sun,far,glow]=palettes[n];
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const stroke=(d,c,w=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
 const birds=(x,y)=>times(3,i=>stroke('M'+(x+12*i)+' '+(y-9*(i%2)+5*i)+'q6 0 8 5 q4 -6 11 -5',ink,1.65));
 let art=rect(0,0,360,360,sky);
 if(n===0){
   art+=circle(228,143,84,sun)+times(8,i=>rect(131,144+9*i,190,1+i*.6,sky));
   art+=path('M0 139L54 184 140 159 216 206 350 154 368 181V270H0Z',far);
   art+=times(23,i=>{const h=24+Math.round((1+Math.sin(i*.71))*20+Math.abs(i-13)*5+(i*23)%39);let x=i*16-2,y=269-h;
    return rect(x,y,15,h,ink)+rect(x+2,y-6,5,7,ink)+rect(x+7,y-13,1,18,ink)+times(Math.floor(h/12),j=>rect(x+3,y+3+j*11,(j+i)%3?3:9,2.3,j%2?glow:sun));});
   art+=rect(0,261,360,99,ink)+path('M0 265 H360 V289 H0Z',far);
   art+=times(18,i=>rect((i*41)%335,266+i*1.2,5+(i*18)%43,1.5,i%3?sky:sun));
   art+=path('M0 278 Q127 247 256 279 Q302 291 360 285 V360H0Z',ink);
   art+=times(6,i=>stroke('M0 '+(278+i*4)+' Q127 '+(246+i*3)+' 250 '+(275+i*4)+' T380 '+(273+i*5),i%2?sky:sun,i%2?1:2));
   art+=stroke('M20 250V76M0 88H44M5 96H38M75 255V142M60 149H91',ink,4);
   art+=times(3,i=>stroke('M-4 '+(78+6*i)+' L20 '+(86+6*i)+' Q43 '+(137+6*i)+' 75 '+(146+6*i)+' Q207 '+(194+5*i)+' 375 '+(90+8*i),ink,1.25));
   art+=birds(104,78);
 }else if(n===1||n===4){
   art+=circle(n===1?97:235,140,72,sun)+birds(n===1?207:84,102);
   art+=path('M0 151Q96 221 183 164T364 158V358H0Z',far);
   art+=path('M0 200Q68 156 181 206T368 187V360H0Z',glow);
   art+=path('M0 225Q82 277 215 209 Q288 172 360 184 V360H0Z',ink);
   art+=path('M196 195 Q322 218 200 245 T80 360H275 Q17 302 224 250 Q337 215 196 195',sky);
   art+=times(14,i=>stroke('M0 '+(222+i*7)+' Q57 '+(252+i*6)+' '+(130-i*5)+' '+(237+i*6),far,1.6));
   for(const [x,y,r] of [[305,210,42],[265,212,19],[47,236,24],[74,228,12]]){
    art+=rect(x-2,y-r,4,r,ink)+circle(x,y-r*1.5,r*.6,ink)+stroke('M'+x+' '+(y-r*.7)+'v-'+r,far,1);
   }
 }else if(n===2||n===5){
   art+=circle(180,157,108,sun)+path('M0 124L81 187 175 112 283 192 361 132V360H0Z',far);
   art+=times(19,i=>path('M'+(i*22-29)+' 282 l29 -'+(47+(i*43)%141)+' 26 '+(47+(i*43)%141)+'Z',i%2?ink:far));
   art+=rect(0,241,360,119,ink)+times(21,i=>rect((i*59)%313,246+2*i,16+i*1.95,1.4,i%3?far:glow));
   art+=birds(180,105)+path('M147 250 l56 0 -14 5 -33 0 Z M173 247 v-46 l-23 46Z M177 247v-31l17 31Z',sky);
 }else{
   art+=circle(188,163,110,glow)+times(20,i=>rect(51,149+i*6,271,i*.25,sky));
   art+=times(14,i=>circle((i*47)%358,55+(i*29)%104,i%3+1,sun));
   art+=path('M0 97L66 183 85 144 145 223 243 119 309 197 360 88V360H0Z',far);
   art+=path('M0 181L65 253 90 212 142 247 261 179 308 227 360 136V360H0Z',ink);
   art+=times(11,i=>stroke('M180 227L'+(i*56-85)+' 360',i===5?sun:glow,2))+times(7,i=>rect(0,235+i*i*2,360,1.4,sky));
 }
 art+=rect(0,300,360,60,ink);
 const id='paper'+n;
 return '<svg aria-hidden="true" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg">'+art+
 '<g fill="'+ink+'" font-family="monospace" font-weight="bold"><text x="19" y="31" font-size="13" letter-spacing="1.9">OOKKIO RECORDS</text><text x="340" y="31" font-size="13" text-anchor="end">HM — 0'+(n+1)+'</text></g>'+
 '<g fill="#fff5d9"><text x="18" y="341" font-family="Georgia,serif" font-size="37" font-style="italic">'+names[n]+'</text>'+
 times(13,i=>rect(278+i*5,322-(i*9)%13,2,16+2*((i*9)%13),sky))+'</g>'+
 (large?'<filter id="'+id+'"><feTurbulence type="fractalNoise" baseFrequency=".74" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" opacity=".21" filter="url(#'+id+')" style="mix-blend-mode:multiply"/>':'')+'</svg>';
}
export const tint=palettes.map(p=>p[1]);
