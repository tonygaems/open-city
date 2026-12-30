const crypto=require('node:crypto'),fs=require('node:fs'),zlib=require('node:zlib');
const RANK={player:0,mod:1,admin:2,owner:3},JOBS=['civilian','police','ambulance','mechanic','taxi','delivery','government'];
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function unzip(buf){const end=buf.lastIndexOf(Buffer.from([80,75,5,6]));if(end<0)throw Error('zip');let p=buf.readUInt32LE(end+16);const out={};
 for(let i=0,n=buf.readUInt16LE(end+10);i<n;i++){const method=buf.readUInt16LE(p+10),size=buf.readUInt32LE(p+20),nl=buf.readUInt16LE(p+28),local=buf.readUInt32LE(p+42),name=buf.toString('utf8',p+46,p+46+nl);
  const start=local+30+buf.readUInt16LE(local+26)+buf.readUInt16LE(local+28),raw=buf.subarray(start,start+size);
  if(name.endsWith('manifest.json'))out.manifest=(method===8?zlib.inflateRawSync(raw,{maxOutputLength:65536}):raw).toString();
  p+=46+nl+buf.readUInt16LE(p+30)+buf.readUInt16LE(p+32)}return out}
module.exports=ctx=>{const {q,log,H,online,send,exit,state,save,PAY,PRICE,LOG}=ctx,basePay={...PAY},basePrice={...PRICE},started=Date.now();
 const all=o=>ctx.clients.forEach(p=>p.aid&&send(p.ws,o));
 const vehicles=()=>q('SELECT id,type,color,x,z,a FROM vehicles').all();
 const world=()=>{const w=q('SELECT * FROM world').get();return{t:'world',hour:w.at?(w.hour+(Date.now()-w.at)/30000)%24:w.hour,rain:!!w.rain}};
 const addVeh=(v,res)=>q('INSERT INTO vehicles(type,color,x,z,a,resource) VALUES(?,?,?,?,0,?)').run(v.type,v.color,v.x,v.z,res);
 function apply(){for(const k in PAY)delete PAY[k];for(const k in PRICE)delete PRICE[k];Object.assign(PAY,basePay);Object.assign(PRICE,basePrice);
  for(const r of q('SELECT data FROM resources WHERE enabled=1').all()){const d=JSON.parse(r.data);Object.assign(PAY,d.jobs);Object.assign(PRICE,d.prices)}}
 function setRes(name,on){const r=q('SELECT * FROM resources WHERE name=?').get(name);if(!r)throw Error('ماكو resource');q('DELETE FROM vehicles WHERE resource=?').run(name);
  q('UPDATE resources SET enabled=? WHERE name=?').run(on?1:0,name);if(on)for(const v of JSON.parse(r.data).vehicles)addVeh(v,name);apply();all({t:'veh',list:vehicles()})}
 function validate(m){const name=/^[a-z0-9_-]{2,30}$/;if(!name.test(m.name))throw Error('اسم غلط');
  const nums=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>name.test(k)&&int(v,0,100000)));
  return{name:m.name,version:String(m.version||'1').slice(0,12),jobs:nums(m.jobs),prices:nums(m.prices),vehicles:(m.vehicles||[]).slice(0,20).filter(v=>int(v.type,0,4)&&int(v.color,0,0xffffff)&&Math.abs(v.x)<=330&&Math.abs(v.z)<=330)}}
 const find=id=>q('SELECT c.*,a.role,a.username FROM characters c JOIN accounts a ON a.id=c.account_id WHERE c.id=?').get(id);
 function target(p,id){const c=find(id);if(!c)throw Error('ماكو لاعب');if(c.account_id!==p.aid&&RANK[c.role]>=RANK[p.role])throw Error('رتبته مثلك أو أعلى');return c}
 const CMD={
  status:[1,()=>({uptime:Math.round((Date.now()-started)/1000),players:online.size,memoryMB:Math.round(process.memoryUsage().rss/1048576),...world(),t:undefined})],
  players:[1,()=>[...online.values()].map(x=>({id:x.c.id,name:x.c.first+' '+x.c.last,job:x.c.job,cash:x.c.cash,bank:x.c.bank,role:x.role}))],
  logs:[1,()=>({server:fs.existsSync(LOG)?fs.readFileSync(LOG,'utf8').trim().split('\n').slice(-40):[],admin:q('SELECT * FROM admin_log ORDER BY id DESC LIMIT 40').all()})],
  kick:[1,(p,a)=>{target(p,a.id);const x=online.get(a.id);if(!x)throw Error('مو متصل');exit(x);send(x.ws,{t:'kicked'});x.ws.close()}],
  ban:[2,(p,a)=>{const c=target(p,a.id);if(c.account_id===p.aid)throw Error('ما تحظر نفسك');q('INSERT OR REPLACE INTO bans VALUES(?,?,?,?)').run(c.account_id,String(a.reason||'').slice(0,100),p.aid,Date.now());
    for(const x of [...ctx.clients])if(x.aid===c.account_id){exit(x);send(x.ws,{t:'kicked'});x.ws.close()}}],
  bans:[2,()=>q('SELECT a.username,b.reason FROM bans b JOIN accounts a ON a.id=b.account_id').all()],
  unban:[2,(p,a)=>{if(!q('DELETE FROM bans WHERE account_id=(SELECT id FROM accounts WHERE username=?)').run(String(a.user)).changes)throw Error('مو محظور')}],
  money:[2,(p,a)=>{const c=target(p,a.id);if(!int(a.amount,-1000000,1000000)||!a.amount)throw Error('مبلغ غلط');const x=online.get(a.id),cash=Math.max(0,(x?x.c.cash:c.cash)+a.amount);if(x){x.c.cash=cash;save(x);state(x)}else q('UPDATE characters SET cash=? WHERE id=?').run(cash,a.id);return{cash}}],
  job:[2,(p,a)=>{target(p,a.id);if(!JOBS.includes(a.job))throw Error('وظيفة غلط');const x=online.get(a.id);if(x){x.c.job=a.job;x.job=null;save(x);state(x)}else q('UPDATE characters SET job=? WHERE id=?').run(a.job,a.id);
    if(a.job==='police'||a.job==='ambulance')q('INSERT OR REPLACE INTO factions VALUES(?,?,?)').run(a.id,a.job,int(a.rank,1,10)?a.rank:1);else q('DELETE FROM factions WHERE character_id=?').run(a.id)}],
  factions:[2,()=>q('SELECT f.character_id id,f.faction,f.rank,c.first,c.last FROM factions f JOIN characters c ON c.id=f.character_id').all()],
  weather:[2,(p,a)=>{const w=world();q('UPDATE world SET rain=?,hour=?,at=?').run(a.rain?1:0,w.hour,Date.now());all(world())}],
  time:[2,(p,a)=>{if(!(a.hour>=0&&a.hour<24))throw Error('الوقت 0-23');q('UPDATE world SET hour=?,at=?').run(a.hour,Date.now());all(world())}],
  spawn:[2,(p,a)=>{if(!int(a.type,0,4))throw Error('نوع 0-4');if(vehicles().length>=30)throw Error('وصلت الحد');const x=online.get(a.id)||p;if(!x.c)throw Error('اختار لاعب متصل');
    const r=addVeh({type:a.type,color:int(a.color,0,0xffffff)?a.color:0xc1121f,x:x.c.x+4,z:x.c.z},null);all({t:'veh',list:vehicles()});return{id:Number(r.lastInsertRowid)}}],
  vehicles:[2,()=>vehicles()],
  delveh:[2,(p,a)=>{if(!q('DELETE FROM vehicles WHERE id=?').run(a.id).changes)throw Error('ماكو سيارة');all({t:'veh',list:vehicles()})}],
  resources:[2,()=>q('SELECT name,version,enabled FROM resources').all()],
  start:[2,(p,a)=>setRes(a.name,true)],stop:[2,(p,a)=>setRes(a.name,false)],restart:[2,(p,a)=>{setRes(a.name,false);setRes(a.name,true)}],
  upload:[3,(p,a)=>{const z=unzip(Buffer.from(String(a.zip),'base64'));if(!z.manifest)throw Error('ماكو manifest.json');const d=validate(JSON.parse(z.manifest));
    if(q('SELECT 1 FROM resources WHERE name=? AND enabled=1').get(d.name))throw Error('وقفه أول');q('INSERT OR REPLACE INTO resources(name,version,data,enabled) VALUES(?,?,?,0)').run(d.name,d.version,JSON.stringify(d));return{name:d.name}}],
  role:[3,(p,a)=>{if(!['player','mod','admin'].includes(a.role))throw Error('رتبة غلط');const u=q('SELECT * FROM accounts WHERE username=?').get(String(a.user));if(!u||u.role==='owner')throw Error('ما يصير');
    q('UPDATE accounts SET role=? WHERE id=?').run(a.role,u.id);for(const x of ctx.clients)if(x.aid===u.id){x.role=a.role;send(x.ws,{t:'role',role:a.role})}}],
 };
 H.claim=(p,m)=>{const key=process.env.OWNER_KEY||'',given=String(m.key);if(key.length<12||given.length!==key.length||!crypto.timingSafeEqual(Buffer.from(given),Buffer.from(key))){log('claim_fail',{aid:p.aid});return 'مفتاح المالك غلط'}
  if(q("SELECT 1 FROM accounts WHERE role='owner' AND id<>?").get(p.aid))return 'أكو مالك للسيرفر';q("UPDATE accounts SET role='owner' WHERE id=?").run(p.aid);p.role='owner';send(p.ws,{t:'role',role:'owner'})};
 H.admin=(p,m)=>{if(!Object.hasOwn(CMD,m.cmd))return 'أمر غلط';const role=q('SELECT role FROM accounts WHERE id=?').get(p.aid).role;p.role=role;const[need,run]=CMD[m.cmd];
  if(RANK[role]<need){log('denied',{aid:p.aid,cmd:m.cmd});return 'ما عندك صلاحية'}
  const a=m.args||{};try{const data=run(p,a)??{};if(!['status','players','logs','bans','factions','vehicles','resources'].includes(m.cmd))q('INSERT INTO admin_log(admin,action,data,at) VALUES(?,?,?,?)').run(p.aid,m.cmd,JSON.stringify({...a,zip:undefined}),Date.now());send(p.ws,{t:'admin',cmd:m.cmd,data})}catch(e){return e.message}};
 apply();
 return{ctx,hello(p){send(p.ws,world());send(p.ws,{t:'veh',list:vehicles()})},
  drive(p,m){const v=Number.isInteger(m.vid)&&q('SELECT * FROM vehicles WHERE id=?').get(m.vid);if(v&&Math.hypot(v.x-p.c.x,v.z-p.c.z)<12){q('UPDATE vehicles SET x=?,z=?,a=? WHERE id=?').run(p.c.x,p.c.z,p.c.a,v.id);for(const x of online.values())if(x!==p)send(x.ws,{t:'vmove',id:v.id,x:p.c.x,z:p.c.z,a:p.c.a})}}}};
