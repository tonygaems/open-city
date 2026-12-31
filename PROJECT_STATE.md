# OPEN CITY MOBILE RP — state (2026-12-31, APK 12.0: voice chat)
## Architecture
Android WebView APK (Three.js r128) + Node.js WebSocket server (server/). Not Godot.
## Works (tested as noted)
- Voice (server/voice.js + assets/voice.js): PTT/open mic, proximity, channels, private call, mute/volume. Desktop Chromium audio test passes; not phone tested; TURN not configured.
- Admin (server/admin.js + assets/admin.js): roles, kick/ban, money, jobs/factions, weather/time, shared vehicles, data-only ZIP resources, DB audit log. Automated tests pass; not phone-tested.
- City, 5 vehicles, weather/day-night, menu, character slots, 2 main characters: simulated smoke test only; owner ran earlier builds on phone.
- Server: accounts (scrypt), recovery code, 4 characters, money/bank/inventory, movement check, persistence: `npm test` passes.
- Client online login/select (assets/online.js): headless test passed; NOT tested on phone.
- Downloader (Updater.java): resume, sha-256, repair, incremental, offline: content-tools/test.sh passes on desktop JVM. Launcher UI and APK 9.0 NOT tested on phone.
## Not done
Models still inside APK (not downloadable yet: GitHub web upload limit, model licences unverified); HD/Ultra packs; storage location choice; background download; download history; cache cleanup; in-app APK update.
World expansion (districts, airport, bridges, tunnels, beaches, interiors, streaming). Server start/stop from phone, script resources, police/medical abilities, server browser, shared vehicles, text chat, jobs/police/medical/factions/housing gameplay, resource framework, friends.
## Known issues
- GitHub repo holds stray index.7z/version.7z and old version.txt (unused by 9.0).
- ws:// is unencrypted; use wss:// on internet. Login rate limit is per IP.
- Offline money is client-side. Server has no collision check.
- Phone test of update 13 was never confirmed.
## Next
1. Owner confirms graphics on phone (APK 11.0 or content v17). 2. Hosting (wss). 3. Police/ambulance gameplay. 4. Server browser. 5. Content packs.
