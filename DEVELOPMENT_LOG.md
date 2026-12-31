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
## 2026-12-31 Graphics fix (APK 11.0 / content v17)
Cause: the sky ShaderMaterial lacked <encodings_fragment>, so the PMREM (RGBE) environment map decoded as near-infinite light (white on phone, black in SwiftShader). Fixed; also new asphalt/sidewalk textures, anisotropy, envMapIntensity per material, lower sun, brighter night.
Test: content-tools/render-test/main.js in Electron 33 (Chromium WebGL2, SwiftShader): day, rain, night, driving rendered correctly. Not yet confirmed on a phone.

## 2026-12-31 Voice chat (APK 12.0)
Created server/voice.js, assets/voice.js, content-tools/render-test/voice.js, server/voice-run.js. Changed server.js, online.js, index.html, M.java (mic permission), manifest.
Electron two-client audio test: 10/10 pass (both directions, distance, mute, channels, call). Fixed flaky admin test (old waiter consumed reply). Not tested on phones, NAT/TURN not tested.
