const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const port = Number(process.env.PORT || 5173);
const files = {'.hdr':'application/octet-stream','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const app = http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  let id;
  try { id = decodeURIComponent(new URL(req.url,'http://localhost').pathname) }
  catch{res.writeHead(400);res.end();return}
  if(id==='/')id='/index.html';
  const file=path.resolve(__dirname,'.'+id);
  const type=files[path.extname(file)];
  if(!file.startsWith(__dirname + path.sep) || !type || id.includes('\\') || id.includes('\0') || id.includes(':') || id.startsWith('/tests/')){
    res.writeHead(404);res.end();return;
  }
  fs.readFile(file,(err,b)=>{
    if(err){res.writeHead(404);res.end('404');return}
    res.writeHead(200,{'Content-Type':type, 'Content-Length':b.length,'Cache-Control':'no-cache'});
    res.end(req.method==='HEAD'?undefined:b);
  });
});
const address='http://localhost:'+port+'/';
function ready() {
  console.log('Micron - '+address);
  if(process.argv.includes('--open')){
    const {execFile}=require('node:child_process');
    execFile('explorer.exe',[address],{windowsHide:true},()=>{});
  }
}
app.on('error',async err=>{
  if(err.code==='EADDRINUSE') {
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/',{signal:AbortSignal.timeout(2200),redirect:'error'});
      if(response.ok && await response.text()===fs.readFileSync(path.join(__dirname,'index.html'),'utf8')){
        ready();
        return;
      }
    } catch {}
    console.log('Port '+port+' jest zajety przez inna aplikacje.');
  } else console.error(err);
  process.exitCode=1;
});
app.listen(port,'127.0.0.1',ready);
