/* Upstage Prompter: the link between the iPad prompter and its remotes.
   Both sides join a "room" named by an 8-character code. The code is
   stretched with PBKDF2 into an AES key and a topic name, so the public
   relay only ever sees an unreadable topic and encrypted script text.

   Topics under upstage/prompter/v1/<id>/
     script  retained, encrypted  {title, text, rev}
     cmd     plain text commands  "play", "speed 4", {"cmd":"jump","value":50}
     status  retained, plain JSON from the prompter {online, playing, speed, pos, ...}
*/
(function (root) {
  'use strict';

  var BROKERS = [
    { id: 'emqx', name: 'EMQX public relay', ws: 'wss://broker.emqx.io:8084/mqtt', tcp: 'broker.emqx.io', port: 1883 },
    { id: 'hivemq', name: 'HiveMQ public relay', ws: 'wss://broker.hivemq.com:8884/mqtt', tcp: 'broker.hivemq.com', port: 1883 },
    { id: 'mosquitto', name: 'Mosquitto test relay', ws: 'wss://test.mosquitto.org:8081/mqtt', tcp: 'test.mosquitto.org', port: 1883 }
  ];
  var ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  function cleanCode(s) {
    return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8);
  }
  function validCode(s) {
    var c = cleanCode(s);
    if (c.length !== 8) return false;
    for (var i = 0; i < c.length; i++) if (ALPHABET.indexOf(c[i]) < 0) return false;
    return true;
  }
  function newCode() {
    var bytes = new Uint8Array(8), out = '';
    root.crypto.getRandomValues(bytes);
    for (var i = 0; i < 8; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
    return out;
  }
  function prettyCode(c) { c = cleanCode(c); return c.slice(0, 4) + '-' + c.slice(4); }

  function b64(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(s);
  }
  function unb64(str) {
    var s = atob(str), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function hex(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return s;
  }

  /* "local" is the relay built into the Prompter server (server/), on the
     same address the page came from. It needs no internet. */
  function localBroker() {
    var proto = root.location && root.location.protocol === 'https:' ? 'wss://' : 'ws://';
    var host = root.location ? root.location.host : 'localhost';
    return { id: 'local', name: 'Prompter server on ' + host, ws: proto + host + '/mqtt', tcp: host.split(':')[0], port: (root.PROMPTER_CONFIG && root.PROMPTER_CONFIG.mqttPort) || 1883, local: true };
  }
  function defaultBroker() {
    var c = root.PROMPTER_CONFIG || {};
    return c.broker || 'emqx';
  }

  /* A broker is one of the presets above, or any ws:// or wss:// address
     (your own Mosquitto, HiveMQ Cloud or EMQX Cloud relay). */
  function findBroker(id) {
    if (id && /^wss?:\/\//i.test(id)) {
      var host = id.replace(/^wss?:\/\//i, '').split(/[:/]/)[0];
      return { id: id, name: host, ws: id, tcp: host, port: 1883, custom: true };
    }
    if (id === 'local') return localBroker();
    for (var i = 0; i < BROKERS.length; i++) if (BROKERS[i].id === id) return BROKERS[i];
    return id ? BROKERS[0] : findBroker(defaultBroker());
  }

  /* Encryption. Pages served over https (GitHub Pages) use the browser's
     built-in WebCrypto. Pages served over plain http from the local server
     can't, because browsers keep WebCrypto for secure pages, so they load
     vendor/forge.min.js and do the same AES-GCM and PBKDF2 in JavaScript.
     Both give identical results, so the two can talk to each other. */
  var SALT = 'upstage-prompter-v1', ITER = 20000;

  function nativeCrypto() {
    return !!(root.crypto && root.crypto.subtle && root.isSecureContext !== false);
  }
  function hasCrypto() { return nativeCrypto() || !!root.forge; }

  var forgeLoading = null;
  function ensureCrypto() {
    if (hasCrypto()) return Promise.resolve();
    if (forgeLoading) return forgeLoading;
    forgeLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      var here = document.querySelector('script[src*="link.js"]');
      s.src = here ? here.getAttribute('src').replace(/js\/link\.js.*$/, 'vendor/forge.min.js') : 'vendor/forge.min.js';
      s.onload = function () { root.forge ? resolve() : reject(new Error('forge missing')); };
      s.onerror = function () { reject(new Error('Could not load the encryption library')); };
      document.head.appendChild(s);
    });
    return forgeLoading;
  }

  function bytesToStr(b) { var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return s; }
  function strToBytes(s) { var b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; }

  /* Derive the AES key and the topic id from the room code. */
  function derive(code) {
    var pass = cleanCode(code);
    if (nativeCrypto()) {
      var subtle = root.crypto.subtle;
      return subtle.importKey('raw', enc.encode(pass), { name: 'PBKDF2' }, false, ['deriveBits'])
        .then(function (base) {
          return subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITER, hash: 'SHA-256' }, base, 512);
        })
        .then(function (bits) {
          var all = new Uint8Array(bits);
          return subtle.importKey('raw', all.slice(0, 32), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
            .then(function (key) { return { key: key, id: hex(all.slice(32, 44)) }; });
        });
    }
    return ensureCrypto().then(function () {
      var f = root.forge;
      var all = strToBytes(f.pkcs5.pbkdf2(pass, SALT, ITER, 64, f.md.sha256.create()));
      return { key: bytesToStr(all.slice(0, 32)), id: hex(all.slice(32, 44)) };
    });
  }

  function aesEncrypt(key, iv, plain) {
    if (typeof key !== 'string') {
      return root.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plain)
        .then(function (ct) { return new Uint8Array(ct); });
    }
    var f = root.forge;
    var c = f.cipher.createCipher('AES-GCM', key);
    c.start({ iv: bytesToStr(iv), tagLength: 128 });
    c.update(f.util.createBuffer(bytesToStr(plain)));
    c.finish();
    return Promise.resolve(strToBytes(c.output.getBytes() + c.mode.tag.getBytes()));
  }

  function aesDecrypt(key, iv, data) {
    if (typeof key !== 'string') {
      return root.crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, data)
        .then(function (pt) { return new Uint8Array(pt); });
    }
    var f = root.forge;
    if (data.length < 16) return Promise.reject(new Error('short'));
    var d = f.cipher.createDecipher('AES-GCM', key);
    d.start({ iv: bytesToStr(iv), tagLength: 128, tag: f.util.createBuffer(bytesToStr(data.subarray(data.length - 16))) });
    d.update(f.util.createBuffer(bytesToStr(data.subarray(0, data.length - 16))));
    return d.finish() ? Promise.resolve(strToBytes(d.output.getBytes())) : Promise.reject(new Error('bad tag'));
  }

  function cfg() { return root.PROMPTER_CONFIG || {}; }

  /* A random id for this phone or iPad, kept on the device. The iPad gives
     control to the first phone that joins its session, by this id. */
  function deviceId() {
    var id = store('device');
    if (!id || !/^[0-9a-f]{16}$/.test(id)) {
      var b = new Uint8Array(8);
      root.crypto.getRandomValues(b);
      id = '';
      for (var i = 0; i < b.length; i++) id += (b[i] < 16 ? '0' : '') + b[i].toString(16);
      store('device', id);
    }
    return id;
  }

  function Room(code, opts) {
    this.code = cleanCode(code);
    this.opts = opts || {};
    /* plain: also take and send plain-text commands and status, for
       Companion. Only the Prompter server on a local network turns it on.
       Online, every message is sealed with the room key, so someone who
       watches the public relay can neither read nor send anything. */
    this.plain = this.opts.plain !== undefined ? !!this.opts.plain : !!cfg().plain;
    this.from = this.opts.from || deviceId();
    this.seq = Date.now();
    this.chain = Promise.resolve();
    this.broker = findBroker(this.opts.broker);
    this.role = this.opts.role || 'remote';
    this.handlers = {};
    this.key = null;
    this.base = null;
    this.client = null;
    this.state = 'starting';
  }

  Room.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); return this; };
  Room.prototype._emit = function (ev, a, b) {
    var list = this.handlers[ev] || [];
    for (var i = 0; i < list.length; i++) {
      try { list[i](a, b); } catch (e) { console.error(e); }
    }
  };
  Room.prototype._setState = function (s, detail) { this.state = s; this._emit('state', s, detail); };

  Room.prototype.start = function () {
    var self = this;
    this._setState('connecting');
    return derive(this.code).then(function (d) {
      self.key = d.key;
      self.id = d.id;
      self.base = 'upstage/prompter/v1/' + d.id + '/';
      if (self.role !== 'prompter') return null;
      return self.plain ? JSON.stringify({ online: false }) : self.encrypt({ online: false, n: self.seq });
    }).then(function (willText) {
      var will = willText ? { topic: self.base + 'status', payload: willText, retain: true } : null;
      var c = new root.MqttLite(self.broker.ws, { will: will, keepalive: 20 });
      self.client = c;
      c.on('connect', function () {
        self._setState('online');
        self._emit('connect');
      });
      c.on('close', function () { self._setState('connecting'); });
      c.on('error', function () { /* close follows and retries */ });
      c.on('message', function (topic, payload) { self._onMessage(topic, payload); });
      if (self.role === 'prompter') {
        c.subscribe(self.base + 'script');
        c.subscribe(self.base + 'cmd');
      } else {
        c.subscribe(self.base + 'script');
        c.subscribe(self.base + 'status');
      }
      c.connect();
    }).catch(function (e) {
      console.error(e);
      self._setState('error', 'Could not set up encryption on this device.');
    });
  };

  Room.prototype.stop = function () { if (this.client) this.client.end(); };

  function sealed(text) { return /^\s*\{\s*"e"\s*:\s*1\b/.test(text); }

  Room.prototype._onMessage = function (topic, payload) {
    var self = this;
    var name = topic.slice(this.base.length);
    var text = dec.decode(payload);
    if (name === 'cmd') {
      if (sealed(text)) {
        this.decrypt(text).then(function (o) {
          if (!o || typeof o.c !== 'string') return;
          self._emit('cmd', { cmd: o.c.toLowerCase(), value: o.v === null ? undefined : o.v, from: String(o.f || ''), n: +o.n || 0 });
        });
      } else if (this.plain) {
        var c = parseCommand(text);
        c.plain = true;
        this._emit('cmd', c);
      }
    } else if (name === 'status') {
      if (sealed(text)) {
        this.decrypt(text).then(function (o) { if (o) self._emit('status', o); });
        return;
      }
      if (!this.plain) return;
      var st = null;
      try { st = JSON.parse(text); } catch (e) { return; }
      this._emit('status', st);
    } else if (name === 'script') {
      if (!text) { this._emit('script', null); return; }
      this.decrypt(text).then(function (obj) { if (obj) self._emit('script', obj); });
    }
  };

  Room.prototype.encrypt = function (obj) {
    var iv = new Uint8Array(12);
    root.crypto.getRandomValues(iv);
    return aesEncrypt(this.key, iv, enc.encode(JSON.stringify(obj)))
      .then(function (ct) { return JSON.stringify({ e: 1, iv: b64(iv), d: b64(ct) }); });
  };

  Room.prototype.decrypt = function (text) {
    var box;
    try { box = JSON.parse(text); } catch (e) { return Promise.resolve(null); }
    if (!box || box.e !== 1) return Promise.resolve(null);
    return aesDecrypt(this.key, unb64(box.iv), unb64(box.d))
      .then(function (pt) { return JSON.parse(dec.decode(pt)); })
      .catch(function () { return null; });
  };

  Room.prototype.sendScript = function (script) {
    var self = this;
    if (!this.client || !this.client.connected) return Promise.resolve(false);
    var s = { title: script.title, text: script.text, rev: script.rev, f: this.from };
    return this.encrypt(s).then(function (box) { return self.client.publish(self.base + 'script', box, true); });
  };

  Room.prototype.clearScript = function () {
    if (!this.client || !this.client.connected) return false;
    return this.client.publish(this.base + 'script', '', true);
  };

  /* Commands are sealed with the room key and carry this device's id and a
     number that only goes up, so a copied message can't be played back. */
  Room.prototype.send = function (cmd, value) {
    var self = this;
    if (!this.client || !this.client.connected) return false;
    var msg = { c: cmd, v: value === undefined ? null : value, f: this.from, n: ++this.seq };
    this.chain = this.chain.then(function () {
      return self.encrypt(msg).then(function (box) {
        if (self.client && self.client.connected) self.client.publish(self.base + 'cmd', box, false);
      });
    }).catch(function () { /* keep going */ });
    return true;
  };

  Room.prototype.sendStatus = function (st) {
    var self = this;
    if (!this.client || !this.client.connected) return false;
    if (this.plain) return this.client.publish(this.base + 'status', JSON.stringify(st), true);
    this.chain = this.chain.then(function () {
      return self.encrypt(st).then(function (box) {
        if (self.client && self.client.connected) self.client.publish(self.base + 'status', box, true);
      });
    }).catch(function () { /* keep going */ });
    return true;
  };

  Room.prototype.topics = function () {
    return { cmd: this.base + 'cmd', status: this.base + 'status' };
  };

  /* Commands come as plain words ("play", "speed 4", "jump 50") so that
     Companion's Generic MQTT module can send them, or as JSON. */
  function parseCommand(text) {
    text = String(text || '').trim();
    if (text.charAt(0) === '{') {
      try {
        var o = JSON.parse(text);
        return { cmd: String(o.cmd || o.c || '').toLowerCase(), value: o.value !== undefined ? o.value : o.v };
      } catch (e) { return { cmd: '' }; }
    }
    var m = text.match(/^([a-zA-Z+\-]+)\s*[: ]?\s*(.*)$/);
    if (!m) return { cmd: text.toLowerCase() };
    var v = m[2] === '' ? undefined : m[2];
    return { cmd: m[1].toLowerCase(), value: v };
  }

  /* Turn script text into blocks: "# Heading" lines are sections you can
     jump to, a line that is only [in brackets] is a cue note, and blank
     lines split paragraphs. */
  function parseScript(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    var blocks = [], para = [];
    function flush() {
      if (para.length) { blocks.push({ type: 'p', text: para.join('\n') }); para = []; }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var t = line.trim();
      if (!t) { flush(); continue; }
      if (/^#+\s*/.test(t)) { flush(); blocks.push({ type: 'h', text: t.replace(/^#+\s*/, '') }); continue; }
      if (/^\[[^\]]*\]$/.test(t)) { flush(); blocks.push({ type: 'cue', text: t.slice(1, -1) }); continue; }
      para.push(line.replace(/\s+$/, ''));
    }
    flush();
    return blocks;
  }

  function sections(blocks) {
    var out = [];
    for (var i = 0; i < blocks.length; i++) if (blocks[i].type === 'h') out.push({ index: i, text: blocks[i].text });
    return out;
  }

  function wordCount(text) {
    var m = String(text || '').replace(/^#.*$/gm, '').replace(/\[[^\]]*\]/g, '').match(/\S+/g);
    return m ? m.length : 0;
  }

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(root.localStorage.getItem('upstage-prompter:' + key));
      root.localStorage.setItem('upstage-prompter:' + key, JSON.stringify(val));
    } catch (e) { return null; }
    return val;
  }

  function readHash() {
    var out = {};
    var h = (root.location.hash || '').replace(/^#/, '');
    if (!h) return out;
    var parts = h.split('&');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv.length === 1) out.room = kv[0];
      else out[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    }
    return out;
  }

  root.PrompterLink = {
    BROKERS: BROKERS,
    Room: Room,
    newCode: newCode,
    cleanCode: cleanCode,
    validCode: validCode,
    prettyCode: prettyCode,
    findBroker: findBroker,
    defaultBroker: defaultBroker,
    localBroker: localBroker,
    ensureCrypto: ensureCrypto,
    parseCommand: parseCommand,
    parseScript: parseScript,
    sections: sections,
    wordCount: wordCount,
    store: store,
    readHash: readHash,
    deviceId: deviceId,
    config: cfg,
    hasCrypto: hasCrypto,
    _crypto: { derive: derive, encrypt: aesEncrypt, decrypt: aesDecrypt }
  };
})(typeof window !== 'undefined' ? window : globalThis);
