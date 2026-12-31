(()=>{let ws=null,chars=[],slot=0,on=false,sent=0,form={gender:'male',skin:'#ffffff',hair:'#ffffff',cloth:'#ffffff'};
const el=document.createElement('div');el.id='ol';el.style.cssText='display:none;position:fixed;z-index:25;top:0;bottom:0;right:0;width:340px;max-width:55%;overflow:auto;background:#000d;direction:rtl;text-align:center;padding:8px;box-sizing:border-box;font-size:13px';
const ob=document.createElement('button');ob.textContent='🌐 سيرفر';ob.style.cssText='position:fixed;z-index:26;left:8px;bottom:8px';document.body.appendChild(el);document.body.appendChild(ob);
const style=document.createElement('style');style.textContent='#ol input{width:90%;margin:3px;padding:6px;border-radius:8px}#ol input[type=color]{width:44px;padding:0}#ol button{margin:3px}';document.head.appendChild(style);
const v=id=>document.getElementById(id).value.trim(),out=o=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function login(){el.innerHTML=`<h3>دخول السيرفر</h3><input id="url" placeholder="wss://your-server" value="${esc(localStorage.url||'ws://127.0.0.1:8080')}"><input id="usr" placeholder="username"><input id="pw" type="password" placeholder="password (8+)"><br><button data-o="login">دخول</button><button data-o="register">تسجيل</button><br><input id="code" placeholder="رمز الاسترجاع"><button data-o="recover">تغيير كلمة السر</button><br><button data-o="close">رجوع</button>`}
function select(){const c=chars[slot];el.innerHTML='<h3>شخصياتك</h3>'+chars.map((x,i)=>`<button data-o="s${i}">${i===slot?'✔ ':''}${x?esc(x.first):'+'}</button>`).join('')+(c?`<p><b>${esc(c.first+' '+c.last)}</b> #${c.id}<br>مستوى ${c.level} · ${c.job}<br>💵 ${c.cash}$ 🏦 ${c.bank}$</p><button data-o="play">▶ لعب</button><br><input id="conf" placeholder="اكتب الاسم الأول للحذف"><button data-o="del">🗑️ حذف</button>`:`<input id="fn" placeholder="الاسم"><input id="ln" placeholder="اللقب"><br><button data-o="g">${form.gender==='male'?'ذكر':'أنثى'}</button><br>بشرة <input type="color" id="skin" value="${form.skin}"> شعر <input type="color" id="hair" value="${form.hair}"> ملابس <input type="color" id="cloth" value="${form.cloth}"><br><button data-o="make">إنشاء</button>`)+'<br><button data-o="logout">خروج</button>';
 const g=c?c.gender:form.gender;look=c?c.look:form;sel=true;dress(body,g==='female'?'freya':'matt_l')}
let look=form,painted=null;
function paint(){if(!body.m||(painted===body.m&&paint.key===JSON.stringify(look)))return;painted=body.m;paint.key=JSON.stringify(look);
 body.m.traverse(o=>{if(!o.isMesh)return;const m=o.userData.base||(o.userData.base=o.material),n=m.name;const k=/hair|scalp|brow/i.test(n)?'hair':/shirt|jean|top|skirt|stocking/i.test(n)?'cloth':/skin|^body/i.test(n)?'skin':null;if(k&&look[k]){o.material=m.clone();o.material.color.set(look[k])}})}
function money(c){Object.assign(me,{cash:c.cash,bank:c.bank})}
window.OC={out,up:()=>ws&&ws.readyState===1,leave:()=>$('mb').onclick()};
function msg(m){if(window.OCV&&OCV(m))return;if(window.OCA&&OCA(m))return;if(m.t==='error')return alert(m.msg);if(m.t==='ok')return toast(m.msg);
 if(m.t==='auth'){chars=m.chars;if(m.recovery)alert('احفظ رمز الاسترجاع: '+m.recovery);return select()}
 if(m.t==='chars'){chars=m.chars;return select()}
 if(m.t==='logout')return login();
 if(m.t==='correct'){me.x=m.x;me.z=m.z;return}
 if(m.t==='target'){goal=[m.x,m.z];job=0;beam.position.set(m.x,30,m.z);beam.visible=true;return toast('روح للعمود الأصفر')}
 if(m.t==='pos')return data(m);
 if(m.t==='state'){money(m.c);if(!on){on=true;leave();Object.assign(me,{x:m.c.x,z:m.c.z,a:m.c.a,hp:m.c.hp,car:null,v:0,wanted:0});sel=false;playing=true;el.style.display='none';ob.style.display='none';$('mn').style.display='none';$('st').textContent='🟢 '+m.c.first+' #'+m.c.id}}}
function connect(then){if(ws&&ws.readyState===1)return then();const url=v('url');localStorage.url=url;try{ws=new WebSocket(url)}catch(e){return alert('عنوان غلط')}
 ws.onopen=then;ws.onmessage=e=>msg(JSON.parse(e.data));ws.onerror=()=>toast('ما گدرت أتصل بالسيرفر');ws.onclose=()=>{if(on){on=false;[...friends.keys()].forEach(drop);toast('انقطع الاتصال، سجل دخول مرة ثانية');$('mb').onclick()}ob.style.display=''}}
el.onclick=e=>{const k=e.target.dataset.o;if(!k)return;
 if(['login','register','recover'].includes(k)){const m={t:k,user:v('usr'),pass:v('pw'),code:v('code')};return connect(()=>out(m))}
 if(k==='close'){el.style.display='none';sel=false;return}
 if(k==='logout')return out({t:'logout'});
 if(/^s\d$/.test(k)){slot=+k[1];return select()}
 if(k==='g'){form.gender=form.gender==='male'?'female':'male';return select()}
 if(k==='make'){for(const i of['skin','hair','cloth'])form[i]=v(i);return out({t:'create',slot,first:v('fn'),last:v('ln'),gender:form.gender,look:form})}
 if(k==='del')return out({t:'delete',slot,confirm:v('conf')});
 if(k==='play')out({t:'select',slot})};
ob.onclick=()=>{el.style.display='block';chars.length&&ws&&ws.readyState===1?select():login()};
const menu=$('mb').onclick;$('mb').onclick=()=>{if(on){on=false;out({t:'logout'});ws.close();[...friends.keys()].forEach(drop)}ob.style.display='';menu()};
const oldSave=save;save=()=>{if(!on)oldSave()};
const oDep=act.dep,oWd=act.wd,oAmb=act.ambulance,oGo=go;
act.dep=()=>on?out({t:'bank',amount:100}):oDep();act.wd=()=>on?out({t:'bank',amount:-100}):oWd();act.ambulance=()=>on?toast('الإسعاف أونلاين بالمرحلة الجاية'):oAmb();
go=p=>{if(!on)return oGo(p);act.close();out({t:'job',job:p===300?'delivery':p===500?'taxi':'mechanic'})};
setInterval(()=>{paint();if(!on)return;job=0;out({t:'pos',x:me.x,y:me.y,z:me.z,a:me.a,d:!!me.car,vid:me.car?me.car.userData.vid:undefined,m:Math.abs(me.v)>1})},100);
})();
