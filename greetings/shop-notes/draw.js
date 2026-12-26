window.paint=(canvas,item,values)=>{
 const [key,title,,,example,paper,accent,a,b,d]=item;
 const [name,one,two,note]=values;
 const c=canvas.getContext('2d');
 canvas.width=1080;canvas.height=1350;
 const ink='#202d30';
 const line=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 function type(s,x,y,size,w,weight,color=ink,serif=false){
   const family=serif?'"AppleMyungjo","Nanum Myeongjo","Batang",serif':'"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
   c.font=weight+' '+size+'px '+family;
   c.font=weight+' '+size*Math.min(1,w/Math.max(1,c.measureText(s).width))+'px '+family;
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,w);
 }
 line(0,0,1080,1350,paper);
 line(55,62,152,3,accent);line(873,62,152,3,accent);
 type(name,540,66,48,620,750);
 type(title,540,182,110,966,800,accent,true);
 c.save();c.translate(0,271);
 (catalog.indexOf(item)<5?foodArt:lifeArt)(c,key);c.restore();
 type(a[0],540,838,37,930,650);
 type(one,540,925,90,960,850,accent);
 type(b[0],540,1020,37,930,650);
 type(two,540,1103,82,960,830);
 line(62,1174,956,2,accent);
 type(note,540,1230,44,964,640);
 type('HAM MEDIA   ·   hammedia.co.kr',540,1311,25,880,650,accent);
};
