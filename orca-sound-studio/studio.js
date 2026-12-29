(async function(){
const S=window.OrcaStudio,$=id=>document.getElementById(id);let list=[],done=new Set(),idx=0,rec=null,stream=null,ctx=null,anim=0,timer=0,tick=0,clip=null,playing=null,busy=false;
const msg=t=>$('status').textContent=t;
const seed=await fetch('catalog.json').then(r=>r.json()).catch(()=>[]);for(const x of seed)S.add(x.text,x.lang,x.source);
S.add('ABC Alphabet Song','en','English Quest • Song • 20 seconds');
async function refresh(){list=S.catalog();done=new Set();for(const x of list){try{if(await S.read(x.id))done.add(x.id)}catch(e){msg('Storage unavailable: '+e.message)}}render()}
function current(){return list[idx]}
function duration(){return current()?.text==='ABC Alphabet Song'?20:4}
function render(){let x=current();$('count').textContent=String(duration());$('target').textContent=x?x.text:'No sounds yet';$('target').dir=x&&x.lang==='ar'?'rtl':'ltr';$('source').textContent=x?x.source:'';$('position').textContent=x?'Sound '+(idx+1)+' of '+list.length:'';let n=done.size,p=list.length?Math.round(100*n/list.length):0;$('stats').textContent='Total: '+list.length+' • Recorded: '+n+' • Remaining: '+(list.length-n)+' • '+p+'%';$('progress').style.width=p+'%';$('play').disabled=!x||!done.has(x.id);$('del').disabled=!x||!done.has(x.id);$('save').disabled=!clip;for(let id of ['prev','next','skip','resume','start','again','add'])$(id).disabled=busy||!!rec||!x&&['prev','next','skip','resume','start','again'].includes(id);$('stop').disabled=!rec;library()}
function library(){let el=$('library');el.replaceChildren();let q=$('filter').value.toLowerCase();list.forEach((x,i)=>{if(!x.text.toLowerCase().includes(q))return;let row=document.createElement('div');row.className='item';let s=document.createElement('span');s.textContent=(done.has(x.id)?'✅ ':'○ ')+x.text;let b=document.createElement('button');b.textContent='Open';b.disabled=busy||!!rec;b.onclick=()=>{idx=i;clip=null;render();msg('Sound selected')};row.append(s,b);el.append(row)})}
function go(i){if(busy||rec)return;idx=Math.max(0,Math.min(list.length-1,i));clip=null;$('count').textContent=String(duration());render();msg('Ready to record.')}
function stopVisual(){clearInterval(tick);clearTimeout(timer);cancelAnimationFrame(anim);$('count').textContent=String(duration())}
function cleanup(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}if(ctx){ctx.close().catch(()=>{});ctx=null}}
function wave(analyser){let c=$('wave'),g=c.getContext('2d'),a=new Uint8Array(analyser.fftSize);function draw(){analyser.getByteTimeDomainData(a);g.clearRect(0,0,c.width,c.height);g.strokeStyle='#008bc8';g.lineWidth=3;g.beginPath();for(let i=0;i<a.length;i++){let x=i*c.width/a.length,y=a[i]*c.height/256;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();anim=requestAnimationFrame(draw)}draw()}
async function start(){if(busy||rec||!current())return;busy=true;render();clip=null;if(playing){playing.pause();playing=null}let x=current();try{
if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Microphone recording needs HTTPS and a supported browser.');
stream=await navigator.mediaDevices.getUserMedia({audio:true});let chunks=[];let mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));let r=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);rec=r;let auto=false;
r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
r.onerror=()=>{msg('Recording error. Please try again.');if(r.state!=='inactive')r.stop()};
r.onstop=async()=>{stopVisual();cleanup();rec=null;busy=true;let b=new Blob(chunks,{type:r.mimeType||'audio/webm'});try{if(!b.size)throw Error('Empty recording');clip=b;if(auto){await S.save(x.id,b);done.add(x.id);clip=null;if(idx<list.length-1){idx++;msg('⭐ Saved! Next sound.')}else msg('⭐ Saved! End of current list.')}else msg('Stopped early. Play or save this recording.')}catch(e){msg('Could not save: '+e.message)}busy=false;render()};
r.start();busy=false;render();msg('Recording now for '+duration()+' seconds…');let began=performance.now();$('count').textContent=String(duration());tick=setInterval(()=>{$('count').textContent=Math.max(1,duration()-Math.floor((performance.now()-began)/1000))},80);
try{ctx=new AudioContext();let an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(stream).connect(an);wave(an)}catch{}
timer=setTimeout(()=>{if(r.state==='recording'){auto=true;r.stop()}},duration()*1000);
}catch(e){cleanup();rec=null;busy=false;msg('Microphone unavailable: '+e.message);render()}}
$('start').onclick=start;$('again').onclick=start;$('stop').onclick=()=>{if(rec&&rec.state==='recording')rec.stop()};
$('play').onclick=async()=>{try{let b=clip||await S.read(current().id);if(!b){msg('No recording yet.');return}if(playing)playing.pause();let url=URL.createObjectURL(b),a=new Audio(url);playing=a;a.onended=()=>URL.revokeObjectURL(url);await a.play()}catch(e){msg('Playback failed: '+e.message)}};
$('save').onclick=async()=>{if(!clip||!current())return;try{await S.save(current().id,clip);done.add(current().id);clip=null;msg('Saved.');render()}catch(e){msg('Save failed: '+e.message)}};
$('del').onclick=async()=>{if(!current()||!confirm('Delete this recording?'))return;try{await S.remove(current().id);done.delete(current().id);clip=null;msg('Recording deleted.');render()}catch(e){msg('Delete failed: '+e.message)}};
$('prev').onclick=()=>go(idx-1);$('next').onclick=$('skip').onclick=()=>go(idx+1);$('resume').onclick=()=>{let i=list.findIndex(x=>!done.has(x.id));go(i<0?0:i)};$('show').onclick=()=>{$('libpanel').hidden=!$('libpanel').hidden;library()};$('filter').oninput=library;
$('add').onclick=async()=>{for(let t of $('extra').value.split('\n'))S.add(t,$('language').value,'Manual');$('extra').value='';await refresh();msg('Sounds added.')};
await refresh();
let songIndex=list.findIndex(x=>x.text==='ABC Alphabet Song');if(songIndex>=0){go(songIndex);msg('ABC Alphabet Song: 20 seconds. Press Start Recording.');}
})();