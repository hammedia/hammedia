(() => {
'use strict';
const endpoint='https://jhdcznxbebekgninpdnt.supabase.co/rest/v1/rpc/malang_save_v1';
const apikey='sb_publishable_5bNIQB2iil31WejPIJhftQ_i0FgMr7k';
async function call(op,ticket,expected=0,blob=null) {
  if(!/^[0-9a-f]{64}$/.test(ticket)||!Number.isSafeInteger(expected)||expected<0)throw Error('invalid');
  if(op==='save'&&(typeof blob!=='string'||blob.length<40||new Blob([blob]).size>131072))throw Error('size');
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const r=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',
      headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({op,ticket,expected,blob}),signal:c.signal,
      keepalive:op==='save'&&blob.length<45000});
    if(!r.ok)throw Error('offline');
    const result=await r.json();
    if(result?.conflict)throw Error('conflict');
    if(result?.limited)throw Error('limited');
    if(op==='get'&&result?.missing)return null;
    if(!Number.isSafeInteger(result?.rev)||result.rev<1||(op==='get'&&typeof result.body!=='string'))throw Error('invalid');
    return op==='remove'?true:result;
  } finally{clearTimeout(t)}
}
window.MalangVault=Object.freeze({load:s=>call('get',s),save:(s,v,b)=>call('save',s,v,b),remove:(s,v)=>call('remove',s,v)});
})();
