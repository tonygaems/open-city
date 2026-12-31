const {WebSocketServer}=require('ws'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
try{process.loadEnvFile(path.join(__dirname,'.env'))}catch{}
const PORT=+(process.env.PORT??8080),DB=process.env.DB_FILE||path.join(__dirname,'data.db'),LOG=process.env.LOG_FILE||path.join(__dirname,'server.log'),MAX=+(process.env.MAX_PLAYERS||32);
const db=require('./db')(DB),q=s=>db.prepare(s);
const log=(e,d={})=>fs.appendFileSync(LOG,JSON.stringify({time:new Date().toISOString(),e,...d})+'\n');
const scrypt=(p,salt=crypto.randomBytes(16).toString('hex'))=>salt+':'+crypto.scryptSync(p,salt,32).toString('hex');
const check=(p,h)=>crypto.timingSafeEqual(Buffer.from(scrypt(p,h.split(':')[0])),Buffer.from(h));
const PAY={delivery:300,taxi:500,mechanic:900},PRICE={water:10,food:20,medkit:150};
const online=new Map(),fails=new Map();
const list=aid=>[0,1,2,3].map(s=>{const c=q('SELECT * FROM characters WHERE account_id=? AND slot=?').get(aid,s);return c?view(c):null});
const view=c=>({...c,account_id:undefined,look:JSON.parse(c.look),inventory:JSON.parse(c.inventory),vehicles:JSON.parse(c.vehicles),properties:JSON.parse(c.properties),stats:JSON.parse(c.stats),level:1+Math.floor(c.xp/100)});
function save(p){const c=p.c;if(c)q('UPDATE characters SET cash=?,bank=?,job=?,xp=?,hp=?,x=?,z=?,a=?,inventory=?,stats=? WHERE id=?').run(c.cash,c.bank,c.job,c.xp,c.hp,c.x,c.z,c.a,JSON.stringify(c.inventory),JSON.stringify(c.stats),c.id)}
const wss=new WebSocketServer({port:PORT,maxPayload:400000});
const send=(ws,o)=>ws.readyState===1&&ws.send(JSON.stringify(o));
const others=(p,o)=>{for(const x of online.values())if(x!==p)send(x.ws,o)};
function exit(p){if(!p.c)return;voice.leave(p);save(p);online.delete(p.c.id);others(p,{t:'pos',gone:p.c.id});log('leave',{char:p.c.id});p.c=null}
const state=p=>send(p.ws,{t:'state',c:p.c});
const name=v=>typeof v==='string'&&/^[\p{L}]{2,16}$/u.test(v);
const color=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'#ffffff';
const H={
 register(p,m){if(!/^[a-zA-Z0-9_]{3,20}$/.test(m.user)||typeof m.pass!=='string'||m.pass.length<8||m.pass.length>64)return 'اسم 3-20 حرف انكليزي، وكلمة سر 8 أو أكثر';
  if(q('SELECT 1 FROM accounts WHERE username=?').get(m.user.toLowerCase()))return 'الاسم مستخدم';
  const code=crypto.randomBytes(6).toString('hex');const r=q('INSERT INTO accounts(username,pass,recovery,created) VALUES(?,?,?,?)').run(m.user.toLowerCase(),scrypt(m.pass),scrypt(code),Date.now());
  p.aid=Number(r.lastInsertRowid);p.role='player';log('register',{aid:p.aid});send(p.ws,{t:'auth',chars:list(p.aid),recovery:code})},
 login(p,m){const k=p.ip,f=fails.get(k)||{n:0,t:0};if(f.n>=5&&Date.now()-f.t<60000)return 'محاولات كثيرة، انتظر دقيقة';
  const a=q('SELECT * FROM accounts WHERE username=?').get(String(m.user).toLowerCase());
  if(!a||!check(String(m.pass).slice(0,64),a.pass)){fails.set(k,{n:f.n+1,t:Date.now()});log('login_fail',{ip:k});return 'الاسم أو كلمة السر غلط'}
  if([...online.values()].some(x=>x.aid===a.id&&x!==p))return 'الحساب داخل من جهاز ثاني';
  if(q('SELECT 1 FROM bans WHERE account_id=?').get(a.id))return 'هذا الحساب محظور';fails.delete(k);p.aid=a.id;p.role=a.role;log('login',{aid:a.id});send(p.ws,{t:'auth',chars:list(a.id),role:a.role})},
 recover(p,m){const a=q('SELECT * FROM accounts WHERE username=?').get(String(m.user).toLowerCase());
  if(!a||!check(String(m.code),a.recovery)||typeof m.pass!=='string'||m.pass.length<8)return 'رمز الاسترجاع غلط أو كلمة السر قصيرة';
  q('UPDATE accounts SET pass=? WHERE id=?').run(scrypt(m.pass.slice(0,64)),a.id);log('recover',{aid:a.id});send(p.ws,{t:'ok',msg:'تغيرت كلمة السر'})},
 logout(p){exit(p);p.aid=null;p.role=null;send(p.ws,{t:'logout'})},
 create(p,m){const l=m.look||{};if(!Number.isInteger(m.slot)||m.slot<0||m.slot>3||!name(m.first)||!name(m.last)||!['male','female'].includes(m.gender))return 'بيانات الشخصية غلط';
  if(q('SELECT 1 FROM characters WHERE account_id=? AND slot=?').get(p.aid,m.slot))return 'الخانة مشغولة';
  q('INSERT INTO characters(account_id,slot,first,last,gender,look) VALUES(?,?,?,?,?,?)').run(p.aid,m.slot,m.first,m.last,m.gender,JSON.stringify({skin:color(l.skin),hair:color(l.hair),cloth:color(l.cloth)}));send(p.ws,{t:'chars',chars:list(p.aid)})},
 delete(p,m){const c=q('SELECT * FROM characters WHERE account_id=? AND slot=?').get(p.aid,m.slot);if(!c||m.confirm!==c.first)return 'اكتب اسم الشخصية للتأكيد';
  if(p.c&&p.c.id===c.id)return 'اطلع من الشخصية أول';q('DELETE FROM characters WHERE id=?').run(c.id);log('delete',{char:c.id});send(p.ws,{t:'chars',chars:list(p.aid)})},
 select(p,m){const c=q('SELECT * FROM characters WHERE account_id=? AND slot=?').get(p.aid,m.slot);if(!c)return 'ماكو شخصية';
  exit(p);if(online.size>=MAX)return 'السيرفر ممتلئ';p.c=view(c);p.last=Date.now();p.job=null;online.set(c.id,p);log('join',{char:c.id});state(p);admin.hello(p);
  for(const x of online.values())if(x!==p)send(p.ws,pos(x))},
 pos(p,m){if(!p.c||![m.x,m.z,m.a,m.y].every(Number.isFinite))return;const c=p.c,now=Date.now(),dt=Math.min((now-p.last)/1000,1);
  if(Math.hypot(m.x-c.x,m.z-c.z)>100*dt+4||Math.abs(m.x)>330||Math.abs(m.z)>330){log('cheat_move',{char:c.id});return send(p.ws,{t:'correct',x:c.x,z:c.z})}
  p.last=now;Object.assign(c,{x:m.x,z:m.z,a:m.a});p.y=m.y;p.d=!!m.d;p.m=!!m.m;others(p,pos(p));if(p.d)admin.drive(p,m);
  const j=p.job;if(j&&Math.hypot(c.x-j.x,c.z-j.z)<7&&now-j.start>j.min){p.job=null;c.cash+=PAY[c.job];c.xp+=25;c.stats.jobs++;c.level=1+Math.floor(c.xp/100);save(p);state(p);send(p.ws,{t:'ok',msg:'ربحت '+PAY[c.job]+'$'})}},
 job(p,m){if(!p.c||!Object.hasOwn(PAY,m.job))return 'وظيفة غلط';const x=crypto.randomInt(8)*50-200,z=crypto.randomInt(8)*50-200;
  p.c.job=m.job;p.job={x,z,start:Date.now(),min:Math.hypot(x-p.c.x,z-p.c.z)/90*1000};save(p);send(p.ws,{t:'target',x,z})},
 bank(p,m){const c=p.c,n=m.amount;if(!c||!Number.isInteger(n)||!n)return 'مبلغ غلط';if(n>0?c.cash<n:c.bank< -n)return 'الرصيد ما يكفي';c.cash-=n;c.bank+=n;save(p);state(p)},
 buy(p,m){const c=p.c;if(!c||!Object.hasOwn(PRICE,m.item))return 'غرض غلط';if(c.cash<PRICE[m.item])return 'الكاش ما يكفي';c.cash-=PRICE[m.item];c.inventory[m.item]=(c.inventory[m.item]||0)+1;save(p);state(p)},
};
function pos(p){return{t:'pos',id:p.c.id,x:p.c.x,y:p.y||0,z:p.c.z,a:p.c.a,d:!!p.d,m:!!p.m,ch:p.c.gender==='female'?'freya':'matt_l',name:p.c.first+' '+p.c.last}}
const admin=require('./admin')({db,q,log,H,online,send,exit,state,save,view,PAY,PRICE,LOG,clients:new Set()});
const voice=require('./voice')({H,online,send,log});
wss.on('connection',(ws,req)=>{const p={ws,ip:req.socket.remoteAddress,n:0,w:Date.now()};admin.ctx.clients.add(p);
 ws.on('message',raw=>{if(Date.now()-p.w>1000){p.w=Date.now();p.n=0}if(++p.n>(raw.includes('"vsig"')?200:40)||(raw.length>(raw.includes('"vsig"')?20000:4096)&&p.role!=='owner'))return;
  try{const m=JSON.parse(raw);if(!Object.hasOwn(H,m.t))return;if(!p.aid&&!['register','login','recover'].includes(m.t))return send(ws,{t:'error',msg:'سجل دخول أول'});
   const e=H[m.t](p,m);if(e)send(ws,{t:'error',msg:e})}catch(e){log('error',{msg:e.message})}});
 ws.on('close',()=>{admin.ctx.clients.delete(p);exit(p)});ws.on('error',()=>{})});
const timer=setInterval(()=>online.forEach(save),15000);
function stop(){clearInterval(timer);voice.stop();[...online.values()].forEach(exit);wss.clients.forEach(c=>c.terminate());wss.close();db.close()}
process.on('SIGINT',()=>{stop();process.exit()});process.on('SIGTERM',()=>{stop();process.exit()});
wss.on('listening',()=>console.log('Open City server on port '+wss.address().port));
module.exports={wss,stop};
