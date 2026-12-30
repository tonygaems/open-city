const fs=require('fs'),vm=require('vm'),WS=require('ws');process.env.PORT='0';process.env.DB_FILE='/tmp/u'+Date.now()+'.db';process.env.LOG_FILE='/tmp/u.log';process.env.OWNER_KEY='owner-key-123456';
const s=require('./server'),A=__dirname+'/../assets/';
s.wss.on('listening',async()=>{const ctx2=new Proxy({},{get:()=>()=>{},set:()=>true});const els={},made=[];
 const el=()=>({style:{},dataset:{},value:'',focus(){},prepend(){},getContext:()=>ctx2,appendChild(){},getBoundingClientRect:()=>({left:0,top:0})});
 const g={console,setTimeout,clearTimeout,setInterval,clearInterval,WebSocket:WS,alert(){},innerWidth:800,innerHeight:400,devicePixelRatio:2,localStorage:{},requestAnimationFrame(){},addEventListener(){},Peer:function(){},
  document:{getElementById:i=>els[i]||(els[i]=el()),createElement:()=>{const e=el();made.push(e);return e},body:el(),head:el()}};
 g.window=g;g.self=g;vm.createContext(g);const run=f=>vm.runInContext(f,g);run(fs.readFileSync(A+'three.min.js','utf8'));g.THREE.WebGLRenderer=function(){return{shadowMap:{},setPixelRatio(){},setSize(){},render(){},domElement:{}}};g.THREE.GLTFLoader=function(){return{load(){}}};
 run(fs.readFileSync(A+'index.html','utf8').split('<script>')[1].split('</script>')[0]);run(fs.readFileSync(A+'online.js','utf8'));run(fs.readFileSync(A+'admin.js','utf8'));
 const ol=made.find(e=>e.id==='ol'),panel=made.find(e=>e.onchange),O=made.find(e=>String(e.textContent).includes('إدارة')),srv=made.find(e=>e.onclick&&String(e.textContent).includes('سيرفر'));
 const wait=()=>new Promise(r=>setTimeout(r,300)),set=o=>{for(const k in o)g.document.getElementById(k).value=o[k]},o=k=>ol.onclick({target:{dataset:{o:k}}}),x=async k=>{panel.onclick({target:{dataset:{x:k}}});await wait()};
 set({url:'ws://127.0.0.1:'+s.wss.address().port,usr:'boss',pw:'password1',code:'',fn:'Boss',ln:'Man',skin:'#ffffff',hair:'#ffffff',cloth:'#ffffff'});srv.onclick();o('register');await wait();o('make');await wait();o('play');await wait();
 O.onclick();set({key:'owner-key-123456'});await x('claim');await x('tab:players');const id=run('1');set({amt:'100',why:'',usr:'',job:'police'});await x('money:'+id);await x('job:'+id);await x('spawn:'+id);await x('tab:world');await x('rain:1');set({hr:'21'});await x('time');
 const ok=run('me.cash===600&&rain===true&&hour>=21&&hour<22&&cars.length===6');await x('tab:vehicles');const listed=panel.innerHTML.includes('#1');await x('delveh:1');
 const good=ok&&listed&&run('cars.length===5');console.log(good?'DASHBOARD UI TEST PASSED':'DASHBOARD UI TEST FAILED '+run('[me.cash,rain,hour,cars.length]'));process.exit(good?0:1)});
