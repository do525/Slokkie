'use strict';
const http = require('node:http');
const {randomInt, randomBytes} = require('node:crypto');
const {networkInterfaces} = require('node:os');
const {readFile} = require('node:fs/promises');
const {join, extname} = require('node:path');
const Game = require('./docs/game.js');

const rooms = new Map();
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8',
  '.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const root = join(__dirname, 'docs');
const isLocal = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
function lan() {
  const devices = Object.entries(networkInterfaces()).sort(([a],[b]) =>
    Number(!/wi-?fi|wlan/i.test(a)) - Number(!/wi-?fi|wlan/i.test(b)));
  return devices.flatMap(([,nets]) => nets).find(n => n.family === 'IPv4' && !n.internal && isLocal(n.address))?.address;
}
function invite(req) {
  const host = req.headers.host;
  if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)) {
    const ip = lan();
    return ip ? 'http://' + ip + ':' + req.socket.localPort : '';
  }
  return ''; // The client uses its own origin on other devices and behind a proxy.
}
function json(res, body, status = 200) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
async function body(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json' ||
      (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) throw new Error('Ongeldig verzoek.');
  let size = 0, chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) throw new Error('Te veel gegevens.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function leave(entry, token) {
  const {id} = entry.sessions.get(token);
  entry.sessions.delete(token);
  Game.leave(entry.game, id);
  entry.version++;
  if (!entry.sessions.size) rooms.delete(entry.code);
}
function api(req,res,path,data) {
  const {name, code, token, action} = data;
  let entry = rooms.get(code);
  if (path === '/api/create' || path === '/api/join') {
    if (path === '/api/create') {
      if (rooms.size >= 300) throw new Error('Er zijn te veel kamers. Probeer het later opnieuw.');
      let key;
      do { key = String(randomInt(1000,10000)); } while (rooms.has(key));
      entry = {game:Game.create(data.settings), sessions:new Map(), code:key, version:0};
    }
    if (!entry) throw new Error('Geen kamer gevonden. Controleer de vier cijfers.');
    const id = Game.add(entry.game,name);
    const secret = randomBytes(24).toString('hex');
    entry.sessions.set(secret, {id, seen: Date.now()});
    rooms.set(entry.code,entry);
    entry.version++;
    return json(res, {code:entry.code, token:secret, base:invite(req), version:entry.version, state:Game.view(entry.game,id)});
  }
  const session = entry?.sessions.get(token);
  if (!session) return json(res,{error:'Deze kamer is gesloten of je bent uit de kamer gehaald.'},401);
  session.seen = Date.now();
  if (path === '/api/leave') {
    leave(entry,token);
    return json(res,{left:true});
  }
  if (path === '/api/action') {
    if (action.kind === 'remove') {
      const match = [...entry.sessions.entries()].find(([,s]) => s.id === action.value);
      if (entry.game.host !== session.id || !match || match[0] === token) throw new Error('Je kunt deze speler niet verwijderen.');
      leave(entry,match[0]);
    } else {
      Game.act(entry.game,session.id,action);
      entry.version++;
    }
  } else if (path !== '/api/state') return json(res,{error:'Onbekend verzoek.'},404);
  if (data.version === entry.version) return json(res,{version:entry.version});
  json(res,{version:entry.version,state:Game.view(entry.game,session.id)});
}
function createServer() {
  return http.createServer(async (req,res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
    try {
      const path = new URL(req.url,'http://localhost').pathname;
      if (req.method === 'POST' && path.startsWith('/api/')) return api(req,res,path,await body(req));
      const file = path === '/' ? '/index.html' : path;
      if (!['GET','HEAD'].includes(req.method) || !/^\/(assets\/)?[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(file) || !types[extname(file)]) {
        res.writeHead(404); return res.end('Niet gevonden');
      }
      let buf = await readFile(join(root,file));
      if (file === '/index.html') buf = Buffer.from(buf.toString('utf8').replace(' data-static>', '>'));
      res.writeHead(200, {'Content-Type':types[extname(file)], 'Content-Length':buf.length,
        'Cache-Control':file.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache'});
      res.end(req.method === 'HEAD' ? undefined : buf);
    } catch (error) {
      if (error.code === 'ENOENT') {res.writeHead(404); return res.end();}
      json(res,{error: error instanceof SyntaxError || error instanceof TypeError ? 'Ongeldige gegevens.' : error.message},400);
    }
  });
}
setInterval(() => {
  for (const entry of rooms.values()) {
    const now = Date.now();
    for (const [token,s] of entry.sessions) if (now - s.seen > 1000*60*60*3) leave(entry,token);
    const sessions = [...entry.sessions.values()];
    const host = sessions.find(p => p.id === entry.game.host);
    const active = sessions.find(p => now - p.seen < 8000);
    if (host && active && now - host.seen > 60000) {
      entry.game.host = active.id;
      entry.version++;
    }
  }
}, 10000).unref();

if (require.main === module) {
  const port = Number(process.env.PORT || 3210);
  const autoOpen = process.argv.includes('--open') && process.platform === 'win32';
  function openGame() {
    require('node:child_process').execFile('rundll32.exe', ['url.dll,FileProtocolHandler', 'http://localhost:' + port + '/']);
  }
  const server = createServer();
  server.on('error', async error => {
    if (error.code === 'EADDRINUSE' && autoOpen) {
      try {
        const page = await fetch('http://127.0.0.1:' + port + '/', {signal:AbortSignal.timeout(3000),redirect:'error'});
        if ((await page.text()).includes('<title>Slokkie')) return openGame();
      } catch {}
    }
    console.error('Kan Slokkie niet starten op poort', port, error.code);
    process.exitCode = 1;
  });
  server.listen(port, '0.0.0.0', () => {
    console.log('Slokkie draait op http://localhost:' + port);
    if (lan()) console.log('Op dezelfde wifi: http://' + lan() + ':' + port);
    console.log('Laat dit venster open tijdens het spelen. Stop met Ctrl+C.');
    if (autoOpen) openGame();
  });
}
module.exports = {createServer};
