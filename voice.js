(()=>{let mic=null,myId=0,ice=[],peers=new Map(),info=[],users=[],ch='',call=0,mode='ptt',target='near',held=false,muted=false,vol=1,sent='';const off=new Set();
const e=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const mk=(tag,css,txt)=>{const x=document.createElement(tag);x.style.cssText=css;if(txt)x.textContent=txt;document.body.appendChild(x);return x};
const talk=mk('button','display:none;position:fixed;z-index:14;right:14px;top:45%;width:58px;height:58px;border-radius:50%;font-size:24px;touch-action:none','🎙️');talk.id='vtalk';
const gear=mk('button','display:none;position:fixed;z-index:14;right:80px;top:47%','🔊');
const P=mk('div','display:none;position:fixed;z-index:24;top:8px;bottom:8px;left:50%;transform:translateX(-50%);width:320px;overflow:auto;background:#05070ff2;border-radius:14px;padding:10px;direction:rtl;text-align:center;font-size:13px');
const out=o=>OC.out(o),b=(a,t)=>`<button data-v="${a}">${t}</button>`;
const talking=()=>!muted&&(mode==='open'||held);
function apply(){const on=talking();if((on?target:'')!==sent){sent=on?target:'';out({t:'vtalk',to:sent})}
 talk.style.background=muted?'#7f1d1d':on?'#16a34a':'#000a';
 for(const[id,p]of peers){const i=info.find(x=>x.id===id);p.track.enabled=on&&!!i&&i.via.includes(target);
  let g=0;if(i&&!off.has(id)){if(i.via.includes('call')&&i.talk==='call'||i.via.includes('radio')&&i.talk==='radio')g=1;else if(i.talk==='near'){const f=friends.get(id);if(f&&f.t){const d=Math.hypot(f.t.x-me.x,f.t.z-me.z);g=Math.max(0,Math.min(1,(30-d)/25))}}}
  p.gain=g*vol;p.audio.volume=Math.min(1,p.gain)}}
function close(id){const p=peers.get(id);if(p){p.pc.close();p.track.stop();p.audio.srcObject=null;peers.delete(id)}}
function open(id){let p=peers.get(id);if(p)return p;const pc=new RTCPeerConnection({iceServers:ice}),track=mic.getAudioTracks()[0].clone(),audio=new Audio();audio.autoplay=true;audio.volume=0;track.enabled=false;
 p={pc,track,audio,gain:0,wait:[]};peers.set(id,p);pc.addTrack(track,new MediaStream([track]));
 pc.ontrack=ev=>{audio.srcObject=ev.streams[0];audio.play().catch(()=>{})};
 pc.onicecandidate=ev=>ev.candidate&&out({t:'vsig',to:id,data:{c:ev.candidate}});
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'){close(id);setTimeout(sync,2000)}};
 if(myId<id)pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>out({t:'vsig',to:id,data:{d:pc.localDescription}}));return p}
function sync(){if(!mic)return;for(const id of peers.keys())if(!info.some(x=>x.id===id))close(id);for(const x of info)open(x.id);apply();draw()}
async function signal(m){if(!mic)return;const p=open(m.from),pc=p.pc,d=m.data;try{
  if(d.d){await pc.setRemoteDescription(d.d);for(const c of p.wait.splice(0))await pc.addIceCandidate(c);if(d.d.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());out({t:'vsig',to:m.from,data:{d:pc.localDescription}})}}
  else if(d.c){pc.remoteDescription?await pc.addIceCandidate(d.c):p.wait.push(d.c)}}catch(x){close(m.from)}}
async function start(){if(mic)return;try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(x){return toast('ما گدرت أفتح المايك، وافق على الإذن')}out({t:'von'})}
function stop(){for(const id of[...peers.keys()])close(id);if(mic)mic.getTracks().forEach(t=>t.stop());mic=null;info=[];users=[];call=0;ch='';sent='';held=false;P.style.display='none'}
function draw(){if(P.style.display!=='block'||document.activeElement&&document.activeElement.id==='vg')return;
 P.innerHTML=b('close','✖️')+b('mode',mode==='ptt'?'وضع: اضغط وتحچي':'وضع: مايك مفتوح')+b('mute',muted?'🔇 المايك مكتوم':'🎙️ المايك شغال')+`<br>الصوت <input id="vv" type="range" min="0" max="100" value="${vol*100}">`+
 '<p>أحچي على: '+['near:القريبين','radio:اللاسلكي','call:المكالمة'].map(s=>{const[k,t]=s.split(':');return b('to:'+k,(target===k?'✔ ':'')+t)}).join('')+'</p>'+
 `<p>القناة: ${e(ch||'بدون')}<br>${b('ch:','بدون')+b('ch:police','شرطة')+b('ch:ems','إسعاف')}<br><input id="vg" placeholder="اسم الگروب أو العصابة" maxlength="20">${b('group','دخول')}</p>`+
 (call?b('hang','📵 إنهاء المكالمة'):'')+users.filter(u=>u.id!==myId).map(u=>`<p>${e(u.name)} ${u.voice?b('call:'+u.id,'📞')+b('off:'+u.id,off.has(u.id)?'🔇':'🔈'):'(صوته مطفي)'}</p>`).join('')+b('quit','إطفاء الصوت')}
P.onclick=ev=>{const v=ev.target.dataset.v;if(!v)return;const i=v.indexOf(':'),a=i<0?v:v.slice(0,i),x=i<0?'':v.slice(i+1);
 if(a==='close')P.style.display='none';if(a==='mode')mode=mode==='ptt'?'open':'ptt';if(a==='mute')muted=!muted;if(a==='to')target=x;if(a==='ch'){out({t:'vch',ch:x});target=x?'radio':'near'}
 if(a==='group'){const n=document.getElementById('vg').value.trim();if(n){out({t:'vch',ch:'g:'+n});target='radio'}}
 if(a==='call')out({t:'call',to:+x});if(a==='hang')out({t:'hangup'});if(a==='off')off.has(+x)?off.delete(+x):off.add(+x);if(a==='quit'){out({t:'voff'});stop()}apply();draw()};
P.oninput=ev=>{if(ev.target.id==='vv'){vol=ev.target.value/100;apply()}};
talk.onpointerdown=ev=>{if(ev.preventDefault)ev.preventDefault();if(!mic)return start();held=true;apply()};
talk.onpointerup=talk.onpointercancel=talk.onpointerleave=()=>{held=false;if(mic)apply()};
gear.onclick=()=>{if(!mic)return start();P.style.display='block';draw()};
window.OCV=m=>{
 if(m.t==='state'){talk.style.display=gear.style.display='block';return false}
 if(m.t==='vready'){myId=m.id;ice=m.ice;return true}
 if(m.t==='vpeers'){info=m.peers;users=m.users;ch=m.ch;call=m.call;sync();return true}
 if(m.t==='vsig'){signal(m);return true}
 if(m.t==='vring'){const yes=confirm('📞 مكالمة من '+m.name);out({t:'answer',yes});if(yes)target='call';return true}
 if(m.t==='vend'){call=0;if(target==='call')target='near';toast('انتهت المكالمة');apply();draw();return true}
 if(m.t==='kicked'||m.t==='logout'){stop();talk.style.display=gear.style.display='none'}
 return false};
setInterval(()=>{if(window.OC&&!OC.up()){stop();talk.style.display=gear.style.display='none'}else if(mic)apply()},200);
window.VOICE={peers,state:()=>({ch,call,users:users.length}),set:(k,v)=>{if(k==='mode')mode=v;if(k==='muted')muted=v;if(k==='to')target=v;apply()}};
})();
