# Log
## Earlier (APK 1-7, updates 11-13)
City, vehicles, characters, menu, P2P online, weather. Smoke tests only.
## 2026-12-30 Phase 1
Created server/*, assets/online.js; APK 8.0. npm test: all pass. Fixed: db closed before disconnect saves.
## 2026-12-30 Downloader + continuity
Created Updater.java, launcher.html, content-tools/*, build.sh, docs, BACKUP/. Modified M.java, AndroidManifest (9.0). content-tools/test.sh: 6/6 pass. build.sh: APK signed and verified.
## 2026-12-30 Phase 2: administration
Created server/admin.js, admin-test.js, ui-test.js, assets/admin.js. Modified server.js, db.js (migration 2), package.json, online.js, index.html, M.java (file chooser), manifest (APK 10.0).
npm test: 12 base + 13 admin checks pass. node ui-test.js (headless dashboard vs real server) passes. Fixed: test hit 40 msg/s rate limit. NOT tested on a phone.
