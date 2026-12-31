# Open City Server (المرحلة 1)
## تشغيل على أندرويد (Termux، مجاني للتجربة)
    pkg install nodejs unzip
    unzip opencity-server.zip && cd server
    ./start.sh        # أو: sh start.sh
في اللعبة: زر 🌐 سيرفر، العنوان ws://127.0.0.1:8080. صديقك على نفس الواي فاي: ws://IP-موبايلك:8080.
## الاختبار
    npm install && npm test
## VPS (Linux, Node 22.13+)
انسخ المجلد إلى /opt/opencity/server، ثم `npm install --omit=dev`، وأنشئ مستخدم opencity يملك المجلد، وانسخ opencity.service إلى /etc/systemd/system ثم `systemctl enable --now opencity`.
على الإنترنت استعمل wss:// فقط (مثلاً Caddy: `your.domain { reverse_proxy 127.0.0.1:8080 }`) وأغلق المنفذ 8080 بالجدار الناري، لأن ws:// يرسل كلمة السر بدون تشفير. خلف البروكسي حد محاولات الدخول يشمل الكل.
## النسخ الاحتياطي
أوقف السيرفر وانسخ data.db.
## API (JSON عبر WebSocket، الحقل t)
| الطلب | الحقول | الرد |
|---|---|---|
| register | user, pass | auth {chars, recovery} |
| login | user, pass | auth {chars} |
| recover | user, code, pass | ok |
| logout | - | logout |
| create | slot 0-3, first, last, gender, look{skin,hair,cloth} | chars |
| delete | slot, confirm=الاسم الأول | chars |
| select | slot | state {c} |
| pos | x,y,z,a,d,m | يوزع pos للباقين، أو correct |
| job | job: delivery/taxi/mechanic | target, ثم state |
| bank | amount (+ إيداع، - سحب) | state |
| buy | item: water/food/medkit | state |

الأخطاء: {t:"error",msg}. الحد: 40 رسالة بالثانية.
## قاعدة البيانات
الجداول والهجرات في db.js: migrations, accounts, characters. السجلات في server.log.
## غير منفذ بعد
لوحة الإدارة، مزامنة السيارات كأجسام مشتركة، الدردشة، ملكية السيارات والبيوت (الحقول موجودة فقط)، تحقق الاصطدام على السيرفر، سيرفرات متعددة بقائمة.

## الإدارة (المرحلة 2)
ضع OWNER_KEY (12 حرف أو أكثر، سري) في .env وأعد التشغيل. في اللعبة: سجل دخول، اضغط 🛡️، واكتب المفتاح. أول حساب يفعّله هو المالك.
الرتب: mod (status, players, logs, kick)، admin (ban/unban, money, job, factions, weather, time, vehicles, resources start/stop/restart)، owner (upload, role). لا يمكن التأثير على رتبة مساوية أو أعلى.
API: {t:"claim",key} و {t:"admin",cmd,args}. الأوامر: status, players, logs, kick{id}, ban{id,reason}, bans, unban{user}, money{id,amount}, job{id,job,rank}, factions, weather{rain}, time{hour}, spawn{id,type,color}, vehicles, delveh{id}, resources, start/stop/restart{name}, upload{zip:base64}, role{user,role}. id = رقم الشخصية. رسائل إضافية: role, world, veh, vmove, kicked.
Resource = ملف ZIP (حتى 256KB) فيه manifest.json، بيانات فقط بدون تنفيذ كود:
{"name":"race_pack","version":"1","jobs":{"taxi":900},"prices":{"water":5},"vehicles":[{"type":1,"color":255,"x":10,"z":10}]}

## الصوت (WebRTC)
في اللعبة أونلاين: اضغط 🎙️ لتشغيل الصوت، و🔊 للإعدادات. السيرفر يقرر منو يسمع منو (قرب 30 متر، قناة، مكالمة)، والصوت نفسه يمشي مباشرة بين اللاعبين.
رسائل: von, voff, vch{ch: ''|police|ems|g:name}, vtalk{to: ''|near|radio|call}, vsig{to,data}, call{to}, answer{yes}, hangup. الردود: vready, vpeers, vsig, vring, vend.
على بيانات الموبايل غالباً تحتاج TURN (مثلاً coturn على نفس الـVPS): عبّي TURN_URL/TURN_USER/TURN_PASS في .env. بيانات TURN توصل لكل لاعب مشغل الصوت، فاستعمل حساب مخصص إله.
