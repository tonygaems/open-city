const {app,BrowserWindow}=require('electron'),fs=require('fs');const [dir,out,setup]=process.argv.slice(-3);
app.commandLine.appendSwitch('use-angle','swiftshader');app.commandLine.appendSwitch('enable-unsafe-swiftshader');app.commandLine.appendSwitch('ignore-gpu-blocklist');app.commandLine.appendSwitch('allow-file-access-from-files');
app.whenReady().then(async()=>{const w=new BrowserWindow({width:800,height:400,useContentSize:true,show:true,webPreferences:{webSecurity:false,backgroundThrottling:false}});const logs=[];w.webContents.on('console-message',(e,l,m)=>{if(l>=2)logs.push(m.slice(0,200))});
 await w.loadFile(dir+'/index.html');const js=c=>w.webContents.executeJavaScript(c);
 await js(`$('mn').style.display='none';dress(body,'freya');playing=true;me.x=6;me.z=-20;me.a=0;${setup||''};0`);await new Promise(r=>setTimeout(r,25000));
 fs.writeFileSync(out,(await w.webContents.capturePage()).toPNG());
 console.log(await js(`(()=>{const c=R.getContext();return JSON.stringify({webgl2:R.capabilities.isWebGL2,env:!!S.environment,hour:hour.toFixed(1),model:!!body.m})})()`));console.log(logs.slice(0,5).join('\n'));app.quit()})
