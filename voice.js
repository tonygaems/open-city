// Signalling and permissions only: audio goes peer to peer over WebRTC.
const RANGE=30;
module.exports=({H,online,send,log})=>{const calls=new Map();
 const ice=()=>{const a=[{urls:process.env.STUN_URL||'stun:stun.l.google.com:19302'}];if(process.env.TURN_URL)a.push({urls:process.env.TURN_URL,username:process.env.TURN_USER,credential:process.env.TURN_PASS});return a};
 const get=id=>online.get(id),name=p=>p.c.first+' '+p.c.last;
 const allowed=(p,ch)=>ch===''||(ch==='police'&&p.c.job==='police')||(ch==='ems'&&p.c.job==='ambulance')||/^g:[\p{L}\p{N}_-]{3,20}$/u.test(ch);
 const link=(a,b)=>{const r=[];if(Math.hypot(a.c.x-b.c.x,a.c.z-b.c.z)<=RANGE)r.push('near');if(a.ch&&a.ch===b.ch)r.push('radio');if(a.call===b.c.id&&b.call===a.c.id)r.push('call');return r};
 function update(){const list=[...online.values()],users=list.map(p=>({id:p.c.id,name:name(p),voice:!!p.voice}));
  for(const p of list){if(!p.voice)continue;if(p.ch&&!allowed(p,p.ch))p.ch='';
   const peers=list.filter(x=>x!==p&&x.voice).map(x=>({id:x.c.id,name:name(x),via:link(p,x),talk:x.talk||''})).filter(x=>x.via.length);
   const msg={t:'vpeers',peers,users,ch:p.ch||'',call:p.call||0},key=JSON.stringify(msg);if(key!==p.vkey){p.vkey=key;send(p.ws,msg)}}}
 function hang(p){const o=p.c&&get(p.call||calls.get(p.c.id));if(o){o.call=0;calls.delete(o.c.id);send(o.ws,{t:'vend'})}p.call=0;if(p.c){calls.delete(p.c.id);for(const[k,v]of calls)if(v===p.c.id)calls.delete(k)}}
 const need=p=>!p.c||!p.voice;
 H.von=p=>{if(!p.c)return 'اختار شخصية أول';p.voice=true;p.ch='';p.talk='';p.vkey='';send(p.ws,{t:'vready',id:p.c.id,ice:ice()});update()};
 H.voff=p=>{if(need(p))return;hang(p);p.voice=false;update()};
 H.vch=(p,m)=>{if(need(p))return;if(typeof m.ch!=='string'||!allowed(p,m.ch))return 'ما تگدر تدخل هاي القناة';p.ch=m.ch;p.talk='';log('voice_channel',{char:p.c.id,ch:m.ch});update()};
 H.vtalk=(p,m)=>{if(need(p))return;p.talk=['near','radio','call'].includes(m.to)?m.to:'';update()};
 H.vsig=(p,m)=>{if(need(p))return;const o=get(m.to);if(!o||!o.voice||!link(p,o).length)return;send(o.ws,{t:'vsig',from:p.c.id,data:m.data})};
 H.call=(p,m)=>{if(need(p))return 'شغل الصوت أول';const o=get(m.to);if(!o||o===p||!o.voice)return 'اللاعب ما متاح';if(p.call||o.call||calls.has(o.c.id))return 'الخط مشغول';calls.set(o.c.id,p.c.id);send(o.ws,{t:'vring',from:p.c.id,name:name(p)})};
 H.answer=(p,m)=>{if(need(p))return;const from=calls.get(p.c.id),o=get(from);calls.delete(p.c.id);if(!o)return;if(!m.yes)return send(o.ws,{t:'vend'});p.call=from;o.call=p.c.id;log('call',{a:from,b:p.c.id});update()};
 H.hangup=p=>{if(need(p))return;hang(p);send(p.ws,{t:'vend'});update()};
 const timer=setInterval(update,400);
 return{leave(p){if(p.c){hang(p);p.voice=false;p.vkey=''}},stop(){clearInterval(timer)}}};
