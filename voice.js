// Two real Chromium clients + real server: verifies audio actually flows. Usage: electron --no-sandbox voice.js <project dir>
const {app,BrowserWindow}=require('electron'),path=require('path'),root=process.argv.slice(-1)[0];
app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.commandLine.appendSwitch('use-fake-ui-for-media-stream');app.commandLine.appendSwitch('allow-file-access-from-files');app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');app.disableHardwareAcceleration();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fail=0;const ok=(c,n)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fail++};
app.whenReady().then(async()=>{const port=process.env.PORT;
 const make=async(user)=>{const w=new BrowserWindow({show:false,webPreferences:{webSecurity:false,backgroundThrottling:false,partition:user}});await w.loadURL('file://'+path.join(root,'assets/launcher.html'));
  const js=c=>w.webContents.executeJavaScript(c,true);
  await js(`document.open();document.write('<div id=mn></div><button id=mb></button><div id=st></div>');document.close();
   window.friends=new Map();window.me={x:0,z:0,v:0,y:0,a:0};window.toast=()=>{};window.confirm=()=>true;window.T=[];
   window.ws=new WebSocket('ws://127.0.0.1:${port}');window.OC={up:()=>ws.readyState<2,out:o=>ws.readyState===1&&ws.send(JSON.stringify(o))};
   const s=document.createElement('script');s.src='file://${path.join(root,'assets/voice.js')}';document.body.appendChild(s);
   ws.onmessage=e=>{const m=JSON.parse(e.data);T.push(m.t);if(m.t==='state'){window.me.x=m.c.x;window.cid=m.c.id}if(m.t==='pos')friends.set(m.id,{t:m});window.OCV&&OCV(m)};0`);
  await sleep(600);const out=o=>js(`OC.out(${JSON.stringify(o)})`);await out({t:'register',user,pass:'password1'});await sleep(400);await out({t:'create',slot:0,first:'Voice',last:'Test',gender:'male'});await sleep(200);await out({t:'select',slot:0});await sleep(400);
  await js(`document.getElementById('vtalk').onpointerdown({});0`);await sleep(800);return{js,out,id:await js('cid')}};
 // decoded sound level of what this client receives (WebAudio analyser, not packet counters)
 const bytes=c=>c.js(`(async()=>{let b=0,peak=0;const ps=[...VOICE.peers.values()];for(const p of ps)for(const r of (await p.pc.getStats()).values())if(r.type==='inbound-rtp')b+=r.bytesReceived;
  if(ps[0]&&ps[0].audio.srcObject){const ac=new AudioContext();await ac.resume();const an=ac.createAnalyser();ac.createMediaStreamSource(ps[0].audio.srcObject).connect(an);const d=new Float32Array(an.fftSize);for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,50));an.getFloatTimeDomainData(d);for(const x of d)peak=Math.max(peak,Math.abs(x))}ac.close()}
  return{b,e:peak,n:ps.length,v:ps.map(p=>p.gain)[0]||0}})()`);
 const A=await make('alice'),B=await make('bobby');await A.js(`document.getElementById('vtalk').onpointerup();0`);
 await A.js(`VOICE.set('mode','open')`);await B.js(`VOICE.set('mode','open')`);await sleep(3000);
 let a=await bytes(A),b=await bytes(B);ok(a.n===1&&b.n===1,'nearby players connected over WebRTC');ok(a.b>1000&&b.b>1000&&a.e>0.02&&b.e>0.02,'audio flows both ways '+a.b+'/'+b.b+' bytes, level '+b.e.toFixed(3));ok(b.v>0.9,'full volume when close');
 await B.js('me.x+=20');await sleep(600);b=await bytes(B);ok(b.v>0.2&&b.v<0.6,'volume falls with distance '+b.v.toFixed(2));
 await B.js('me.x-=20');await A.js(`VOICE.set('muted',true)`);await sleep(600);await sleep(1000);const m2=await bytes(B);ok(m2.e<0.005&&m2.v===0,'mute stops the audio');await A.js(`VOICE.set('muted',false)`);
 let x=6;const walk=async to=>{while(Math.abs(to-x)>0){x+=Math.sign(to-x)*Math.min(8,Math.abs(to-x));await A.out({t:'pos',x,y:0,z:2,a:0});await sleep(120)}await sleep(900)};
 await walk(150);ok((await bytes(A)).n===0&&(await bytes(B)).n===0,'far players are disconnected');
 await A.out({t:'vch',ch:'police'});await sleep(400);ok((await A.js('T.includes("error")')),'civilian refused from police channel');
 await A.out({t:'vch',ch:'g:wolves'});await B.out({t:'vch',ch:'g:wolves'});await A.js(`VOICE.set('to','radio')`);await B.js(`VOICE.set('to','radio')`);await sleep(3000);b=await bytes(B);ok(b.n===1&&b.b>1000&&b.v===1,'group channel works at any distance');
 await A.out({t:'vch',ch:''});await B.out({t:'vch',ch:''});await sleep(800);await A.out({t:'call',to:B.id});await sleep(600);await A.js(`VOICE.set('to','call')`);await B.js(`VOICE.set('to','call')`);await sleep(3000);b=await bytes(B);ok(b.n===1&&b.b>1000&&b.v===1,'private call carries audio');
 await A.out({t:'hangup'});await sleep(900);ok((await bytes(B)).n===0,'hang up ends the call');
 console.log(fail?'VOICE TEST FAILED':'ALL VOICE TESTS PASSED');app.exit(fail)});
