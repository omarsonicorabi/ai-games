(function(){
const KEY='orca-studio-catalog-v1',DB='orca-studio-audio-v1';
const key=(t,l)=>JSON.stringify([l.startsWith('ar')?'ar':'en',t.trim()]);
function catalog(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
function add(t,l,source){if(!t||!t.trim())return;let a=catalog(),id=key(t,l);if(!a.some(x=>x.id===id)){a.push({id,text:t.trim(),lang:l.startsWith('ar')?'ar':'en',source});try{localStorage.setItem(KEY,JSON.stringify(a))}catch{}}return id}
function db(){return new Promise((res,rej)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function op(mode,id,value){let d=await db();return new Promise((res,rej)=>{let tx=d.transaction('audio',mode==='get'?'readonly':'readwrite'),s=tx.objectStore('audio'),r=mode==='get'?s.get(id):mode==='delete'?s.delete(id):s.put(value,id);tx.oncomplete=()=>{d.close();res(r.result)};tx.onerror=()=>{d.close();rej(tx.error)};tx.onabort=()=>{d.close();rej(tx.error)}})}
window.OrcaStudio={catalog,add,key,read:id=>op('get',id),save:(id,b)=>op('put',id,b),remove:id=>op('delete',id)};
if(!window.speechSynthesis)return;
const synth=window.speechSynthesis,original=synth.speak.bind(synth),cancel=synth.cancel.bind(synth);let serial=0,playing=null;
synth.cancel=function(){serial++;if(playing){playing.pause();URL.revokeObjectURL(playing.src);playing=null}cancel()};
synth.speak=function(u){let t=u.text||'',l=u.lang||(/[\u0600-\u06ff]/.test(t)?'ar':'en'),id=add(t,l,location.pathname),token=serial;if(!id)return;
window.OrcaStudio.read(id).then(blob=>{if(token!==serial)return;if(!blob){original(u);return}let a=new Audio(URL.createObjectURL(blob));playing=a;a.onended=()=>{URL.revokeObjectURL(a.src);if(playing===a)playing=null};a.play().catch(()=>{URL.revokeObjectURL(a.src);if(playing===a)playing=null;});}).catch(()=>{if(token===serial)original(u)});
};
})();