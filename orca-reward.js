(function(){
let last=0;
window.orcaCelebrate=function(){
if(Date.now()-last<800)return;last=Date.now();
let d=document.getElementById('orca-reward-v2');
if(!d){d=document.createElement('dialog');d.id='orca-reward-v2';d.setAttribute('aria-label','Orca reward');
d.innerHTML=`<style>
#orca-reward-v2{border:4px solid #b8f4ff;border-radius:28px;padding:0;width:min(92vw,430px);max-height:90vh;overflow:auto;text-align:center;background:#0079c5;color:white;box-shadow:0 10px 35px #002b6b88;font-family:system-ui,sans-serif}
#orca-reward-v2::backdrop{background:#002b54aa}
#orca-reward-v2 .scene2{height:220px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 20%,#e5fbff 0%,transparent 35%),linear-gradient(#55d8ff 0%,#08a7ed 62%,#0067b9 63%)}
#orca-reward-v2 .rainbow{position:absolute;width:78%;height:150px;left:11%;top:18px;border-radius:50% 50% 0 0;border:13px solid #ff5769;border-bottom:0;box-shadow:inset 0 9px #ffac28,inset 0 18px #ffe34a,inset 0 27px #48dc84,inset 0 36px #44baff}
#orca-reward-v2 .mascot2{position:absolute;width:68%;height:185px;left:16%;top:26px;filter:drop-shadow(0 5px 4px #00396966);animation:orcaLeap 1.1s ease-in-out 2}
#orca-reward-v2 .star2{position:absolute;font-size:29px;animation:orcaTwinkle 1s ease-in-out infinite alternate}
#orca-reward-v2 .wave2{position:absolute;bottom:-12px;left:-5%;width:110%;height:35px;border-radius:50%;background:#32d5ff;border-top:5px solid #b1f3ff}
#orca-reward-v2 h2{margin:12px 10px 4px;color:#ffe65b;font-size:32px;text-shadow:0 3px #9a4d00}
#orca-reward-v2 p{margin:5px 12px 12px;font-weight:700}
#orca-reward-v2 button{border:2px solid #b9ff83;border-radius:18px;background:linear-gradient(#73e52c,#20a20a);box-shadow:0 4px #127409;color:white;font:700 18px system-ui;padding:10px 30px;margin:0 0 16px;cursor:pointer}
@keyframes orcaLeap{0%,100%{transform:translateY(14px) rotate(0)}50%{transform:translateY(-20px) rotate(-7deg)}}
@keyframes orcaTwinkle{to{transform:scale(1.2) rotate(10deg)}}
@media(prefers-reduced-motion:reduce){#orca-reward-v2 .mascot2,#orca-reward-v2 .star2{animation:none}}
</style><div class="scene2"><div class="rainbow"></div><span class="star2" style="left:5%;top:28%">⭐</span><span class="star2" style="right:5%;top:40%">⭐</span><img class="mascot2" alt="Smiling baby orca" src="${new URL('/ai-games/orca-mascot-reward.svg',location.origin).href}"><div class="wave2"></div></div><h2>Good job!</h2><p>Great learning! ⭐</p><button type="button">Continue</button>`;
document.body.append(d);d.querySelector('button').onclick=()=>d.close();}
if(!d.open){d.showModal();if(window.OrcaStudio){const S=window.OrcaStudio;S.read(S.key('Good job!','en')).then(b=>{if(b&&d.open){const url=URL.createObjectURL(b),a=new Audio(url);a.onended=()=>URL.revokeObjectURL(url);a.play().catch(()=>URL.revokeObjectURL(url));}}).catch(()=>{});}}
};
})();