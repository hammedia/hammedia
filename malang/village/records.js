// V4 tabs write whole records, even for a sound toggle. Import once, then
// keep both stores separate. Never remove or rewrite a pre-upgrade entry.
(()=>{
 'use strict';
 const done='ham-malang-imported-v2';
 try {
  if(localStorage.getItem(done)!=='1'){
   for(const root of ['ham-malang-village-','ham-malang-arcade-room-']){
    const from=localStorage.getItem(root+'v1'),to=root+'v2';
    if(from!==null&&localStorage.getItem(to)===null){
     localStorage.setItem(to,from);
     if(localStorage.getItem(to)!==from)throw Error('storage');
    }
   }
   localStorage.setItem(done,'1');
  }
  window.malangStorageReady=true;
 }catch(_){
   window.malangStorageReady=false;
 }
})();
