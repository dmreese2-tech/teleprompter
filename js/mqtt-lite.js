/* Upstage Prompter: a small MQTT 3.1.1 client over WebSocket.
   Written in plain ES2017 so it runs on old iPads (iOS 12 Safari and later).
   Supports QoS 0 publish and subscribe, retained messages, a last-will
   message, keepalive pings and automatic reconnect. */
(function (root) {
  'use strict';

  var enc = new TextEncoder();
  var dec = new TextDecoder();

  function strBytes(s) {
    var b = enc.encode(s);
    var out = new Uint8Array(b.length + 2);
    out[0] = b.length >> 8; out[1] = b.length & 255;
    out.set(b, 2);
    return out;
  }

  function concat(parts) {
    var len = 0, i;
    for (i = 0; i < parts.length; i++) len += parts[i].length;
    var out = new Uint8Array(len), off = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], off); off += parts[i].length; }
    return out;
  }

  function lenBytes(n) {
    var out = [];
    do {
      var d = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) d |= 128;
      out.push(d);
    } while (n > 0);
    return new Uint8Array(out);
  }

  function packet(type, body) {
    return concat([new Uint8Array([type]), lenBytes(body.length), body]);
  }

  function toBytes(payload) {
    if (payload instanceof Uint8Array) return payload;
    return enc.encode(String(payload));
  }

  function MqttLite(url, opts) {
    this.url = url;
    this.opts = opts || {};
    this.clientId = this.opts.clientId || ('up-' + Math.random().toString(36).slice(2, 12));
    this.keepalive = this.opts.keepalive || 30;
    this.subs = {};
    this.ws = null;
    this.buf = new Uint8Array(0);
    this.connected = false;
    this.closedByUser = false;
    this.retryMs = 1000;
    this.nextId = 1;
    this.handlers = { message: [], connect: [], close: [], error: [] };
    this._pingTimer = null;
    this._retryTimer = null;
  }

  MqttLite.prototype.on = function (ev, fn) { this.handlers[ev].push(fn); return this; };
  MqttLite.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1), list = this.handlers[ev];
    for (var i = 0; i < list.length; i++) {
      try { list[i].apply(null, args); } catch (e) { if (root.console) console.error(e); }
    }
  };

  MqttLite.prototype.connect = function () {
    var self = this;
    this.closedByUser = false;
    clearTimeout(this._retryTimer);
    var ws;
    try {
      ws = new WebSocket(this.url, ['mqtt']);
    } catch (e) {
      this._emit('error', e);
      this._scheduleRetry();
      return;
    }
    ws.binaryType = 'arraybuffer';
    this.ws = ws;
    this.buf = new Uint8Array(0);
    ws.onopen = function () { self._sendConnect(); };
    ws.onmessage = function (ev) {
      if (typeof ev.data === 'string') return;
      self.buf = concat([self.buf, new Uint8Array(ev.data)]);
      self._drain();
    };
    ws.onerror = function (e) { self._emit('error', e); };
    ws.onclose = function () {
      var was = self.connected;
      self.connected = false;
      clearInterval(self._pingTimer);
      if (self.ws === ws) self.ws = null;
      self._emit('close', was);
      if (!self.closedByUser) self._scheduleRetry();
    };
  };

  MqttLite.prototype._scheduleRetry = function () {
    var self = this;
    clearTimeout(this._retryTimer);
    this._retryTimer = setTimeout(function () { self.connect(); }, this.retryMs);
    this.retryMs = Math.min(this.retryMs * 2, 15000);
  };

  MqttLite.prototype._raw = function (bytes) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(bytes.buffer.byteLength === bytes.length ? bytes.buffer : bytes.slice().buffer);
      return true;
    }
    return false;
  };

  MqttLite.prototype._sendConnect = function () {
    var will = this.opts.will;
    var flags = 0x02; // clean session
    var parts = [strBytes('MQTT'), new Uint8Array([4]), null, new Uint8Array([this.keepalive >> 8, this.keepalive & 255]), strBytes(this.clientId)];
    if (will) {
      flags |= 0x04;
      if (will.retain) flags |= 0x20;
      var wp = toBytes(will.payload);
      parts.push(strBytes(will.topic));
      parts.push(new Uint8Array([wp.length >> 8, wp.length & 255]));
      parts.push(wp);
    }
    parts[2] = new Uint8Array([flags]);
    this._raw(packet(0x10, concat(parts)));
  };

  MqttLite.prototype._drain = function () {
    while (this.buf.length >= 2) {
      var mult = 1, len = 0, i = 1, b;
      do {
        if (i >= this.buf.length) return; // need more bytes
        b = this.buf[i++];
        len += (b & 127) * mult;
        mult *= 128;
      } while (b & 128);
      if (this.buf.length < i + len) return;
      var head = this.buf[0];
      var body = this.buf.subarray(i, i + len);
      this.buf = this.buf.slice(i + len);
      this._handle(head, body);
    }
  };

  MqttLite.prototype._handle = function (head, body) {
    var type = head >> 4;
    var self = this;
    if (type === 2) { // CONNACK
      if (body[1] !== 0) { this._emit('error', new Error('Broker refused connection (' + body[1] + ')')); return; }
      this.connected = true;
      this.retryMs = 1000;
      clearInterval(this._pingTimer);
      this._pingTimer = setInterval(function () { self._raw(new Uint8Array([0xC0, 0])); }, this.keepalive * 1000 * 0.8);
      var topics = Object.keys(this.subs);
      for (var t = 0; t < topics.length; t++) this._sendSub(topics[t]);
      this._emit('connect');
    } else if (type === 3) { // PUBLISH
      var qos = (head >> 1) & 3;
      var tlen = (body[0] << 8) | body[1];
      var topic = dec.decode(body.subarray(2, 2 + tlen));
      var off = 2 + tlen;
      if (qos > 0) {
        var pid = (body[off] << 8) | body[off + 1];
        off += 2;
        if (qos === 1) this._raw(new Uint8Array([0x40, 2, pid >> 8, pid & 255]));
      }
      var payload = body.subarray(off);
      this._emit('message', topic, payload, !!(head & 1));
    }
    // SUBACK (9), PINGRESP (13) need no action.
  };

  MqttLite.prototype._sendSub = function (topic) {
    var id = this.nextId++ & 0xFFFF || 1;
    this._raw(packet(0x82, concat([new Uint8Array([id >> 8, id & 255]), strBytes(topic), new Uint8Array([0])])));
  };

  MqttLite.prototype.subscribe = function (topic) {
    this.subs[topic] = true;
    if (this.connected) this._sendSub(topic);
  };

  MqttLite.prototype.publish = function (topic, payload, retain) {
    if (!this.connected) return false;
    var p = toBytes(payload);
    return this._raw(packet(0x30 | (retain ? 1 : 0), concat([strBytes(topic), p])));
  };

  MqttLite.prototype.end = function () {
    this.closedByUser = true;
    clearTimeout(this._retryTimer);
    clearInterval(this._pingTimer);
    if (this.ws) {
      this._raw(new Uint8Array([0xE0, 0]));
      try { this.ws.close(); } catch (e) { /* ignore */ }
    }
  };

  MqttLite.decode = function (bytes) { return dec.decode(bytes); };

  root.MqttLite = MqttLite;
})(typeof window !== 'undefined' ? window : globalThis);
