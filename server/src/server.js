#!/usr/bin/env node
/* Upstage Prompter server: runs the teleprompter with no internet.

   One small program on a booth computer does three jobs on the local network:
     1. serves the prompter and remote pages (http://<this computer>:8080/)
     2. relays messages between them (MQTT over WebSocket at /mqtt, and plain
        MQTT on TCP port 1883 for Companion's Generic MQTT module)
     3. takes simple HTTP commands for Companion's Generic HTTP module:
          GET /api/<ROOM CODE>/play        GET /api/<ROOM CODE>/speed/4
          GET /api/<ROOM CODE>/status      POST /api/<ROOM CODE>/script

   Scripts stay encrypted with the room code on the network, the same as on
   the public relay. Usage:
     node prompter-server.js [--port 8080] [--mqtt-port 1883] [--root <folder>]
*/
'use strict';

const http = require('http');
const net = require('net');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const Aedes = require('aedes');
const { WebSocketServer, createWebSocketStream } = require('ws');

const VERSION = '1.0.0';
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
const PORT = parseInt(arg('port', '8080'), 10);
const MQTT_PORT = parseInt(arg('mqtt-port', '1883'), 10);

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
const DATA_FILE = path.join(__dirname, 'prompter-data.json');

/* ---------- relay ---------- */
const aedes = Aedes();
const latestStatus = new Map(); // room id -> status object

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
    const id = packet.topic.split('/')[3];
    try { latestStatus.set(id, JSON.parse(packet.payload.toString('utf8'))); } catch (e) { /* ignore */ }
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
const CONFIG_JS = "/* Written by the Prompter server: use its built-in relay. */\nwindow.PROMPTER_CONFIG = { broker: 'local', server: true, version: '" + VERSION + "' };\n";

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
    const st = latestStatus.get(derive(code).id) || { online: false };
    return send(res, 200, JSON.stringify(st));
  }
  if (cmd === 'script') {
    if (req.method !== 'POST') return send(res, 405, JSON.stringify({ ok: false, error: 'POST the script text, or JSON with title and text.' }));
    const body = await readBody(req);
    let script;
    try { script = JSON.parse(body); } catch (e) { script = { title: '', text: body }; }
    if (!script || typeof script.text !== 'string' || !script.text.trim()) return send(res, 400, JSON.stringify({ ok: false, error: 'The script is empty.' }));
    await publish(topics + 'script', encrypt(code, { title: String(script.title || ''), text: script.text, rev: Date.now() }), true);
    return send(res, 200, JSON.stringify({ ok: true, sent: 'script', words: (script.text.match(/\S+/g) || []).length }));
  }
  if (!/^[a-z+\-]+$/.test(cmd)) return send(res, 400, JSON.stringify({ ok: false, error: 'Unknown command.' }));
  const msg = value ? cmd + ' ' + value : cmd;
  await publish(topics + 'cmd', msg, false);
  return send(res, 200, JSON.stringify({ ok: true, sent: msg }));
}

function serveFile(req, res, urlPath) {
  if (urlPath === '/js/config.js') return send(res, 200, CONFIG_JS, MIME['.js']);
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
  if (urlPath === '/health') return send(res, 200, JSON.stringify({ ok: true, version: VERSION }));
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
      if ((a.family === 'IPv4' || a.family === 4) && !a.internal) out.push(a.address);
    }
  }
  return out;
}

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error('\nPort ' + PORT + ' is already in use. Close the other program, or start with --port 8090.\n');
  else console.error(e);
  process.exit(1);
});

server.listen(PORT, () => {
  const ips = lanAddresses();
  const host = ips[0] || 'localhost';
  const line = (label, value) => console.log('  ' + (label + ':').padEnd(17) + value);
  console.log('\nUpstage Prompter server ' + VERSION + ' is running. No internet needed.\n');
  line('iPad prompter', 'http://' + host + ':' + PORT + '/prompter.html');
  line('Phone remote', 'http://' + host + ':' + PORT + '/remote.html');
  line('Companion HTTP', 'http://' + host + ':' + PORT + '/api/<ROOM CODE>/play');
  if (ips.length > 1) console.log('\n  This computer has more than one address: ' + ips.join(', ') + '\n  Use the one on the same Wi-Fi as the iPad and phone.');
  console.log('\nLeave this window open while you prompt. Press Ctrl+C to stop.\n');
});

const tcp = net.createServer(aedes.handle);
tcp.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.log('  Note: port ' + MQTT_PORT + ' is taken (is another MQTT broker running?), so Companion MQTT is off. HTTP commands still work.');
  else console.log('  Note: Companion MQTT is off (' + e.message + ').');
});
tcp.listen(MQTT_PORT, () => {
  console.log('  Companion MQTT:  ' + (lanAddresses()[0] || 'localhost') + ' port ' + MQTT_PORT);
});

process.on('SIGINT', () => { console.log('\nStopping.'); process.exit(0); });
