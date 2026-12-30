// node make-manifest.js <version> <folder>
const fs=require('fs'),path=require('path'),crypto=require('crypto');const[v,dir]=process.argv.slice(2);
const files=fs.readdirSync(dir).filter(n=>n!=='manifest.json'&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(n)).map(n=>{const b=fs.readFileSync(path.join(dir,n));return{n,s:b.length,h:crypto.createHash('sha256').update(b).digest('hex')}});
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({version:+v,files}));console.log('manifest v'+v,files.length,'files');
