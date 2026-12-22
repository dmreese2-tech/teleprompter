#!/usr/bin/env node
/* Upstage Prompter server: runs the teleprompter with no internet.

   One small program on a booth computer does three jobs on the local network:
     1. serves the prompter and remote pages (http://<this computer>:8420/)
     2. relays messages between them (MQTT over WebSocket at /mqtt, and plain
        MQTT on TCP port 1883 for Companion's Generic MQTT module)
     3. takes simple HTTP commands for Companion's Generic HTTP module:
          GET /api/<ROOM CODE>/play        GET /api/<ROOM CODE>/speed/4
          GET /api/<ROOM CODE>/status      POST /api/<ROOM CODE>/script

   Scripts stay encrypted with the room code on the network, the same as on
   the public relay. Usage:
     node prompter-server.js [--port 8420] [--mqtt-port 1883] [--root <folder>]
     node prompter-server.js --check-ports   (plan ports, print them, exit)
     node prompter-server.js --unregister    (remove from the port registry)

   Ports: unless you pass them, the server picks ports that no other
   Upstage app has claimed in the shared port registry (see ports.js) and
   that are free right now, starting from 8420 for the web pages and 1883
   for MQTT, and records what it chose. */
'use strict';

const http = require('http');
const net = require('net');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const Aedes = require('aedes');
const { WebSocketServer, createWebSocketStream } = require('ws');

const ports = require('./ports');

const VERSION = '1.1.0';
const APP_ID = 'prompter';
const APP_NAME = 'Upstage Prompter';
const PREFERRED_HTTP = 8420;
const PREFERRED_MQTT = 1883;
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const SALT = 'upstage-prompter-v1';
const ITER = 20000;

/* ---------- options ---------- */
function arg(name, fallback) {
  const i = process.argv.indexOf('--' + name);
  if (i > 0 && process.argv[i + 1]) return process.argv[i + 1];
  const env = process.env['PROMPTER_' + name.toUpperCase().replace(/-/g, '_')];
  return env || fallback;
}
const flag = (name) => process.argv.indexOf('--' + name) > 0;
const FIXED_HTTP = parseInt(arg('port', ''), 10) || 0;
const FIXED_MQTT = parseInt(arg('mqtt-port', ''), 10) || 0;
let PORT = 0, MQTT_PORT = 0;
const portNotes = [];

function findRoot() {
  const given = arg('root', '');
  if (given) return path.resolve(given);
  let dir = __dirname;
  for (let i = 0; i < 4; i++) {
    if (fs.existsSync(path.join(dir, 'prompter.html'))) return dir;
    dir = path.dirname(dir);
  }
  return path.resolve(__dirname, '..');
}
const ROOT = findRoot();
function dataDir() {
  const given = arg('data', '');
  if (given) return path.resolve(given);
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) return path.join(process.env.LOCALAPPDATA, 'Upstage Systems', 'Prompter');
  return __dirname;
}
const DATA_DIR = dataDir();
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }
const DATA_FILE = path.join(DATA_DIR, 'prompter-data.json');

/* ---------- relay ---------- */
const aedes = Aedes();
const latestStatus = new Map(); // room id -> last status text

/* Keep retained scripts and statuses on disk, so a restart of this
   computer mid-rehearsal doesn't lose the script for new remotes. */
let saved = {};
try { saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { saved = {}; }
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(DATA_FILE, JSON.stringify(saved), () => {});
  }, 500);
}
for (const topic of Object.keys(saved)) {
  aedes.publish({ topic, payload: Buffer.from(saved[topic], 'utf8'), qos: 0, retain: true }, () => {});
}

aedes.on('publish', (packet) => {
  if (!packet.topic.startsWith('upstage/prompter/')) return;
  if (packet.retain && /\/script$/.test(packet.topic)) {
    if (packet.payload.length) saved[packet.topic] = packet.payload.toString('utf8');
    else delete saved[packet.topic];
    persist();
  }
  if (/\/status$/.test(packet.topic)) {
    latestStatus.set(packet.topic.split('/')[3], packet.payload.toString('utf8'));
  }
});

/* ---------- room codes ---------- */
const derived = new Map();
function cleanCode(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8); }
function validCode(s) {
  const c = cleanCode(s);
  return c.length === 8 && c.split('').every((ch) => ALPHABET.includes(ch));
}
function derive(code) {
  code = cleanCode(code);
  if (!derived.has(code)) {
    const bits = crypto.pbkdf2Sync(code, SALT, ITER, 64, 'sha256');
    derived.set(code, { key: bits.subarray(0, 32), id: bits.subarray(32, 44).toString('hex') });
  }
  return derived.get(code);
}
function base(code) { return 'upstage/prompter/v1/' + derive(code).id + '/'; }

function decrypt(code, text) {
  try {
    const box = JSON.parse(text);
    if (!box || box.e !== 1) return box;
    const data = Buffer.from(box.d, 'base64');
    const d = crypto.createDecipheriv('aes-256-gcm', derive(code).key, Buffer.from(box.iv, 'base64'));
    d.setAuthTag(data.subarray(data.length - 16));
    return JSON.parse(Buffer.concat([d.update(data.subarray(0, data.length - 16)), d.final()]).toString('utf8'));
  } catch (e) { return null; }
}

/* Commands from Companion are sealed like a phone's, from "server", with a
   number that only goes up. */
let seq = Date.now();
function command(code, cmd, value) {
  return encrypt(code, { c: cmd, v: value === '' || value === undefined ? null : value, f: 'server', n: ++seq });
}

function encrypt(code, obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', derive(code).key, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final(), c.getAuthTag()]);
  return JSON.stringify({ e: 1, iv: iv.toString('base64'), d: ct.toString('base64') });
}

function publish(topic, payload, retain) {
  return new Promise((resolve, reject) => {
    aedes.publish({ topic, payload: Buffer.from(payload, 'utf8'), qos: 0, retain: !!retain }, (err) => (err ? reject(err) : resolve()));
  });
}

/* ---------- web server ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};
function configJs() {
  const cfg = { broker: 'local', server: true, plain: true, session: false, mqttPort: MQTT_PORT || null, version: VERSION };
  return '/* Written by the Prompter server: use its built-in relay. */\nwindow.PROMPTER_CONFIG = ' + JSON.stringify(cfg) + ';\n';
}

function send(res, status, body, type, extra) {
  res.writeHead(status, Object.assign({ 'Content-Type': type || 'application/json', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' }, extra || {}));
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { if (data.length < 2e6) data += chunk; });
    req.on('end', () => resolve(data));
  });
}

async function api(req, res, parts) {
  // parts: [code, command, value...]
  const code = parts[0];
  if (!validCode(code)) return send(res, 400, JSON.stringify({ ok: false, error: 'Room code must be the 8 letters and numbers shown on the iPad.' }));
  const cmd = decodeURIComponent(parts[1] || '').toLowerCase();
  const value = parts.slice(2).map(decodeURIComponent).join(' ');
  const topics = base(code);

  if (!cmd || cmd === 'status') {
    const raw = latestStatus.get(derive(code).id);
    const st = (raw && decrypt(code, raw)) || { online: false };
    return send(res, 200, JSON.stringify(st));
  }
  if (cmd === 'script') {
    if (req.method !== 'POST') return send(res, 405, JSON.stringify({ ok: false, error: 'POST the script text, or JSON with title and text.' }));
    const body = await readBody(req);
    let script;
    try { script = JSON.parse(body); } catch (e) { script = { title: '', text: body }; }
    if (!script || typeof script.text !== 'string' || !script.text.trim()) return send(res, 400, JSON.stringify({ ok: false, error: 'The script is empty.' }));
    await publish(topics + 'script', encrypt(code, { title: String(script.title || ''), text: script.text, rev: Date.now(), f: 'server' }), true);
    return send(res, 200, JSON.stringify({ ok: true, sent: 'script', words: (script.text.match(/\S+/g) || []).length }));
  }
  if (!/^[a-z+\-]+$/.test(cmd)) return send(res, 400, JSON.stringify({ ok: false, error: 'Unknown command.' }));
  await publish(topics + 'cmd', command(code, cmd, value), false);
  const msg = value ? cmd + ' ' + value : cmd;
  return send(res, 200, JSON.stringify({ ok: true, sent: msg }));
}

function serveFile(req, res, urlPath) {
  if (urlPath === '/js/config.js') return send(res, 200, configJs(), MIME['.js']);
  let rel = decodeURIComponent(urlPath);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(ROOT, '.' + rel);
  const inside = file === ROOT || file.startsWith(ROOT + path.sep);
  const hidden = rel.split('/').some((p) => p.startsWith('.')) || rel.startsWith('/server/');
  if (!inside || hidden) return send(res, 404, 'Not found', 'text/plain');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found', 'text/plain');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    // Safari asks for byte ranges when it plays video, so answer them.
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      const m = range.slice(6).split('-');
      const start = m[0] ? parseInt(m[0], 10) : 0;
      const end = m[1] ? Math.min(parseInt(m[1], 10), st.size - 1) : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': 'bytes ' + start + '-' + end + '/' + st.size, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-cache' });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  if (req.method === 'OPTIONS') return send(res, 204, '', 'text/plain', { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' });
  if (urlPath.startsWith('/api/')) {
    const parts = urlPath.slice(5).split('/').filter(Boolean);
    api(req, res, parts).catch((e) => send(res, 500, JSON.stringify({ ok: false, error: e.message })));
    return;
  }
  if (urlPath === '/health') return send(res, 200, JSON.stringify(info()));
  if (urlPath === '/server' || urlPath === '/server.html') return send(res, 200, statusPage(), MIME['.html']);
  serveFile(req, res, urlPath);
});

const wss = new WebSocketServer({ noServer: true, handleProtocols: (protocols) => (protocols.has('mqtt') ? 'mqtt' : false) });
server.on('upgrade', (req, socket, head) => {
  if (req.url.split('?')[0] !== '/mqtt') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, (ws) => aedes.handle(createWebSocketStream(ws)));
});

/* ---------- start ---------- */
function lanAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const a of ifaces[name] || []) {
      if ((a.family === 'IPv4' || a.family === 4) && !a.internal && !/^169\.254\./.test(a.address)) out.push({ ip: a.address, name });
    }
  }
  /* Wi-Fi and Ethernet home-network addresses first; virtual adapters last. */
  const score = (x) => (/^(192\.168|10)\./.test(x.ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(x.ip) ? 0 : 1) + (/vethernet|virtual|vmware|vbox|hyper-v|wsl|docker|tailscale|zerotier/i.test(x.name) ? 2 : 0);
  return out.sort((x, y) => score(x) - score(y)).map((x) => x.ip);
}

function info() {
  const ips = lanAddresses();
  const host = ips[0] || 'localhost';
  return {
    ok: true, app: APP_NAME, version: VERSION, httpPort: PORT, mqttPort: MQTT_PORT || null,
    addresses: ips, prompter: 'http://' + host + ':' + PORT + '/prompter.html',
    remote: 'http://' + host + ':' + PORT + '/remote.html', notes: portNotes, registry: ports.registryFile()
  };
}

function esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function statusPage() {
  const i = info();
  const rows = (i.addresses.length ? i.addresses : ['localhost']).map((ip) => '<li><code>http://' + esc(ip) + ':' + PORT + '/prompter.html</code></li>').join('');
  const notes = i.notes.length ? '<div class="card note"><div class="label">Ports</div><ul>' + i.notes.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Upstage Prompter server</title><link rel="icon" href="assets/logos/favicon.svg"><link rel="stylesheet" href="assets/app.css">' +
    '<style>body{padding:32px}.wrap{max-width:760px;margin:0 auto}.card{background:var(--surface);border:1px solid var(--border);border-radius:4px;padding:20px;margin:0 0 16px}' +
    '.label{font:600 13px/1 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px}' +
    'h1{font:600 36px/1.1 var(--font-display);text-transform:uppercase;margin:0 0 20px}code{font-family:var(--font-mono)}ul{margin:0;padding-left:20px;line-height:1.8}' +
    '.row{display:flex;flex-wrap:wrap;align-items:center}.row>*{margin:0 24px 12px 0}#qr{width:180px;height:180px;background:#fff;padding:10px;border-radius:4px}' +
    '.note{border-color:var(--accent)}a{color:var(--signal)}</style></head><body><div class="wrap">' +
    '<h1>Prompter server is running</h1>' +
    '<div class="card"><div class="label">On the iPad</div><div class="row"><div id="qr"></div><div>Open this address in Safari on the iPad, on the same Wi-Fi as this computer:<ul>' + rows + '</ul></div></div></div>' +
    '<div class="card"><div class="label">Companion</div><ul><li>Generic HTTP: <code>http://' + esc(i.addresses[0] || 'localhost') + ':' + PORT + '/api/&lt;ROOM CODE&gt;/play</code></li>' +
    (MQTT_PORT ? '<li>Generic MQTT: host <code>' + esc(i.addresses[0] || 'localhost') + '</code>, port <code>' + MQTT_PORT + '</code></li>' : '<li>MQTT is off because no free port was found.</li>') + '</ul></div>' +
    notes +
    '<div class="card"><div class="label">This computer</div><ul><li>Web port <code>' + PORT + '</code>' + (MQTT_PORT ? ', MQTT port <code>' + MQTT_PORT + '</code>' : '') + '</li>' +
    '<li>Ports are recorded for other Upstage apps in <code>' + esc(i.registry) + '</code></li><li>Version ' + VERSION + '</li></ul></div>' +
    '<p><a href="prompter.html">Open the prompter on this computer</a> &middot; <a href="remote.html">Open the remote</a></p>' +
    '</div><script src="vendor/qrcode.js"></script><script>try{var q=qrcode(0,"M");q.addData(' + JSON.stringify(i.prompter) + ');q.make();document.getElementById("qr").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});}catch(e){}</script></body></html>';
}

function listen(srv, port) {
  return new Promise((resolve, reject) => {
    const onErr = (e) => { srv.removeListener('listening', onOk); reject(e); };
    const onOk = () => { srv.removeListener('error', onErr); resolve(); };
    srv.once('error', onErr);
    srv.once('listening', onOk);
    srv.listen(port);
  });
}

async function choosePorts() {
  const wanted = {
    http: FIXED_HTTP ? { fixed: FIXED_HTTP } : { preferred: PREFERRED_HTTP },
    mqtt: FIXED_MQTT ? { fixed: FIXED_MQTT } : { preferred: PREFERRED_MQTT }
  };
  return ports.plan(APP_ID, wanted);
}

async function checkOnly() {
  const p = await choosePorts();
  const others = Object.keys(p.others).map(Number).sort((a, b) => a - b).map((n) => n + ' ' + p.others[n]);
  console.log('Upstage Prompter will use web port ' + (p.ports.http || 'none') + ' and MQTT port ' + (p.ports.mqtt || 'none') + '.');
  for (const n of p.notes) console.log('Note: ' + n + '.');
  if (others.length) console.log('Ports kept free for other apps: ' + others.join(', ') + '.');
  if (flag('register') && p.ports.http) ports.write(APP_ID, { name: APP_NAME, ports: p.ports, path: __filename, version: VERSION });
}

async function start() {
  const tcp = net.createServer(aedes.handle);
  for (let attempt = 0; attempt < 3; attempt++) {
    const p = await choosePorts();
    if (attempt === 0) portNotes.push(...p.notes);
    if (!p.ports.http) { console.error('\nNo free web port. Close another program, or start with --port 8490.\n'); process.exit(1); }
    try {
      await listen(server, p.ports.http);
      PORT = p.ports.http;
    } catch (e) {
      if (FIXED_HTTP || e.code !== 'EADDRINUSE') {
        console.error(e.code === 'EADDRINUSE' ? '\nPort ' + p.ports.http + ' is already in use. Close the other program, or start with another --port.\n' : e);
        process.exit(1);
      }
      continue; // taken between the check and now: plan again
    }
    if (p.ports.mqtt) {
      try {
        await listen(tcp, p.ports.mqtt);
        MQTT_PORT = p.ports.mqtt;
      } catch (e) {
        portNotes.push('MQTT port ' + p.ports.mqtt + ' could not be opened (' + e.code + '), so Companion MQTT is off. HTTP commands still work.');
      }
    }
    break;
  }
  if (!PORT) { console.error('\nCould not open a web port.\n'); process.exit(1); }
  if (PORT !== PREFERRED_HTTP && !FIXED_HTTP) portNotes.push('The web pages use port ' + PORT + ' instead of ' + PREFERRED_HTTP + '.');
  if (MQTT_PORT && MQTT_PORT !== PREFERRED_MQTT && !FIXED_MQTT) portNotes.push('Companion MQTT uses port ' + MQTT_PORT + ' instead of ' + PREFERRED_MQTT + '.');
  ports.write(APP_ID, { name: APP_NAME, ports: Object.assign({ http: PORT }, MQTT_PORT ? { mqtt: MQTT_PORT } : {}), path: __filename, version: VERSION });

  const i = info();
  try { fs.writeFileSync(path.join(DATA_DIR, 'server.json'), JSON.stringify(Object.assign({ pid: process.pid, started: new Date().toISOString() }, i), null, 2)); } catch (e) { /* ignore */ }
  const line = (label, value) => console.log('  ' + (label + ':').padEnd(17) + value);
  console.log('\nUpstage Prompter server ' + VERSION + ' is running. No internet needed.\n');
  line('iPad prompter', i.prompter);
  line('Phone remote', i.remote);
  line('Companion HTTP', 'http://' + (i.addresses[0] || 'localhost') + ':' + PORT + '/api/<ROOM CODE>/play');
  line('Companion MQTT', MQTT_PORT ? (i.addresses[0] || 'localhost') + ' port ' + MQTT_PORT : 'off');
  if (i.addresses.length > 1) console.log('\n  This computer has more than one address: ' + i.addresses.join(', ') + '\n  Use the one on the same Wi-Fi as the iPad and phone.');
  for (const n of portNotes) console.log('  Note: ' + n);
  console.log('\nLeave this running while you prompt. Press Ctrl+C to stop.\n');
}

process.on('SIGINT', () => { console.log('\nStopping.'); process.exit(0); });
process.on('SIGTERM', () => process.exit(0));

if (flag('check-ports')) checkOnly().then(() => process.exit(0));
else if (flag('unregister')) { ports.write(APP_ID, null); console.log('Removed Upstage Prompter from the port registry.'); process.exit(0); }
else start();
