set -e; cd "$(dirname "$0")/.."; rm -rf /tmp/t/srv /tmp/t/dev /tmp/t/cls; mkdir -p /tmp/t/srv /tmp/t/cls
head -c 5000000 /dev/urandom > /tmp/t/srv/big.glb; cp assets/index.html /tmp/t/srv/; node content-tools/make-manifest.js 16 /tmp/t/srv; : > /tmp/t/log
node -e "const h=require('http'),fs=require('fs');h.createServer((q,r)=>{const n=q.url.split('?')[0].slice(1),b=fs.readFileSync('/tmp/t/srv/'+n),m=/bytes=(\d+)-/.exec(q.headers.range||'');fs.appendFileSync('/tmp/t/log',n+' '+(q.headers.range||'')+'\n');r.writeHead(m?206:200);r.end(m?b.subarray(+m[1]):b)}).listen(8765)" & P=$!
javac -d /tmp/t/cls src/c/city/Updater.java /tmp/t/T.java; sleep 1; set +e; java -cp /tmp/t/cls T http://127.0.0.1:8765/; R=$?; kill $P; exit $R
