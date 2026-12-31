// Touch-control test in real Chromium: electron --no-sandbox controls.js <assets dir> <out.png>
const {app,BrowserWindow}=require('electron'),fs=require('fs'),[dir,out]=process.argv.slice(-2);
for(const s of['use-angle=swiftshader','enable-unsafe-swiftshader','ignore-gpu-blocklist','allow-file-access-from-files']){const[a,b]=s.split('=');app.commandLine.appendSwitch(a,b)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fail=0;const ok=(c,n)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fail++};
app.whenReady().then(async()=>{const w=new BrowserWindow({width:800,height:360,useContentSize:true,webPreferences:{webSecurity:false,backgroundThrottling:false}});await w.loadFile(dir+'/index.html');const js=c=>w.webContents.executeJavaScript(c);
 await js(`localStorage.clear();q=1;setGfx();$('mn').style.display='none';dress(body,'matt_l');playing=true;me.x=50;me.z=-190;me.a=0;window.ev=(id,t,x,y)=>$(id)['on'+t]({pointerId:1,clientX:x||0,clientY:y||0});0`);await sleep(9000);
 const speed=async()=>{await sleep(6000);const v=await js('me.v');await js('me.x=50;me.z=-190;me.a=0');return v};
 await js('jy=-.6');const walk=await speed();await js('jy=-1');const run=await speed();await js(`ev('sprint','pointerdown')`);const sp=await speed();await js(`ev('sprint','pointerup');ev('crouch','pointerdown')`);const cr=await speed();
 ok(walk>1&&walk<run&&run<sp&&cr<walk+.1,'walk<run<sprint, crouch slowest: '+[walk,run,sp,cr].map(x=>x.toFixed(1)));ok(await js('body.m.position.y<-.5'),'crouch pose lowers the body');await js(`ev('crouch','pointerdown');jy=0`);
 await js(`ev('jump','pointerdown')`);await sleep(150);ok(await js('me.y>0||me.vy>0'),'jump');
 await sleep(2000);await js(`ev('aim','pointerdown')`);await sleep(4000);ok(await js('C.fov===44&&$("cross").style.display==="block"'),'aim zooms with crosshair');fs.writeFileSync(out,(await w.webContents.capturePage()).toPNG());await js(`ev('aim','pointerdown')`);
 const a0=await js('me.a');await js(`R.domElement.onpointerdown({pointerId:2,clientX:400});R.domElement.onpointermove({pointerId:2,clientX:500});R.domElement.onpointerup({});0`);ok(await js('me.a')<a0,'swipe turns the player');
 for(let i=0;i<60&&await js('me.y>0||me.vy>0');i++)await sleep(250);console.log('y before edit',await js('[me.y,me.vy]'));await js(`$('ledit').onclick();0`);const b=await js(`(()=>{const r=$('jump').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);
 for(const[t,x,y]of[['mouseDown',...b],['mouseMove',400,200],['mouseUp',400,200]]){w.webContents.sendInputEvent({type:t,x:Math.round(x),y:Math.round(y),button:'left',clickCount:1,modifiers:t==='mouseMove'?['leftbuttondown']:[]});await sleep(300)}
 ok(await js(`(()=>{const l=JSON.parse(localStorage.layout||'{}').L||{};return !!l.jump&&Math.abs(l.jump[0]-.5)<.05})()`),'drag moves a button and saves it');const yy=await js('[me.y,me.vy]');console.log('y',yy);ok(yy[0]===0&&yy[1]<=0,'editing does not trigger the action');
 await js(`$('lk').onclick;0`);console.log(fail?'CONTROLS TEST FAILED':'ALL CONTROL TESTS PASSED');app.exit(fail)});
