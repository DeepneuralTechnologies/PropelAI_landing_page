require('http').createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(require('fs').readFileSync(__dirname+'/propelai.html'));}).listen(4173,'127.0.0.1');
