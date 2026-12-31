# Handoff (for any AI assistant). Reply to the owner in Iraqi Arabic; he works from an Android phone.
Read PROJECT_STATE.md first. Original game inspired by open-world RP; do not use Rockstar/FiveM assets. Do not report untested work as done.
## Paths
- assets/index.html: whole game (world, vehicles, weather, UI). assets/online.js: server client. assets/launcher.html: updater UI.
- assets/*.glb: freya, matt, matt_l (not in the source zip: extract with `unzip open-city.apk 'assets/*'`). three/peerjs/GLTFLoader libs likewise.
- src/c/city/M.java (activity), Updater.java (downloader). AndroidManifest.xml: package c.city, versionCode 18.
- server/: server.js, db.js (migrations), test.js, README.md (API + deploy). content-tools/.
## Commands
    cd server && npm install && npm test && ./start.sh      # port 8080, config .env (see .env.example)
    sh content-tools/test.sh
    node content-tools/make-manifest.js <version> <folder>
    KS_PASS=<password> sh build.sh
## Publishing content
Repo github.com/tonygaems/open-city (public). Put changed files + manifest.json ({version,files:[{n,s,h}]}) in the root. Version must exceed installed; BUILTIN in M.java (18) must equal APK versionCode and be bumped per APK.
## Database (SQLite)
accounts(id, username, pass, recovery, created)
characters(id, account_id, slot 0-3, first, last, gender, look, cash, bank, job, xp, hp, x, z, a, inventory, vehicles, properties, stats; UNIQUE(account_id,slot))
migrations(id)
## API (WebSocket JSON, field t)
register, login{user,pass}; recover{user,code,pass}; logout; create{slot,first,last,gender,look}; delete{slot,confirm}; select{slot}; pos{x,y,z,a,d,m}; job{job}; bank{amount}; buy{item}
Replies: auth, chars, state, pos, target, correct, ok, error, logout.
## Decisions
Keep Three.js. Server authoritative for money. Keystore stays with the owner (same key needed for APK upgrades), never in the repo.
## Last completed
Voice chat (APK 12.0).
## Exact next task
Phone test of voice (two devices, then mobile data with TURN), then police/ambulance gameplay.
## Phase 2
Files: server/admin.js (commands, permissions, resources), assets/admin.js (dashboard). Tables added: accounts.role, bans, admin_log, vehicles, resources, factions, world. API list in server/README.md. Env OWNER_KEY. Tests: npm test; node ui-test.js. Server process start/stop is not possible from the dashboard (needs a process manager on the host).
## Render testing
Always verify visuals before shipping: `npm i electron@33`, then `xvfb-run -a electron --no-sandbox content-tools/render-test/main.js <assets dir> out.png "<setup js>"`. Custom ShaderMaterials rendered into the environment map must include <encodings_fragment>.
Voice test: cd server && node voice-run.js (edit the electron path inside).
