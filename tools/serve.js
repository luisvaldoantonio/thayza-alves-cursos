const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2]||'.',port=+process.argv[3]||5502;
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
const f=path.join(path.resolve(root),p);if(!f.startsWith(path.resolve(root))){s.writeHead(403);return s.end();}
fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('404');}s.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(d);});
}).listen(port,()=>console.log('serving on '+port));
