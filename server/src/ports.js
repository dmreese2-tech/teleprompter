/* Upstage Systems port registry.

   Every Upstage app that listens on a network port records its ports in
   one shared file, so a new app can pick ports nobody else uses, even when
   the other app isn't running right now:

     Windows: %ProgramData%\Upstage Systems\ports.json
     macOS:   ~/Library/Application Support/Upstage Systems/ports.json
     Linux:   ~/.config/upstage-systems/ports.json

   {
     "version": 1,
     "apps": {
       "prompter": { "name": "Upstage Prompter", "ports": { "http": 8420, "mqtt": 1883 },
                     "updated": "2026-12-22T22:00:00.000Z", "path": "C:\\...\\prompter-server.js" }
     }
   }

   Each app reads the file, avoids every port another app lists (and the
   well-known ports below), tests that the port is free, then writes its own
   entry. Upstage apps use 8400 to 8499 for their web pages. See
   UPSTAGE-PORTS.md in the repo for the full list. */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');

/* Ports other show software uses, so Upstage apps stay off them even when
   that software isn't running. */
const KNOWN = [
  { app: 'cue-flash', name: 'CueControl (Cue Flash)', ports: { http: 3000 } },
  { app: 'bitfocus-companion', name: 'Bitfocus Companion', ports: { web: 8000, satellite: 16622, satelliteWs: 16623 } },
  { app: 'vmix', name: 'vMix web controller', ports: { web: 8088 } },
  { app: 'qlab', name: 'QLab', ports: { osc: 53000, oscReply: 53001 } }
];

function registryFile() {
  if (process.env.UPSTAGE_PORTS_FILE) return process.env.UPSTAGE_PORTS_FILE;
  if (process.platform === 'win32') {
    const base = process.env.ProgramData || process.env.PROGRAMDATA || 'C:\\ProgramData';
    return path.join(base, 'Upstage Systems', 'ports.json');
  }
  if (process.platform === 'darwin') return path.join(os.homedir(), 'Library', 'Application Support', 'Upstage Systems', 'ports.json');
  return path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'upstage-systems', 'ports.json');
}

function read() {
  try {
    const data = JSON.parse(fs.readFileSync(registryFile(), 'utf8'));
    if (data && typeof data.apps === 'object') return data;
  } catch (e) { /* missing or unreadable: start fresh */ }
  return { version: 1, apps: {} };
}

function write(appId, entry) {
  const file = registryFile();
  try {
    const data = read();
    if (entry) data.apps[appId] = Object.assign({}, entry, { updated: new Date().toISOString() });
    else delete data.apps[appId];
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.' + process.pid + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
    return true;
  } catch (e) {
    return false;
  }
}

/* Every port that belongs to some other app: { port: "App name" }. */
function taken(appId) {
  const out = {};
  const add = (name, ports) => {
    for (const k of Object.keys(ports || {})) {
      const p = parseInt(ports[k], 10);
      if (p > 0 && !out[p]) out[p] = name;
    }
  };
  const data = read();
  for (const id of Object.keys(data.apps)) {
    if (id !== appId) add(data.apps[id].name || id, data.apps[id].ports);
  }
  for (const k of KNOWN) {
    if (k.app !== appId && !data.apps[k.app]) add(k.name, k.ports);
  }
  return out;
}

function canBind(port, host) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.listen({ port, host: host || '0.0.0.0', exclusive: true }, () => s.close(() => resolve(true)));
  });
}

/* Candidates in order: the port this app used last time, its preferred
   port, then the next 30 above it. */
function candidates(saved, preferred) {
  const list = [];
  const push = (p) => { p = parseInt(p, 10); if (p > 0 && p < 65536 && list.indexOf(p) < 0) list.push(p); };
  push(saved);
  for (let i = 0; i <= 30; i++) push(preferred + i);
  return list;
}

/* Plan ports without opening them for real. notes explains every port that
   was skipped and why. */
async function plan(appId, wanted) {
  const others = taken(appId);
  const mine = (read().apps[appId] || {}).ports || {};
  const chosen = {}, notes = [];
  const used = {};
  for (const kind of Object.keys(wanted)) {
    const w = wanted[kind];
    if (w.fixed) { chosen[kind] = w.fixed; continue; }
    for (const p of candidates(mine[kind], w.preferred)) {
      if (used[p]) continue;
      if (others[p]) { if (p === w.preferred || p === mine[kind]) notes.push(kind + ' port ' + p + ' belongs to ' + others[p]); continue; }
      if (!(await canBind(p))) { if (p === w.preferred || p === mine[kind]) notes.push(kind + ' port ' + p + ' is in use by another program on this computer'); continue; }
      chosen[kind] = p;
      used[p] = true;
      break;
    }
    if (!chosen[kind]) notes.push('No free ' + kind + ' port found near ' + w.preferred);
  }
  return { ports: chosen, notes, file: registryFile(), others };
}

module.exports = { registryFile, read, write, taken, canBind, plan, KNOWN };
