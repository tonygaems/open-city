const fs=require('fs'),vm=require('vm'),WS=require('ws');process.env.PORT='0';process.env.DB_FILE='/tmp/c'+Date.now()+'.db';process.env.LOG_FILE='/tmp/c.log';
const s=require('./server'),A=__dirname+'/../assets/';
s.wss.on('listening',async()=>{const ctx2=new Proxy({},{get:()=>()=>{},set:()=>true});const els={},made=[];
 const el=()=>({style:{},dataset:{},value:'',focus(){},prepend(){},getContext:()=>ctx2,appendChild(){},getBoundingClientRect:()=>({left:0,top:0})});
 const g={console,setTimeout,clearInterval,setInterval:(f,t)=>setInterval(f,t),clearTimeout,WebSocket:WS,alert:m=>console.log('alert',m.slice(0,20)),innerWidth:800,innerHeight:400,devicePixelRatio:2,localStorage:{},requestAnimationFrame(){},addEventListener(){},Peer:function(){},
  document:{getElementById:i=>els[i]||(els[i]=el()),createElement:()=>{const e=el();made.push(e);return e},body:el(),head:el()}};
 g.window=g;g.self=g;vm.createContext(g);vm.runInContext(fs.readFileSync(A+'three.min.js','utf8'),g);g.THREE.WebGLRenderer=function(){return{shadowMap:{},setPixelRatio(){},setSize(){},render(){},domElement:{}}};g.THREE.GLTFLoader=function(){return{load(){}}};
 vm.runInContext(fs.readFileSync(A+'index.html','utf8').split('<script>')[1].split('</script>')[0],g);vm.runInContext(fs.readFileSync(A+'online.js','utf8'),g);
 const panel=made.find(e=>e.id==='ol'),btn=made.find(e=>e.onclick&&e!==panel),click=o=>panel.onclick({target:{dataset:{o}}}),wait=()=>new Promise(r=>setTimeout(r,500));
 const set=o=>{for(const k in o)g.document.getElementById(k).value=o[k]};set({url:'ws://127.0.0.1:'+s.wss.address().port,usr:'tony',pw:'password1',code:''});
 btn.onclick();click('register');await wait();set({fn:'Tony',ln:'Game',skin:'#ffffff',hair:'#ffffff',cloth:'#ffffff'});click('make');await wait();click('play');await wait();
 const run=c=>vm.runInContext(c,g);console.log('status',els.st.textContent,'cash',run('me.cash'));run('act.dep()');await wait();console.log('after deposit',run('me.cash+"/"+me.bank'));
 const ok=run('me.cash===400&&me.bank===1100');console.log(ok?'CLIENT TEST PASSED':'CLIENT TEST FAILED');process.exit(ok?0:1)});
