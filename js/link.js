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

  /* A broker is one of the presets above, or any ws:// or wss:// address
     (your own Mosquitto, HiveMQ Cloud or EMQX Cloud relay). */
  function findBroker(id) {
    if (id && /^wss?:\/\//i.test(id)) {
      var host = id.replace(/^wss?:\/\//i, '').split(/[:/]/)[0];
      return { id: id, name: host, ws: id, tcp: host, port: 1883, custom: true };
    }
    for (var i = 0; i < BROKERS.length; i++) if (BROKERS[i].id === id) return BROKERS[i];
    return BROKERS[0];
  }

  function hasCrypto() {
    return !!(root.crypto && root.crypto.subtle && root.isSecureContext !== false);
  }

  /* Derive the AES key and the topic id from the room code. */
  function derive(code) {
    var subtle = root.crypto.subtle;
    return subtle.importKey('raw', enc.encode(cleanCode(code)), { name: 'PBKDF2' }, false, ['deriveBits'])
      .then(function (base) {
        return subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('upstage-prompter-v1'), iterations: 20000, hash: 'SHA-256' }, base, 512);
      })
      .then(function (bits) {
        var all = new Uint8Array(bits);
        return subtle.importKey('raw', all.slice(0, 32), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
          .then(function (key) { return { key: key, id: hex(all.slice(32, 44)) }; });
      });
  }

  function Room(code, opts) {
    this.code = cleanCode(code);
    this.opts = opts || {};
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
    if (!hasCrypto()) {
      this._setState('error', 'This browser can\u2019t encrypt. Open the page over https.');
      return Promise.resolve();
    }
    this._setState('connecting');
    return derive(this.code).then(function (d) {
      self.key = d.key;
      self.id = d.id;
      self.base = 'upstage/prompter/v1/' + d.id + '/';
      var will = null;
      if (self.role === 'prompter') {
        will = { topic: self.base + 'status', payload: JSON.stringify({ online: false }), retain: true };
      }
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

  Room.prototype._onMessage = function (topic, payload) {
    var self = this;
    var name = topic.slice(this.base.length);
    var text = dec.decode(payload);
    if (name === 'cmd') {
      this._emit('cmd', parseCommand(text));
    } else if (name === 'status') {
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
    return root.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, this.key, enc.encode(JSON.stringify(obj)))
      .then(function (ct) { return JSON.stringify({ e: 1, iv: b64(iv), d: b64(new Uint8Array(ct)) }); });
  };

  Room.prototype.decrypt = function (text) {
    var box;
    try { box = JSON.parse(text); } catch (e) { return Promise.resolve(null); }
    if (!box || box.e !== 1) return Promise.resolve(null);
    return root.crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, this.key, unb64(box.d))
      .then(function (pt) { return JSON.parse(dec.decode(new Uint8Array(pt))); })
      .catch(function () { return null; });
  };

  Room.prototype.sendScript = function (script) {
    var self = this;
    if (!this.client || !this.client.connected) return Promise.resolve(false);
    return this.encrypt(script).then(function (box) { return self.client.publish(self.base + 'script', box, true); });
  };

  Room.prototype.clearScript = function () {
    if (!this.client || !this.client.connected) return false;
    return this.client.publish(this.base + 'script', '', true);
  };

  Room.prototype.send = function (cmd, value) {
    if (!this.client || !this.client.connected) return false;
    var msg = value === undefined ? cmd : cmd + ' ' + value;
    return this.client.publish(this.base + 'cmd', msg, false);
  };

  Room.prototype.sendStatus = function (st) {
    if (!this.client || !this.client.connected) return false;
    return this.client.publish(this.base + 'status', JSON.stringify(st), true);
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
    parseCommand: parseCommand,
    parseScript: parseScript,
    sections: sections,
    wordCount: wordCount,
    store: store,
    readHash: readHash,
    hasCrypto: hasCrypto
  };
})(typeof window !== 'undefined' ? window : globalThis);
