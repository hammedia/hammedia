/* A URL fragment is a display hint, never a saved player profile. */
(function(root){
  'use strict';
  const allowed='2789041781cc2c8cb21a5172783b2b019d156a1cde3c3c789c988fe3f5d1a175';
  async function read(hash){
    const m=String(hash||'').match(/^#(?:(?:bakery|market|workshop|b1-\d+-\d+-\d+-\d+)&)?p=([A-Za-z0-9_-]{12})$/);
    if(!m||!root.crypto?.subtle)return null;
    try{
      const bytes=new TextEncoder().encode(m[1]);
      const digest=await root.crypto.subtle.digest('SHA-256',bytes);
      const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
      if(hex!==allowed)return null;
      const binary=atob(m[1].replace(/-/g,'+').replace(/_/g,'/'));
      const name=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0)));
      return {token:m[1],name};
    }catch{return null}
  }
  function suffix(credit,route=''){
    return credit ? '#'+(route?route+'&':'')+'p='+credit.token : (route?'#'+route:'');
  }
  root.MalangCredit={read,suffix};
})(window);
