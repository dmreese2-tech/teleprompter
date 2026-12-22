#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
}, __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
)), __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);

// node_modules/xtend/immutable.js
var require_immutable = __commonJS({
  "node_modules/xtend/immutable.js"(exports2, module2) {
    module2.exports = extend;
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function extend() {
      for (var target = {}, i = 0; i < arguments.length; i++) {
        var source = arguments[i];
        for (var key in source)
          hasOwnProperty.call(source, key) && (target[key] = source[key]);
      }
      return target;
    }
  }
});

// node_modules/reusify/reusify.js
var require_reusify = __commonJS({
  "node_modules/reusify/reusify.js"(exports2, module2) {
    "use strict";
    function reusify(Constructor) {
      var head = new Constructor(), tail = head;
      function get() {
        var current = head;
        return current.next ? head = current.next : (head = new Constructor(), tail = head), current.next = null, current;
      }
      function release(obj) {
        tail.next = obj, tail = obj;
      }
      return {
        get,
        release
      };
    }
    module2.exports = reusify;
  }
});

// node_modules/fastparallel/parallel.js
var require_parallel = __commonJS({
  "node_modules/fastparallel/parallel.js"(exports2, module2) {
    "use strict";
    var xtend = require_immutable(), reusify = require_reusify(), defaults = {
      released: nop,
      results: !0
    };
    function fastparallel(options) {
      options = xtend(defaults, options);
      var released = options.released, queue = reusify(options.results ? ResultsHolder : NoResultsHolder), queueSingleCaller = reusify(SingleCaller), goArray = options.results ? goResultsArray : goNoResultsArray, goFunc = options.results ? goResultsFunc : goNoResultsFunc;
      return parallel;
      function parallel(that, toCall, arg2, done) {
        var holder = queue.get();
        done = done || nop, toCall.length === 0 ? (done.call(that), released(holder)) : (holder._callback = done, holder._callThat = that, holder._release = release, typeof toCall == "function" ? goFunc(that, toCall, arg2, holder) : goArray(that, toCall, arg2, holder), holder._count === 0 && holder.release());
      }
      function release(holder) {
        queue.release(holder), released(holder);
      }
      function singleCallerRelease(holder) {
        queueSingleCaller.release(holder);
      }
      function goResultsFunc(that, toCall, arg2, holder) {
        var singleCaller = null;
        holder._count = arg2.length, holder._results = new Array(holder._count);
        for (var i = 0; i < arg2.length; i++)
          singleCaller = queueSingleCaller.get(), singleCaller._release = singleCallerRelease, singleCaller.parent = holder, singleCaller.pos = i, that ? toCall.call(that, arg2[i], singleCaller.release) : toCall(arg2[i], singleCaller.release);
      }
      function goResultsArray(that, funcs, arg2, holder) {
        var sc = null, tc = nop;
        holder._count = funcs.length, holder._results = new Array(holder._count);
        for (var i = 0; i < funcs.length; i++)
          sc = queueSingleCaller.get(), sc._release = singleCallerRelease, sc.parent = holder, sc.pos = i, tc = funcs[i], that ? tc.length === 1 ? tc.call(that, sc.release) : tc.call(that, arg2, sc.release) : tc.length === 1 ? tc(sc.release) : tc(arg2, sc.release);
      }
      function goNoResultsFunc(that, toCall, arg2, holder) {
        holder._count = arg2.length;
        for (var i = 0; i < arg2.length; i++)
          that ? toCall.call(that, arg2[i], holder.release) : toCall(arg2[i], holder.release);
      }
      function goNoResultsArray(that, funcs, arg2, holder) {
        var toCall = null;
        holder._count = funcs.length;
        for (var i = 0; i < funcs.length; i++)
          toCall = funcs[i], that ? toCall.length === 1 ? toCall.call(that, holder.release) : toCall.call(that, arg2, holder.release) : toCall.length === 1 ? toCall(holder.release) : toCall(arg2, holder.release);
      }
    }
    function NoResultsHolder() {
      this._count = -1, this._callback = nop, this._callThat = null, this._release = null, this.next = null;
      var that = this, i = 0;
      this.release = function() {
        var cb = that._callback;
        (++i === that._count || that._count === 0) && (that._callThat ? cb.call(that._callThat) : cb(), that._callback = nop, that._callThat = null, i = 0, that._release(that));
      };
    }
    function SingleCaller() {
      this.pos = -1, this._release = nop, this.parent = null, this.next = null;
      var that = this;
      this.release = function(err, result) {
        that.parent.release(err, that.pos, result), that.pos = -1, that.parent = null, that._release(that);
      };
    }
    function ResultsHolder() {
      this._count = -1, this._callback = nop, this._results = null, this._err = null, this._callThat = null, this._release = nop, this.next = null;
      var that = this, i = 0;
      this.release = function(err, pos, result) {
        that._err = that._err || err, pos >= 0 && (that._results[pos] = result);
        var cb = that._callback;
        (++i === that._count || that._count === 0) && (that._callThat ? cb.call(that._callThat, that._err, that._results) : cb(that._err, that._results), that._callback = nop, that._results = null, that._err = null, that._callThat = null, i = 0, that._release(that));
      };
    }
    function nop() {
    }
    module2.exports = fastparallel;
  }
});

// node_modules/fastseries/series.js
var require_series = __commonJS({
  "node_modules/fastseries/series.js"(exports2, module2) {
    "use strict";
    var defaults = {
      results: !0
    };
    function fastseries(options) {
      options = Object.assign({}, defaults, options);
      var seriesEach, seriesList;
      return options.results ? (seriesEach = resultEach, seriesList = resultList) : (seriesEach = noResultEach, seriesList = noResultList), series;
      function series(that, toCall, arg2, done) {
        if (done = (done || nop).bind(that), toCall.length === 0)
          done.call(that);
        else if (toCall.bind)
          that && (toCall = toCall.bind(that)), seriesEach(toCall, arg2, done);
        else {
          var _list;
          if (that) {
            var length = toCall.length;
            _list = new Array(length);
            for (var i = 0; i < length; i++)
              _list[i] = toCall[i].bind(that);
          } else
            _list = toCall;
          seriesList(_list, arg2, done);
        }
      }
    }
    function noResultEach(each, list, cb) {
      var i = 0, length = list.length;
      release();
      function release() {
        i < length ? makeCallTwo(each, list[i++], release) : cb();
      }
    }
    function noResultList(list, arg2, cb) {
      var i = 0, length = list.length, makeCall;
      list[0].length === 1 ? makeCall = makeCallOne : makeCall = makeCallTwo, release();
      function release() {
        i < length ? makeCall(list[i++], arg2, release) : cb();
      }
    }
    function resultEach(each, list, cb) {
      var i = 0, length = list.length, results = new Array(length);
      release(null, null);
      function release(err, result) {
        if (err) {
          cb(err);
          return;
        }
        i > 0 && (results[i - 1] = result), i < length ? makeCallTwo(each, list[i++], release) : cb(null, results);
      }
    }
    function resultList(list, arg2, cb) {
      var i = 0, length = list.length, makeCall;
      list[0].length === 1 ? makeCall = makeCallOne : makeCall = makeCallTwo;
      var results = new Array(length);
      release(null, null);
      function release(err, result) {
        if (err) {
          cb(err);
          return;
        }
        i > 0 && (results[i - 1] = result), i < length ? makeCall(list[i++], arg2, release) : cb(null, results);
      }
    }
    function makeCallOne(cb, arg2, release) {
      cb(release);
    }
    function makeCallTwo(cb, arg2, release) {
      cb(arg2, release);
    }
    function nop() {
    }
    module2.exports = fastseries;
  }
});

// node_modules/uuid/dist/esm-node/max.js
var max_default, init_max = __esm({
  "node_modules/uuid/dist/esm-node/max.js"() {
    max_default = "ffffffff-ffff-ffff-ffff-ffffffffffff";
  }
});

// node_modules/uuid/dist/esm-node/nil.js
var nil_default, init_nil = __esm({
  "node_modules/uuid/dist/esm-node/nil.js"() {
    nil_default = "00000000-0000-0000-0000-000000000000";
  }
});

// node_modules/uuid/dist/esm-node/regex.js
var regex_default, init_regex = __esm({
  "node_modules/uuid/dist/esm-node/regex.js"() {
    regex_default = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/i;
  }
});

// node_modules/uuid/dist/esm-node/validate.js
function validate(uuid) {
  return typeof uuid == "string" && regex_default.test(uuid);
}
var validate_default, init_validate = __esm({
  "node_modules/uuid/dist/esm-node/validate.js"() {
    init_regex();
    validate_default = validate;
  }
});

// node_modules/uuid/dist/esm-node/parse.js
function parse(uuid) {
  if (!validate_default(uuid))
    throw TypeError("Invalid UUID");
  let v, arr = new Uint8Array(16);
  return arr[0] = (v = parseInt(uuid.slice(0, 8), 16)) >>> 24, arr[1] = v >>> 16 & 255, arr[2] = v >>> 8 & 255, arr[3] = v & 255, arr[4] = (v = parseInt(uuid.slice(9, 13), 16)) >>> 8, arr[5] = v & 255, arr[6] = (v = parseInt(uuid.slice(14, 18), 16)) >>> 8, arr[7] = v & 255, arr[8] = (v = parseInt(uuid.slice(19, 23), 16)) >>> 8, arr[9] = v & 255, arr[10] = (v = parseInt(uuid.slice(24, 36), 16)) / 1099511627776 & 255, arr[11] = v / 4294967296 & 255, arr[12] = v >>> 24 & 255, arr[13] = v >>> 16 & 255, arr[14] = v >>> 8 & 255, arr[15] = v & 255, arr;
}
var parse_default, init_parse = __esm({
  "node_modules/uuid/dist/esm-node/parse.js"() {
    init_validate();
    parse_default = parse;
  }
});

// node_modules/uuid/dist/esm-node/stringify.js
function unsafeStringify(arr, offset = 0) {
  return (byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + "-" + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + "-" + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + "-" + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + "-" + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]]).toLowerCase();
}
function stringify(arr, offset = 0) {
  let uuid = unsafeStringify(arr, offset);
  if (!validate_default(uuid))
    throw TypeError("Stringified UUID is invalid");
  return uuid;
}
var byteToHex, stringify_default, init_stringify = __esm({
  "node_modules/uuid/dist/esm-node/stringify.js"() {
    init_validate();
    byteToHex = [];
    for (let i = 0; i < 256; ++i)
      byteToHex.push((i + 256).toString(16).slice(1));
    stringify_default = stringify;
  }
});

// node_modules/uuid/dist/esm-node/rng.js
function rng() {
  return poolPtr > rnds8Pool.length - 16 && (import_node_crypto.default.randomFillSync(rnds8Pool), poolPtr = 0), rnds8Pool.slice(poolPtr, poolPtr += 16);
}
var import_node_crypto, rnds8Pool, poolPtr, init_rng = __esm({
  "node_modules/uuid/dist/esm-node/rng.js"() {
    import_node_crypto = __toESM(require("node:crypto")), rnds8Pool = new Uint8Array(256), poolPtr = rnds8Pool.length;
  }
});

// node_modules/uuid/dist/esm-node/v1.js
function v1(options, buf, offset) {
  let i = buf && offset || 0, b = buf || new Array(16);
  options = options || {};
  let node = options.node, clockseq = options.clockseq;
  if (options._v6 || (node || (node = _nodeId), clockseq == null && (clockseq = _clockseq)), node == null || clockseq == null) {
    let seedBytes = options.random || (options.rng || rng)();
    node == null && (node = [seedBytes[0], seedBytes[1], seedBytes[2], seedBytes[3], seedBytes[4], seedBytes[5]], !_nodeId && !options._v6 && (node[0] |= 1, _nodeId = node)), clockseq == null && (clockseq = (seedBytes[6] << 8 | seedBytes[7]) & 16383, _clockseq === void 0 && !options._v6 && (_clockseq = clockseq));
  }
  let msecs = options.msecs !== void 0 ? options.msecs : Date.now(), nsecs = options.nsecs !== void 0 ? options.nsecs : _lastNSecs + 1, dt = msecs - _lastMSecs + (nsecs - _lastNSecs) / 1e4;
  if (dt < 0 && options.clockseq === void 0 && (clockseq = clockseq + 1 & 16383), (dt < 0 || msecs > _lastMSecs) && options.nsecs === void 0 && (nsecs = 0), nsecs >= 1e4)
    throw new Error("uuid.v1(): Can't create more than 10M uuids/sec");
  _lastMSecs = msecs, _lastNSecs = nsecs, _clockseq = clockseq, msecs += 122192928e5;
  let tl = ((msecs & 268435455) * 1e4 + nsecs) % 4294967296;
  b[i++] = tl >>> 24 & 255, b[i++] = tl >>> 16 & 255, b[i++] = tl >>> 8 & 255, b[i++] = tl & 255;
  let tmh = msecs / 4294967296 * 1e4 & 268435455;
  b[i++] = tmh >>> 8 & 255, b[i++] = tmh & 255, b[i++] = tmh >>> 24 & 15 | 16, b[i++] = tmh >>> 16 & 255, b[i++] = clockseq >>> 8 | 128, b[i++] = clockseq & 255;
  for (let n = 0; n < 6; ++n)
    b[i + n] = node[n];
  return buf || unsafeStringify(b);
}
var _nodeId, _clockseq, _lastMSecs, _lastNSecs, v1_default, init_v1 = __esm({
  "node_modules/uuid/dist/esm-node/v1.js"() {
    init_rng();
    init_stringify();
    _lastMSecs = 0, _lastNSecs = 0;
    v1_default = v1;
  }
});

// node_modules/uuid/dist/esm-node/v1ToV6.js
function v1ToV6(uuid) {
  let v1Bytes = typeof uuid == "string" ? parse_default(uuid) : uuid, v6Bytes = _v1ToV6(v1Bytes);
  return typeof uuid == "string" ? unsafeStringify(v6Bytes) : v6Bytes;
}
function _v1ToV6(v1Bytes, randomize = !1) {
  return Uint8Array.of((v1Bytes[6] & 15) << 4 | v1Bytes[7] >> 4 & 15, (v1Bytes[7] & 15) << 4 | (v1Bytes[4] & 240) >> 4, (v1Bytes[4] & 15) << 4 | (v1Bytes[5] & 240) >> 4, (v1Bytes[5] & 15) << 4 | (v1Bytes[0] & 240) >> 4, (v1Bytes[0] & 15) << 4 | (v1Bytes[1] & 240) >> 4, (v1Bytes[1] & 15) << 4 | (v1Bytes[2] & 240) >> 4, 96 | v1Bytes[2] & 15, v1Bytes[3], v1Bytes[8], v1Bytes[9], v1Bytes[10], v1Bytes[11], v1Bytes[12], v1Bytes[13], v1Bytes[14], v1Bytes[15]);
}
var init_v1ToV6 = __esm({
  "node_modules/uuid/dist/esm-node/v1ToV6.js"() {
    init_parse();
    init_stringify();
  }
});

// node_modules/uuid/dist/esm-node/v35.js
function stringToBytes(str) {
  str = unescape(encodeURIComponent(str));
  let bytes = [];
  for (let i = 0; i < str.length; ++i)
    bytes.push(str.charCodeAt(i));
  return bytes;
}
function v35(name, version3, hashfunc) {
  function generateUUID(value, namespace, buf, offset) {
    var _namespace;
    if (typeof value == "string" && (value = stringToBytes(value)), typeof namespace == "string" && (namespace = parse_default(namespace)), ((_namespace = namespace) === null || _namespace === void 0 ? void 0 : _namespace.length) !== 16)
      throw TypeError("Namespace must be array-like (16 iterable integer values, 0-255)");
    let bytes = new Uint8Array(16 + value.length);
    if (bytes.set(namespace), bytes.set(value, namespace.length), bytes = hashfunc(bytes), bytes[6] = bytes[6] & 15 | version3, bytes[8] = bytes[8] & 63 | 128, buf) {
      offset = offset || 0;
      for (let i = 0; i < 16; ++i)
        buf[offset + i] = bytes[i];
      return buf;
    }
    return unsafeStringify(bytes);
  }
  try {
    generateUUID.name = name;
  } catch {
  }
  return generateUUID.DNS = DNS, generateUUID.URL = URL, generateUUID;
}
var DNS, URL, init_v35 = __esm({
  "node_modules/uuid/dist/esm-node/v35.js"() {
    init_stringify();
    init_parse();
    DNS = "6ba7b810-9dad-11d1-80b4-00c04fd430c8", URL = "6ba7b811-9dad-11d1-80b4-00c04fd430c8";
  }
});

// node_modules/uuid/dist/esm-node/md5.js
function md5(bytes) {
  return Array.isArray(bytes) ? bytes = Buffer.from(bytes) : typeof bytes == "string" && (bytes = Buffer.from(bytes, "utf8")), import_node_crypto2.default.createHash("md5").update(bytes).digest();
}
var import_node_crypto2, md5_default, init_md5 = __esm({
  "node_modules/uuid/dist/esm-node/md5.js"() {
    import_node_crypto2 = __toESM(require("node:crypto"));
    md5_default = md5;
  }
});

// node_modules/uuid/dist/esm-node/v3.js
var v3, v3_default, init_v3 = __esm({
  "node_modules/uuid/dist/esm-node/v3.js"() {
    init_v35();
    init_md5();
    v3 = v35("v3", 48, md5_default), v3_default = v3;
  }
});

// node_modules/uuid/dist/esm-node/native.js
var import_node_crypto3, native_default, init_native = __esm({
  "node_modules/uuid/dist/esm-node/native.js"() {
    import_node_crypto3 = __toESM(require("node:crypto")), native_default = {
      randomUUID: import_node_crypto3.default.randomUUID
    };
  }
});

// node_modules/uuid/dist/esm-node/v4.js
function v4(options, buf, offset) {
  if (native_default.randomUUID && !buf && !options)
    return native_default.randomUUID();
  options = options || {};
  let rnds = options.random || (options.rng || rng)();
  if (rnds[6] = rnds[6] & 15 | 64, rnds[8] = rnds[8] & 63 | 128, buf) {
    offset = offset || 0;
    for (let i = 0; i < 16; ++i)
      buf[offset + i] = rnds[i];
    return buf;
  }
  return unsafeStringify(rnds);
}
var v4_default, init_v4 = __esm({
  "node_modules/uuid/dist/esm-node/v4.js"() {
    init_native();
    init_rng();
    init_stringify();
    v4_default = v4;
  }
});

// node_modules/uuid/dist/esm-node/sha1.js
function sha1(bytes) {
  return Array.isArray(bytes) ? bytes = Buffer.from(bytes) : typeof bytes == "string" && (bytes = Buffer.from(bytes, "utf8")), import_node_crypto4.default.createHash("sha1").update(bytes).digest();
}
var import_node_crypto4, sha1_default, init_sha1 = __esm({
  "node_modules/uuid/dist/esm-node/sha1.js"() {
    import_node_crypto4 = __toESM(require("node:crypto"));
    sha1_default = sha1;
  }
});

// node_modules/uuid/dist/esm-node/v5.js
var v5, v5_default, init_v5 = __esm({
  "node_modules/uuid/dist/esm-node/v5.js"() {
    init_v35();
    init_sha1();
    v5 = v35("v5", 80, sha1_default), v5_default = v5;
  }
});

// node_modules/uuid/dist/esm-node/v6.js
function v6(options = {}, buf, offset = 0) {
  let bytes = v1_default({
    ...options,
    _v6: !0
  }, new Uint8Array(16));
  if (bytes = v1ToV6(bytes), buf) {
    for (let i = 0; i < 16; i++)
      buf[offset + i] = bytes[i];
    return buf;
  }
  return unsafeStringify(bytes);
}
var init_v6 = __esm({
  "node_modules/uuid/dist/esm-node/v6.js"() {
    init_stringify();
    init_v1();
    init_v1ToV6();
  }
});

// node_modules/uuid/dist/esm-node/v6ToV1.js
function v6ToV1(uuid) {
  let v6Bytes = typeof uuid == "string" ? parse_default(uuid) : uuid, v1Bytes = _v6ToV1(v6Bytes);
  return typeof uuid == "string" ? unsafeStringify(v1Bytes) : v1Bytes;
}
function _v6ToV1(v6Bytes) {
  return Uint8Array.of((v6Bytes[3] & 15) << 4 | v6Bytes[4] >> 4 & 15, (v6Bytes[4] & 15) << 4 | (v6Bytes[5] & 240) >> 4, (v6Bytes[5] & 15) << 4 | v6Bytes[6] & 15, v6Bytes[7], (v6Bytes[1] & 15) << 4 | (v6Bytes[2] & 240) >> 4, (v6Bytes[2] & 15) << 4 | (v6Bytes[3] & 240) >> 4, 16 | (v6Bytes[0] & 240) >> 4, (v6Bytes[0] & 15) << 4 | (v6Bytes[1] & 240) >> 4, v6Bytes[8], v6Bytes[9], v6Bytes[10], v6Bytes[11], v6Bytes[12], v6Bytes[13], v6Bytes[14], v6Bytes[15]);
}
var init_v6ToV1 = __esm({
  "node_modules/uuid/dist/esm-node/v6ToV1.js"() {
    init_parse();
    init_stringify();
  }
});

// node_modules/uuid/dist/esm-node/v7.js
function v7(options, buf, offset) {
  options = options || {};
  let i = buf && offset || 0, b = buf || new Uint8Array(16), rnds = options.random || (options.rng || rng)(), msecs = options.msecs !== void 0 ? options.msecs : Date.now(), seq2 = options.seq !== void 0 ? options.seq : null, seqHigh = _seqHigh, seqLow = _seqLow;
  return msecs > _msecs && options.msecs === void 0 && (_msecs = msecs, seq2 !== null && (seqHigh = null, seqLow = null)), seq2 !== null && (seq2 > 2147483647 && (seq2 = 2147483647), seqHigh = seq2 >>> 19 & 4095, seqLow = seq2 & 524287), (seqHigh === null || seqLow === null) && (seqHigh = rnds[6] & 127, seqHigh = seqHigh << 8 | rnds[7], seqLow = rnds[8] & 63, seqLow = seqLow << 8 | rnds[9], seqLow = seqLow << 5 | rnds[10] >>> 3), msecs + 1e4 > _msecs && seq2 === null ? ++seqLow > 524287 && (seqLow = 0, ++seqHigh > 4095 && (seqHigh = 0, _msecs++)) : _msecs = msecs, _seqHigh = seqHigh, _seqLow = seqLow, b[i++] = _msecs / 1099511627776 & 255, b[i++] = _msecs / 4294967296 & 255, b[i++] = _msecs / 16777216 & 255, b[i++] = _msecs / 65536 & 255, b[i++] = _msecs / 256 & 255, b[i++] = _msecs & 255, b[i++] = seqHigh >>> 4 & 15 | 112, b[i++] = seqHigh & 255, b[i++] = seqLow >>> 13 & 63 | 128, b[i++] = seqLow >>> 5 & 255, b[i++] = seqLow << 3 & 255 | rnds[10] & 7, b[i++] = rnds[11], b[i++] = rnds[12], b[i++] = rnds[13], b[i++] = rnds[14], b[i++] = rnds[15], buf || unsafeStringify(b);
}
var _seqLow, _seqHigh, _msecs, v7_default, init_v7 = __esm({
  "node_modules/uuid/dist/esm-node/v7.js"() {
    init_rng();
    init_stringify();
    _seqLow = null, _seqHigh = null, _msecs = 0;
    v7_default = v7;
  }
});

// node_modules/uuid/dist/esm-node/version.js
function version(uuid) {
  if (!validate_default(uuid))
    throw TypeError("Invalid UUID");
  return parseInt(uuid.slice(14, 15), 16);
}
var version_default, init_version = __esm({
  "node_modules/uuid/dist/esm-node/version.js"() {
    init_validate();
    version_default = version;
  }
});

// node_modules/uuid/dist/esm-node/index.js
var esm_node_exports = {};
__export(esm_node_exports, {
  MAX: () => max_default,
  NIL: () => nil_default,
  parse: () => parse_default,
  stringify: () => stringify_default,
  v1: () => v1_default,
  v1ToV6: () => v1ToV6,
  v3: () => v3_default,
  v4: () => v4_default,
  v5: () => v5_default,
  v6: () => v6,
  v6ToV1: () => v6ToV1,
  v7: () => v7_default,
  validate: () => validate_default,
  version: () => version_default
});
var init_esm_node = __esm({
  "node_modules/uuid/dist/esm-node/index.js"() {
    init_max();
    init_nil();
    init_parse();
    init_stringify();
    init_v1();
    init_v1ToV6();
    init_v3();
    init_v4();
    init_v5();
    init_v6();
    init_v6ToV1();
    init_v7();
    init_validate();
    init_version();
  }
});

// node_modules/aedes-packet/packet.js
var require_packet = __commonJS({
  "node_modules/aedes-packet/packet.js"(exports2, module2) {
    "use strict";
    function Packet(original, broker) {
      Object.prototype.hasOwnProperty.call(original, "clientId") && (this.clientId = original.clientId), Object.prototype.hasOwnProperty.call(original, "nl") && (this.nl = original.nl), this.cmd = original.cmd || "publish", this.brokerId = original.brokerId || broker && broker.id, this.brokerCounter = original.brokerCounter || (broker ? ++broker.counter : 0), this.topic = original.topic, this.payload = original.payload || Buffer.alloc(0), this.qos = original.qos || 0, this.retain = original.retain || !1, this.dup = original.dup || !1, (this.qos > 0 || this.cmd !== "publish") && (this.messageId = void 0);
    }
    module2.exports = Packet;
  }
});

// node_modules/qlobber/lib/wrap_native.js
var require_wrap_native = __commonJS({
  "node_modules/qlobber/lib/wrap_native.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    module2.exports = function(QlobberNative, Qlobber) {
      class WrappedQlobberNative extends QlobberNative {
        constructor(options) {
          super(options), this.addP = util.promisify(this.add_async), this.removeP = util.promisify(this.remove_async), this.matchP = util.promisify(this.match_async), this.testP = util.promisify(this.test_async), this.clearP = util.promisify(this.clear_async), this._get_visitorP = util.promisify(this.get_visitor_async), this._visit_nextP = util.promisify(this.visit_next_async), this._get_restorerP = util.promisify(this.get_restorer_async), this._restore_nextP = util.promisify(this.restore_next_async), this._match_iterP = util.promisify(this.match_iter_async), this._match_nextP = util.promisify(this.match_next_async);
        }
        *visit() {
          let visitor = this.get_visitor();
          for (; ; ) {
            let v = this.visit_next(visitor);
            if (v === void 0)
              break;
            yield v;
          }
        }
        async *visitP() {
          let visitor = await this._get_visitorP();
          for (; ; ) {
            let v = await this._visit_nextP(visitor);
            if (v === void 0)
              break;
            yield v;
          }
        }
        *match_iter(topic, ctx) {
          let iterator = super.match_iter(topic, ctx);
          for (; ; ) {
            let v = this.match_next(iterator);
            if (v === void 0)
              break;
            yield v.value;
          }
        }
        async *match_iterP(topic, ctx) {
          let iterator = await this._match_iterP(topic, ctx);
          for (; ; ) {
            let v = await this._match_nextP(iterator);
            if (v === void 0)
              break;
            yield v.value;
          }
        }
        get_trie() {
          let qlobber = new Qlobber(this.options), restorer = qlobber.get_restorer();
          for (let v of this.visit())
            restorer(v);
          return qlobber.get_trie();
        }
        get_restorer(options) {
          let restorer = super.get_restorer(options);
          return (obj) => {
            super.restore_next(restorer, obj);
          };
        }
        async get_restorerP(options) {
          let restorer = await this._get_restorerP(options);
          return async (obj) => {
            await this._restore_nextP(restorer, obj);
          };
        }
      }
      return WrappedQlobberNative.is_native = !0, WrappedQlobberNative.nonNative = Qlobber, WrappedQlobberNative;
    };
  }
});

// node_modules/qlobber/lib/qlobber.js
var require_qlobber = __commonJS({
  "node_modules/qlobber/lib/qlobber.js"(exports2) {
    "use strict";
    var util = require("util");
    function Qlobber(options) {
      options = options || {}, this._separator = options.separator || ".", this._wildcard_one = options.wildcard_one || "*", this._wildcard_some = options.wildcard_some || "#", this._max_words = options.max_words || 100, this._max_wildcard_somes = options.max_wildcard_somes || 3, this._match_empty_levels = options.match_empty_levels, this._trie = /* @__PURE__ */ new Map(), options.cache_adds instanceof Map ? this._shortcuts = options.cache_adds : options.cache_adds && (this._shortcuts = /* @__PURE__ */ new Map()), options.cache_splits > 0 && (this._cache_splits = options.cache_splits, this._split_cache = /* @__PURE__ */ new Map());
    }
    Qlobber.prototype._initial_value = function(val) {
      return [val];
    };
    Qlobber.prototype._add_value = function(vals, val) {
      vals[vals.length] = val;
    };
    Qlobber.prototype._add_values = function(dest, origin) {
      var i, destLength = dest.length, originLength = origin.length;
      for (i = 0; i < originLength; i += 1)
        dest[destLength + i] = origin[i];
    };
    Qlobber.prototype._iter_values = function(origin, ctx) {
      return origin[Symbol.iterator](ctx);
    };
    Qlobber.prototype._remove_value = function(vals, val) {
      if (val === void 0)
        return !0;
      var index = vals.lastIndexOf(val);
      return index >= 0 && vals.splice(index, 1), vals.length === 0;
    };
    Qlobber.prototype._add = function(val, i, words, sub_trie) {
      var st, word;
      return i === words.length ? (st = sub_trie.get(this._separator), st ? this._add_value(st, val) : (st = this._initial_value(val), sub_trie.set(this._separator, st)), st) : (word = words[i], st = sub_trie.get(word), st || (st = /* @__PURE__ */ new Map(), sub_trie.set(word, st)), this._add(val, i + 1, words, st));
    };
    Qlobber.prototype._remove = function(val, i, words, sub_trie) {
      var st, word, r;
      return i === words.length ? (st = sub_trie.get(this._separator), st && this._remove_value(st, val) ? (sub_trie.delete(this._separator), !0) : !1) : (word = words[i], st = sub_trie.get(word), st ? (r = this._remove(val, i + 1, words, st), st.size === 0 && sub_trie.delete(word), r) : !1);
    };
    Qlobber.prototype._match_some = function(v, i, words, st, ctx) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            v = this._match(v, j, words, st, ctx);
          break;
        }
      return v;
    };
    Qlobber.prototype._match = function(v, i, words, sub_trie, ctx) {
      var word, st;
      return st = sub_trie.get(this._wildcard_some), st && (v = this._match_some(v, i, words, st, ctx), v = this._match(v, words.length, words, st, ctx)), i === words.length ? (st = sub_trie.get(this._separator), st && (v.dest ? (this._add_values(v.dest, v.source, ctx), this._add_values(v.dest, st, ctx), v = v.dest) : v.source ? (v.dest = v.source, v.source = st) : this._add_values(v, st, ctx))) : (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && (v = this._match(v, i + 1, words, st, ctx))), (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && (v = this._match(v, i + 1, words, st, ctx)))), v;
    };
    Qlobber.prototype._match2 = function(v, topic, ctx) {
      var vals = this._match(
        {
          source: v
        },
        0,
        this._split(topic, !1),
        this._trie,
        ctx
      );
      return vals.source || vals;
    };
    Qlobber.prototype._test_some = function(v, i, words, st) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            if (this._test(v, j, words, st))
              return !0;
          break;
        }
      return !1;
    };
    Qlobber.prototype._test = function(v, i, words, sub_trie) {
      var word, st;
      if (st = sub_trie.get(this._wildcard_some), st && (this._test_some(v, i, words, st) || // and we'll end up matching the rest of the words:
      this._test(v, words.length, words, st)))
        return !0;
      if (i === words.length) {
        if (st = sub_trie.get(this._separator), st && this.test_values(st, v))
          return !0;
      } else if (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && this._test(v, i + 1, words, st)) || (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && this._test(v, i + 1, words, st)))
        return !0;
      return !1;
    };
    Qlobber.prototype._match_some_iter = function* (i, words, st, ctx) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            yield* this._match_iter(j, words, st, ctx);
          break;
        }
    };
    Qlobber.prototype._match_iter = function* (i, words, sub_trie, ctx) {
      var word, st;
      st = sub_trie.get(this._wildcard_some), st && (yield* this._match_some_iter(i, words, st, ctx), yield* this._match_iter(words.length, words, st, ctx)), i === words.length ? (st = sub_trie.get(this._separator), st && (yield* this._iter_values(st, ctx))) : (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && (yield* this._match_iter(i + 1, words, st, ctx))), (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && (yield* this._match_iter(i + 1, words, st, ctx))));
    };
    Qlobber.prototype._split_words = function(topic) {
      let r = topic.split(this._separator);
      if (r.length > this._max_words)
        throw new Error("too many words");
      return r;
    };
    Qlobber.prototype._split = function(topic, adding) {
      let r;
      if (this._split_cache) {
        if (r = this._split_cache.get(topic), r === void 0 && (r = this._split_words(topic), this._split_cache.set(topic, r), this._split_cache.size > this._cache_splits))
          for (let t of this._split_cache.keys()) {
            this._split_cache.delete(t);
            break;
          }
      } else
        r = this._split_words(topic);
      if (adding && r.reduce((n, w) => n + (w === this._wildcard_some), 0) > this._max_wildcard_somes)
        throw new Error("too many wildcard somes");
      return r;
    };
    Qlobber.prototype.add = function(topic, val) {
      var shortcut = this._shortcuts && this._shortcuts.get(topic);
      return shortcut ? this._add_value(shortcut, val) : (shortcut = this._add(val, 0, this._split(topic, !0), this._trie), this._shortcuts && this._shortcuts.set(topic, shortcut)), this;
    };
    Qlobber.prototype.remove = function(topic, val) {
      return this._remove(val, 0, this._split(topic, !1), this._trie) && this._shortcuts && this._shortcuts.delete(topic), this;
    };
    Qlobber.prototype.match = function(topic, ctx) {
      return this._match2([], topic, ctx);
    };
    Qlobber.prototype.match_iter = function(topic, ctx) {
      return this._match_iter(0, this._split(topic, !1), this._trie, ctx);
    };
    Qlobber.prototype.test = function(topic, val) {
      return this._test(val, 0, this._split(topic, !1), this._trie);
    };
    Qlobber.prototype.test_values = function(vals, val) {
      return vals.indexOf(val) >= 0;
    };
    Qlobber.prototype.clear = function() {
      return this._trie.clear(), this._shortcuts && this._shortcuts.clear(), this._split_cache && this._split_cache.clear(), this;
    };
    Qlobber.prototype.get_trie = function() {
      return this._trie;
    };
    Qlobber.prototype.visit = function* () {
      let iterators = [], iterator = this._trie.entries(), i = 0;
      for (; ; ) {
        i === 0 && (yield { type: "start_entries" });
        let next = iterator.next();
        if (next.done) {
          yield { type: "end_entries" };
          let prev = iterators.pop();
          if (prev === void 0)
            return;
          [iterator, i] = prev;
          continue;
        }
        let [key, value] = next.value;
        if (yield { type: "entry", key }, ++i, key === this._separator) {
          if (yield { type: "start_values" }, value[Symbol.iterator])
            for (let v of value)
              yield { type: "value", value: v };
          else
            yield { type: "value", value };
          yield { type: "end_values" };
          continue;
        }
        iterators.push([iterator, i]), iterator = value.entries(), i = 0;
      }
    };
    Qlobber.prototype.get_restorer = function(options) {
      options = options || {};
      let sts = [], entry = this._trie, path2 = "";
      return (obj) => {
        switch (obj.type) {
          case "entry":
            entry = entry || /* @__PURE__ */ new Map(), sts.push([entry, obj.key, path2]), entry = entry.get(obj.key), options.cache_adds && (path2 && (path2 += this._separator), path2 += obj.key);
            break;
          case "value":
            entry ? this._add_value(entry, obj.value) : entry = this._initial_value(obj.value);
            break;
          case "end_entries":
            entry && entry.size === 0 && (entry = void 0);
          /* falls through */
          case "end_values":
            let prev = sts.pop();
            if (prev === void 0)
              entry = void 0, path2 = "";
            else {
              let [prev_entry, key, prev_path] = prev;
              entry && (options.cache_adds && this._shortcuts && obj.type === "end_values" && this._shortcuts.set(prev_path, entry), prev_entry.set(key, entry)), entry = prev_entry, path2 = prev_path;
            }
            break;
        }
      };
    };
    function QlobberDedup(options) {
      Qlobber.call(this, options);
    }
    util.inherits(QlobberDedup, Qlobber);
    QlobberDedup.prototype._initial_value = function(val) {
      return (/* @__PURE__ */ new Set()).add(val);
    };
    QlobberDedup.prototype._add_value = function(vals, val) {
      vals.add(val);
    };
    QlobberDedup.prototype._add_values = function(dest, origin) {
      origin.forEach(function(val) {
        dest.add(val);
      });
    };
    QlobberDedup.prototype._remove_value = function(vals, val) {
      return val === void 0 ? !0 : (vals.delete(val), vals.size === 0);
    };
    QlobberDedup.prototype.test_values = function(vals, val) {
      return vals.has(val);
    };
    QlobberDedup.prototype.match = function(topic, ctx) {
      return this._match2(/* @__PURE__ */ new Set(), topic, ctx);
    };
    function QlobberTrue(options) {
      Qlobber.call(this, options);
    }
    util.inherits(QlobberTrue, Qlobber);
    QlobberTrue.prototype._initial_value = function() {
      return !0;
    };
    QlobberTrue.prototype._add_value = function() {
    };
    QlobberTrue.prototype._remove_value = function() {
      return !0;
    };
    QlobberTrue.prototype._iter_values = function* () {
      yield !0;
    };
    QlobberTrue.prototype.test_values = function() {
      return !0;
    };
    QlobberTrue.prototype.match = function(topic, ctx) {
      return this.test(topic, ctx);
    };
    var stream = require("stream");
    function VisitorStream(qlobber) {
      stream.Readable.call(this, { objectMode: !0 }), this._iterator = qlobber.visit();
    }
    util.inherits(VisitorStream, stream.Readable);
    VisitorStream.prototype._read = function() {
      for (; ; ) {
        let { done, value } = this._iterator.next();
        if (done) {
          this.push(null);
          break;
        }
        if (!this.push(value))
          break;
      }
    };
    function RestorerStream(qlobber) {
      stream.Writable.call(this, { objectMode: !0 }), this._restorer = qlobber.get_restorer();
    }
    util.inherits(RestorerStream, stream.Writable);
    RestorerStream.prototype._write = function(value, _, cb) {
      this._restorer(value), cb();
    };
    var native_module = null;
    function set_native(qlobber_native) {
      if (qlobber_native !== native_module) {
        let wrap_native = require_wrap_native();
        Qlobber.nativeString = wrap_native(qlobber_native.QlobberString, Qlobber), Qlobber.nativeNumber = wrap_native(qlobber_native.QlobberNumber, Qlobber), QlobberDedup.nativeString = wrap_native(qlobber_native.QlobberDedupString, QlobberDedup), QlobberDedup.nativeNumber = wrap_native(qlobber_native.QlobberDedupNumber, QlobberDedup), QlobberTrue.native = wrap_native(qlobber_native.QlobberTrue, QlobberTrue), native_module = qlobber_native;
      }
      return exports2;
    }
    exports2.Qlobber = Qlobber;
    exports2.QlobberDedup = QlobberDedup;
    exports2.QlobberTrue = QlobberTrue;
    exports2.VisitorStream = VisitorStream;
    exports2.RestorerStream = RestorerStream;
    exports2.set_native = set_native;
  }
});

// node_modules/qlobber/index.js
var require_qlobber2 = __commonJS({
  "node_modules/qlobber/index.js"(exports2, module2) {
    "use strict";
    module2.exports = require_qlobber();
  }
});

// node_modules/qlobber/aedes/qlobber-sub.js
var require_qlobber_sub = __commonJS({
  "node_modules/qlobber/aedes/qlobber-sub.js"(exports2, module2) {
    "use strict";
    var util = require("util"), qlobber = require_qlobber2(), Qlobber = qlobber.Qlobber;
    function QlobberSub(options) {
      Qlobber.call(this, options), this.subscriptionsCount = 0;
    }
    util.inherits(QlobberSub, Qlobber);
    QlobberSub.prototype._initial_value = function(val) {
      this.subscriptionsCount += 1;
      let r = {
        topic: val.topic,
        clientMap: (/* @__PURE__ */ new Map()).set(val.clientId, { qos: val.qos, rh: val.rh, rap: val.rap, nl: val.nl })
      };
      return r[Symbol.iterator] = function* (topic) {
        if (topic === void 0)
          for (let [clientId, sub] of r.clientMap)
            yield { topic: r.topic, clientId, ...sub };
        else if (r.topic === topic)
          for (let [clientId, sub] of r.clientMap)
            yield { clientId, ...sub };
      }, r;
    };
    QlobberSub.prototype._add_value = function(existing, val) {
      var clientMap = existing.clientMap, size = clientMap.size;
      clientMap.set(val.clientId, { qos: val.qos, rh: val.rh, rap: val.rap, nl: val.nl }), clientMap.size > size && (this.subscriptionsCount += 1);
    };
    QlobberSub.prototype._add_values = function(dest, existing, topic) {
      if (topic === void 0)
        for (let [clientId, sub] of existing.clientMap)
          dest.push({ clientId, topic: existing.topic, ...sub });
      else if (existing.topic === topic)
        for (let [clientId, sub] of existing.clientMap)
          dest.push({ clientId, ...sub });
    };
    QlobberSub.prototype._remove_value = function(existing, val) {
      var clientMap = existing.clientMap, size_before = clientMap.size;
      clientMap.delete(val.clientId);
      var size_after = clientMap.size;
      return size_after < size_before && (this.subscriptionsCount -= 1), size_after === 0;
    };
    QlobberSub.prototype.test_values = function(existing, val) {
      var clientMap = existing.clientMap;
      return existing.topic === val.topic && clientMap.size === 1 && clientMap.has(val.clientId);
    };
    QlobberSub.prototype.match = function(topic, ctx) {
      return this._match([], 0, topic.split(this._separator), this._trie, ctx);
    };
    QlobberSub.prototype.clear = function() {
      return this.subscriptionsCount = 0, Qlobber.prototype.clear.call(this);
    };
    QlobberSub.set_native = function(qlobber_native) {
      let wrap_native = require_wrap_native();
      return QlobberSub.native = wrap_native(qlobber_native.QlobberSub, QlobberSub), module2.exports;
    };
    module2.exports = QlobberSub;
  }
});

// node_modules/aedes-persistence/persistence.js
var require_persistence = __commonJS({
  "node_modules/aedes-persistence/persistence.js"(exports2, module2) {
    var { Readable } = require("stream"), QlobberSub = require_qlobber_sub(), { QlobberTrue } = require_qlobber2(), Packet = require_packet(), QlobberOpts = {
      wildcard_one: "+",
      wildcard_some: "#",
      separator: "/"
    }, CREATE_ON_EMPTY = !0;
    function* multiIterables(iterables) {
      for (let iter of iterables)
        yield* iter;
    }
    function* retainedMessagesByPattern(retained, pattern) {
      let qlobber = new QlobberTrue(QlobberOpts);
      qlobber.add(pattern);
      for (let [topic, packet] of retained)
        qlobber.test(topic) && (yield packet);
    }
    function* willsByBrokers(wills, brokers) {
      for (let will of wills.values())
        brokers[will.brokerId] || (yield will);
    }
    function* clientListbyTopic(subscriptions, topic) {
      for (let [clientId, topicMap] of subscriptions)
        topicMap.has(topic) && (yield clientId);
    }
    var MemoryPersistence = class {
      // private class members start with #
      #retained;
      #subscriptions;
      #outgoing;
      #incoming;
      #wills;
      #clientsCount;
      #trie;
      constructor() {
        this.#retained = /* @__PURE__ */ new Map(), this.#subscriptions = /* @__PURE__ */ new Map(), this.#outgoing = /* @__PURE__ */ new Map(), this.#incoming = /* @__PURE__ */ new Map(), this.#wills = /* @__PURE__ */ new Map(), this.#clientsCount = 0, this.#trie = new QlobberSub(QlobberOpts);
      }
      storeRetained(pkt, cb) {
        let packet = Object.assign({}, pkt);
        packet.payload.length === 0 ? this.#retained.delete(packet.topic) : this.#retained.set(packet.topic, packet), cb(null);
      }
      createRetainedStreamCombi(patterns) {
        let iterables = patterns.map((p) => retainedMessagesByPattern(this.#retained, p));
        return Readable.from(multiIterables(iterables));
      }
      createRetainedStream(pattern) {
        return Readable.from(retainedMessagesByPattern(this.#retained, pattern));
      }
      addSubscriptions(client, subs, cb) {
        let stored = this.#subscriptions.get(client.id), trie = this.#trie;
        stored || (stored = /* @__PURE__ */ new Map(), this.#subscriptions.set(client.id, stored), this.#clientsCount++);
        for (let sub of subs) {
          let storedSub = stored.get(sub.topic);
          sub.qos > 0 ? trie.add(sub.topic, {
            clientId: client.id,
            topic: sub.topic,
            qos: sub.qos,
            rh: sub.rh,
            rap: sub.rap,
            nl: sub.nl
          }) : (storedSub == null ? void 0 : storedSub.qos) > 0 && trie.remove(sub.topic, {
            clientId: client.id,
            topic: sub.topic
          }), stored.set(sub.topic, { qos: sub.qos, rh: sub.rh, rap: sub.rap, nl: sub.nl });
        }
        cb(null, client);
      }
      removeSubscriptions(client, subs, cb) {
        let stored = this.#subscriptions.get(client.id), trie = this.#trie;
        if (stored) {
          for (let topic of subs) {
            let storedSub = stored.get(topic);
            storedSub !== void 0 && (storedSub.qos > 0 && trie.remove(topic, { clientId: client.id, topic }), stored.delete(topic));
          }
          stored.size === 0 && (this.#clientsCount--, this.#subscriptions.delete(client.id));
        }
        cb(null, client);
      }
      subscriptionsByClient(client, cb) {
        let subs = null, stored = this.#subscriptions.get(client.id);
        if (stored) {
          subs = [];
          for (let [topic, storedSub] of stored)
            subs.push({ topic, ...storedSub });
        }
        cb(null, subs, client);
      }
      countOffline(cb) {
        return cb(null, this.#trie.subscriptionsCount, this.#clientsCount);
      }
      subscriptionsByTopic(pattern, cb) {
        cb(null, this.#trie.match(pattern));
      }
      cleanSubscriptions(client, cb) {
        let trie = this.#trie, stored = this.#subscriptions.get(client.id);
        if (stored) {
          for (let [topic, storedSub] of stored)
            storedSub.qos > 0 && trie.remove(topic, { clientId: client.id, topic });
          this.#clientsCount--, this.#subscriptions.delete(client.id);
        }
        cb(null, client);
      }
      #outgoingEnqueuePerSub(sub, packet) {
        let id = sub.clientId, queue = getMapRef(this.#outgoing, id, [], CREATE_ON_EMPTY);
        queue[queue.length] = new Packet(packet);
      }
      outgoingEnqueue(sub, packet, cb) {
        this.#outgoingEnqueuePerSub(sub, packet), process.nextTick(cb);
      }
      outgoingEnqueueCombi(subs, packet, cb) {
        for (let i = 0; i < subs.length; i++)
          this.#outgoingEnqueuePerSub(subs[i], packet);
        process.nextTick(cb);
      }
      outgoingUpdate(client, packet, cb) {
        let outgoing = getMapRef(this.#outgoing, client.id, [], CREATE_ON_EMPTY), temp;
        for (let i = 0; i < outgoing.length; i++)
          if (temp = outgoing[i], temp.brokerId === packet.brokerId) {
            if (temp.brokerCounter === packet.brokerCounter)
              return temp.messageId = packet.messageId, cb(null, client, packet);
          } else if (temp.messageId === packet.messageId)
            return outgoing[i] = packet, cb(null, client, packet);
        cb(new Error("no such packet"), client, packet);
      }
      outgoingClearMessageId(client, packet, cb) {
        let outgoing = getMapRef(this.#outgoing, client.id, [], CREATE_ON_EMPTY), temp;
        for (let i = 0; i < outgoing.length; i++)
          if (temp = outgoing[i], temp.messageId === packet.messageId)
            return outgoing.splice(i, 1), cb(null, temp);
        cb();
      }
      outgoingStream(client) {
        let outgoing = [].concat(getMapRef(this.#outgoing, client.id, []));
        return Readable.from(outgoing);
      }
      incomingStorePacket(client, packet, cb) {
        let id = client.id, store = getMapRef(this.#incoming, id, {}, CREATE_ON_EMPTY);
        store[packet.messageId] = new Packet(packet), store[packet.messageId].messageId = packet.messageId, cb(null);
      }
      incomingGetPacket(client, packet, cb) {
        let id = client.id, store = getMapRef(this.#incoming, id, {}), err = null;
        this.#incoming.set(id, store), store[packet.messageId] || (err = new Error("no such packet")), cb(err, store[packet.messageId]);
      }
      incomingDelPacket(client, packet, cb) {
        let id = client.id, store = getMapRef(this.#incoming, id, {}), toDelete = store[packet.messageId], err = null;
        toDelete ? delete store[packet.messageId] : err = new Error("no such packet"), cb(err);
      }
      putWill(client, packet, cb) {
        packet.brokerId = this.broker.id, packet.clientId = client.id, this.#wills.set(client.id, packet), cb(null, client);
      }
      getWill(client, cb) {
        cb(null, this.#wills.get(client.id), client);
      }
      delWill(client, cb) {
        let will = this.#wills.get(client.id);
        this.#wills.delete(client.id), cb(null, will, client);
      }
      streamWill(brokers = {}) {
        return Readable.from(willsByBrokers(this.#wills, brokers));
      }
      getClientList(topic) {
        return Readable.from(clientListbyTopic(this.#subscriptions, topic));
      }
      destroy(cb) {
        this.#retained = null, cb && cb(null);
      }
    };
    function getMapRef(map, key, ifEmpty, createOnEmpty = !1) {
      let value = map.get(key);
      return value === void 0 && createOnEmpty && map.set(key, ifEmpty), value || ifEmpty;
    }
    module2.exports = () => new MemoryPersistence();
    module2.exports.Packet = Packet;
  }
});

// node_modules/mqemitter/node_modules/qlobber/lib/wrap_native.js
var require_wrap_native2 = __commonJS({
  "node_modules/mqemitter/node_modules/qlobber/lib/wrap_native.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    module2.exports = function(QlobberNative, Qlobber) {
      class WrappedQlobberNative extends QlobberNative {
        constructor(options) {
          super(options), this.addP = util.promisify(this.add_async), this.removeP = util.promisify(this.remove_async), this.matchP = util.promisify(this.match_async), this.testP = util.promisify(this.test_async), this.clearP = util.promisify(this.clear_async), this._get_visitorP = util.promisify(this.get_visitor_async), this._visit_nextP = util.promisify(this.visit_next_async), this._get_restorerP = util.promisify(this.get_restorer_async), this._restore_nextP = util.promisify(this.restore_next_async), this._match_iterP = util.promisify(this.match_iter_async), this._match_nextP = util.promisify(this.match_next_async);
        }
        *visit() {
          let visitor = this.get_visitor();
          for (; ; ) {
            let v = this.visit_next(visitor);
            if (v === void 0)
              break;
            yield v;
          }
        }
        async *visitP() {
          let visitor = await this._get_visitorP();
          for (; ; ) {
            let v = await this._visit_nextP(visitor);
            if (v === void 0)
              break;
            yield v;
          }
        }
        *match_iter(topic, ctx) {
          let iterator = super.match_iter(topic, ctx);
          for (; ; ) {
            let v = this.match_next(iterator);
            if (v === void 0)
              break;
            yield v.value;
          }
        }
        async *match_iterP(topic, ctx) {
          let iterator = await this._match_iterP(topic, ctx);
          for (; ; ) {
            let v = await this._match_nextP(iterator);
            if (v === void 0)
              break;
            yield v.value;
          }
        }
        get_trie() {
          let qlobber = new Qlobber(this.options), restorer = qlobber.get_restorer();
          for (let v of this.visit())
            restorer(v);
          return qlobber.get_trie();
        }
        get_restorer(options) {
          let restorer = super.get_restorer(options);
          return (obj) => {
            super.restore_next(restorer, obj);
          };
        }
        async get_restorerP(options) {
          let restorer = await this._get_restorerP(options);
          return async (obj) => {
            await this._restore_nextP(restorer, obj);
          };
        }
      }
      return WrappedQlobberNative.is_native = !0, WrappedQlobberNative.nonNative = Qlobber, WrappedQlobberNative;
    };
  }
});

// node_modules/mqemitter/node_modules/qlobber/lib/qlobber.js
var require_qlobber3 = __commonJS({
  "node_modules/mqemitter/node_modules/qlobber/lib/qlobber.js"(exports2) {
    "use strict";
    var util = require("util");
    function Qlobber(options) {
      options = options || {}, this._separator = options.separator || ".", this._wildcard_one = options.wildcard_one || "*", this._wildcard_some = options.wildcard_some || "#", this._max_words = options.max_words || 100, this._max_wildcard_somes = options.max_wildcard_somes || 3, this._match_empty_levels = options.match_empty_levels, this._trie = /* @__PURE__ */ new Map(), options.cache_adds instanceof Map ? this._shortcuts = options.cache_adds : options.cache_adds && (this._shortcuts = /* @__PURE__ */ new Map()), options.cache_splits > 0 && (this._cache_splits = options.cache_splits, this._split_cache = /* @__PURE__ */ new Map());
    }
    Qlobber.prototype._initial_value = function(val) {
      return [val];
    };
    Qlobber.prototype._add_value = function(vals, val) {
      vals[vals.length] = val;
    };
    Qlobber.prototype._add_values = function(dest, origin) {
      var i, destLength = dest.length, originLength = origin.length;
      for (i = 0; i < originLength; i += 1)
        dest[destLength + i] = origin[i];
    };
    Qlobber.prototype._iter_values = function(origin, ctx) {
      return origin[Symbol.iterator](ctx);
    };
    Qlobber.prototype._remove_value = function(vals, val) {
      if (val === void 0)
        return !0;
      var index = vals.lastIndexOf(val);
      return index >= 0 && vals.splice(index, 1), vals.length === 0;
    };
    Qlobber.prototype._add = function(val, i, words, sub_trie) {
      var st, word;
      return i === words.length ? (st = sub_trie.get(this._separator), st ? this._add_value(st, val) : (st = this._initial_value(val), sub_trie.set(this._separator, st)), st) : (word = words[i], st = sub_trie.get(word), st || (st = /* @__PURE__ */ new Map(), sub_trie.set(word, st)), this._add(val, i + 1, words, st));
    };
    Qlobber.prototype._remove = function(val, i, words, sub_trie) {
      var st, word, r;
      return i === words.length ? (st = sub_trie.get(this._separator), st && this._remove_value(st, val) ? (sub_trie.delete(this._separator), !0) : !1) : (word = words[i], st = sub_trie.get(word), st ? (r = this._remove(val, i + 1, words, st), st.size === 0 && sub_trie.delete(word), r) : !1);
    };
    Qlobber.prototype._match_some = function(v, i, words, st, ctx) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            v = this._match(v, j, words, st, ctx);
          break;
        }
      return v;
    };
    Qlobber.prototype._match = function(v, i, words, sub_trie, ctx) {
      var word, st;
      return st = sub_trie.get(this._wildcard_some), st && (v = this._match_some(v, i, words, st, ctx), v = this._match(v, words.length, words, st, ctx)), i === words.length ? (st = sub_trie.get(this._separator), st && (v.dest ? (this._add_values(v.dest, v.source, ctx), this._add_values(v.dest, st, ctx), v = v.dest) : v.source ? (v.dest = v.source, v.source = st) : this._add_values(v, st, ctx))) : (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && (v = this._match(v, i + 1, words, st, ctx))), (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && (v = this._match(v, i + 1, words, st, ctx)))), v;
    };
    Qlobber.prototype._match2 = function(v, topic, ctx) {
      var vals = this._match(
        {
          source: v
        },
        0,
        this._split(topic, !1),
        this._trie,
        ctx
      );
      return vals.source || vals;
    };
    Qlobber.prototype._test_some = function(v, i, words, st) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            if (this._test(v, j, words, st))
              return !0;
          break;
        }
      return !1;
    };
    Qlobber.prototype._test = function(v, i, words, sub_trie) {
      var word, st;
      if (st = sub_trie.get(this._wildcard_some), st && (this._test_some(v, i, words, st) || // and we'll end up matching the rest of the words:
      this._test(v, words.length, words, st)))
        return !0;
      if (i === words.length) {
        if (st = sub_trie.get(this._separator), st && this.test_values(st, v))
          return !0;
      } else if (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && this._test(v, i + 1, words, st)) || (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && this._test(v, i + 1, words, st)))
        return !0;
      return !1;
    };
    Qlobber.prototype._match_some_iter = function* (i, words, st, ctx) {
      var j, w;
      for (w of st.keys())
        if (w !== this._separator) {
          for (j = i; j < words.length; j += 1)
            yield* this._match_iter(j, words, st, ctx);
          break;
        }
    };
    Qlobber.prototype._match_iter = function* (i, words, sub_trie, ctx) {
      var word, st;
      st = sub_trie.get(this._wildcard_some), st && (yield* this._match_some_iter(i, words, st, ctx), yield* this._match_iter(words.length, words, st, ctx)), i === words.length ? (st = sub_trie.get(this._separator), st && (yield* this._iter_values(st, ctx))) : (word = words[i], word !== this._wildcard_one && word !== this._wildcard_some && (st = sub_trie.get(word), st && (yield* this._match_iter(i + 1, words, st, ctx))), (word || this._match_empty_levels) && (st = sub_trie.get(this._wildcard_one), st && (yield* this._match_iter(i + 1, words, st, ctx))));
    };
    Qlobber.prototype._split_words = function(topic) {
      let r = topic.split(this._separator);
      if (r.length > this._max_words)
        throw new Error("too many words");
      return r;
    };
    Qlobber.prototype._split = function(topic, adding) {
      let r;
      if (this._split_cache) {
        if (r = this._split_cache.get(topic), r === void 0 && (r = this._split_words(topic), this._split_cache.set(topic, r), this._split_cache.size > this._cache_splits))
          for (let t of this._split_cache.keys()) {
            this._split_cache.delete(t);
            break;
          }
      } else
        r = this._split_words(topic);
      if (adding && r.reduce((n, w) => n + (w === this._wildcard_some), 0) > this._max_wildcard_somes)
        throw new Error("too many wildcard somes");
      return r;
    };
    Qlobber.prototype.add = function(topic, val) {
      var shortcut = this._shortcuts && this._shortcuts.get(topic);
      return shortcut ? this._add_value(shortcut, val) : (shortcut = this._add(val, 0, this._split(topic, !0), this._trie), this._shortcuts && this._shortcuts.set(topic, shortcut)), this;
    };
    Qlobber.prototype.remove = function(topic, val) {
      return this._remove(val, 0, this._split(topic, !1), this._trie) && this._shortcuts && this._shortcuts.delete(topic), this;
    };
    Qlobber.prototype.match = function(topic, ctx) {
      return this._match2([], topic, ctx);
    };
    Qlobber.prototype.match_iter = function(topic, ctx) {
      return this._match_iter(0, this._split(topic, !1), this._trie, ctx);
    };
    Qlobber.prototype.test = function(topic, val) {
      return this._test(val, 0, this._split(topic, !1), this._trie);
    };
    Qlobber.prototype.test_values = function(vals, val) {
      return vals.indexOf(val) >= 0;
    };
    Qlobber.prototype.clear = function() {
      return this._trie.clear(), this._shortcuts && this._shortcuts.clear(), this._split_cache && this._split_cache.clear(), this;
    };
    Qlobber.prototype.get_trie = function() {
      return this._trie;
    };
    Qlobber.prototype.visit = function* () {
      let iterators = [], iterator = this._trie.entries(), i = 0;
      for (; ; ) {
        i === 0 && (yield { type: "start_entries" });
        let next = iterator.next();
        if (next.done) {
          yield { type: "end_entries" };
          let prev = iterators.pop();
          if (prev === void 0)
            return;
          [iterator, i] = prev;
          continue;
        }
        let [key, value] = next.value;
        if (yield { type: "entry", key }, ++i, key === this._separator) {
          if (yield { type: "start_values" }, value[Symbol.iterator])
            for (let v of value)
              yield { type: "value", value: v };
          else
            yield { type: "value", value };
          yield { type: "end_values" };
          continue;
        }
        iterators.push([iterator, i]), iterator = value.entries(), i = 0;
      }
    };
    Qlobber.prototype.get_restorer = function(options) {
      options = options || {};
      let sts = [], entry = this._trie, path2 = "";
      return (obj) => {
        switch (obj.type) {
          case "entry":
            entry = entry || /* @__PURE__ */ new Map(), sts.push([entry, obj.key, path2]), entry = entry.get(obj.key), options.cache_adds && (path2 && (path2 += this._separator), path2 += obj.key);
            break;
          case "value":
            entry ? this._add_value(entry, obj.value) : entry = this._initial_value(obj.value);
            break;
          case "end_entries":
            entry && entry.size === 0 && (entry = void 0);
          /* falls through */
          case "end_values":
            let prev = sts.pop();
            if (prev === void 0)
              entry = void 0, path2 = "";
            else {
              let [prev_entry, key, prev_path] = prev;
              entry && (options.cache_adds && this._shortcuts && obj.type === "end_values" && this._shortcuts.set(prev_path, entry), prev_entry.set(key, entry)), entry = prev_entry, path2 = prev_path;
            }
            break;
        }
      };
    };
    function QlobberDedup(options) {
      Qlobber.call(this, options);
    }
    util.inherits(QlobberDedup, Qlobber);
    QlobberDedup.prototype._initial_value = function(val) {
      return (/* @__PURE__ */ new Set()).add(val);
    };
    QlobberDedup.prototype._add_value = function(vals, val) {
      vals.add(val);
    };
    QlobberDedup.prototype._add_values = function(dest, origin) {
      origin.forEach(function(val) {
        dest.add(val);
      });
    };
    QlobberDedup.prototype._remove_value = function(vals, val) {
      return val === void 0 ? !0 : (vals.delete(val), vals.size === 0);
    };
    QlobberDedup.prototype.test_values = function(vals, val) {
      return vals.has(val);
    };
    QlobberDedup.prototype.match = function(topic, ctx) {
      return this._match2(/* @__PURE__ */ new Set(), topic, ctx);
    };
    function QlobberTrue(options) {
      Qlobber.call(this, options);
    }
    util.inherits(QlobberTrue, Qlobber);
    QlobberTrue.prototype._initial_value = function() {
      return !0;
    };
    QlobberTrue.prototype._add_value = function() {
    };
    QlobberTrue.prototype._remove_value = function() {
      return !0;
    };
    QlobberTrue.prototype._iter_values = function* () {
      yield !0;
    };
    QlobberTrue.prototype.test_values = function() {
      return !0;
    };
    QlobberTrue.prototype.match = function(topic, ctx) {
      return this.test(topic, ctx);
    };
    var stream = require("stream");
    function VisitorStream(qlobber) {
      stream.Readable.call(this, { objectMode: !0 }), this._iterator = qlobber.visit();
    }
    util.inherits(VisitorStream, stream.Readable);
    VisitorStream.prototype._read = function() {
      for (; ; ) {
        let { done, value } = this._iterator.next();
        if (done) {
          this.push(null);
          break;
        }
        if (!this.push(value))
          break;
      }
    };
    function RestorerStream(qlobber) {
      stream.Writable.call(this, { objectMode: !0 }), this._restorer = qlobber.get_restorer();
    }
    util.inherits(RestorerStream, stream.Writable);
    RestorerStream.prototype._write = function(value, _, cb) {
      this._restorer(value), cb();
    };
    var native_module = null;
    function set_native(qlobber_native) {
      if (qlobber_native !== native_module) {
        let wrap_native = require_wrap_native2();
        Qlobber.nativeString = wrap_native(qlobber_native.QlobberString, Qlobber), Qlobber.nativeNumber = wrap_native(qlobber_native.QlobberNumber, Qlobber), QlobberDedup.nativeString = wrap_native(qlobber_native.QlobberDedupString, QlobberDedup), QlobberDedup.nativeNumber = wrap_native(qlobber_native.QlobberDedupNumber, QlobberDedup), QlobberTrue.native = wrap_native(qlobber_native.QlobberTrue, QlobberTrue), native_module = qlobber_native;
      }
      return exports2;
    }
    exports2.Qlobber = Qlobber;
    exports2.QlobberDedup = QlobberDedup;
    exports2.QlobberTrue = QlobberTrue;
    exports2.VisitorStream = VisitorStream;
    exports2.RestorerStream = RestorerStream;
    exports2.set_native = set_native;
  }
});

// node_modules/mqemitter/node_modules/qlobber/index.js
var require_qlobber4 = __commonJS({
  "node_modules/mqemitter/node_modules/qlobber/index.js"(exports2, module2) {
    "use strict";
    module2.exports = require_qlobber3();
  }
});

// node_modules/mqemitter/mqemitter.js
var require_mqemitter = __commonJS({
  "node_modules/mqemitter/mqemitter.js"(exports2, module2) {
    "use strict";
    var { Qlobber } = require_qlobber4(), assert = require("assert"), fastparallel = require_parallel();
    function MQEmitter(opts) {
      if (!(this instanceof MQEmitter))
        return new MQEmitter(opts);
      let that = this;
      opts = opts || {}, opts.matchEmptyLevels = opts.matchEmptyLevels === void 0 ? !0 : !!opts.matchEmptyLevels, opts.separator = opts.separator || "/", opts.wildcardOne = opts.wildcardOne || "+", opts.wildcardSome = opts.wildcardSome || "#", this._messageQueue = [], this._messageCallbacks = [], this._parallel = fastparallel({
        results: !1,
        released
      }), this.concurrency = opts.concurrency || 0, this.current = 0, this._doing = !1, this._matcher = new Qlobber({
        match_empty_levels: opts.matchEmptyLevels,
        separator: opts.separator,
        wildcard_one: opts.wildcardOne,
        wildcard_some: opts.wildcardSome
      }), this.closed = !1, this._released = released;
      function released() {
        that.current--;
        let message = that._messageQueue.shift(), callback = that._messageCallbacks.shift();
        message ? that._do(message, callback) : that._doing = !1;
      }
    }
    Object.defineProperty(MQEmitter.prototype, "length", {
      get: function() {
        return this._messageQueue.length;
      },
      enumerable: !0
    });
    MQEmitter.prototype.on = function(topic, notify, done) {
      return assert(topic), assert(notify), this._matcher.add(topic, notify), done && setImmediate(done), this;
    };
    MQEmitter.prototype.removeListener = function(topic, notify, done) {
      assert(topic), assert(notify);
      let that = this;
      return setImmediate(function() {
        that._matcher.remove(topic, notify), done && done();
      }), this;
    };
    MQEmitter.prototype.removeAllListeners = function(topic, done) {
      return assert(topic), this._matcher.remove(topic), done && setImmediate(done), this;
    };
    MQEmitter.prototype.emit = function(message, cb) {
      return assert(message), cb = cb || noop, this.closed ? cb(new Error("mqemitter is closed")) : (this.concurrency > 0 && this.current >= this.concurrency ? (this._messageQueue.push(message), this._messageCallbacks.push(cb), this._doing || (process.emitWarning("MqEmitter leak detected", { detail: "For more info check: https://github.com/mcollina/mqemitter/pull/94" }), this._released())) : this._do(message, cb), this);
    };
    MQEmitter.prototype.close = function(cb) {
      return this.closed = !0, setImmediate(cb), this;
    };
    MQEmitter.prototype._do = function(message, callback) {
      this._doing = !0;
      let matches = this._matcher.match(message.topic);
      return this.current++, this._parallel(this, matches, message, callback), this;
    };
    function noop() {
    }
    module2.exports = MQEmitter;
  }
});

// node_modules/readable-stream/lib/ours/primordials.js
var require_primordials = __commonJS({
  "node_modules/readable-stream/lib/ours/primordials.js"(exports2, module2) {
    "use strict";
    var AggregateError = class extends Error {
      constructor(errors) {
        if (!Array.isArray(errors))
          throw new TypeError(`Expected input to be an Array, got ${typeof errors}`);
        let message = "";
        for (let i = 0; i < errors.length; i++)
          message += `    ${errors[i].stack}
`;
        super(message), this.name = "AggregateError", this.errors = errors;
      }
    };
    module2.exports = {
      AggregateError,
      ArrayIsArray(self) {
        return Array.isArray(self);
      },
      ArrayPrototypeIncludes(self, el) {
        return self.includes(el);
      },
      ArrayPrototypeIndexOf(self, el) {
        return self.indexOf(el);
      },
      ArrayPrototypeJoin(self, sep) {
        return self.join(sep);
      },
      ArrayPrototypeMap(self, fn) {
        return self.map(fn);
      },
      ArrayPrototypePop(self, el) {
        return self.pop(el);
      },
      ArrayPrototypePush(self, el) {
        return self.push(el);
      },
      ArrayPrototypeSlice(self, start2, end) {
        return self.slice(start2, end);
      },
      Error,
      FunctionPrototypeCall(fn, thisArgs, ...args) {
        return fn.call(thisArgs, ...args);
      },
      FunctionPrototypeSymbolHasInstance(self, instance) {
        return Function.prototype[Symbol.hasInstance].call(self, instance);
      },
      MathFloor: Math.floor,
      Number,
      NumberIsInteger: Number.isInteger,
      NumberIsNaN: Number.isNaN,
      NumberMAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER,
      NumberMIN_SAFE_INTEGER: Number.MIN_SAFE_INTEGER,
      NumberParseInt: Number.parseInt,
      ObjectDefineProperties(self, props) {
        return Object.defineProperties(self, props);
      },
      ObjectDefineProperty(self, name, prop) {
        return Object.defineProperty(self, name, prop);
      },
      ObjectGetOwnPropertyDescriptor(self, name) {
        return Object.getOwnPropertyDescriptor(self, name);
      },
      ObjectKeys(obj) {
        return Object.keys(obj);
      },
      ObjectSetPrototypeOf(target, proto) {
        return Object.setPrototypeOf(target, proto);
      },
      Promise,
      PromisePrototypeCatch(self, fn) {
        return self.catch(fn);
      },
      PromisePrototypeThen(self, thenFn, catchFn) {
        return self.then(thenFn, catchFn);
      },
      PromiseReject(err) {
        return Promise.reject(err);
      },
      PromiseResolve(val) {
        return Promise.resolve(val);
      },
      ReflectApply: Reflect.apply,
      RegExpPrototypeTest(self, value) {
        return self.test(value);
      },
      SafeSet: Set,
      String,
      StringPrototypeSlice(self, start2, end) {
        return self.slice(start2, end);
      },
      StringPrototypeToLowerCase(self) {
        return self.toLowerCase();
      },
      StringPrototypeToUpperCase(self) {
        return self.toUpperCase();
      },
      StringPrototypeTrim(self) {
        return self.trim();
      },
      Symbol,
      SymbolFor: Symbol.for,
      SymbolAsyncIterator: Symbol.asyncIterator,
      SymbolHasInstance: Symbol.hasInstance,
      SymbolIterator: Symbol.iterator,
      SymbolDispose: Symbol.dispose || Symbol("Symbol.dispose"),
      SymbolAsyncDispose: Symbol.asyncDispose || Symbol("Symbol.asyncDispose"),
      TypedArrayPrototypeSet(self, buf, len) {
        return self.set(buf, len);
      },
      Boolean,
      Uint8Array
    };
  }
});

// node_modules/readable-stream/lib/ours/util/inspect.js
var require_inspect = __commonJS({
  "node_modules/readable-stream/lib/ours/util/inspect.js"(exports2, module2) {
    "use strict";
    module2.exports = {
      format(format, ...args) {
        return format.replace(/%([sdifj])/g, function(...[_unused, type]) {
          let replacement = args.shift();
          return type === "f" ? replacement.toFixed(6) : type === "j" ? JSON.stringify(replacement) : type === "s" && typeof replacement == "object" ? `${replacement.constructor !== Object ? replacement.constructor.name : ""} {}`.trim() : replacement.toString();
        });
      },
      inspect(value) {
        switch (typeof value) {
          case "string":
            if (value.includes("'"))
              if (value.includes('"')) {
                if (!value.includes("`") && !value.includes("${"))
                  return `\`${value}\``;
              } else return `"${value}"`;
            return `'${value}'`;
          case "number":
            return isNaN(value) ? "NaN" : Object.is(value, -0) ? String(value) : value;
          case "bigint":
            return `${String(value)}n`;
          case "boolean":
          case "undefined":
            return String(value);
          case "object":
            return "{}";
        }
      }
    };
  }
});

// node_modules/readable-stream/lib/ours/errors.js
var require_errors = __commonJS({
  "node_modules/readable-stream/lib/ours/errors.js"(exports2, module2) {
    "use strict";
    var { format, inspect } = require_inspect(), { AggregateError: CustomAggregateError } = require_primordials(), AggregateError = globalThis.AggregateError || CustomAggregateError, kIsNodeError = Symbol("kIsNodeError"), kTypes = [
      "string",
      "function",
      "number",
      "object",
      // Accept 'Function' and 'Object' as alternative to the lower cased version.
      "Function",
      "Object",
      "boolean",
      "bigint",
      "symbol"
    ], classRegExp = /^([A-Z][a-z0-9]*)+$/, nodeInternalPrefix = "__node_internal_", codes = {};
    function assert(value, message) {
      if (!value)
        throw new codes.ERR_INTERNAL_ASSERTION(message);
    }
    function addNumericalSeparator(val) {
      let res = "", i = val.length, start2 = val[0] === "-" ? 1 : 0;
      for (; i >= start2 + 4; i -= 3)
        res = `_${val.slice(i - 3, i)}${res}`;
      return `${val.slice(0, i)}${res}`;
    }
    function getMessage(key, msg, args) {
      if (typeof msg == "function")
        return assert(
          msg.length <= args.length,
          // Default options do not count.
          `Code: ${key}; The provided arguments length (${args.length}) does not match the required ones (${msg.length}).`
        ), msg(...args);
      let expectedLength = (msg.match(/%[dfijoOs]/g) || []).length;
      return assert(
        expectedLength === args.length,
        `Code: ${key}; The provided arguments length (${args.length}) does not match the required ones (${expectedLength}).`
      ), args.length === 0 ? msg : format(msg, ...args);
    }
    function E(code, message, Base) {
      Base || (Base = Error);
      class NodeError extends Base {
        constructor(...args) {
          super(getMessage(code, message, args));
        }
        toString() {
          return `${this.name} [${code}]: ${this.message}`;
        }
      }
      Object.defineProperties(NodeError.prototype, {
        name: {
          value: Base.name,
          writable: !0,
          enumerable: !1,
          configurable: !0
        },
        toString: {
          value() {
            return `${this.name} [${code}]: ${this.message}`;
          },
          writable: !0,
          enumerable: !1,
          configurable: !0
        }
      }), NodeError.prototype.code = code, NodeError.prototype[kIsNodeError] = !0, codes[code] = NodeError;
    }
    function hideStackFrames(fn) {
      let hidden = nodeInternalPrefix + fn.name;
      return Object.defineProperty(fn, "name", {
        value: hidden
      }), fn;
    }
    function aggregateTwoErrors(innerError, outerError) {
      if (innerError && outerError && innerError !== outerError) {
        if (Array.isArray(outerError.errors))
          return outerError.errors.push(innerError), outerError;
        let err = new AggregateError([outerError, innerError], outerError.message);
        return err.code = outerError.code, err;
      }
      return innerError || outerError;
    }
    var AbortError = class extends Error {
      constructor(message = "The operation was aborted", options = void 0) {
        if (options !== void 0 && typeof options != "object")
          throw new codes.ERR_INVALID_ARG_TYPE("options", "Object", options);
        super(message, options), this.code = "ABORT_ERR", this.name = "AbortError";
      }
    };
    E("ERR_ASSERTION", "%s", Error);
    E(
      "ERR_INVALID_ARG_TYPE",
      (name, expected, actual) => {
        assert(typeof name == "string", "'name' must be a string"), Array.isArray(expected) || (expected = [expected]);
        let msg = "The ";
        name.endsWith(" argument") ? msg += `${name} ` : msg += `"${name}" ${name.includes(".") ? "property" : "argument"} `, msg += "must be ";
        let types = [], instances = [], other = [];
        for (let value of expected)
          assert(typeof value == "string", "All expected entries have to be of type string"), kTypes.includes(value) ? types.push(value.toLowerCase()) : classRegExp.test(value) ? instances.push(value) : (assert(value !== "object", 'The value "object" should be written as "Object"'), other.push(value));
        if (instances.length > 0) {
          let pos = types.indexOf("object");
          pos !== -1 && (types.splice(types, pos, 1), instances.push("Object"));
        }
        if (types.length > 0) {
          switch (types.length) {
            case 1:
              msg += `of type ${types[0]}`;
              break;
            case 2:
              msg += `one of type ${types[0]} or ${types[1]}`;
              break;
            default: {
              let last = types.pop();
              msg += `one of type ${types.join(", ")}, or ${last}`;
            }
          }
          (instances.length > 0 || other.length > 0) && (msg += " or ");
        }
        if (instances.length > 0) {
          switch (instances.length) {
            case 1:
              msg += `an instance of ${instances[0]}`;
              break;
            case 2:
              msg += `an instance of ${instances[0]} or ${instances[1]}`;
              break;
            default: {
              let last = instances.pop();
              msg += `an instance of ${instances.join(", ")}, or ${last}`;
            }
          }
          other.length > 0 && (msg += " or ");
        }
        switch (other.length) {
          case 0:
            break;
          case 1:
            other[0].toLowerCase() !== other[0] && (msg += "an "), msg += `${other[0]}`;
            break;
          case 2:
            msg += `one of ${other[0]} or ${other[1]}`;
            break;
          default: {
            let last = other.pop();
            msg += `one of ${other.join(", ")}, or ${last}`;
          }
        }
        if (actual == null)
          msg += `. Received ${actual}`;
        else if (typeof actual == "function" && actual.name)
          msg += `. Received function ${actual.name}`;
        else if (typeof actual == "object") {
          var _actual$constructor;
          if ((_actual$constructor = actual.constructor) !== null && _actual$constructor !== void 0 && _actual$constructor.name)
            msg += `. Received an instance of ${actual.constructor.name}`;
          else {
            let inspected = inspect(actual, {
              depth: -1
            });
            msg += `. Received ${inspected}`;
          }
        } else {
          let inspected = inspect(actual, {
            colors: !1
          });
          inspected.length > 25 && (inspected = `${inspected.slice(0, 25)}...`), msg += `. Received type ${typeof actual} (${inspected})`;
        }
        return msg;
      },
      TypeError
    );
    E(
      "ERR_INVALID_ARG_VALUE",
      (name, value, reason = "is invalid") => {
        let inspected = inspect(value);
        return inspected.length > 128 && (inspected = inspected.slice(0, 128) + "..."), `The ${name.includes(".") ? "property" : "argument"} '${name}' ${reason}. Received ${inspected}`;
      },
      TypeError
    );
    E(
      "ERR_INVALID_RETURN_VALUE",
      (input, name, value) => {
        var _value$constructor;
        let type = value != null && (_value$constructor = value.constructor) !== null && _value$constructor !== void 0 && _value$constructor.name ? `instance of ${value.constructor.name}` : `type ${typeof value}`;
        return `Expected ${input} to be returned from the "${name}" function but got ${type}.`;
      },
      TypeError
    );
    E(
      "ERR_MISSING_ARGS",
      (...args) => {
        assert(args.length > 0, "At least one arg needs to be specified");
        let msg, len = args.length;
        switch (args = (Array.isArray(args) ? args : [args]).map((a) => `"${a}"`).join(" or "), len) {
          case 1:
            msg += `The ${args[0]} argument`;
            break;
          case 2:
            msg += `The ${args[0]} and ${args[1]} arguments`;
            break;
          default:
            {
              let last = args.pop();
              msg += `The ${args.join(", ")}, and ${last} arguments`;
            }
            break;
        }
        return `${msg} must be specified`;
      },
      TypeError
    );
    E(
      "ERR_OUT_OF_RANGE",
      (str, range, input) => {
        assert(range, 'Missing "range" argument');
        let received;
        if (Number.isInteger(input) && Math.abs(input) > 2 ** 32)
          received = addNumericalSeparator(String(input));
        else if (typeof input == "bigint") {
          received = String(input);
          let limit = BigInt(2) ** BigInt(32);
          (input > limit || input < -limit) && (received = addNumericalSeparator(received)), received += "n";
        } else
          received = inspect(input);
        return `The value of "${str}" is out of range. It must be ${range}. Received ${received}`;
      },
      RangeError
    );
    E("ERR_MULTIPLE_CALLBACK", "Callback called multiple times", Error);
    E("ERR_METHOD_NOT_IMPLEMENTED", "The %s method is not implemented", Error);
    E("ERR_STREAM_ALREADY_FINISHED", "Cannot call %s after a stream was finished", Error);
    E("ERR_STREAM_CANNOT_PIPE", "Cannot pipe, not readable", Error);
    E("ERR_STREAM_DESTROYED", "Cannot call %s after a stream was destroyed", Error);
    E("ERR_STREAM_NULL_VALUES", "May not write null values to stream", TypeError);
    E("ERR_STREAM_PREMATURE_CLOSE", "Premature close", Error);
    E("ERR_STREAM_PUSH_AFTER_EOF", "stream.push() after EOF", Error);
    E("ERR_STREAM_UNSHIFT_AFTER_END_EVENT", "stream.unshift() after end event", Error);
    E("ERR_STREAM_WRITE_AFTER_END", "write after end", Error);
    E("ERR_UNKNOWN_ENCODING", "Unknown encoding: %s", TypeError);
    module2.exports = {
      AbortError,
      aggregateTwoErrors: hideStackFrames(aggregateTwoErrors),
      hideStackFrames,
      codes
    };
  }
});

// node_modules/event-target-shim/dist/event-target-shim.js
var require_event_target_shim = __commonJS({
  "node_modules/event-target-shim/dist/event-target-shim.js"(exports2, module2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var privateData = /* @__PURE__ */ new WeakMap(), wrappers = /* @__PURE__ */ new WeakMap();
    function pd(event) {
      let retv = privateData.get(event);
      return console.assert(
        retv != null,
        "'this' is expected an Event object, but got",
        event
      ), retv;
    }
    function setCancelFlag(data) {
      if (data.passiveListener != null) {
        typeof console < "u" && typeof console.error == "function" && console.error(
          "Unable to preventDefault inside passive event listener invocation.",
          data.passiveListener
        );
        return;
      }
      data.event.cancelable && (data.canceled = !0, typeof data.event.preventDefault == "function" && data.event.preventDefault());
    }
    function Event(eventTarget, event) {
      privateData.set(this, {
        eventTarget,
        event,
        eventPhase: 2,
        currentTarget: eventTarget,
        canceled: !1,
        stopped: !1,
        immediateStopped: !1,
        passiveListener: null,
        timeStamp: event.timeStamp || Date.now()
      }), Object.defineProperty(this, "isTrusted", { value: !1, enumerable: !0 });
      let keys = Object.keys(event);
      for (let i = 0; i < keys.length; ++i) {
        let key = keys[i];
        key in this || Object.defineProperty(this, key, defineRedirectDescriptor(key));
      }
    }
    Event.prototype = {
      /**
       * The type of this event.
       * @type {string}
       */
      get type() {
        return pd(this).event.type;
      },
      /**
       * The target of this event.
       * @type {EventTarget}
       */
      get target() {
        return pd(this).eventTarget;
      },
      /**
       * The target of this event.
       * @type {EventTarget}
       */
      get currentTarget() {
        return pd(this).currentTarget;
      },
      /**
       * @returns {EventTarget[]} The composed path of this event.
       */
      composedPath() {
        let currentTarget = pd(this).currentTarget;
        return currentTarget == null ? [] : [currentTarget];
      },
      /**
       * Constant of NONE.
       * @type {number}
       */
      get NONE() {
        return 0;
      },
      /**
       * Constant of CAPTURING_PHASE.
       * @type {number}
       */
      get CAPTURING_PHASE() {
        return 1;
      },
      /**
       * Constant of AT_TARGET.
       * @type {number}
       */
      get AT_TARGET() {
        return 2;
      },
      /**
       * Constant of BUBBLING_PHASE.
       * @type {number}
       */
      get BUBBLING_PHASE() {
        return 3;
      },
      /**
       * The target of this event.
       * @type {number}
       */
      get eventPhase() {
        return pd(this).eventPhase;
      },
      /**
       * Stop event bubbling.
       * @returns {void}
       */
      stopPropagation() {
        let data = pd(this);
        data.stopped = !0, typeof data.event.stopPropagation == "function" && data.event.stopPropagation();
      },
      /**
       * Stop event bubbling.
       * @returns {void}
       */
      stopImmediatePropagation() {
        let data = pd(this);
        data.stopped = !0, data.immediateStopped = !0, typeof data.event.stopImmediatePropagation == "function" && data.event.stopImmediatePropagation();
      },
      /**
       * The flag to be bubbling.
       * @type {boolean}
       */
      get bubbles() {
        return !!pd(this).event.bubbles;
      },
      /**
       * The flag to be cancelable.
       * @type {boolean}
       */
      get cancelable() {
        return !!pd(this).event.cancelable;
      },
      /**
       * Cancel this event.
       * @returns {void}
       */
      preventDefault() {
        setCancelFlag(pd(this));
      },
      /**
       * The flag to indicate cancellation state.
       * @type {boolean}
       */
      get defaultPrevented() {
        return pd(this).canceled;
      },
      /**
       * The flag to be composed.
       * @type {boolean}
       */
      get composed() {
        return !!pd(this).event.composed;
      },
      /**
       * The unix time of this event.
       * @type {number}
       */
      get timeStamp() {
        return pd(this).timeStamp;
      },
      /**
       * The target of this event.
       * @type {EventTarget}
       * @deprecated
       */
      get srcElement() {
        return pd(this).eventTarget;
      },
      /**
       * The flag to stop event bubbling.
       * @type {boolean}
       * @deprecated
       */
      get cancelBubble() {
        return pd(this).stopped;
      },
      set cancelBubble(value) {
        if (!value)
          return;
        let data = pd(this);
        data.stopped = !0, typeof data.event.cancelBubble == "boolean" && (data.event.cancelBubble = !0);
      },
      /**
       * The flag to indicate cancellation state.
       * @type {boolean}
       * @deprecated
       */
      get returnValue() {
        return !pd(this).canceled;
      },
      set returnValue(value) {
        value || setCancelFlag(pd(this));
      },
      /**
       * Initialize this event object. But do nothing under event dispatching.
       * @param {string} type The event type.
       * @param {boolean} [bubbles=false] The flag to be possible to bubble up.
       * @param {boolean} [cancelable=false] The flag to be possible to cancel.
       * @deprecated
       */
      initEvent() {
      }
    };
    Object.defineProperty(Event.prototype, "constructor", {
      value: Event,
      configurable: !0,
      writable: !0
    });
    typeof window < "u" && typeof window.Event < "u" && (Object.setPrototypeOf(Event.prototype, window.Event.prototype), wrappers.set(window.Event.prototype, Event));
    function defineRedirectDescriptor(key) {
      return {
        get() {
          return pd(this).event[key];
        },
        set(value) {
          pd(this).event[key] = value;
        },
        configurable: !0,
        enumerable: !0
      };
    }
    function defineCallDescriptor(key) {
      return {
        value() {
          let event = pd(this).event;
          return event[key].apply(event, arguments);
        },
        configurable: !0,
        enumerable: !0
      };
    }
    function defineWrapper(BaseEvent, proto) {
      let keys = Object.keys(proto);
      if (keys.length === 0)
        return BaseEvent;
      function CustomEvent(eventTarget, event) {
        BaseEvent.call(this, eventTarget, event);
      }
      CustomEvent.prototype = Object.create(BaseEvent.prototype, {
        constructor: { value: CustomEvent, configurable: !0, writable: !0 }
      });
      for (let i = 0; i < keys.length; ++i) {
        let key = keys[i];
        if (!(key in BaseEvent.prototype)) {
          let isFunc = typeof Object.getOwnPropertyDescriptor(proto, key).value == "function";
          Object.defineProperty(
            CustomEvent.prototype,
            key,
            isFunc ? defineCallDescriptor(key) : defineRedirectDescriptor(key)
          );
        }
      }
      return CustomEvent;
    }
    function getWrapper(proto) {
      if (proto == null || proto === Object.prototype)
        return Event;
      let wrapper = wrappers.get(proto);
      return wrapper == null && (wrapper = defineWrapper(getWrapper(Object.getPrototypeOf(proto)), proto), wrappers.set(proto, wrapper)), wrapper;
    }
    function wrapEvent(eventTarget, event) {
      let Wrapper = getWrapper(Object.getPrototypeOf(event));
      return new Wrapper(eventTarget, event);
    }
    function isStopped(event) {
      return pd(event).immediateStopped;
    }
    function setEventPhase(event, eventPhase) {
      pd(event).eventPhase = eventPhase;
    }
    function setCurrentTarget(event, currentTarget) {
      pd(event).currentTarget = currentTarget;
    }
    function setPassiveListener(event, passiveListener) {
      pd(event).passiveListener = passiveListener;
    }
    var listenersMap = /* @__PURE__ */ new WeakMap(), CAPTURE = 1, BUBBLE = 2, ATTRIBUTE = 3;
    function isObject(x) {
      return x !== null && typeof x == "object";
    }
    function getListeners(eventTarget) {
      let listeners = listenersMap.get(eventTarget);
      if (listeners == null)
        throw new TypeError(
          "'this' is expected an EventTarget object, but got another value."
        );
      return listeners;
    }
    function defineEventAttributeDescriptor(eventName) {
      return {
        get() {
          let node = getListeners(this).get(eventName);
          for (; node != null; ) {
            if (node.listenerType === ATTRIBUTE)
              return node.listener;
            node = node.next;
          }
          return null;
        },
        set(listener) {
          typeof listener != "function" && !isObject(listener) && (listener = null);
          let listeners = getListeners(this), prev = null, node = listeners.get(eventName);
          for (; node != null; )
            node.listenerType === ATTRIBUTE ? prev !== null ? prev.next = node.next : node.next !== null ? listeners.set(eventName, node.next) : listeners.delete(eventName) : prev = node, node = node.next;
          if (listener !== null) {
            let newNode = {
              listener,
              listenerType: ATTRIBUTE,
              passive: !1,
              once: !1,
              next: null
            };
            prev === null ? listeners.set(eventName, newNode) : prev.next = newNode;
          }
        },
        configurable: !0,
        enumerable: !0
      };
    }
    function defineEventAttribute(eventTargetPrototype, eventName) {
      Object.defineProperty(
        eventTargetPrototype,
        `on${eventName}`,
        defineEventAttributeDescriptor(eventName)
      );
    }
    function defineCustomEventTarget(eventNames) {
      function CustomEventTarget() {
        EventTarget.call(this);
      }
      CustomEventTarget.prototype = Object.create(EventTarget.prototype, {
        constructor: {
          value: CustomEventTarget,
          configurable: !0,
          writable: !0
        }
      });
      for (let i = 0; i < eventNames.length; ++i)
        defineEventAttribute(CustomEventTarget.prototype, eventNames[i]);
      return CustomEventTarget;
    }
    function EventTarget() {
      if (this instanceof EventTarget) {
        listenersMap.set(this, /* @__PURE__ */ new Map());
        return;
      }
      if (arguments.length === 1 && Array.isArray(arguments[0]))
        return defineCustomEventTarget(arguments[0]);
      if (arguments.length > 0) {
        let types = new Array(arguments.length);
        for (let i = 0; i < arguments.length; ++i)
          types[i] = arguments[i];
        return defineCustomEventTarget(types);
      }
      throw new TypeError("Cannot call a class as a function");
    }
    EventTarget.prototype = {
      /**
       * Add a given listener to this event target.
       * @param {string} eventName The event name to add.
       * @param {Function} listener The listener to add.
       * @param {boolean|{capture?:boolean,passive?:boolean,once?:boolean}} [options] The options for this listener.
       * @returns {void}
       */
      addEventListener(eventName, listener, options) {
        if (listener == null)
          return;
        if (typeof listener != "function" && !isObject(listener))
          throw new TypeError("'listener' should be a function or an object.");
        let listeners = getListeners(this), optionsIsObj = isObject(options), listenerType = (optionsIsObj ? !!options.capture : !!options) ? CAPTURE : BUBBLE, newNode = {
          listener,
          listenerType,
          passive: optionsIsObj && !!options.passive,
          once: optionsIsObj && !!options.once,
          next: null
        }, node = listeners.get(eventName);
        if (node === void 0) {
          listeners.set(eventName, newNode);
          return;
        }
        let prev = null;
        for (; node != null; ) {
          if (node.listener === listener && node.listenerType === listenerType)
            return;
          prev = node, node = node.next;
        }
        prev.next = newNode;
      },
      /**
       * Remove a given listener from this event target.
       * @param {string} eventName The event name to remove.
       * @param {Function} listener The listener to remove.
       * @param {boolean|{capture?:boolean,passive?:boolean,once?:boolean}} [options] The options for this listener.
       * @returns {void}
       */
      removeEventListener(eventName, listener, options) {
        if (listener == null)
          return;
        let listeners = getListeners(this), listenerType = (isObject(options) ? !!options.capture : !!options) ? CAPTURE : BUBBLE, prev = null, node = listeners.get(eventName);
        for (; node != null; ) {
          if (node.listener === listener && node.listenerType === listenerType) {
            prev !== null ? prev.next = node.next : node.next !== null ? listeners.set(eventName, node.next) : listeners.delete(eventName);
            return;
          }
          prev = node, node = node.next;
        }
      },
      /**
       * Dispatch a given event.
       * @param {Event|{type:string}} event The event to dispatch.
       * @returns {boolean} `false` if canceled.
       */
      dispatchEvent(event) {
        if (event == null || typeof event.type != "string")
          throw new TypeError('"event.type" should be a string.');
        let listeners = getListeners(this), eventName = event.type, node = listeners.get(eventName);
        if (node == null)
          return !0;
        let wrappedEvent = wrapEvent(this, event), prev = null;
        for (; node != null; ) {
          if (node.once ? prev !== null ? prev.next = node.next : node.next !== null ? listeners.set(eventName, node.next) : listeners.delete(eventName) : prev = node, setPassiveListener(
            wrappedEvent,
            node.passive ? node.listener : null
          ), typeof node.listener == "function")
            try {
              node.listener.call(this, wrappedEvent);
            } catch (err) {
              typeof console < "u" && typeof console.error == "function" && console.error(err);
            }
          else node.listenerType !== ATTRIBUTE && typeof node.listener.handleEvent == "function" && node.listener.handleEvent(wrappedEvent);
          if (isStopped(wrappedEvent))
            break;
          node = node.next;
        }
        return setPassiveListener(wrappedEvent, null), setEventPhase(wrappedEvent, 0), setCurrentTarget(wrappedEvent, null), !wrappedEvent.defaultPrevented;
      }
    };
    Object.defineProperty(EventTarget.prototype, "constructor", {
      value: EventTarget,
      configurable: !0,
      writable: !0
    });
    typeof window < "u" && typeof window.EventTarget < "u" && Object.setPrototypeOf(EventTarget.prototype, window.EventTarget.prototype);
    exports2.defineEventAttribute = defineEventAttribute;
    exports2.EventTarget = EventTarget;
    exports2.default = EventTarget;
    module2.exports = EventTarget;
    module2.exports.EventTarget = module2.exports.default = EventTarget;
    module2.exports.defineEventAttribute = defineEventAttribute;
  }
});

// node_modules/abort-controller/dist/abort-controller.js
var require_abort_controller = __commonJS({
  "node_modules/abort-controller/dist/abort-controller.js"(exports2, module2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var eventTargetShim = require_event_target_shim(), AbortSignal = class extends eventTargetShim.EventTarget {
      /**
       * AbortSignal cannot be constructed directly.
       */
      constructor() {
        throw super(), new TypeError("AbortSignal cannot be constructed directly");
      }
      /**
       * Returns `true` if this `AbortSignal`'s `AbortController` has signaled to abort, and `false` otherwise.
       */
      get aborted() {
        let aborted = abortedFlags.get(this);
        if (typeof aborted != "boolean")
          throw new TypeError(`Expected 'this' to be an 'AbortSignal' object, but got ${this === null ? "null" : typeof this}`);
        return aborted;
      }
    };
    eventTargetShim.defineEventAttribute(AbortSignal.prototype, "abort");
    function createAbortSignal() {
      let signal = Object.create(AbortSignal.prototype);
      return eventTargetShim.EventTarget.call(signal), abortedFlags.set(signal, !1), signal;
    }
    function abortSignal(signal) {
      abortedFlags.get(signal) === !1 && (abortedFlags.set(signal, !0), signal.dispatchEvent({ type: "abort" }));
    }
    var abortedFlags = /* @__PURE__ */ new WeakMap();
    Object.defineProperties(AbortSignal.prototype, {
      aborted: { enumerable: !0 }
    });
    typeof Symbol == "function" && typeof Symbol.toStringTag == "symbol" && Object.defineProperty(AbortSignal.prototype, Symbol.toStringTag, {
      configurable: !0,
      value: "AbortSignal"
    });
    var AbortController = class {
      /**
       * Initialize this controller.
       */
      constructor() {
        signals.set(this, createAbortSignal());
      }
      /**
       * Returns the `AbortSignal` object associated with this object.
       */
      get signal() {
        return getSignal(this);
      }
      /**
       * Abort and signal to any observers that the associated activity is to be aborted.
       */
      abort() {
        abortSignal(getSignal(this));
      }
    }, signals = /* @__PURE__ */ new WeakMap();
    function getSignal(controller) {
      let signal = signals.get(controller);
      if (signal == null)
        throw new TypeError(`Expected 'this' to be an 'AbortController' object, but got ${controller === null ? "null" : typeof controller}`);
      return signal;
    }
    Object.defineProperties(AbortController.prototype, {
      signal: { enumerable: !0 },
      abort: { enumerable: !0 }
    });
    typeof Symbol == "function" && typeof Symbol.toStringTag == "symbol" && Object.defineProperty(AbortController.prototype, Symbol.toStringTag, {
      configurable: !0,
      value: "AbortController"
    });
    exports2.AbortController = AbortController;
    exports2.AbortSignal = AbortSignal;
    exports2.default = AbortController;
    module2.exports = AbortController;
    module2.exports.AbortController = module2.exports.default = AbortController;
    module2.exports.AbortSignal = AbortSignal;
  }
});

// node_modules/readable-stream/lib/ours/util.js
var require_util = __commonJS({
  "node_modules/readable-stream/lib/ours/util.js"(exports2, module2) {
    "use strict";
    var bufferModule = require("buffer"), { format, inspect } = require_inspect(), {
      codes: { ERR_INVALID_ARG_TYPE }
    } = require_errors(), { kResistStopPropagation, AggregateError, SymbolDispose } = require_primordials(), AbortSignal = globalThis.AbortSignal || require_abort_controller().AbortSignal, AbortController = globalThis.AbortController || require_abort_controller().AbortController, AsyncFunction = Object.getPrototypeOf(async function() {
    }).constructor, Blob2 = globalThis.Blob || bufferModule.Blob, isBlob = typeof Blob2 < "u" ? function(b) {
      return b instanceof Blob2;
    } : function(b) {
      return !1;
    }, validateAbortSignal = (signal, name) => {
      if (signal !== void 0 && (signal === null || typeof signal != "object" || !("aborted" in signal)))
        throw new ERR_INVALID_ARG_TYPE(name, "AbortSignal", signal);
    }, validateFunction = (value, name) => {
      if (typeof value != "function")
        throw new ERR_INVALID_ARG_TYPE(name, "Function", value);
    };
    module2.exports = {
      AggregateError,
      kEmptyObject: Object.freeze({}),
      once(callback) {
        let called = !1;
        return function(...args) {
          called || (called = !0, callback.apply(this, args));
        };
      },
      createDeferredPromise: function() {
        let resolve, reject;
        return {
          promise: new Promise((res, rej) => {
            resolve = res, reject = rej;
          }),
          resolve,
          reject
        };
      },
      promisify(fn) {
        return new Promise((resolve, reject) => {
          fn((err, ...args) => err ? reject(err) : resolve(...args));
        });
      },
      debuglog() {
        return function() {
        };
      },
      format,
      inspect,
      types: {
        isAsyncFunction(fn) {
          return fn instanceof AsyncFunction;
        },
        isArrayBufferView(arr) {
          return ArrayBuffer.isView(arr);
        }
      },
      isBlob,
      deprecate(fn, message) {
        return fn;
      },
      addAbortListener: require("events").addAbortListener || function(signal, listener) {
        if (signal === void 0)
          throw new ERR_INVALID_ARG_TYPE("signal", "AbortSignal", signal);
        validateAbortSignal(signal, "signal"), validateFunction(listener, "listener");
        let removeEventListener;
        return signal.aborted ? queueMicrotask(() => listener()) : (signal.addEventListener("abort", listener, {
          __proto__: null,
          once: !0,
          [kResistStopPropagation]: !0
        }), removeEventListener = () => {
          signal.removeEventListener("abort", listener);
        }), {
          __proto__: null,
          [SymbolDispose]() {
            var _removeEventListener;
            (_removeEventListener = removeEventListener) === null || _removeEventListener === void 0 || _removeEventListener();
          }
        };
      },
      AbortSignalAny: AbortSignal.any || function(signals) {
        if (signals.length === 1)
          return signals[0];
        let ac = new AbortController(), abort = () => ac.abort();
        return signals.forEach((signal) => {
          validateAbortSignal(signal, "signals"), signal.addEventListener("abort", abort, {
            once: !0
          });
        }), ac.signal.addEventListener(
          "abort",
          () => {
            signals.forEach((signal) => signal.removeEventListener("abort", abort));
          },
          {
            once: !0
          }
        ), ac.signal;
      }
    };
    module2.exports.promisify.custom = Symbol.for("nodejs.util.promisify.custom");
  }
});

// node_modules/readable-stream/lib/internal/validators.js
var require_validators = __commonJS({
  "node_modules/readable-stream/lib/internal/validators.js"(exports2, module2) {
    "use strict";
    var {
      ArrayIsArray,
      ArrayPrototypeIncludes,
      ArrayPrototypeJoin,
      ArrayPrototypeMap,
      NumberIsInteger,
      NumberIsNaN,
      NumberMAX_SAFE_INTEGER,
      NumberMIN_SAFE_INTEGER,
      NumberParseInt,
      ObjectPrototypeHasOwnProperty,
      RegExpPrototypeExec,
      String: String2,
      StringPrototypeToUpperCase,
      StringPrototypeTrim
    } = require_primordials(), {
      hideStackFrames,
      codes: { ERR_SOCKET_BAD_PORT, ERR_INVALID_ARG_TYPE, ERR_INVALID_ARG_VALUE, ERR_OUT_OF_RANGE, ERR_UNKNOWN_SIGNAL }
    } = require_errors(), { normalizeEncoding } = require_util(), { isAsyncFunction, isArrayBufferView } = require_util().types, signals = {};
    function isInt32(value) {
      return value === (value | 0);
    }
    function isUint32(value) {
      return value === value >>> 0;
    }
    var octalReg = /^[0-7]+$/, modeDesc = "must be a 32-bit unsigned integer or an octal string";
    function parseFileMode(value, name, def) {
      if (typeof value > "u" && (value = def), typeof value == "string") {
        if (RegExpPrototypeExec(octalReg, value) === null)
          throw new ERR_INVALID_ARG_VALUE(name, value, modeDesc);
        value = NumberParseInt(value, 8);
      }
      return validateUint32(value, name), value;
    }
    var validateInteger = hideStackFrames((value, name, min = NumberMIN_SAFE_INTEGER, max = NumberMAX_SAFE_INTEGER) => {
      if (typeof value != "number") throw new ERR_INVALID_ARG_TYPE(name, "number", value);
      if (!NumberIsInteger(value)) throw new ERR_OUT_OF_RANGE(name, "an integer", value);
      if (value < min || value > max) throw new ERR_OUT_OF_RANGE(name, `>= ${min} && <= ${max}`, value);
    }), validateInt32 = hideStackFrames((value, name, min = -2147483648, max = 2147483647) => {
      if (typeof value != "number")
        throw new ERR_INVALID_ARG_TYPE(name, "number", value);
      if (!NumberIsInteger(value))
        throw new ERR_OUT_OF_RANGE(name, "an integer", value);
      if (value < min || value > max)
        throw new ERR_OUT_OF_RANGE(name, `>= ${min} && <= ${max}`, value);
    }), validateUint32 = hideStackFrames((value, name, positive = !1) => {
      if (typeof value != "number")
        throw new ERR_INVALID_ARG_TYPE(name, "number", value);
      if (!NumberIsInteger(value))
        throw new ERR_OUT_OF_RANGE(name, "an integer", value);
      let min = positive ? 1 : 0, max = 4294967295;
      if (value < min || value > max)
        throw new ERR_OUT_OF_RANGE(name, `>= ${min} && <= ${max}`, value);
    });
    function validateString(value, name) {
      if (typeof value != "string") throw new ERR_INVALID_ARG_TYPE(name, "string", value);
    }
    function validateNumber(value, name, min = void 0, max) {
      if (typeof value != "number") throw new ERR_INVALID_ARG_TYPE(name, "number", value);
      if (min != null && value < min || max != null && value > max || (min != null || max != null) && NumberIsNaN(value))
        throw new ERR_OUT_OF_RANGE(
          name,
          `${min != null ? `>= ${min}` : ""}${min != null && max != null ? " && " : ""}${max != null ? `<= ${max}` : ""}`,
          value
        );
    }
    var validateOneOf = hideStackFrames((value, name, oneOf) => {
      if (!ArrayPrototypeIncludes(oneOf, value)) {
        let reason = "must be one of: " + ArrayPrototypeJoin(
          ArrayPrototypeMap(oneOf, (v) => typeof v == "string" ? `'${v}'` : String2(v)),
          ", "
        );
        throw new ERR_INVALID_ARG_VALUE(name, value, reason);
      }
    });
    function validateBoolean(value, name) {
      if (typeof value != "boolean") throw new ERR_INVALID_ARG_TYPE(name, "boolean", value);
    }
    function getOwnPropertyValueOrDefault(options, key, defaultValue) {
      return options == null || !ObjectPrototypeHasOwnProperty(options, key) ? defaultValue : options[key];
    }
    var validateObject = hideStackFrames((value, name, options = null) => {
      let allowArray = getOwnPropertyValueOrDefault(options, "allowArray", !1), allowFunction = getOwnPropertyValueOrDefault(options, "allowFunction", !1);
      if (!getOwnPropertyValueOrDefault(options, "nullable", !1) && value === null || !allowArray && ArrayIsArray(value) || typeof value != "object" && (!allowFunction || typeof value != "function"))
        throw new ERR_INVALID_ARG_TYPE(name, "Object", value);
    }), validateDictionary = hideStackFrames((value, name) => {
      if (value != null && typeof value != "object" && typeof value != "function")
        throw new ERR_INVALID_ARG_TYPE(name, "a dictionary", value);
    }), validateArray = hideStackFrames((value, name, minLength = 0) => {
      if (!ArrayIsArray(value))
        throw new ERR_INVALID_ARG_TYPE(name, "Array", value);
      if (value.length < minLength) {
        let reason = `must be longer than ${minLength}`;
        throw new ERR_INVALID_ARG_VALUE(name, value, reason);
      }
    });
    function validateStringArray(value, name) {
      validateArray(value, name);
      for (let i = 0; i < value.length; i++)
        validateString(value[i], `${name}[${i}]`);
    }
    function validateBooleanArray(value, name) {
      validateArray(value, name);
      for (let i = 0; i < value.length; i++)
        validateBoolean(value[i], `${name}[${i}]`);
    }
    function validateAbortSignalArray(value, name) {
      validateArray(value, name);
      for (let i = 0; i < value.length; i++) {
        let signal = value[i], indexedName = `${name}[${i}]`;
        if (signal == null)
          throw new ERR_INVALID_ARG_TYPE(indexedName, "AbortSignal", signal);
        validateAbortSignal(signal, indexedName);
      }
    }
    function validateSignalName(signal, name = "signal") {
      if (validateString(signal, name), signals[signal] === void 0)
        throw signals[StringPrototypeToUpperCase(signal)] !== void 0 ? new ERR_UNKNOWN_SIGNAL(signal + " (signals must use all capital letters)") : new ERR_UNKNOWN_SIGNAL(signal);
    }
    var validateBuffer = hideStackFrames((buffer, name = "buffer") => {
      if (!isArrayBufferView(buffer))
        throw new ERR_INVALID_ARG_TYPE(name, ["Buffer", "TypedArray", "DataView"], buffer);
    });
    function validateEncoding(data, encoding) {
      let normalizedEncoding = normalizeEncoding(encoding), length = data.length;
      if (normalizedEncoding === "hex" && length % 2 !== 0)
        throw new ERR_INVALID_ARG_VALUE("encoding", encoding, `is invalid for data of length ${length}`);
    }
    function validatePort(port, name = "Port", allowZero = !0) {
      if (typeof port != "number" && typeof port != "string" || typeof port == "string" && StringPrototypeTrim(port).length === 0 || +port !== +port >>> 0 || port > 65535 || port === 0 && !allowZero)
        throw new ERR_SOCKET_BAD_PORT(name, port, allowZero);
      return port | 0;
    }
    var validateAbortSignal = hideStackFrames((signal, name) => {
      if (signal !== void 0 && (signal === null || typeof signal != "object" || !("aborted" in signal)))
        throw new ERR_INVALID_ARG_TYPE(name, "AbortSignal", signal);
    }), validateFunction = hideStackFrames((value, name) => {
      if (typeof value != "function") throw new ERR_INVALID_ARG_TYPE(name, "Function", value);
    }), validatePlainFunction = hideStackFrames((value, name) => {
      if (typeof value != "function" || isAsyncFunction(value)) throw new ERR_INVALID_ARG_TYPE(name, "Function", value);
    }), validateUndefined = hideStackFrames((value, name) => {
      if (value !== void 0) throw new ERR_INVALID_ARG_TYPE(name, "undefined", value);
    });
    function validateUnion(value, name, union) {
      if (!ArrayPrototypeIncludes(union, value))
        throw new ERR_INVALID_ARG_TYPE(name, `('${ArrayPrototypeJoin(union, "|")}')`, value);
    }
    var linkValueRegExp = /^(?:<[^>]*>)(?:\s*;\s*[^;"\s]+(?:=(")?[^;"\s]*\1)?)*$/;
    function validateLinkHeaderFormat(value, name) {
      if (typeof value > "u" || !RegExpPrototypeExec(linkValueRegExp, value))
        throw new ERR_INVALID_ARG_VALUE(
          name,
          value,
          'must be an array or string of format "</styles.css>; rel=preload; as=style"'
        );
    }
    function validateLinkHeaderValue(hints) {
      if (typeof hints == "string")
        return validateLinkHeaderFormat(hints, "hints"), hints;
      if (ArrayIsArray(hints)) {
        let hintsLength = hints.length, result = "";
        if (hintsLength === 0)
          return result;
        for (let i = 0; i < hintsLength; i++) {
          let link = hints[i];
          validateLinkHeaderFormat(link, "hints"), result += link, i !== hintsLength - 1 && (result += ", ");
        }
        return result;
      }
      throw new ERR_INVALID_ARG_VALUE(
        "hints",
        hints,
        'must be an array or string of format "</styles.css>; rel=preload; as=style"'
      );
    }
    module2.exports = {
      isInt32,
      isUint32,
      parseFileMode,
      validateArray,
      validateStringArray,
      validateBooleanArray,
      validateAbortSignalArray,
      validateBoolean,
      validateBuffer,
      validateDictionary,
      validateEncoding,
      validateFunction,
      validateInt32,
      validateInteger,
      validateNumber,
      validateObject,
      validateOneOf,
      validatePlainFunction,
      validatePort,
      validateSignalName,
      validateString,
      validateUint32,
      validateUndefined,
      validateUnion,
      validateAbortSignal,
      validateLinkHeaderValue
    };
  }
});

// node_modules/process/index.js
var require_process = __commonJS({
  "node_modules/process/index.js"(exports2, module2) {
    module2.exports = global.process;
  }
});

// node_modules/readable-stream/lib/internal/shims/process.js
var require_process2 = __commonJS({
  "node_modules/readable-stream/lib/internal/shims/process.js"(exports2, module2) {
    "use strict";
    var process2 = ((base2, esmKey, keys, isValid) => {
      if (esmKey in base2 && base2[esmKey] === !0) {
        let candidate;
        for (let key of keys)
          if (key in base2 && (candidate = base2[key], isValid(candidate)))
            return candidate;
      }
      return base2;
    })(require_process(), "__esModule", ["default", "process"], (candidate) => "nextTick" in candidate);
    module2.exports = process2;
  }
});

// node_modules/readable-stream/lib/internal/streams/utils.js
var require_utils = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/utils.js"(exports2, module2) {
    "use strict";
    var { SymbolAsyncIterator, SymbolIterator, SymbolFor } = require_primordials(), kIsDestroyed = SymbolFor("nodejs.stream.destroyed"), kIsErrored = SymbolFor("nodejs.stream.errored"), kIsReadable = SymbolFor("nodejs.stream.readable"), kIsWritable = SymbolFor("nodejs.stream.writable"), kIsDisturbed = SymbolFor("nodejs.stream.disturbed"), kIsClosedPromise = SymbolFor("nodejs.webstream.isClosedPromise"), kControllerErrorFunction = SymbolFor("nodejs.webstream.controllerErrorFunction");
    function isReadableNodeStream(obj, strict = !1) {
      var _obj$_readableState;
      return !!(obj && typeof obj.pipe == "function" && typeof obj.on == "function" && (!strict || typeof obj.pause == "function" && typeof obj.resume == "function") && (!obj._writableState || ((_obj$_readableState = obj._readableState) === null || _obj$_readableState === void 0 ? void 0 : _obj$_readableState.readable) !== !1) && // Duplex
      (!obj._writableState || obj._readableState));
    }
    function isWritableNodeStream(obj) {
      var _obj$_writableState;
      return !!(obj && typeof obj.write == "function" && typeof obj.on == "function" && (!obj._readableState || ((_obj$_writableState = obj._writableState) === null || _obj$_writableState === void 0 ? void 0 : _obj$_writableState.writable) !== !1));
    }
    function isDuplexNodeStream(obj) {
      return !!(obj && typeof obj.pipe == "function" && obj._readableState && typeof obj.on == "function" && typeof obj.write == "function");
    }
    function isNodeStream(obj) {
      return obj && (obj._readableState || obj._writableState || typeof obj.write == "function" && typeof obj.on == "function" || typeof obj.pipe == "function" && typeof obj.on == "function");
    }
    function isReadableStream(obj) {
      return !!(obj && !isNodeStream(obj) && typeof obj.pipeThrough == "function" && typeof obj.getReader == "function" && typeof obj.cancel == "function");
    }
    function isWritableStream(obj) {
      return !!(obj && !isNodeStream(obj) && typeof obj.getWriter == "function" && typeof obj.abort == "function");
    }
    function isTransformStream(obj) {
      return !!(obj && !isNodeStream(obj) && typeof obj.readable == "object" && typeof obj.writable == "object");
    }
    function isWebStream(obj) {
      return isReadableStream(obj) || isWritableStream(obj) || isTransformStream(obj);
    }
    function isIterable(obj, isAsync) {
      return obj == null ? !1 : isAsync === !0 ? typeof obj[SymbolAsyncIterator] == "function" : isAsync === !1 ? typeof obj[SymbolIterator] == "function" : typeof obj[SymbolAsyncIterator] == "function" || typeof obj[SymbolIterator] == "function";
    }
    function isDestroyed(stream) {
      if (!isNodeStream(stream)) return null;
      let wState = stream._writableState, rState = stream._readableState, state = wState || rState;
      return !!(stream.destroyed || stream[kIsDestroyed] || state != null && state.destroyed);
    }
    function isWritableEnded(stream) {
      if (!isWritableNodeStream(stream)) return null;
      if (stream.writableEnded === !0) return !0;
      let wState = stream._writableState;
      return wState != null && wState.errored ? !1 : typeof (wState == null ? void 0 : wState.ended) != "boolean" ? null : wState.ended;
    }
    function isWritableFinished(stream, strict) {
      if (!isWritableNodeStream(stream)) return null;
      if (stream.writableFinished === !0) return !0;
      let wState = stream._writableState;
      return wState != null && wState.errored ? !1 : typeof (wState == null ? void 0 : wState.finished) != "boolean" ? null : !!(wState.finished || strict === !1 && wState.ended === !0 && wState.length === 0);
    }
    function isReadableEnded(stream) {
      if (!isReadableNodeStream(stream)) return null;
      if (stream.readableEnded === !0) return !0;
      let rState = stream._readableState;
      return !rState || rState.errored ? !1 : typeof (rState == null ? void 0 : rState.ended) != "boolean" ? null : rState.ended;
    }
    function isReadableFinished(stream, strict) {
      if (!isReadableNodeStream(stream)) return null;
      let rState = stream._readableState;
      return rState != null && rState.errored ? !1 : typeof (rState == null ? void 0 : rState.endEmitted) != "boolean" ? null : !!(rState.endEmitted || strict === !1 && rState.ended === !0 && rState.length === 0);
    }
    function isReadable(stream) {
      return stream && stream[kIsReadable] != null ? stream[kIsReadable] : typeof (stream == null ? void 0 : stream.readable) != "boolean" ? null : isDestroyed(stream) ? !1 : isReadableNodeStream(stream) && stream.readable && !isReadableFinished(stream);
    }
    function isWritable(stream) {
      return stream && stream[kIsWritable] != null ? stream[kIsWritable] : typeof (stream == null ? void 0 : stream.writable) != "boolean" ? null : isDestroyed(stream) ? !1 : isWritableNodeStream(stream) && stream.writable && !isWritableEnded(stream);
    }
    function isFinished(stream, opts) {
      return isNodeStream(stream) ? isDestroyed(stream) ? !0 : !((opts == null ? void 0 : opts.readable) !== !1 && isReadable(stream) || (opts == null ? void 0 : opts.writable) !== !1 && isWritable(stream)) : null;
    }
    function isWritableErrored(stream) {
      var _stream$_writableStat, _stream$_writableStat2;
      return isNodeStream(stream) ? stream.writableErrored ? stream.writableErrored : (_stream$_writableStat = (_stream$_writableStat2 = stream._writableState) === null || _stream$_writableStat2 === void 0 ? void 0 : _stream$_writableStat2.errored) !== null && _stream$_writableStat !== void 0 ? _stream$_writableStat : null : null;
    }
    function isReadableErrored(stream) {
      var _stream$_readableStat, _stream$_readableStat2;
      return isNodeStream(stream) ? stream.readableErrored ? stream.readableErrored : (_stream$_readableStat = (_stream$_readableStat2 = stream._readableState) === null || _stream$_readableStat2 === void 0 ? void 0 : _stream$_readableStat2.errored) !== null && _stream$_readableStat !== void 0 ? _stream$_readableStat : null : null;
    }
    function isClosed(stream) {
      if (!isNodeStream(stream))
        return null;
      if (typeof stream.closed == "boolean")
        return stream.closed;
      let wState = stream._writableState, rState = stream._readableState;
      return typeof (wState == null ? void 0 : wState.closed) == "boolean" || typeof (rState == null ? void 0 : rState.closed) == "boolean" ? (wState == null ? void 0 : wState.closed) || (rState == null ? void 0 : rState.closed) : typeof stream._closed == "boolean" && isOutgoingMessage(stream) ? stream._closed : null;
    }
    function isOutgoingMessage(stream) {
      return typeof stream._closed == "boolean" && typeof stream._defaultKeepAlive == "boolean" && typeof stream._removedConnection == "boolean" && typeof stream._removedContLen == "boolean";
    }
    function isServerResponse(stream) {
      return typeof stream._sent100 == "boolean" && isOutgoingMessage(stream);
    }
    function isServerRequest(stream) {
      var _stream$req;
      return typeof stream._consuming == "boolean" && typeof stream._dumped == "boolean" && ((_stream$req = stream.req) === null || _stream$req === void 0 ? void 0 : _stream$req.upgradeOrConnect) === void 0;
    }
    function willEmitClose(stream) {
      if (!isNodeStream(stream)) return null;
      let wState = stream._writableState, rState = stream._readableState, state = wState || rState;
      return !state && isServerResponse(stream) || !!(state && state.autoDestroy && state.emitClose && state.closed === !1);
    }
    function isDisturbed(stream) {
      var _stream$kIsDisturbed;
      return !!(stream && ((_stream$kIsDisturbed = stream[kIsDisturbed]) !== null && _stream$kIsDisturbed !== void 0 ? _stream$kIsDisturbed : stream.readableDidRead || stream.readableAborted));
    }
    function isErrored(stream) {
      var _ref, _ref2, _ref3, _ref4, _ref5, _stream$kIsErrored, _stream$_readableStat3, _stream$_writableStat3, _stream$_readableStat4, _stream$_writableStat4;
      return !!(stream && ((_ref = (_ref2 = (_ref3 = (_ref4 = (_ref5 = (_stream$kIsErrored = stream[kIsErrored]) !== null && _stream$kIsErrored !== void 0 ? _stream$kIsErrored : stream.readableErrored) !== null && _ref5 !== void 0 ? _ref5 : stream.writableErrored) !== null && _ref4 !== void 0 ? _ref4 : (_stream$_readableStat3 = stream._readableState) === null || _stream$_readableStat3 === void 0 ? void 0 : _stream$_readableStat3.errorEmitted) !== null && _ref3 !== void 0 ? _ref3 : (_stream$_writableStat3 = stream._writableState) === null || _stream$_writableStat3 === void 0 ? void 0 : _stream$_writableStat3.errorEmitted) !== null && _ref2 !== void 0 ? _ref2 : (_stream$_readableStat4 = stream._readableState) === null || _stream$_readableStat4 === void 0 ? void 0 : _stream$_readableStat4.errored) !== null && _ref !== void 0 ? _ref : !((_stream$_writableStat4 = stream._writableState) === null || _stream$_writableStat4 === void 0) && _stream$_writableStat4.errored));
    }
    module2.exports = {
      isDestroyed,
      kIsDestroyed,
      isDisturbed,
      kIsDisturbed,
      isErrored,
      kIsErrored,
      isReadable,
      kIsReadable,
      kIsClosedPromise,
      kControllerErrorFunction,
      kIsWritable,
      isClosed,
      isDuplexNodeStream,
      isFinished,
      isIterable,
      isReadableNodeStream,
      isReadableStream,
      isReadableEnded,
      isReadableFinished,
      isReadableErrored,
      isNodeStream,
      isWebStream,
      isWritable,
      isWritableNodeStream,
      isWritableStream,
      isWritableEnded,
      isWritableFinished,
      isWritableErrored,
      isServerRequest,
      isServerResponse,
      willEmitClose,
      isTransformStream
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/end-of-stream.js
var require_end_of_stream = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/end-of-stream.js"(exports2, module2) {
    "use strict";
    var process2 = require_process2(), { AbortError, codes } = require_errors(), { ERR_INVALID_ARG_TYPE, ERR_STREAM_PREMATURE_CLOSE } = codes, { kEmptyObject, once } = require_util(), { validateAbortSignal, validateFunction, validateObject, validateBoolean } = require_validators(), { Promise: Promise2, PromisePrototypeThen, SymbolDispose } = require_primordials(), {
      isClosed,
      isReadable,
      isReadableNodeStream,
      isReadableStream,
      isReadableFinished,
      isReadableErrored,
      isWritable,
      isWritableNodeStream,
      isWritableStream,
      isWritableFinished,
      isWritableErrored,
      isNodeStream,
      willEmitClose: _willEmitClose,
      kIsClosedPromise
    } = require_utils(), addAbortListener;
    function isRequest(stream) {
      return stream.setHeader && typeof stream.abort == "function";
    }
    var nop = () => {
    };
    function eos(stream, options, callback) {
      var _options$readable, _options$writable;
      if (arguments.length === 2 ? (callback = options, options = kEmptyObject) : options == null ? options = kEmptyObject : validateObject(options, "options"), validateFunction(callback, "callback"), validateAbortSignal(options.signal, "options.signal"), callback = once(callback), isReadableStream(stream) || isWritableStream(stream))
        return eosWeb(stream, options, callback);
      if (!isNodeStream(stream))
        throw new ERR_INVALID_ARG_TYPE("stream", ["ReadableStream", "WritableStream", "Stream"], stream);
      let readable = (_options$readable = options.readable) !== null && _options$readable !== void 0 ? _options$readable : isReadableNodeStream(stream), writable = (_options$writable = options.writable) !== null && _options$writable !== void 0 ? _options$writable : isWritableNodeStream(stream), wState = stream._writableState, rState = stream._readableState, onlegacyfinish = () => {
        stream.writable || onfinish();
      }, willEmitClose = _willEmitClose(stream) && isReadableNodeStream(stream) === readable && isWritableNodeStream(stream) === writable, writableFinished = isWritableFinished(stream, !1), onfinish = () => {
        writableFinished = !0, stream.destroyed && (willEmitClose = !1), !(willEmitClose && (!stream.readable || readable)) && (!readable || readableFinished) && callback.call(stream);
      }, readableFinished = isReadableFinished(stream, !1), onend = () => {
        readableFinished = !0, stream.destroyed && (willEmitClose = !1), !(willEmitClose && (!stream.writable || writable)) && (!writable || writableFinished) && callback.call(stream);
      }, onerror = (err) => {
        callback.call(stream, err);
      }, closed = isClosed(stream), onclose = () => {
        closed = !0;
        let errored = isWritableErrored(stream) || isReadableErrored(stream);
        if (errored && typeof errored != "boolean")
          return callback.call(stream, errored);
        if (readable && !readableFinished && isReadableNodeStream(stream, !0) && !isReadableFinished(stream, !1))
          return callback.call(stream, new ERR_STREAM_PREMATURE_CLOSE());
        if (writable && !writableFinished && !isWritableFinished(stream, !1))
          return callback.call(stream, new ERR_STREAM_PREMATURE_CLOSE());
        callback.call(stream);
      }, onclosed = () => {
        closed = !0;
        let errored = isWritableErrored(stream) || isReadableErrored(stream);
        if (errored && typeof errored != "boolean")
          return callback.call(stream, errored);
        callback.call(stream);
      }, onrequest = () => {
        stream.req.on("finish", onfinish);
      };
      isRequest(stream) ? (stream.on("complete", onfinish), willEmitClose || stream.on("abort", onclose), stream.req ? onrequest() : stream.on("request", onrequest)) : writable && !wState && (stream.on("end", onlegacyfinish), stream.on("close", onlegacyfinish)), !willEmitClose && typeof stream.aborted == "boolean" && stream.on("aborted", onclose), stream.on("end", onend), stream.on("finish", onfinish), options.error !== !1 && stream.on("error", onerror), stream.on("close", onclose), closed ? process2.nextTick(onclose) : wState != null && wState.errorEmitted || rState != null && rState.errorEmitted ? willEmitClose || process2.nextTick(onclosed) : (!readable && (!willEmitClose || isReadable(stream)) && (writableFinished || isWritable(stream) === !1) || !writable && (!willEmitClose || isWritable(stream)) && (readableFinished || isReadable(stream) === !1) || rState && stream.req && stream.aborted) && process2.nextTick(onclosed);
      let cleanup = () => {
        callback = nop, stream.removeListener("aborted", onclose), stream.removeListener("complete", onfinish), stream.removeListener("abort", onclose), stream.removeListener("request", onrequest), stream.req && stream.req.removeListener("finish", onfinish), stream.removeListener("end", onlegacyfinish), stream.removeListener("close", onlegacyfinish), stream.removeListener("finish", onfinish), stream.removeListener("end", onend), stream.removeListener("error", onerror), stream.removeListener("close", onclose);
      };
      if (options.signal && !closed) {
        let abort = () => {
          let endCallback = callback;
          cleanup(), endCallback.call(
            stream,
            new AbortError(void 0, {
              cause: options.signal.reason
            })
          );
        };
        if (options.signal.aborted)
          process2.nextTick(abort);
        else {
          addAbortListener = addAbortListener || require_util().addAbortListener;
          let disposable = addAbortListener(options.signal, abort), originalCallback = callback;
          callback = once((...args) => {
            disposable[SymbolDispose](), originalCallback.apply(stream, args);
          });
        }
      }
      return cleanup;
    }
    function eosWeb(stream, options, callback) {
      let isAborted = !1, abort = nop;
      if (options.signal)
        if (abort = () => {
          isAborted = !0, callback.call(
            stream,
            new AbortError(void 0, {
              cause: options.signal.reason
            })
          );
        }, options.signal.aborted)
          process2.nextTick(abort);
        else {
          addAbortListener = addAbortListener || require_util().addAbortListener;
          let disposable = addAbortListener(options.signal, abort), originalCallback = callback;
          callback = once((...args) => {
            disposable[SymbolDispose](), originalCallback.apply(stream, args);
          });
        }
      let resolverFn = (...args) => {
        isAborted || process2.nextTick(() => callback.apply(stream, args));
      };
      return PromisePrototypeThen(stream[kIsClosedPromise].promise, resolverFn, resolverFn), nop;
    }
    function finished(stream, opts) {
      var _opts;
      let autoCleanup = !1;
      return opts === null && (opts = kEmptyObject), (_opts = opts) !== null && _opts !== void 0 && _opts.cleanup && (validateBoolean(opts.cleanup, "cleanup"), autoCleanup = opts.cleanup), new Promise2((resolve, reject) => {
        let cleanup = eos(stream, opts, (err) => {
          autoCleanup && cleanup(), err ? reject(err) : resolve();
        });
      });
    }
    module2.exports = eos;
    module2.exports.finished = finished;
  }
});

// node_modules/readable-stream/lib/internal/streams/destroy.js
var require_destroy = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/destroy.js"(exports2, module2) {
    "use strict";
    var process2 = require_process2(), {
      aggregateTwoErrors,
      codes: { ERR_MULTIPLE_CALLBACK },
      AbortError
    } = require_errors(), { Symbol: Symbol2 } = require_primordials(), { kIsDestroyed, isDestroyed, isFinished, isServerRequest } = require_utils(), kDestroy = Symbol2("kDestroy"), kConstruct = Symbol2("kConstruct");
    function checkError(err, w, r) {
      err && (err.stack, w && !w.errored && (w.errored = err), r && !r.errored && (r.errored = err));
    }
    function destroy(err, cb) {
      let r = this._readableState, w = this._writableState, s = w || r;
      return w != null && w.destroyed || r != null && r.destroyed ? (typeof cb == "function" && cb(), this) : (checkError(err, w, r), w && (w.destroyed = !0), r && (r.destroyed = !0), s.constructed ? _destroy(this, err, cb) : this.once(kDestroy, function(er) {
        _destroy(this, aggregateTwoErrors(er, err), cb);
      }), this);
    }
    function _destroy(self, err, cb) {
      let called = !1;
      function onDestroy(err2) {
        if (called)
          return;
        called = !0;
        let r = self._readableState, w = self._writableState;
        checkError(err2, w, r), w && (w.closed = !0), r && (r.closed = !0), typeof cb == "function" && cb(err2), err2 ? process2.nextTick(emitErrorCloseNT, self, err2) : process2.nextTick(emitCloseNT, self);
      }
      try {
        self._destroy(err || null, onDestroy);
      } catch (err2) {
        onDestroy(err2);
      }
    }
    function emitErrorCloseNT(self, err) {
      emitErrorNT(self, err), emitCloseNT(self);
    }
    function emitCloseNT(self) {
      let r = self._readableState, w = self._writableState;
      w && (w.closeEmitted = !0), r && (r.closeEmitted = !0), (w != null && w.emitClose || r != null && r.emitClose) && self.emit("close");
    }
    function emitErrorNT(self, err) {
      let r = self._readableState, w = self._writableState;
      w != null && w.errorEmitted || r != null && r.errorEmitted || (w && (w.errorEmitted = !0), r && (r.errorEmitted = !0), self.emit("error", err));
    }
    function undestroy() {
      let r = this._readableState, w = this._writableState;
      r && (r.constructed = !0, r.closed = !1, r.closeEmitted = !1, r.destroyed = !1, r.errored = null, r.errorEmitted = !1, r.reading = !1, r.ended = r.readable === !1, r.endEmitted = r.readable === !1), w && (w.constructed = !0, w.destroyed = !1, w.closed = !1, w.closeEmitted = !1, w.errored = null, w.errorEmitted = !1, w.finalCalled = !1, w.prefinished = !1, w.ended = w.writable === !1, w.ending = w.writable === !1, w.finished = w.writable === !1);
    }
    function errorOrDestroy(stream, err, sync) {
      let r = stream._readableState, w = stream._writableState;
      if (w != null && w.destroyed || r != null && r.destroyed)
        return this;
      r != null && r.autoDestroy || w != null && w.autoDestroy ? stream.destroy(err) : err && (err.stack, w && !w.errored && (w.errored = err), r && !r.errored && (r.errored = err), sync ? process2.nextTick(emitErrorNT, stream, err) : emitErrorNT(stream, err));
    }
    function construct(stream, cb) {
      if (typeof stream._construct != "function")
        return;
      let r = stream._readableState, w = stream._writableState;
      r && (r.constructed = !1), w && (w.constructed = !1), stream.once(kConstruct, cb), !(stream.listenerCount(kConstruct) > 1) && process2.nextTick(constructNT, stream);
    }
    function constructNT(stream) {
      let called = !1;
      function onConstruct(err) {
        if (called) {
          errorOrDestroy(stream, err ?? new ERR_MULTIPLE_CALLBACK());
          return;
        }
        called = !0;
        let r = stream._readableState, w = stream._writableState, s = w || r;
        r && (r.constructed = !0), w && (w.constructed = !0), s.destroyed ? stream.emit(kDestroy, err) : err ? errorOrDestroy(stream, err, !0) : process2.nextTick(emitConstructNT, stream);
      }
      try {
        stream._construct((err) => {
          process2.nextTick(onConstruct, err);
        });
      } catch (err) {
        process2.nextTick(onConstruct, err);
      }
    }
    function emitConstructNT(stream) {
      stream.emit(kConstruct);
    }
    function isRequest(stream) {
      return (stream == null ? void 0 : stream.setHeader) && typeof stream.abort == "function";
    }
    function emitCloseLegacy(stream) {
      stream.emit("close");
    }
    function emitErrorCloseLegacy(stream, err) {
      stream.emit("error", err), process2.nextTick(emitCloseLegacy, stream);
    }
    function destroyer(stream, err) {
      !stream || isDestroyed(stream) || (!err && !isFinished(stream) && (err = new AbortError()), isServerRequest(stream) ? (stream.socket = null, stream.destroy(err)) : isRequest(stream) ? stream.abort() : isRequest(stream.req) ? stream.req.abort() : typeof stream.destroy == "function" ? stream.destroy(err) : typeof stream.close == "function" ? stream.close() : err ? process2.nextTick(emitErrorCloseLegacy, stream, err) : process2.nextTick(emitCloseLegacy, stream), stream.destroyed || (stream[kIsDestroyed] = !0));
    }
    module2.exports = {
      construct,
      destroyer,
      destroy,
      undestroy,
      errorOrDestroy
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/legacy.js
var require_legacy = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/legacy.js"(exports2, module2) {
    "use strict";
    var { ArrayIsArray, ObjectSetPrototypeOf } = require_primordials(), { EventEmitter: EE } = require("events");
    function Stream(opts) {
      EE.call(this, opts);
    }
    ObjectSetPrototypeOf(Stream.prototype, EE.prototype);
    ObjectSetPrototypeOf(Stream, EE);
    Stream.prototype.pipe = function(dest, options) {
      let source = this;
      function ondata(chunk) {
        dest.writable && dest.write(chunk) === !1 && source.pause && source.pause();
      }
      source.on("data", ondata);
      function ondrain() {
        source.readable && source.resume && source.resume();
      }
      dest.on("drain", ondrain), !dest._isStdio && (!options || options.end !== !1) && (source.on("end", onend), source.on("close", onclose));
      let didOnEnd = !1;
      function onend() {
        didOnEnd || (didOnEnd = !0, dest.end());
      }
      function onclose() {
        didOnEnd || (didOnEnd = !0, typeof dest.destroy == "function" && dest.destroy());
      }
      function onerror(er) {
        var _this$listenerCount;
        cleanup(), ((_this$listenerCount = this.listenerCount) === null || _this$listenerCount === void 0 ? void 0 : _this$listenerCount.call(this, "error")) === 0 && this.emit("error", er);
      }
      prependListener(source, "error", onerror), prependListener(dest, "error", onerror);
      function cleanup() {
        source.removeListener("data", ondata), dest.removeListener("drain", ondrain), source.removeListener("end", onend), source.removeListener("close", onclose), source.removeListener("error", onerror), dest.removeListener("error", onerror), source.removeListener("end", cleanup), source.removeListener("close", cleanup), dest.removeListener("close", cleanup);
      }
      return source.on("end", cleanup), source.on("close", cleanup), dest.on("close", cleanup), dest.emit("pipe", source), dest;
    };
    function prependListener(emitter, event, fn) {
      if (typeof emitter.prependListener == "function") return emitter.prependListener(event, fn);
      !emitter._events || !emitter._events[event] ? emitter.on(event, fn) : ArrayIsArray(emitter._events[event]) ? emitter._events[event].unshift(fn) : emitter._events[event] = [fn, emitter._events[event]];
    }
    module2.exports = {
      Stream,
      prependListener
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/add-abort-signal.js
var require_add_abort_signal = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/add-abort-signal.js"(exports2, module2) {
    "use strict";
    var { SymbolDispose } = require_primordials(), { AbortError, codes } = require_errors(), { isNodeStream, isWebStream, kControllerErrorFunction } = require_utils(), eos = require_end_of_stream(), { ERR_INVALID_ARG_TYPE } = codes, addAbortListener, validateAbortSignal = (signal, name) => {
      if (typeof signal != "object" || !("aborted" in signal))
        throw new ERR_INVALID_ARG_TYPE(name, "AbortSignal", signal);
    };
    module2.exports.addAbortSignal = function(signal, stream) {
      if (validateAbortSignal(signal, "signal"), !isNodeStream(stream) && !isWebStream(stream))
        throw new ERR_INVALID_ARG_TYPE("stream", ["ReadableStream", "WritableStream", "Stream"], stream);
      return module2.exports.addAbortSignalNoValidate(signal, stream);
    };
    module2.exports.addAbortSignalNoValidate = function(signal, stream) {
      if (typeof signal != "object" || !("aborted" in signal))
        return stream;
      let onAbort = isNodeStream(stream) ? () => {
        stream.destroy(
          new AbortError(void 0, {
            cause: signal.reason
          })
        );
      } : () => {
        stream[kControllerErrorFunction](
          new AbortError(void 0, {
            cause: signal.reason
          })
        );
      };
      if (signal.aborted)
        onAbort();
      else {
        addAbortListener = addAbortListener || require_util().addAbortListener;
        let disposable = addAbortListener(signal, onAbort);
        eos(stream, disposable[SymbolDispose]);
      }
      return stream;
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/buffer_list.js
var require_buffer_list = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/buffer_list.js"(exports2, module2) {
    "use strict";
    var { StringPrototypeSlice, SymbolIterator, TypedArrayPrototypeSet, Uint8Array: Uint8Array2 } = require_primordials(), { Buffer: Buffer2 } = require("buffer"), { inspect } = require_util();
    module2.exports = class {
      constructor() {
        this.head = null, this.tail = null, this.length = 0;
      }
      push(v) {
        let entry = {
          data: v,
          next: null
        };
        this.length > 0 ? this.tail.next = entry : this.head = entry, this.tail = entry, ++this.length;
      }
      unshift(v) {
        let entry = {
          data: v,
          next: this.head
        };
        this.length === 0 && (this.tail = entry), this.head = entry, ++this.length;
      }
      shift() {
        if (this.length === 0) return;
        let ret = this.head.data;
        return this.length === 1 ? this.head = this.tail = null : this.head = this.head.next, --this.length, ret;
      }
      clear() {
        this.head = this.tail = null, this.length = 0;
      }
      join(s) {
        if (this.length === 0) return "";
        let p = this.head, ret = "" + p.data;
        for (; (p = p.next) !== null; ) ret += s + p.data;
        return ret;
      }
      concat(n) {
        if (this.length === 0) return Buffer2.alloc(0);
        let ret = Buffer2.allocUnsafe(n >>> 0), p = this.head, i = 0;
        for (; p; )
          TypedArrayPrototypeSet(ret, p.data, i), i += p.data.length, p = p.next;
        return ret;
      }
      // Consumes a specified amount of bytes or characters from the buffered data.
      consume(n, hasStrings) {
        let data = this.head.data;
        if (n < data.length) {
          let slice = data.slice(0, n);
          return this.head.data = data.slice(n), slice;
        }
        return n === data.length ? this.shift() : hasStrings ? this._getString(n) : this._getBuffer(n);
      }
      first() {
        return this.head.data;
      }
      *[SymbolIterator]() {
        for (let p = this.head; p; p = p.next)
          yield p.data;
      }
      // Consumes a specified amount of characters from the buffered data.
      _getString(n) {
        let ret = "", p = this.head, c = 0;
        do {
          let str = p.data;
          if (n > str.length)
            ret += str, n -= str.length;
          else {
            n === str.length ? (ret += str, ++c, p.next ? this.head = p.next : this.head = this.tail = null) : (ret += StringPrototypeSlice(str, 0, n), this.head = p, p.data = StringPrototypeSlice(str, n));
            break;
          }
          ++c;
        } while ((p = p.next) !== null);
        return this.length -= c, ret;
      }
      // Consumes a specified amount of bytes from the buffered data.
      _getBuffer(n) {
        let ret = Buffer2.allocUnsafe(n), retLen = n, p = this.head, c = 0;
        do {
          let buf = p.data;
          if (n > buf.length)
            TypedArrayPrototypeSet(ret, buf, retLen - n), n -= buf.length;
          else {
            n === buf.length ? (TypedArrayPrototypeSet(ret, buf, retLen - n), ++c, p.next ? this.head = p.next : this.head = this.tail = null) : (TypedArrayPrototypeSet(ret, new Uint8Array2(buf.buffer, buf.byteOffset, n), retLen - n), this.head = p, p.data = buf.slice(n));
            break;
          }
          ++c;
        } while ((p = p.next) !== null);
        return this.length -= c, ret;
      }
      // Make sure the linked list only shows the minimal necessary information.
      [Symbol.for("nodejs.util.inspect.custom")](_, options) {
        return inspect(this, {
          ...options,
          // Only inspect one level.
          depth: 0,
          // It should not recurse.
          customInspect: !1
        });
      }
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/state.js
var require_state = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/state.js"(exports2, module2) {
    "use strict";
    var { MathFloor, NumberIsInteger } = require_primordials(), { validateInteger } = require_validators(), { ERR_INVALID_ARG_VALUE } = require_errors().codes, defaultHighWaterMarkBytes = 16 * 1024, defaultHighWaterMarkObjectMode = 16;
    function highWaterMarkFrom(options, isDuplex, duplexKey) {
      return options.highWaterMark != null ? options.highWaterMark : isDuplex ? options[duplexKey] : null;
    }
    function getDefaultHighWaterMark(objectMode) {
      return objectMode ? defaultHighWaterMarkObjectMode : defaultHighWaterMarkBytes;
    }
    function setDefaultHighWaterMark(objectMode, value) {
      validateInteger(value, "value", 0), objectMode ? defaultHighWaterMarkObjectMode = value : defaultHighWaterMarkBytes = value;
    }
    function getHighWaterMark(state, options, duplexKey, isDuplex) {
      let hwm = highWaterMarkFrom(options, isDuplex, duplexKey);
      if (hwm != null) {
        if (!NumberIsInteger(hwm) || hwm < 0) {
          let name = isDuplex ? `options.${duplexKey}` : "options.highWaterMark";
          throw new ERR_INVALID_ARG_VALUE(name, hwm);
        }
        return MathFloor(hwm);
      }
      return getDefaultHighWaterMark(state.objectMode);
    }
    module2.exports = {
      getHighWaterMark,
      getDefaultHighWaterMark,
      setDefaultHighWaterMark
    };
  }
});

// node_modules/safe-buffer/index.js
var require_safe_buffer = __commonJS({
  "node_modules/safe-buffer/index.js"(exports2, module2) {
    /*! safe-buffer. MIT License. Feross Aboukhadijeh <https://feross.org/opensource> */
    var buffer = require("buffer"), Buffer2 = buffer.Buffer;
    function copyProps(src, dst) {
      for (var key in src)
        dst[key] = src[key];
    }
    Buffer2.from && Buffer2.alloc && Buffer2.allocUnsafe && Buffer2.allocUnsafeSlow ? module2.exports = buffer : (copyProps(buffer, exports2), exports2.Buffer = SafeBuffer);
    function SafeBuffer(arg2, encodingOrOffset, length) {
      return Buffer2(arg2, encodingOrOffset, length);
    }
    SafeBuffer.prototype = Object.create(Buffer2.prototype);
    copyProps(Buffer2, SafeBuffer);
    SafeBuffer.from = function(arg2, encodingOrOffset, length) {
      if (typeof arg2 == "number")
        throw new TypeError("Argument must not be a number");
      return Buffer2(arg2, encodingOrOffset, length);
    };
    SafeBuffer.alloc = function(size, fill, encoding) {
      if (typeof size != "number")
        throw new TypeError("Argument must be a number");
      var buf = Buffer2(size);
      return fill !== void 0 ? typeof encoding == "string" ? buf.fill(fill, encoding) : buf.fill(fill) : buf.fill(0), buf;
    };
    SafeBuffer.allocUnsafe = function(size) {
      if (typeof size != "number")
        throw new TypeError("Argument must be a number");
      return Buffer2(size);
    };
    SafeBuffer.allocUnsafeSlow = function(size) {
      if (typeof size != "number")
        throw new TypeError("Argument must be a number");
      return buffer.SlowBuffer(size);
    };
  }
});

// node_modules/string_decoder/lib/string_decoder.js
var require_string_decoder = __commonJS({
  "node_modules/string_decoder/lib/string_decoder.js"(exports2) {
    "use strict";
    var Buffer2 = require_safe_buffer().Buffer, isEncoding = Buffer2.isEncoding || function(encoding) {
      switch (encoding = "" + encoding, encoding && encoding.toLowerCase()) {
        case "hex":
        case "utf8":
        case "utf-8":
        case "ascii":
        case "binary":
        case "base64":
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
        case "raw":
          return !0;
        default:
          return !1;
      }
    };
    function _normalizeEncoding(enc) {
      if (!enc) return "utf8";
      for (var retried; ; )
        switch (enc) {
          case "utf8":
          case "utf-8":
            return "utf8";
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return "utf16le";
          case "latin1":
          case "binary":
            return "latin1";
          case "base64":
          case "ascii":
          case "hex":
            return enc;
          default:
            if (retried) return;
            enc = ("" + enc).toLowerCase(), retried = !0;
        }
    }
    function normalizeEncoding(enc) {
      var nenc = _normalizeEncoding(enc);
      if (typeof nenc != "string" && (Buffer2.isEncoding === isEncoding || !isEncoding(enc))) throw new Error("Unknown encoding: " + enc);
      return nenc || enc;
    }
    exports2.StringDecoder = StringDecoder;
    function StringDecoder(encoding) {
      this.encoding = normalizeEncoding(encoding);
      var nb;
      switch (this.encoding) {
        case "utf16le":
          this.text = utf16Text, this.end = utf16End, nb = 4;
          break;
        case "utf8":
          this.fillLast = utf8FillLast, nb = 4;
          break;
        case "base64":
          this.text = base64Text, this.end = base64End, nb = 3;
          break;
        default:
          this.write = simpleWrite, this.end = simpleEnd;
          return;
      }
      this.lastNeed = 0, this.lastTotal = 0, this.lastChar = Buffer2.allocUnsafe(nb);
    }
    StringDecoder.prototype.write = function(buf) {
      if (buf.length === 0) return "";
      var r, i;
      if (this.lastNeed) {
        if (r = this.fillLast(buf), r === void 0) return "";
        i = this.lastNeed, this.lastNeed = 0;
      } else
        i = 0;
      return i < buf.length ? r ? r + this.text(buf, i) : this.text(buf, i) : r || "";
    };
    StringDecoder.prototype.end = utf8End;
    StringDecoder.prototype.text = utf8Text;
    StringDecoder.prototype.fillLast = function(buf) {
      if (this.lastNeed <= buf.length)
        return buf.copy(this.lastChar, this.lastTotal - this.lastNeed, 0, this.lastNeed), this.lastChar.toString(this.encoding, 0, this.lastTotal);
      buf.copy(this.lastChar, this.lastTotal - this.lastNeed, 0, buf.length), this.lastNeed -= buf.length;
    };
    function utf8CheckByte(byte) {
      return byte <= 127 ? 0 : byte >> 5 === 6 ? 2 : byte >> 4 === 14 ? 3 : byte >> 3 === 30 ? 4 : byte >> 6 === 2 ? -1 : -2;
    }
    function utf8CheckIncomplete(self, buf, i) {
      var j = buf.length - 1;
      if (j < i) return 0;
      var nb = utf8CheckByte(buf[j]);
      return nb >= 0 ? (nb > 0 && (self.lastNeed = nb - 1), nb) : --j < i || nb === -2 ? 0 : (nb = utf8CheckByte(buf[j]), nb >= 0 ? (nb > 0 && (self.lastNeed = nb - 2), nb) : --j < i || nb === -2 ? 0 : (nb = utf8CheckByte(buf[j]), nb >= 0 ? (nb > 0 && (nb === 2 ? nb = 0 : self.lastNeed = nb - 3), nb) : 0));
    }
    function utf8CheckExtraBytes(self, buf, p) {
      if ((buf[0] & 192) !== 128)
        return self.lastNeed = 0, "\uFFFD";
      if (self.lastNeed > 1 && buf.length > 1) {
        if ((buf[1] & 192) !== 128)
          return self.lastNeed = 1, "\uFFFD";
        if (self.lastNeed > 2 && buf.length > 2 && (buf[2] & 192) !== 128)
          return self.lastNeed = 2, "\uFFFD";
      }
    }
    function utf8FillLast(buf) {
      var p = this.lastTotal - this.lastNeed, r = utf8CheckExtraBytes(this, buf, p);
      if (r !== void 0) return r;
      if (this.lastNeed <= buf.length)
        return buf.copy(this.lastChar, p, 0, this.lastNeed), this.lastChar.toString(this.encoding, 0, this.lastTotal);
      buf.copy(this.lastChar, p, 0, buf.length), this.lastNeed -= buf.length;
    }
    function utf8Text(buf, i) {
      var total = utf8CheckIncomplete(this, buf, i);
      if (!this.lastNeed) return buf.toString("utf8", i);
      this.lastTotal = total;
      var end = buf.length - (total - this.lastNeed);
      return buf.copy(this.lastChar, 0, end), buf.toString("utf8", i, end);
    }
    function utf8End(buf) {
      var r = buf && buf.length ? this.write(buf) : "";
      return this.lastNeed ? r + "\uFFFD" : r;
    }
    function utf16Text(buf, i) {
      if ((buf.length - i) % 2 === 0) {
        var r = buf.toString("utf16le", i);
        if (r) {
          var c = r.charCodeAt(r.length - 1);
          if (c >= 55296 && c <= 56319)
            return this.lastNeed = 2, this.lastTotal = 4, this.lastChar[0] = buf[buf.length - 2], this.lastChar[1] = buf[buf.length - 1], r.slice(0, -1);
        }
        return r;
      }
      return this.lastNeed = 1, this.lastTotal = 2, this.lastChar[0] = buf[buf.length - 1], buf.toString("utf16le", i, buf.length - 1);
    }
    function utf16End(buf) {
      var r = buf && buf.length ? this.write(buf) : "";
      if (this.lastNeed) {
        var end = this.lastTotal - this.lastNeed;
        return r + this.lastChar.toString("utf16le", 0, end);
      }
      return r;
    }
    function base64Text(buf, i) {
      var n = (buf.length - i) % 3;
      return n === 0 ? buf.toString("base64", i) : (this.lastNeed = 3 - n, this.lastTotal = 3, n === 1 ? this.lastChar[0] = buf[buf.length - 1] : (this.lastChar[0] = buf[buf.length - 2], this.lastChar[1] = buf[buf.length - 1]), buf.toString("base64", i, buf.length - n));
    }
    function base64End(buf) {
      var r = buf && buf.length ? this.write(buf) : "";
      return this.lastNeed ? r + this.lastChar.toString("base64", 0, 3 - this.lastNeed) : r;
    }
    function simpleWrite(buf) {
      return buf.toString(this.encoding);
    }
    function simpleEnd(buf) {
      return buf && buf.length ? this.write(buf) : "";
    }
  }
});

// node_modules/readable-stream/lib/internal/streams/from.js
var require_from = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/from.js"(exports2, module2) {
    "use strict";
    var process2 = require_process2(), { PromisePrototypeThen, SymbolAsyncIterator, SymbolIterator } = require_primordials(), { Buffer: Buffer2 } = require("buffer"), { ERR_INVALID_ARG_TYPE, ERR_STREAM_NULL_VALUES } = require_errors().codes;
    function from(Readable, iterable, opts) {
      let iterator;
      if (typeof iterable == "string" || iterable instanceof Buffer2)
        return new Readable({
          objectMode: !0,
          ...opts,
          read() {
            this.push(iterable), this.push(null);
          }
        });
      let isAsync;
      if (iterable && iterable[SymbolAsyncIterator])
        isAsync = !0, iterator = iterable[SymbolAsyncIterator]();
      else if (iterable && iterable[SymbolIterator])
        isAsync = !1, iterator = iterable[SymbolIterator]();
      else
        throw new ERR_INVALID_ARG_TYPE("iterable", ["Iterable"], iterable);
      let readable = new Readable({
        objectMode: !0,
        highWaterMark: 1,
        // TODO(ronag): What options should be allowed?
        ...opts
      }), reading = !1;
      readable._read = function() {
        reading || (reading = !0, next());
      }, readable._destroy = function(error, cb) {
        PromisePrototypeThen(
          close(error),
          () => process2.nextTick(cb, error),
          // nextTick is here in case cb throws
          (e) => process2.nextTick(cb, e || error)
        );
      };
      async function close(error) {
        let hadError = error != null, hasThrow = typeof iterator.throw == "function";
        if (hadError && hasThrow) {
          let { value, done } = await iterator.throw(error);
          if (await value, done)
            return;
        }
        if (typeof iterator.return == "function") {
          let { value } = await iterator.return();
          await value;
        }
      }
      async function next() {
        for (; ; ) {
          try {
            let { value, done } = isAsync ? await iterator.next() : iterator.next();
            if (done)
              readable.push(null);
            else {
              let res = value && typeof value.then == "function" ? await value : value;
              if (res === null)
                throw reading = !1, new ERR_STREAM_NULL_VALUES();
              if (readable.push(res))
                continue;
              reading = !1;
            }
          } catch (err) {
            readable.destroy(err);
          }
          break;
        }
      }
      return readable;
    }
    module2.exports = from;
  }
});

// node_modules/readable-stream/lib/internal/streams/readable.js
var require_readable = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/readable.js"(exports2, module2) {
    "use strict";
    var process2 = require_process2(), {
      ArrayPrototypeIndexOf,
      NumberIsInteger,
      NumberIsNaN,
      NumberParseInt,
      ObjectDefineProperties,
      ObjectKeys,
      ObjectSetPrototypeOf,
      Promise: Promise2,
      SafeSet,
      SymbolAsyncDispose,
      SymbolAsyncIterator,
      Symbol: Symbol2
    } = require_primordials();
    module2.exports = Readable;
    Readable.ReadableState = ReadableState;
    var { EventEmitter: EE } = require("events"), { Stream, prependListener } = require_legacy(), { Buffer: Buffer2 } = require("buffer"), { addAbortSignal } = require_add_abort_signal(), eos = require_end_of_stream(), debug = require_util().debuglog("stream", (fn) => {
      debug = fn;
    }), BufferList = require_buffer_list(), destroyImpl = require_destroy(), { getHighWaterMark, getDefaultHighWaterMark } = require_state(), {
      aggregateTwoErrors,
      codes: {
        ERR_INVALID_ARG_TYPE,
        ERR_METHOD_NOT_IMPLEMENTED,
        ERR_OUT_OF_RANGE,
        ERR_STREAM_PUSH_AFTER_EOF,
        ERR_STREAM_UNSHIFT_AFTER_END_EVENT
      },
      AbortError
    } = require_errors(), { validateObject } = require_validators(), kPaused = Symbol2("kPaused"), { StringDecoder } = require_string_decoder(), from = require_from();
    ObjectSetPrototypeOf(Readable.prototype, Stream.prototype);
    ObjectSetPrototypeOf(Readable, Stream);
    var nop = () => {
    }, { errorOrDestroy } = destroyImpl, kObjectMode = 1, kEnded = 2, kEndEmitted = 4, kReading = 8, kConstructed = 16, kSync = 32, kNeedReadable = 64, kEmittedReadable = 128, kReadableListening = 256, kResumeScheduled = 512, kErrorEmitted = 1024, kEmitClose = 2048, kAutoDestroy = 4096, kDestroyed = 8192, kClosed = 16384, kCloseEmitted = 32768, kMultiAwaitDrain = 65536, kReadingMore = 1 << 17, kDataEmitted = 1 << 18;
    function makeBitMapDescriptor(bit) {
      return {
        enumerable: !1,
        get() {
          return (this.state & bit) !== 0;
        },
        set(value) {
          value ? this.state |= bit : this.state &= ~bit;
        }
      };
    }
    ObjectDefineProperties(ReadableState.prototype, {
      objectMode: makeBitMapDescriptor(kObjectMode),
      ended: makeBitMapDescriptor(kEnded),
      endEmitted: makeBitMapDescriptor(kEndEmitted),
      reading: makeBitMapDescriptor(kReading),
      // Stream is still being constructed and cannot be
      // destroyed until construction finished or failed.
      // Async construction is opt in, therefore we start as
      // constructed.
      constructed: makeBitMapDescriptor(kConstructed),
      // A flag to be able to tell if the event 'readable'/'data' is emitted
      // immediately, or on a later tick.  We set this to true at first, because
      // any actions that shouldn't happen until "later" should generally also
      // not happen before the first read call.
      sync: makeBitMapDescriptor(kSync),
      // Whenever we return null, then we set a flag to say
      // that we're awaiting a 'readable' event emission.
      needReadable: makeBitMapDescriptor(kNeedReadable),
      emittedReadable: makeBitMapDescriptor(kEmittedReadable),
      readableListening: makeBitMapDescriptor(kReadableListening),
      resumeScheduled: makeBitMapDescriptor(kResumeScheduled),
      // True if the error was already emitted and should not be thrown again.
      errorEmitted: makeBitMapDescriptor(kErrorEmitted),
      emitClose: makeBitMapDescriptor(kEmitClose),
      autoDestroy: makeBitMapDescriptor(kAutoDestroy),
      // Has it been destroyed.
      destroyed: makeBitMapDescriptor(kDestroyed),
      // Indicates whether the stream has finished destroying.
      closed: makeBitMapDescriptor(kClosed),
      // True if close has been emitted or would have been emitted
      // depending on emitClose.
      closeEmitted: makeBitMapDescriptor(kCloseEmitted),
      multiAwaitDrain: makeBitMapDescriptor(kMultiAwaitDrain),
      // If true, a maybeReadMore has been scheduled.
      readingMore: makeBitMapDescriptor(kReadingMore),
      dataEmitted: makeBitMapDescriptor(kDataEmitted)
    });
    function ReadableState(options, stream, isDuplex) {
      typeof isDuplex != "boolean" && (isDuplex = stream instanceof require_duplex()), this.state = kEmitClose | kAutoDestroy | kConstructed | kSync, options && options.objectMode && (this.state |= kObjectMode), isDuplex && options && options.readableObjectMode && (this.state |= kObjectMode), this.highWaterMark = options ? getHighWaterMark(this, options, "readableHighWaterMark", isDuplex) : getDefaultHighWaterMark(!1), this.buffer = new BufferList(), this.length = 0, this.pipes = [], this.flowing = null, this[kPaused] = null, options && options.emitClose === !1 && (this.state &= ~kEmitClose), options && options.autoDestroy === !1 && (this.state &= ~kAutoDestroy), this.errored = null, this.defaultEncoding = options && options.defaultEncoding || "utf8", this.awaitDrainWriters = null, this.decoder = null, this.encoding = null, options && options.encoding && (this.decoder = new StringDecoder(options.encoding), this.encoding = options.encoding);
    }
    function Readable(options) {
      if (!(this instanceof Readable)) return new Readable(options);
      let isDuplex = this instanceof require_duplex();
      this._readableState = new ReadableState(options, this, isDuplex), options && (typeof options.read == "function" && (this._read = options.read), typeof options.destroy == "function" && (this._destroy = options.destroy), typeof options.construct == "function" && (this._construct = options.construct), options.signal && !isDuplex && addAbortSignal(options.signal, this)), Stream.call(this, options), destroyImpl.construct(this, () => {
        this._readableState.needReadable && maybeReadMore(this, this._readableState);
      });
    }
    Readable.prototype.destroy = destroyImpl.destroy;
    Readable.prototype._undestroy = destroyImpl.undestroy;
    Readable.prototype._destroy = function(err, cb) {
      cb(err);
    };
    Readable.prototype[EE.captureRejectionSymbol] = function(err) {
      this.destroy(err);
    };
    Readable.prototype[SymbolAsyncDispose] = function() {
      let error;
      return this.destroyed || (error = this.readableEnded ? null : new AbortError(), this.destroy(error)), new Promise2((resolve, reject) => eos(this, (err) => err && err !== error ? reject(err) : resolve(null)));
    };
    Readable.prototype.push = function(chunk, encoding) {
      return readableAddChunk(this, chunk, encoding, !1);
    };
    Readable.prototype.unshift = function(chunk, encoding) {
      return readableAddChunk(this, chunk, encoding, !0);
    };
    function readableAddChunk(stream, chunk, encoding, addToFront) {
      debug("readableAddChunk", chunk);
      let state = stream._readableState, err;
      if (state.state & kObjectMode || (typeof chunk == "string" ? (encoding = encoding || state.defaultEncoding, state.encoding !== encoding && (addToFront && state.encoding ? chunk = Buffer2.from(chunk, encoding).toString(state.encoding) : (chunk = Buffer2.from(chunk, encoding), encoding = ""))) : chunk instanceof Buffer2 ? encoding = "" : Stream._isUint8Array(chunk) ? (chunk = Stream._uint8ArrayToBuffer(chunk), encoding = "") : chunk != null && (err = new ERR_INVALID_ARG_TYPE("chunk", ["string", "Buffer", "Uint8Array"], chunk))), err)
        errorOrDestroy(stream, err);
      else if (chunk === null)
        state.state &= ~kReading, onEofChunk(stream, state);
      else if (state.state & kObjectMode || chunk && chunk.length > 0)
        if (addToFront)
          if (state.state & kEndEmitted) errorOrDestroy(stream, new ERR_STREAM_UNSHIFT_AFTER_END_EVENT());
          else {
            if (state.destroyed || state.errored) return !1;
            addChunk(stream, state, chunk, !0);
          }
        else if (state.ended)
          errorOrDestroy(stream, new ERR_STREAM_PUSH_AFTER_EOF());
        else {
          if (state.destroyed || state.errored)
            return !1;
          state.state &= ~kReading, state.decoder && !encoding ? (chunk = state.decoder.write(chunk), state.objectMode || chunk.length !== 0 ? addChunk(stream, state, chunk, !1) : maybeReadMore(stream, state)) : addChunk(stream, state, chunk, !1);
        }
      else addToFront || (state.state &= ~kReading, maybeReadMore(stream, state));
      return !state.ended && (state.length < state.highWaterMark || state.length === 0);
    }
    function addChunk(stream, state, chunk, addToFront) {
      state.flowing && state.length === 0 && !state.sync && stream.listenerCount("data") > 0 ? (state.state & kMultiAwaitDrain ? state.awaitDrainWriters.clear() : state.awaitDrainWriters = null, state.dataEmitted = !0, stream.emit("data", chunk)) : (state.length += state.objectMode ? 1 : chunk.length, addToFront ? state.buffer.unshift(chunk) : state.buffer.push(chunk), state.state & kNeedReadable && emitReadable(stream)), maybeReadMore(stream, state);
    }
    Readable.prototype.isPaused = function() {
      let state = this._readableState;
      return state[kPaused] === !0 || state.flowing === !1;
    };
    Readable.prototype.setEncoding = function(enc) {
      let decoder = new StringDecoder(enc);
      this._readableState.decoder = decoder, this._readableState.encoding = this._readableState.decoder.encoding;
      let buffer = this._readableState.buffer, content = "";
      for (let data of buffer)
        content += decoder.write(data);
      return buffer.clear(), content !== "" && buffer.push(content), this._readableState.length = content.length, this;
    };
    var MAX_HWM = 1073741824;
    function computeNewHighWaterMark(n) {
      if (n > MAX_HWM)
        throw new ERR_OUT_OF_RANGE("size", "<= 1GiB", n);
      return n--, n |= n >>> 1, n |= n >>> 2, n |= n >>> 4, n |= n >>> 8, n |= n >>> 16, n++, n;
    }
    function howMuchToRead(n, state) {
      return n <= 0 || state.length === 0 && state.ended ? 0 : state.state & kObjectMode ? 1 : NumberIsNaN(n) ? state.flowing && state.length ? state.buffer.first().length : state.length : n <= state.length ? n : state.ended ? state.length : 0;
    }
    Readable.prototype.read = function(n) {
      debug("read", n), n === void 0 ? n = NaN : NumberIsInteger(n) || (n = NumberParseInt(n, 10));
      let state = this._readableState, nOrig = n;
      if (n > state.highWaterMark && (state.highWaterMark = computeNewHighWaterMark(n)), n !== 0 && (state.state &= ~kEmittedReadable), n === 0 && state.needReadable && ((state.highWaterMark !== 0 ? state.length >= state.highWaterMark : state.length > 0) || state.ended))
        return debug("read: emitReadable", state.length, state.ended), state.length === 0 && state.ended ? endReadable(this) : emitReadable(this), null;
      if (n = howMuchToRead(n, state), n === 0 && state.ended)
        return state.length === 0 && endReadable(this), null;
      let doRead = (state.state & kNeedReadable) !== 0;
      if (debug("need readable", doRead), (state.length === 0 || state.length - n < state.highWaterMark) && (doRead = !0, debug("length less than watermark", doRead)), state.ended || state.reading || state.destroyed || state.errored || !state.constructed)
        doRead = !1, debug("reading, ended or constructing", doRead);
      else if (doRead) {
        debug("do read"), state.state |= kReading | kSync, state.length === 0 && (state.state |= kNeedReadable);
        try {
          this._read(state.highWaterMark);
        } catch (err) {
          errorOrDestroy(this, err);
        }
        state.state &= ~kSync, state.reading || (n = howMuchToRead(nOrig, state));
      }
      let ret;
      return n > 0 ? ret = fromList(n, state) : ret = null, ret === null ? (state.needReadable = state.length <= state.highWaterMark, n = 0) : (state.length -= n, state.multiAwaitDrain ? state.awaitDrainWriters.clear() : state.awaitDrainWriters = null), state.length === 0 && (state.ended || (state.needReadable = !0), nOrig !== n && state.ended && endReadable(this)), ret !== null && !state.errorEmitted && !state.closeEmitted && (state.dataEmitted = !0, this.emit("data", ret)), ret;
    };
    function onEofChunk(stream, state) {
      if (debug("onEofChunk"), !state.ended) {
        if (state.decoder) {
          let chunk = state.decoder.end();
          chunk && chunk.length && (state.buffer.push(chunk), state.length += state.objectMode ? 1 : chunk.length);
        }
        state.ended = !0, state.sync ? emitReadable(stream) : (state.needReadable = !1, state.emittedReadable = !0, emitReadable_(stream));
      }
    }
    function emitReadable(stream) {
      let state = stream._readableState;
      debug("emitReadable", state.needReadable, state.emittedReadable), state.needReadable = !1, state.emittedReadable || (debug("emitReadable", state.flowing), state.emittedReadable = !0, process2.nextTick(emitReadable_, stream));
    }
    function emitReadable_(stream) {
      let state = stream._readableState;
      debug("emitReadable_", state.destroyed, state.length, state.ended), !state.destroyed && !state.errored && (state.length || state.ended) && (stream.emit("readable"), state.emittedReadable = !1), state.needReadable = !state.flowing && !state.ended && state.length <= state.highWaterMark, flow(stream);
    }
    function maybeReadMore(stream, state) {
      !state.readingMore && state.constructed && (state.readingMore = !0, process2.nextTick(maybeReadMore_, stream, state));
    }
    function maybeReadMore_(stream, state) {
      for (; !state.reading && !state.ended && (state.length < state.highWaterMark || state.flowing && state.length === 0); ) {
        let len = state.length;
        if (debug("maybeReadMore read 0"), stream.read(0), len === state.length)
          break;
      }
      state.readingMore = !1;
    }
    Readable.prototype._read = function(n) {
      throw new ERR_METHOD_NOT_IMPLEMENTED("_read()");
    };
    Readable.prototype.pipe = function(dest, pipeOpts) {
      let src = this, state = this._readableState;
      state.pipes.length === 1 && (state.multiAwaitDrain || (state.multiAwaitDrain = !0, state.awaitDrainWriters = new SafeSet(state.awaitDrainWriters ? [state.awaitDrainWriters] : []))), state.pipes.push(dest), debug("pipe count=%d opts=%j", state.pipes.length, pipeOpts);
      let endFn = (!pipeOpts || pipeOpts.end !== !1) && dest !== process2.stdout && dest !== process2.stderr ? onend : unpipe;
      state.endEmitted ? process2.nextTick(endFn) : src.once("end", endFn), dest.on("unpipe", onunpipe);
      function onunpipe(readable, unpipeInfo) {
        debug("onunpipe"), readable === src && unpipeInfo && unpipeInfo.hasUnpiped === !1 && (unpipeInfo.hasUnpiped = !0, cleanup());
      }
      function onend() {
        debug("onend"), dest.end();
      }
      let ondrain, cleanedUp = !1;
      function cleanup() {
        debug("cleanup"), dest.removeListener("close", onclose), dest.removeListener("finish", onfinish), ondrain && dest.removeListener("drain", ondrain), dest.removeListener("error", onerror), dest.removeListener("unpipe", onunpipe), src.removeListener("end", onend), src.removeListener("end", unpipe), src.removeListener("data", ondata), cleanedUp = !0, ondrain && state.awaitDrainWriters && (!dest._writableState || dest._writableState.needDrain) && ondrain();
      }
      function pause() {
        cleanedUp || (state.pipes.length === 1 && state.pipes[0] === dest ? (debug("false write response, pause", 0), state.awaitDrainWriters = dest, state.multiAwaitDrain = !1) : state.pipes.length > 1 && state.pipes.includes(dest) && (debug("false write response, pause", state.awaitDrainWriters.size), state.awaitDrainWriters.add(dest)), src.pause()), ondrain || (ondrain = pipeOnDrain(src, dest), dest.on("drain", ondrain));
      }
      src.on("data", ondata);
      function ondata(chunk) {
        debug("ondata");
        let ret = dest.write(chunk);
        debug("dest.write", ret), ret === !1 && pause();
      }
      function onerror(er) {
        if (debug("onerror", er), unpipe(), dest.removeListener("error", onerror), dest.listenerCount("error") === 0) {
          let s = dest._writableState || dest._readableState;
          s && !s.errorEmitted ? errorOrDestroy(dest, er) : dest.emit("error", er);
        }
      }
      prependListener(dest, "error", onerror);
      function onclose() {
        dest.removeListener("finish", onfinish), unpipe();
      }
      dest.once("close", onclose);
      function onfinish() {
        debug("onfinish"), dest.removeListener("close", onclose), unpipe();
      }
      dest.once("finish", onfinish);
      function unpipe() {
        debug("unpipe"), src.unpipe(dest);
      }
      return dest.emit("pipe", src), dest.writableNeedDrain === !0 ? pause() : state.flowing || (debug("pipe resume"), src.resume()), dest;
    };
    function pipeOnDrain(src, dest) {
      return function() {
        let state = src._readableState;
        state.awaitDrainWriters === dest ? (debug("pipeOnDrain", 1), state.awaitDrainWriters = null) : state.multiAwaitDrain && (debug("pipeOnDrain", state.awaitDrainWriters.size), state.awaitDrainWriters.delete(dest)), (!state.awaitDrainWriters || state.awaitDrainWriters.size === 0) && src.listenerCount("data") && src.resume();
      };
    }
    Readable.prototype.unpipe = function(dest) {
      let state = this._readableState, unpipeInfo = {
        hasUnpiped: !1
      };
      if (state.pipes.length === 0) return this;
      if (!dest) {
        let dests = state.pipes;
        state.pipes = [], this.pause();
        for (let i = 0; i < dests.length; i++)
          dests[i].emit("unpipe", this, {
            hasUnpiped: !1
          });
        return this;
      }
      let index = ArrayPrototypeIndexOf(state.pipes, dest);
      return index === -1 ? this : (state.pipes.splice(index, 1), state.pipes.length === 0 && this.pause(), dest.emit("unpipe", this, unpipeInfo), this);
    };
    Readable.prototype.on = function(ev, fn) {
      let res = Stream.prototype.on.call(this, ev, fn), state = this._readableState;
      return ev === "data" ? (state.readableListening = this.listenerCount("readable") > 0, state.flowing !== !1 && this.resume()) : ev === "readable" && !state.endEmitted && !state.readableListening && (state.readableListening = state.needReadable = !0, state.flowing = !1, state.emittedReadable = !1, debug("on readable", state.length, state.reading), state.length ? emitReadable(this) : state.reading || process2.nextTick(nReadingNextTick, this)), res;
    };
    Readable.prototype.addListener = Readable.prototype.on;
    Readable.prototype.removeListener = function(ev, fn) {
      let res = Stream.prototype.removeListener.call(this, ev, fn);
      return ev === "readable" && process2.nextTick(updateReadableListening, this), res;
    };
    Readable.prototype.off = Readable.prototype.removeListener;
    Readable.prototype.removeAllListeners = function(ev) {
      let res = Stream.prototype.removeAllListeners.apply(this, arguments);
      return (ev === "readable" || ev === void 0) && process2.nextTick(updateReadableListening, this), res;
    };
    function updateReadableListening(self) {
      let state = self._readableState;
      state.readableListening = self.listenerCount("readable") > 0, state.resumeScheduled && state[kPaused] === !1 ? state.flowing = !0 : self.listenerCount("data") > 0 ? self.resume() : state.readableListening || (state.flowing = null);
    }
    function nReadingNextTick(self) {
      debug("readable nexttick read 0"), self.read(0);
    }
    Readable.prototype.resume = function() {
      let state = this._readableState;
      return state.flowing || (debug("resume"), state.flowing = !state.readableListening, resume(this, state)), state[kPaused] = !1, this;
    };
    function resume(stream, state) {
      state.resumeScheduled || (state.resumeScheduled = !0, process2.nextTick(resume_, stream, state));
    }
    function resume_(stream, state) {
      debug("resume", state.reading), state.reading || stream.read(0), state.resumeScheduled = !1, stream.emit("resume"), flow(stream), state.flowing && !state.reading && stream.read(0);
    }
    Readable.prototype.pause = function() {
      return debug("call pause flowing=%j", this._readableState.flowing), this._readableState.flowing !== !1 && (debug("pause"), this._readableState.flowing = !1, this.emit("pause")), this._readableState[kPaused] = !0, this;
    };
    function flow(stream) {
      let state = stream._readableState;
      for (debug("flow", state.flowing); state.flowing && stream.read() !== null; ) ;
    }
    Readable.prototype.wrap = function(stream) {
      let paused = !1;
      stream.on("data", (chunk) => {
        !this.push(chunk) && stream.pause && (paused = !0, stream.pause());
      }), stream.on("end", () => {
        this.push(null);
      }), stream.on("error", (err) => {
        errorOrDestroy(this, err);
      }), stream.on("close", () => {
        this.destroy();
      }), stream.on("destroy", () => {
        this.destroy();
      }), this._read = () => {
        paused && stream.resume && (paused = !1, stream.resume());
      };
      let streamKeys = ObjectKeys(stream);
      for (let j = 1; j < streamKeys.length; j++) {
        let i = streamKeys[j];
        this[i] === void 0 && typeof stream[i] == "function" && (this[i] = stream[i].bind(stream));
      }
      return this;
    };
    Readable.prototype[SymbolAsyncIterator] = function() {
      return streamToAsyncIterator(this);
    };
    Readable.prototype.iterator = function(options) {
      return options !== void 0 && validateObject(options, "options"), streamToAsyncIterator(this, options);
    };
    function streamToAsyncIterator(stream, options) {
      typeof stream.read != "function" && (stream = Readable.wrap(stream, {
        objectMode: !0
      }));
      let iter = createAsyncIterator(stream, options);
      return iter.stream = stream, iter;
    }
    async function* createAsyncIterator(stream, options) {
      let callback = nop;
      function next(resolve) {
        this === stream ? (callback(), callback = nop) : callback = resolve;
      }
      stream.on("readable", next);
      let error, cleanup = eos(
        stream,
        {
          writable: !1
        },
        (err) => {
          error = err ? aggregateTwoErrors(error, err) : null, callback(), callback = nop;
        }
      );
      try {
        for (; ; ) {
          let chunk = stream.destroyed ? null : stream.read();
          if (chunk !== null)
            yield chunk;
          else {
            if (error)
              throw error;
            if (error === null)
              return;
            await new Promise2(next);
          }
        }
      } catch (err) {
        throw error = aggregateTwoErrors(error, err), error;
      } finally {
        (error || (options == null ? void 0 : options.destroyOnReturn) !== !1) && (error === void 0 || stream._readableState.autoDestroy) ? destroyImpl.destroyer(stream, null) : (stream.off("readable", next), cleanup());
      }
    }
    ObjectDefineProperties(Readable.prototype, {
      readable: {
        __proto__: null,
        get() {
          let r = this._readableState;
          return !!r && r.readable !== !1 && !r.destroyed && !r.errorEmitted && !r.endEmitted;
        },
        set(val) {
          this._readableState && (this._readableState.readable = !!val);
        }
      },
      readableDidRead: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return this._readableState.dataEmitted;
        }
      },
      readableAborted: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return !!(this._readableState.readable !== !1 && (this._readableState.destroyed || this._readableState.errored) && !this._readableState.endEmitted);
        }
      },
      readableHighWaterMark: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return this._readableState.highWaterMark;
        }
      },
      readableBuffer: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return this._readableState && this._readableState.buffer;
        }
      },
      readableFlowing: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return this._readableState.flowing;
        },
        set: function(state) {
          this._readableState && (this._readableState.flowing = state);
        }
      },
      readableLength: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState.length;
        }
      },
      readableObjectMode: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState ? this._readableState.objectMode : !1;
        }
      },
      readableEncoding: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState ? this._readableState.encoding : null;
        }
      },
      errored: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState ? this._readableState.errored : null;
        }
      },
      closed: {
        __proto__: null,
        get() {
          return this._readableState ? this._readableState.closed : !1;
        }
      },
      destroyed: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState ? this._readableState.destroyed : !1;
        },
        set(value) {
          this._readableState && (this._readableState.destroyed = value);
        }
      },
      readableEnded: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._readableState ? this._readableState.endEmitted : !1;
        }
      }
    });
    ObjectDefineProperties(ReadableState.prototype, {
      // Legacy getter for `pipesCount`.
      pipesCount: {
        __proto__: null,
        get() {
          return this.pipes.length;
        }
      },
      // Legacy property for `paused`.
      paused: {
        __proto__: null,
        get() {
          return this[kPaused] !== !1;
        },
        set(value) {
          this[kPaused] = !!value;
        }
      }
    });
    Readable._fromList = fromList;
    function fromList(n, state) {
      if (state.length === 0) return null;
      let ret;
      return state.objectMode ? ret = state.buffer.shift() : !n || n >= state.length ? (state.decoder ? ret = state.buffer.join("") : state.buffer.length === 1 ? ret = state.buffer.first() : ret = state.buffer.concat(state.length), state.buffer.clear()) : ret = state.buffer.consume(n, state.decoder), ret;
    }
    function endReadable(stream) {
      let state = stream._readableState;
      debug("endReadable", state.endEmitted), state.endEmitted || (state.ended = !0, process2.nextTick(endReadableNT, state, stream));
    }
    function endReadableNT(state, stream) {
      if (debug("endReadableNT", state.endEmitted, state.length), !state.errored && !state.closeEmitted && !state.endEmitted && state.length === 0) {
        if (state.endEmitted = !0, stream.emit("end"), stream.writable && stream.allowHalfOpen === !1)
          process2.nextTick(endWritableNT, stream);
        else if (state.autoDestroy) {
          let wState = stream._writableState;
          (!wState || wState.autoDestroy && // We don't expect the writable to ever 'finish'
          // if writable is explicitly set to false.
          (wState.finished || wState.writable === !1)) && stream.destroy();
        }
      }
    }
    function endWritableNT(stream) {
      stream.writable && !stream.writableEnded && !stream.destroyed && stream.end();
    }
    Readable.from = function(iterable, opts) {
      return from(Readable, iterable, opts);
    };
    var webStreamsAdapters;
    function lazyWebStreams() {
      return webStreamsAdapters === void 0 && (webStreamsAdapters = {}), webStreamsAdapters;
    }
    Readable.fromWeb = function(readableStream, options) {
      return lazyWebStreams().newStreamReadableFromReadableStream(readableStream, options);
    };
    Readable.toWeb = function(streamReadable, options) {
      return lazyWebStreams().newReadableStreamFromStreamReadable(streamReadable, options);
    };
    Readable.wrap = function(src, options) {
      var _ref, _src$readableObjectMo;
      return new Readable({
        objectMode: (_ref = (_src$readableObjectMo = src.readableObjectMode) !== null && _src$readableObjectMo !== void 0 ? _src$readableObjectMo : src.objectMode) !== null && _ref !== void 0 ? _ref : !0,
        ...options,
        destroy(err, callback) {
          destroyImpl.destroyer(src, err), callback(err);
        }
      }).wrap(src);
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/writable.js
var require_writable = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/writable.js"(exports2, module2) {
    "use strict";
    var process2 = require_process2(), {
      ArrayPrototypeSlice,
      Error: Error2,
      FunctionPrototypeSymbolHasInstance,
      ObjectDefineProperty,
      ObjectDefineProperties,
      ObjectSetPrototypeOf,
      StringPrototypeToLowerCase,
      Symbol: Symbol2,
      SymbolHasInstance
    } = require_primordials();
    module2.exports = Writable;
    Writable.WritableState = WritableState;
    var { EventEmitter: EE } = require("events"), Stream = require_legacy().Stream, { Buffer: Buffer2 } = require("buffer"), destroyImpl = require_destroy(), { addAbortSignal } = require_add_abort_signal(), { getHighWaterMark, getDefaultHighWaterMark } = require_state(), {
      ERR_INVALID_ARG_TYPE,
      ERR_METHOD_NOT_IMPLEMENTED,
      ERR_MULTIPLE_CALLBACK,
      ERR_STREAM_CANNOT_PIPE,
      ERR_STREAM_DESTROYED,
      ERR_STREAM_ALREADY_FINISHED,
      ERR_STREAM_NULL_VALUES,
      ERR_STREAM_WRITE_AFTER_END,
      ERR_UNKNOWN_ENCODING
    } = require_errors().codes, { errorOrDestroy } = destroyImpl;
    ObjectSetPrototypeOf(Writable.prototype, Stream.prototype);
    ObjectSetPrototypeOf(Writable, Stream);
    function nop() {
    }
    var kOnFinished = Symbol2("kOnFinished");
    function WritableState(options, stream, isDuplex) {
      typeof isDuplex != "boolean" && (isDuplex = stream instanceof require_duplex()), this.objectMode = !!(options && options.objectMode), isDuplex && (this.objectMode = this.objectMode || !!(options && options.writableObjectMode)), this.highWaterMark = options ? getHighWaterMark(this, options, "writableHighWaterMark", isDuplex) : getDefaultHighWaterMark(!1), this.finalCalled = !1, this.needDrain = !1, this.ending = !1, this.ended = !1, this.finished = !1, this.destroyed = !1;
      let noDecode = !!(options && options.decodeStrings === !1);
      this.decodeStrings = !noDecode, this.defaultEncoding = options && options.defaultEncoding || "utf8", this.length = 0, this.writing = !1, this.corked = 0, this.sync = !0, this.bufferProcessing = !1, this.onwrite = onwrite.bind(void 0, stream), this.writecb = null, this.writelen = 0, this.afterWriteTickInfo = null, resetBuffer(this), this.pendingcb = 0, this.constructed = !0, this.prefinished = !1, this.errorEmitted = !1, this.emitClose = !options || options.emitClose !== !1, this.autoDestroy = !options || options.autoDestroy !== !1, this.errored = null, this.closed = !1, this.closeEmitted = !1, this[kOnFinished] = [];
    }
    function resetBuffer(state) {
      state.buffered = [], state.bufferedIndex = 0, state.allBuffers = !0, state.allNoop = !0;
    }
    WritableState.prototype.getBuffer = function() {
      return ArrayPrototypeSlice(this.buffered, this.bufferedIndex);
    };
    ObjectDefineProperty(WritableState.prototype, "bufferedRequestCount", {
      __proto__: null,
      get() {
        return this.buffered.length - this.bufferedIndex;
      }
    });
    function Writable(options) {
      let isDuplex = this instanceof require_duplex();
      if (!isDuplex && !FunctionPrototypeSymbolHasInstance(Writable, this)) return new Writable(options);
      this._writableState = new WritableState(options, this, isDuplex), options && (typeof options.write == "function" && (this._write = options.write), typeof options.writev == "function" && (this._writev = options.writev), typeof options.destroy == "function" && (this._destroy = options.destroy), typeof options.final == "function" && (this._final = options.final), typeof options.construct == "function" && (this._construct = options.construct), options.signal && addAbortSignal(options.signal, this)), Stream.call(this, options), destroyImpl.construct(this, () => {
        let state = this._writableState;
        state.writing || clearBuffer(this, state), finishMaybe(this, state);
      });
    }
    ObjectDefineProperty(Writable, SymbolHasInstance, {
      __proto__: null,
      value: function(object) {
        return FunctionPrototypeSymbolHasInstance(this, object) ? !0 : this !== Writable ? !1 : object && object._writableState instanceof WritableState;
      }
    });
    Writable.prototype.pipe = function() {
      errorOrDestroy(this, new ERR_STREAM_CANNOT_PIPE());
    };
    function _write(stream, chunk, encoding, cb) {
      let state = stream._writableState;
      if (typeof encoding == "function")
        cb = encoding, encoding = state.defaultEncoding;
      else {
        if (!encoding) encoding = state.defaultEncoding;
        else if (encoding !== "buffer" && !Buffer2.isEncoding(encoding)) throw new ERR_UNKNOWN_ENCODING(encoding);
        typeof cb != "function" && (cb = nop);
      }
      if (chunk === null)
        throw new ERR_STREAM_NULL_VALUES();
      if (!state.objectMode)
        if (typeof chunk == "string")
          state.decodeStrings !== !1 && (chunk = Buffer2.from(chunk, encoding), encoding = "buffer");
        else if (chunk instanceof Buffer2)
          encoding = "buffer";
        else if (Stream._isUint8Array(chunk))
          chunk = Stream._uint8ArrayToBuffer(chunk), encoding = "buffer";
        else
          throw new ERR_INVALID_ARG_TYPE("chunk", ["string", "Buffer", "Uint8Array"], chunk);
      let err;
      return state.ending ? err = new ERR_STREAM_WRITE_AFTER_END() : state.destroyed && (err = new ERR_STREAM_DESTROYED("write")), err ? (process2.nextTick(cb, err), errorOrDestroy(stream, err, !0), err) : (state.pendingcb++, writeOrBuffer(stream, state, chunk, encoding, cb));
    }
    Writable.prototype.write = function(chunk, encoding, cb) {
      return _write(this, chunk, encoding, cb) === !0;
    };
    Writable.prototype.cork = function() {
      this._writableState.corked++;
    };
    Writable.prototype.uncork = function() {
      let state = this._writableState;
      state.corked && (state.corked--, state.writing || clearBuffer(this, state));
    };
    Writable.prototype.setDefaultEncoding = function(encoding) {
      if (typeof encoding == "string" && (encoding = StringPrototypeToLowerCase(encoding)), !Buffer2.isEncoding(encoding)) throw new ERR_UNKNOWN_ENCODING(encoding);
      return this._writableState.defaultEncoding = encoding, this;
    };
    function writeOrBuffer(stream, state, chunk, encoding, callback) {
      let len = state.objectMode ? 1 : chunk.length;
      state.length += len;
      let ret = state.length < state.highWaterMark;
      return ret || (state.needDrain = !0), state.writing || state.corked || state.errored || !state.constructed ? (state.buffered.push({
        chunk,
        encoding,
        callback
      }), state.allBuffers && encoding !== "buffer" && (state.allBuffers = !1), state.allNoop && callback !== nop && (state.allNoop = !1)) : (state.writelen = len, state.writecb = callback, state.writing = !0, state.sync = !0, stream._write(chunk, encoding, state.onwrite), state.sync = !1), ret && !state.errored && !state.destroyed;
    }
    function doWrite(stream, state, writev, len, chunk, encoding, cb) {
      state.writelen = len, state.writecb = cb, state.writing = !0, state.sync = !0, state.destroyed ? state.onwrite(new ERR_STREAM_DESTROYED("write")) : writev ? stream._writev(chunk, state.onwrite) : stream._write(chunk, encoding, state.onwrite), state.sync = !1;
    }
    function onwriteError(stream, state, er, cb) {
      --state.pendingcb, cb(er), errorBuffer(state), errorOrDestroy(stream, er);
    }
    function onwrite(stream, er) {
      let state = stream._writableState, sync = state.sync, cb = state.writecb;
      if (typeof cb != "function") {
        errorOrDestroy(stream, new ERR_MULTIPLE_CALLBACK());
        return;
      }
      state.writing = !1, state.writecb = null, state.length -= state.writelen, state.writelen = 0, er ? (er.stack, state.errored || (state.errored = er), stream._readableState && !stream._readableState.errored && (stream._readableState.errored = er), sync ? process2.nextTick(onwriteError, stream, state, er, cb) : onwriteError(stream, state, er, cb)) : (state.buffered.length > state.bufferedIndex && clearBuffer(stream, state), sync ? state.afterWriteTickInfo !== null && state.afterWriteTickInfo.cb === cb ? state.afterWriteTickInfo.count++ : (state.afterWriteTickInfo = {
        count: 1,
        cb,
        stream,
        state
      }, process2.nextTick(afterWriteTick, state.afterWriteTickInfo)) : afterWrite(stream, state, 1, cb));
    }
    function afterWriteTick({ stream, state, count, cb }) {
      return state.afterWriteTickInfo = null, afterWrite(stream, state, count, cb);
    }
    function afterWrite(stream, state, count, cb) {
      for (!state.ending && !stream.destroyed && state.length === 0 && state.needDrain && (state.needDrain = !1, stream.emit("drain")); count-- > 0; )
        state.pendingcb--, cb();
      state.destroyed && errorBuffer(state), finishMaybe(stream, state);
    }
    function errorBuffer(state) {
      if (state.writing)
        return;
      for (let n = state.bufferedIndex; n < state.buffered.length; ++n) {
        var _state$errored;
        let { chunk, callback } = state.buffered[n], len = state.objectMode ? 1 : chunk.length;
        state.length -= len, callback(
          (_state$errored = state.errored) !== null && _state$errored !== void 0 ? _state$errored : new ERR_STREAM_DESTROYED("write")
        );
      }
      let onfinishCallbacks = state[kOnFinished].splice(0);
      for (let i = 0; i < onfinishCallbacks.length; i++) {
        var _state$errored2;
        onfinishCallbacks[i](
          (_state$errored2 = state.errored) !== null && _state$errored2 !== void 0 ? _state$errored2 : new ERR_STREAM_DESTROYED("end")
        );
      }
      resetBuffer(state);
    }
    function clearBuffer(stream, state) {
      if (state.corked || state.bufferProcessing || state.destroyed || !state.constructed)
        return;
      let { buffered, bufferedIndex, objectMode } = state, bufferedLength = buffered.length - bufferedIndex;
      if (!bufferedLength)
        return;
      let i = bufferedIndex;
      if (state.bufferProcessing = !0, bufferedLength > 1 && stream._writev) {
        state.pendingcb -= bufferedLength - 1;
        let callback = state.allNoop ? nop : (err) => {
          for (let n = i; n < buffered.length; ++n)
            buffered[n].callback(err);
        }, chunks = state.allNoop && i === 0 ? buffered : ArrayPrototypeSlice(buffered, i);
        chunks.allBuffers = state.allBuffers, doWrite(stream, state, !0, state.length, chunks, "", callback), resetBuffer(state);
      } else {
        do {
          let { chunk, encoding, callback } = buffered[i];
          buffered[i++] = null;
          let len = objectMode ? 1 : chunk.length;
          doWrite(stream, state, !1, len, chunk, encoding, callback);
        } while (i < buffered.length && !state.writing);
        i === buffered.length ? resetBuffer(state) : i > 256 ? (buffered.splice(0, i), state.bufferedIndex = 0) : state.bufferedIndex = i;
      }
      state.bufferProcessing = !1;
    }
    Writable.prototype._write = function(chunk, encoding, cb) {
      if (this._writev)
        this._writev(
          [
            {
              chunk,
              encoding
            }
          ],
          cb
        );
      else
        throw new ERR_METHOD_NOT_IMPLEMENTED("_write()");
    };
    Writable.prototype._writev = null;
    Writable.prototype.end = function(chunk, encoding, cb) {
      let state = this._writableState;
      typeof chunk == "function" ? (cb = chunk, chunk = null, encoding = null) : typeof encoding == "function" && (cb = encoding, encoding = null);
      let err;
      if (chunk != null) {
        let ret = _write(this, chunk, encoding);
        ret instanceof Error2 && (err = ret);
      }
      return state.corked && (state.corked = 1, this.uncork()), err || (!state.errored && !state.ending ? (state.ending = !0, finishMaybe(this, state, !0), state.ended = !0) : state.finished ? err = new ERR_STREAM_ALREADY_FINISHED("end") : state.destroyed && (err = new ERR_STREAM_DESTROYED("end"))), typeof cb == "function" && (err || state.finished ? process2.nextTick(cb, err) : state[kOnFinished].push(cb)), this;
    };
    function needFinish(state) {
      return state.ending && !state.destroyed && state.constructed && state.length === 0 && !state.errored && state.buffered.length === 0 && !state.finished && !state.writing && !state.errorEmitted && !state.closeEmitted;
    }
    function callFinal(stream, state) {
      let called = !1;
      function onFinish(err) {
        if (called) {
          errorOrDestroy(stream, err ?? ERR_MULTIPLE_CALLBACK());
          return;
        }
        if (called = !0, state.pendingcb--, err) {
          let onfinishCallbacks = state[kOnFinished].splice(0);
          for (let i = 0; i < onfinishCallbacks.length; i++)
            onfinishCallbacks[i](err);
          errorOrDestroy(stream, err, state.sync);
        } else needFinish(state) && (state.prefinished = !0, stream.emit("prefinish"), state.pendingcb++, process2.nextTick(finish, stream, state));
      }
      state.sync = !0, state.pendingcb++;
      try {
        stream._final(onFinish);
      } catch (err) {
        onFinish(err);
      }
      state.sync = !1;
    }
    function prefinish(stream, state) {
      !state.prefinished && !state.finalCalled && (typeof stream._final == "function" && !state.destroyed ? (state.finalCalled = !0, callFinal(stream, state)) : (state.prefinished = !0, stream.emit("prefinish")));
    }
    function finishMaybe(stream, state, sync) {
      needFinish(state) && (prefinish(stream, state), state.pendingcb === 0 && (sync ? (state.pendingcb++, process2.nextTick(
        (stream2, state2) => {
          needFinish(state2) ? finish(stream2, state2) : state2.pendingcb--;
        },
        stream,
        state
      )) : needFinish(state) && (state.pendingcb++, finish(stream, state))));
    }
    function finish(stream, state) {
      state.pendingcb--, state.finished = !0;
      let onfinishCallbacks = state[kOnFinished].splice(0);
      for (let i = 0; i < onfinishCallbacks.length; i++)
        onfinishCallbacks[i]();
      if (stream.emit("finish"), state.autoDestroy) {
        let rState = stream._readableState;
        (!rState || rState.autoDestroy && // We don't expect the readable to ever 'end'
        // if readable is explicitly set to false.
        (rState.endEmitted || rState.readable === !1)) && stream.destroy();
      }
    }
    ObjectDefineProperties(Writable.prototype, {
      closed: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.closed : !1;
        }
      },
      destroyed: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.destroyed : !1;
        },
        set(value) {
          this._writableState && (this._writableState.destroyed = value);
        }
      },
      writable: {
        __proto__: null,
        get() {
          let w = this._writableState;
          return !!w && w.writable !== !1 && !w.destroyed && !w.errored && !w.ending && !w.ended;
        },
        set(val) {
          this._writableState && (this._writableState.writable = !!val);
        }
      },
      writableFinished: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.finished : !1;
        }
      },
      writableObjectMode: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.objectMode : !1;
        }
      },
      writableBuffer: {
        __proto__: null,
        get() {
          return this._writableState && this._writableState.getBuffer();
        }
      },
      writableEnded: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.ending : !1;
        }
      },
      writableNeedDrain: {
        __proto__: null,
        get() {
          let wState = this._writableState;
          return wState ? !wState.destroyed && !wState.ending && wState.needDrain : !1;
        }
      },
      writableHighWaterMark: {
        __proto__: null,
        get() {
          return this._writableState && this._writableState.highWaterMark;
        }
      },
      writableCorked: {
        __proto__: null,
        get() {
          return this._writableState ? this._writableState.corked : 0;
        }
      },
      writableLength: {
        __proto__: null,
        get() {
          return this._writableState && this._writableState.length;
        }
      },
      errored: {
        __proto__: null,
        enumerable: !1,
        get() {
          return this._writableState ? this._writableState.errored : null;
        }
      },
      writableAborted: {
        __proto__: null,
        enumerable: !1,
        get: function() {
          return !!(this._writableState.writable !== !1 && (this._writableState.destroyed || this._writableState.errored) && !this._writableState.finished);
        }
      }
    });
    var destroy = destroyImpl.destroy;
    Writable.prototype.destroy = function(err, cb) {
      let state = this._writableState;
      return !state.destroyed && (state.bufferedIndex < state.buffered.length || state[kOnFinished].length) && process2.nextTick(errorBuffer, state), destroy.call(this, err, cb), this;
    };
    Writable.prototype._undestroy = destroyImpl.undestroy;
    Writable.prototype._destroy = function(err, cb) {
      cb(err);
    };
    Writable.prototype[EE.captureRejectionSymbol] = function(err) {
      this.destroy(err);
    };
    var webStreamsAdapters;
    function lazyWebStreams() {
      return webStreamsAdapters === void 0 && (webStreamsAdapters = {}), webStreamsAdapters;
    }
    Writable.fromWeb = function(writableStream, options) {
      return lazyWebStreams().newStreamWritableFromWritableStream(writableStream, options);
    };
    Writable.toWeb = function(streamWritable) {
      return lazyWebStreams().newWritableStreamFromStreamWritable(streamWritable);
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/duplexify.js
var require_duplexify = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/duplexify.js"(exports2, module2) {
    var process2 = require_process2(), bufferModule = require("buffer"), {
      isReadable,
      isWritable,
      isIterable,
      isNodeStream,
      isReadableNodeStream,
      isWritableNodeStream,
      isDuplexNodeStream,
      isReadableStream,
      isWritableStream
    } = require_utils(), eos = require_end_of_stream(), {
      AbortError,
      codes: { ERR_INVALID_ARG_TYPE, ERR_INVALID_RETURN_VALUE }
    } = require_errors(), { destroyer } = require_destroy(), Duplex = require_duplex(), Readable = require_readable(), Writable = require_writable(), { createDeferredPromise } = require_util(), from = require_from(), Blob2 = globalThis.Blob || bufferModule.Blob, isBlob = typeof Blob2 < "u" ? function(b) {
      return b instanceof Blob2;
    } : function(b) {
      return !1;
    }, AbortController = globalThis.AbortController || require_abort_controller().AbortController, { FunctionPrototypeCall } = require_primordials(), Duplexify = class extends Duplex {
      constructor(options) {
        super(options), (options == null ? void 0 : options.readable) === !1 && (this._readableState.readable = !1, this._readableState.ended = !0, this._readableState.endEmitted = !0), (options == null ? void 0 : options.writable) === !1 && (this._writableState.writable = !1, this._writableState.ending = !0, this._writableState.ended = !0, this._writableState.finished = !0);
      }
    };
    module2.exports = function duplexify(body, name) {
      if (isDuplexNodeStream(body))
        return body;
      if (isReadableNodeStream(body))
        return _duplexify({
          readable: body
        });
      if (isWritableNodeStream(body))
        return _duplexify({
          writable: body
        });
      if (isNodeStream(body))
        return _duplexify({
          writable: !1,
          readable: !1
        });
      if (isReadableStream(body))
        return _duplexify({
          readable: Readable.fromWeb(body)
        });
      if (isWritableStream(body))
        return _duplexify({
          writable: Writable.fromWeb(body)
        });
      if (typeof body == "function") {
        let { value, write, final, destroy } = fromAsyncGen(body);
        if (isIterable(value))
          return from(Duplexify, value, {
            // TODO (ronag): highWaterMark?
            objectMode: !0,
            write,
            final,
            destroy
          });
        let then2 = value == null ? void 0 : value.then;
        if (typeof then2 == "function") {
          let d, promise = FunctionPrototypeCall(
            then2,
            value,
            (val) => {
              if (val != null)
                throw new ERR_INVALID_RETURN_VALUE("nully", "body", val);
            },
            (err) => {
              destroyer(d, err);
            }
          );
          return d = new Duplexify({
            // TODO (ronag): highWaterMark?
            objectMode: !0,
            readable: !1,
            write,
            final(cb) {
              final(async () => {
                try {
                  await promise, process2.nextTick(cb, null);
                } catch (err) {
                  process2.nextTick(cb, err);
                }
              });
            },
            destroy
          });
        }
        throw new ERR_INVALID_RETURN_VALUE("Iterable, AsyncIterable or AsyncFunction", name, value);
      }
      if (isBlob(body))
        return duplexify(body.arrayBuffer());
      if (isIterable(body))
        return from(Duplexify, body, {
          // TODO (ronag): highWaterMark?
          objectMode: !0,
          writable: !1
        });
      if (isReadableStream(body == null ? void 0 : body.readable) && isWritableStream(body == null ? void 0 : body.writable))
        return Duplexify.fromWeb(body);
      if (typeof (body == null ? void 0 : body.writable) == "object" || typeof (body == null ? void 0 : body.readable) == "object") {
        let readable = body != null && body.readable ? isReadableNodeStream(body == null ? void 0 : body.readable) ? body == null ? void 0 : body.readable : duplexify(body.readable) : void 0, writable = body != null && body.writable ? isWritableNodeStream(body == null ? void 0 : body.writable) ? body == null ? void 0 : body.writable : duplexify(body.writable) : void 0;
        return _duplexify({
          readable,
          writable
        });
      }
      let then = body == null ? void 0 : body.then;
      if (typeof then == "function") {
        let d;
        return FunctionPrototypeCall(
          then,
          body,
          (val) => {
            val != null && d.push(val), d.push(null);
          },
          (err) => {
            destroyer(d, err);
          }
        ), d = new Duplexify({
          objectMode: !0,
          writable: !1,
          read() {
          }
        });
      }
      throw new ERR_INVALID_ARG_TYPE(
        name,
        [
          "Blob",
          "ReadableStream",
          "WritableStream",
          "Stream",
          "Iterable",
          "AsyncIterable",
          "Function",
          "{ readable, writable } pair",
          "Promise"
        ],
        body
      );
    };
    function fromAsyncGen(fn) {
      let { promise, resolve } = createDeferredPromise(), ac = new AbortController(), signal = ac.signal;
      return {
        value: fn(
          async function* () {
            for (; ; ) {
              let _promise = promise;
              promise = null;
              let { chunk, done, cb } = await _promise;
              if (process2.nextTick(cb), done) return;
              if (signal.aborted)
                throw new AbortError(void 0, {
                  cause: signal.reason
                });
              ({ promise, resolve } = createDeferredPromise()), yield chunk;
            }
          }(),
          {
            signal
          }
        ),
        write(chunk, encoding, cb) {
          let _resolve = resolve;
          resolve = null, _resolve({
            chunk,
            done: !1,
            cb
          });
        },
        final(cb) {
          let _resolve = resolve;
          resolve = null, _resolve({
            done: !0,
            cb
          });
        },
        destroy(err, cb) {
          ac.abort(), cb(err);
        }
      };
    }
    function _duplexify(pair) {
      let r = pair.readable && typeof pair.readable.read != "function" ? Readable.wrap(pair.readable) : pair.readable, w = pair.writable, readable = !!isReadable(r), writable = !!isWritable(w), ondrain, onfinish, onreadable, onclose, d;
      function onfinished(err) {
        let cb = onclose;
        onclose = null, cb ? cb(err) : err && d.destroy(err);
      }
      return d = new Duplexify({
        // TODO (ronag): highWaterMark?
        readableObjectMode: !!(r != null && r.readableObjectMode),
        writableObjectMode: !!(w != null && w.writableObjectMode),
        readable,
        writable
      }), writable && (eos(w, (err) => {
        writable = !1, err && destroyer(r, err), onfinished(err);
      }), d._write = function(chunk, encoding, callback) {
        w.write(chunk, encoding) ? callback() : ondrain = callback;
      }, d._final = function(callback) {
        w.end(), onfinish = callback;
      }, w.on("drain", function() {
        if (ondrain) {
          let cb = ondrain;
          ondrain = null, cb();
        }
      }), w.on("finish", function() {
        if (onfinish) {
          let cb = onfinish;
          onfinish = null, cb();
        }
      })), readable && (eos(r, (err) => {
        readable = !1, err && destroyer(r, err), onfinished(err);
      }), r.on("readable", function() {
        if (onreadable) {
          let cb = onreadable;
          onreadable = null, cb();
        }
      }), r.on("end", function() {
        d.push(null);
      }), d._read = function() {
        for (; ; ) {
          let buf = r.read();
          if (buf === null) {
            onreadable = d._read;
            return;
          }
          if (!d.push(buf))
            return;
        }
      }), d._destroy = function(err, callback) {
        !err && onclose !== null && (err = new AbortError()), onreadable = null, ondrain = null, onfinish = null, onclose === null ? callback(err) : (onclose = callback, destroyer(w, err), destroyer(r, err));
      }, d;
    }
  }
});

// node_modules/readable-stream/lib/internal/streams/duplex.js
var require_duplex = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/duplex.js"(exports2, module2) {
    "use strict";
    var {
      ObjectDefineProperties,
      ObjectGetOwnPropertyDescriptor,
      ObjectKeys,
      ObjectSetPrototypeOf
    } = require_primordials();
    module2.exports = Duplex;
    var Readable = require_readable(), Writable = require_writable();
    ObjectSetPrototypeOf(Duplex.prototype, Readable.prototype);
    ObjectSetPrototypeOf(Duplex, Readable);
    {
      let keys = ObjectKeys(Writable.prototype);
      for (let i = 0; i < keys.length; i++) {
        let method = keys[i];
        Duplex.prototype[method] || (Duplex.prototype[method] = Writable.prototype[method]);
      }
    }
    function Duplex(options) {
      if (!(this instanceof Duplex)) return new Duplex(options);
      Readable.call(this, options), Writable.call(this, options), options ? (this.allowHalfOpen = options.allowHalfOpen !== !1, options.readable === !1 && (this._readableState.readable = !1, this._readableState.ended = !0, this._readableState.endEmitted = !0), options.writable === !1 && (this._writableState.writable = !1, this._writableState.ending = !0, this._writableState.ended = !0, this._writableState.finished = !0)) : this.allowHalfOpen = !0;
    }
    ObjectDefineProperties(Duplex.prototype, {
      writable: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writable")
      },
      writableHighWaterMark: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableHighWaterMark")
      },
      writableObjectMode: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableObjectMode")
      },
      writableBuffer: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableBuffer")
      },
      writableLength: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableLength")
      },
      writableFinished: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableFinished")
      },
      writableCorked: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableCorked")
      },
      writableEnded: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableEnded")
      },
      writableNeedDrain: {
        __proto__: null,
        ...ObjectGetOwnPropertyDescriptor(Writable.prototype, "writableNeedDrain")
      },
      destroyed: {
        __proto__: null,
        get() {
          return this._readableState === void 0 || this._writableState === void 0 ? !1 : this._readableState.destroyed && this._writableState.destroyed;
        },
        set(value) {
          this._readableState && this._writableState && (this._readableState.destroyed = value, this._writableState.destroyed = value);
        }
      }
    });
    var webStreamsAdapters;
    function lazyWebStreams() {
      return webStreamsAdapters === void 0 && (webStreamsAdapters = {}), webStreamsAdapters;
    }
    Duplex.fromWeb = function(pair, options) {
      return lazyWebStreams().newStreamDuplexFromReadableWritablePair(pair, options);
    };
    Duplex.toWeb = function(duplex) {
      return lazyWebStreams().newReadableWritablePairFromDuplex(duplex);
    };
    var duplexify;
    Duplex.from = function(body) {
      return duplexify || (duplexify = require_duplexify()), duplexify(body, "body");
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/transform.js
var require_transform = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/transform.js"(exports2, module2) {
    "use strict";
    var { ObjectSetPrototypeOf, Symbol: Symbol2 } = require_primordials();
    module2.exports = Transform;
    var { ERR_METHOD_NOT_IMPLEMENTED } = require_errors().codes, Duplex = require_duplex(), { getHighWaterMark } = require_state();
    ObjectSetPrototypeOf(Transform.prototype, Duplex.prototype);
    ObjectSetPrototypeOf(Transform, Duplex);
    var kCallback = Symbol2("kCallback");
    function Transform(options) {
      if (!(this instanceof Transform)) return new Transform(options);
      let readableHighWaterMark = options ? getHighWaterMark(this, options, "readableHighWaterMark", !0) : null;
      readableHighWaterMark === 0 && (options = {
        ...options,
        highWaterMark: null,
        readableHighWaterMark,
        // TODO (ronag): 0 is not optimal since we have
        // a "bug" where we check needDrain before calling _write and not after.
        // Refs: https://github.com/nodejs/node/pull/32887
        // Refs: https://github.com/nodejs/node/pull/35941
        writableHighWaterMark: options.writableHighWaterMark || 0
      }), Duplex.call(this, options), this._readableState.sync = !1, this[kCallback] = null, options && (typeof options.transform == "function" && (this._transform = options.transform), typeof options.flush == "function" && (this._flush = options.flush)), this.on("prefinish", prefinish);
    }
    function final(cb) {
      typeof this._flush == "function" && !this.destroyed ? this._flush((er, data) => {
        if (er) {
          cb ? cb(er) : this.destroy(er);
          return;
        }
        data != null && this.push(data), this.push(null), cb && cb();
      }) : (this.push(null), cb && cb());
    }
    function prefinish() {
      this._final !== final && final.call(this);
    }
    Transform.prototype._final = final;
    Transform.prototype._transform = function(chunk, encoding, callback) {
      throw new ERR_METHOD_NOT_IMPLEMENTED("_transform()");
    };
    Transform.prototype._write = function(chunk, encoding, callback) {
      let rState = this._readableState, wState = this._writableState, length = rState.length;
      this._transform(chunk, encoding, (err, val) => {
        if (err) {
          callback(err);
          return;
        }
        val != null && this.push(val), wState.ended || // Backwards compat.
        length === rState.length || // Backwards compat.
        rState.length < rState.highWaterMark ? callback() : this[kCallback] = callback;
      });
    };
    Transform.prototype._read = function() {
      if (this[kCallback]) {
        let callback = this[kCallback];
        this[kCallback] = null, callback();
      }
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/passthrough.js
var require_passthrough = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/passthrough.js"(exports2, module2) {
    "use strict";
    var { ObjectSetPrototypeOf } = require_primordials();
    module2.exports = PassThrough;
    var Transform = require_transform();
    ObjectSetPrototypeOf(PassThrough.prototype, Transform.prototype);
    ObjectSetPrototypeOf(PassThrough, Transform);
    function PassThrough(options) {
      if (!(this instanceof PassThrough)) return new PassThrough(options);
      Transform.call(this, options);
    }
    PassThrough.prototype._transform = function(chunk, encoding, cb) {
      cb(null, chunk);
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/pipeline.js
var require_pipeline = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/pipeline.js"(exports2, module2) {
    var process2 = require_process2(), { ArrayIsArray, Promise: Promise2, SymbolAsyncIterator, SymbolDispose } = require_primordials(), eos = require_end_of_stream(), { once } = require_util(), destroyImpl = require_destroy(), Duplex = require_duplex(), {
      aggregateTwoErrors,
      codes: {
        ERR_INVALID_ARG_TYPE,
        ERR_INVALID_RETURN_VALUE,
        ERR_MISSING_ARGS,
        ERR_STREAM_DESTROYED,
        ERR_STREAM_PREMATURE_CLOSE
      },
      AbortError
    } = require_errors(), { validateFunction, validateAbortSignal } = require_validators(), {
      isIterable,
      isReadable,
      isReadableNodeStream,
      isNodeStream,
      isTransformStream,
      isWebStream,
      isReadableStream,
      isReadableFinished
    } = require_utils(), AbortController = globalThis.AbortController || require_abort_controller().AbortController, PassThrough, Readable, addAbortListener;
    function destroyer(stream, reading, writing) {
      let finished = !1;
      stream.on("close", () => {
        finished = !0;
      });
      let cleanup = eos(
        stream,
        {
          readable: reading,
          writable: writing
        },
        (err) => {
          finished = !err;
        }
      );
      return {
        destroy: (err) => {
          finished || (finished = !0, destroyImpl.destroyer(stream, err || new ERR_STREAM_DESTROYED("pipe")));
        },
        cleanup
      };
    }
    function popCallback(streams) {
      return validateFunction(streams[streams.length - 1], "streams[stream.length - 1]"), streams.pop();
    }
    function makeAsyncIterable(val) {
      if (isIterable(val))
        return val;
      if (isReadableNodeStream(val))
        return fromReadable(val);
      throw new ERR_INVALID_ARG_TYPE("val", ["Readable", "Iterable", "AsyncIterable"], val);
    }
    async function* fromReadable(val) {
      Readable || (Readable = require_readable()), yield* Readable.prototype[SymbolAsyncIterator].call(val);
    }
    async function pumpToNode(iterable, writable, finish, { end }) {
      let error, onresolve = null, resume = (err) => {
        if (err && (error = err), onresolve) {
          let callback = onresolve;
          onresolve = null, callback();
        }
      }, wait = () => new Promise2((resolve, reject) => {
        error ? reject(error) : onresolve = () => {
          error ? reject(error) : resolve();
        };
      });
      writable.on("drain", resume);
      let cleanup = eos(
        writable,
        {
          readable: !1
        },
        resume
      );
      try {
        writable.writableNeedDrain && await wait();
        for await (let chunk of iterable)
          writable.write(chunk) || await wait();
        end && (writable.end(), await wait()), finish();
      } catch (err) {
        finish(error !== err ? aggregateTwoErrors(error, err) : err);
      } finally {
        cleanup(), writable.off("drain", resume);
      }
    }
    async function pumpToWeb(readable, writable, finish, { end }) {
      isTransformStream(writable) && (writable = writable.writable);
      let writer = writable.getWriter();
      try {
        for await (let chunk of readable)
          await writer.ready, writer.write(chunk).catch(() => {
          });
        await writer.ready, end && await writer.close(), finish();
      } catch (err) {
        try {
          await writer.abort(err), finish(err);
        } catch (err2) {
          finish(err2);
        }
      }
    }
    function pipeline(...streams) {
      return pipelineImpl(streams, once(popCallback(streams)));
    }
    function pipelineImpl(streams, callback, opts) {
      if (streams.length === 1 && ArrayIsArray(streams[0]) && (streams = streams[0]), streams.length < 2)
        throw new ERR_MISSING_ARGS("streams");
      let ac = new AbortController(), signal = ac.signal, outerSignal = opts == null ? void 0 : opts.signal, lastStreamCleanup = [];
      validateAbortSignal(outerSignal, "options.signal");
      function abort() {
        finishImpl(new AbortError());
      }
      addAbortListener = addAbortListener || require_util().addAbortListener;
      let disposable;
      outerSignal && (disposable = addAbortListener(outerSignal, abort));
      let error, value, destroys = [], finishCount = 0;
      function finish(err) {
        finishImpl(err, --finishCount === 0);
      }
      function finishImpl(err, final) {
        var _disposable;
        if (err && (!error || error.code === "ERR_STREAM_PREMATURE_CLOSE") && (error = err), !(!error && !final)) {
          for (; destroys.length; )
            destroys.shift()(error);
          (_disposable = disposable) === null || _disposable === void 0 || _disposable[SymbolDispose](), ac.abort(), final && (error || lastStreamCleanup.forEach((fn) => fn()), process2.nextTick(callback, error, value));
        }
      }
      let ret;
      for (let i = 0; i < streams.length; i++) {
        let stream = streams[i], reading = i < streams.length - 1, writing = i > 0, end = reading || (opts == null ? void 0 : opts.end) !== !1, isLastStream = i === streams.length - 1;
        if (isNodeStream(stream)) {
          let onError2 = function(err) {
            err && err.name !== "AbortError" && err.code !== "ERR_STREAM_PREMATURE_CLOSE" && finish(err);
          };
          var onError = onError2;
          if (end) {
            let { destroy, cleanup } = destroyer(stream, reading, writing);
            destroys.push(destroy), isReadable(stream) && isLastStream && lastStreamCleanup.push(cleanup);
          }
          stream.on("error", onError2), isReadable(stream) && isLastStream && lastStreamCleanup.push(() => {
            stream.removeListener("error", onError2);
          });
        }
        if (i === 0)
          if (typeof stream == "function") {
            if (ret = stream({
              signal
            }), !isIterable(ret))
              throw new ERR_INVALID_RETURN_VALUE("Iterable, AsyncIterable or Stream", "source", ret);
          } else isIterable(stream) || isReadableNodeStream(stream) || isTransformStream(stream) ? ret = stream : ret = Duplex.from(stream);
        else if (typeof stream == "function") {
          if (isTransformStream(ret)) {
            var _ret;
            ret = makeAsyncIterable((_ret = ret) === null || _ret === void 0 ? void 0 : _ret.readable);
          } else
            ret = makeAsyncIterable(ret);
          if (ret = stream(ret, {
            signal
          }), reading) {
            if (!isIterable(ret, !0))
              throw new ERR_INVALID_RETURN_VALUE("AsyncIterable", `transform[${i - 1}]`, ret);
          } else {
            var _ret2;
            PassThrough || (PassThrough = require_passthrough());
            let pt = new PassThrough({
              objectMode: !0
            }), then = (_ret2 = ret) === null || _ret2 === void 0 ? void 0 : _ret2.then;
            if (typeof then == "function")
              finishCount++, then.call(
                ret,
                (val) => {
                  value = val, val != null && pt.write(val), end && pt.end(), process2.nextTick(finish);
                },
                (err) => {
                  pt.destroy(err), process2.nextTick(finish, err);
                }
              );
            else if (isIterable(ret, !0))
              finishCount++, pumpToNode(ret, pt, finish, {
                end
              });
            else if (isReadableStream(ret) || isTransformStream(ret)) {
              let toRead = ret.readable || ret;
              finishCount++, pumpToNode(toRead, pt, finish, {
                end
              });
            } else
              throw new ERR_INVALID_RETURN_VALUE("AsyncIterable or Promise", "destination", ret);
            ret = pt;
            let { destroy, cleanup } = destroyer(ret, !1, !0);
            destroys.push(destroy), isLastStream && lastStreamCleanup.push(cleanup);
          }
        } else if (isNodeStream(stream)) {
          if (isReadableNodeStream(ret)) {
            finishCount += 2;
            let cleanup = pipe(ret, stream, finish, {
              end
            });
            isReadable(stream) && isLastStream && lastStreamCleanup.push(cleanup);
          } else if (isTransformStream(ret) || isReadableStream(ret)) {
            let toRead = ret.readable || ret;
            finishCount++, pumpToNode(toRead, stream, finish, {
              end
            });
          } else if (isIterable(ret))
            finishCount++, pumpToNode(ret, stream, finish, {
              end
            });
          else
            throw new ERR_INVALID_ARG_TYPE(
              "val",
              ["Readable", "Iterable", "AsyncIterable", "ReadableStream", "TransformStream"],
              ret
            );
          ret = stream;
        } else if (isWebStream(stream)) {
          if (isReadableNodeStream(ret))
            finishCount++, pumpToWeb(makeAsyncIterable(ret), stream, finish, {
              end
            });
          else if (isReadableStream(ret) || isIterable(ret))
            finishCount++, pumpToWeb(ret, stream, finish, {
              end
            });
          else if (isTransformStream(ret))
            finishCount++, pumpToWeb(ret.readable, stream, finish, {
              end
            });
          else
            throw new ERR_INVALID_ARG_TYPE(
              "val",
              ["Readable", "Iterable", "AsyncIterable", "ReadableStream", "TransformStream"],
              ret
            );
          ret = stream;
        } else
          ret = Duplex.from(stream);
      }
      return (signal != null && signal.aborted || outerSignal != null && outerSignal.aborted) && process2.nextTick(abort), ret;
    }
    function pipe(src, dst, finish, { end }) {
      let ended = !1;
      if (dst.on("close", () => {
        ended || finish(new ERR_STREAM_PREMATURE_CLOSE());
      }), src.pipe(dst, {
        end: !1
      }), end) {
        let endFn2 = function() {
          ended = !0, dst.end();
        };
        var endFn = endFn2;
        isReadableFinished(src) ? process2.nextTick(endFn2) : src.once("end", endFn2);
      } else
        finish();
      return eos(
        src,
        {
          readable: !0,
          writable: !1
        },
        (err) => {
          let rState = src._readableState;
          err && err.code === "ERR_STREAM_PREMATURE_CLOSE" && rState && rState.ended && !rState.errored && !rState.errorEmitted ? src.once("end", finish).once("error", finish) : finish(err);
        }
      ), eos(
        dst,
        {
          readable: !1,
          writable: !0
        },
        finish
      );
    }
    module2.exports = {
      pipelineImpl,
      pipeline
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/compose.js
var require_compose = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/compose.js"(exports2, module2) {
    "use strict";
    var { pipeline } = require_pipeline(), Duplex = require_duplex(), { destroyer } = require_destroy(), {
      isNodeStream,
      isReadable,
      isWritable,
      isWebStream,
      isTransformStream,
      isWritableStream,
      isReadableStream
    } = require_utils(), {
      AbortError,
      codes: { ERR_INVALID_ARG_VALUE, ERR_MISSING_ARGS }
    } = require_errors(), eos = require_end_of_stream();
    module2.exports = function(...streams) {
      if (streams.length === 0)
        throw new ERR_MISSING_ARGS("streams");
      if (streams.length === 1)
        return Duplex.from(streams[0]);
      let orgStreams = [...streams];
      if (typeof streams[0] == "function" && (streams[0] = Duplex.from(streams[0])), typeof streams[streams.length - 1] == "function") {
        let idx = streams.length - 1;
        streams[idx] = Duplex.from(streams[idx]);
      }
      for (let n = 0; n < streams.length; ++n)
        if (!(!isNodeStream(streams[n]) && !isWebStream(streams[n]))) {
          if (n < streams.length - 1 && !(isReadable(streams[n]) || isReadableStream(streams[n]) || isTransformStream(streams[n])))
            throw new ERR_INVALID_ARG_VALUE(`streams[${n}]`, orgStreams[n], "must be readable");
          if (n > 0 && !(isWritable(streams[n]) || isWritableStream(streams[n]) || isTransformStream(streams[n])))
            throw new ERR_INVALID_ARG_VALUE(`streams[${n}]`, orgStreams[n], "must be writable");
        }
      let ondrain, onfinish, onreadable, onclose, d;
      function onfinished(err) {
        let cb = onclose;
        onclose = null, cb ? cb(err) : err ? d.destroy(err) : !readable && !writable && d.destroy();
      }
      let head = streams[0], tail = pipeline(streams, onfinished), writable = !!(isWritable(head) || isWritableStream(head) || isTransformStream(head)), readable = !!(isReadable(tail) || isReadableStream(tail) || isTransformStream(tail));
      if (d = new Duplex({
        // TODO (ronag): highWaterMark?
        writableObjectMode: !!(head != null && head.writableObjectMode),
        readableObjectMode: !!(tail != null && tail.readableObjectMode),
        writable,
        readable
      }), writable) {
        if (isNodeStream(head))
          d._write = function(chunk, encoding, callback) {
            head.write(chunk, encoding) ? callback() : ondrain = callback;
          }, d._final = function(callback) {
            head.end(), onfinish = callback;
          }, head.on("drain", function() {
            if (ondrain) {
              let cb = ondrain;
              ondrain = null, cb();
            }
          });
        else if (isWebStream(head)) {
          let writer = (isTransformStream(head) ? head.writable : head).getWriter();
          d._write = async function(chunk, encoding, callback) {
            try {
              await writer.ready, writer.write(chunk).catch(() => {
              }), callback();
            } catch (err) {
              callback(err);
            }
          }, d._final = async function(callback) {
            try {
              await writer.ready, writer.close().catch(() => {
              }), onfinish = callback;
            } catch (err) {
              callback(err);
            }
          };
        }
        let toRead = isTransformStream(tail) ? tail.readable : tail;
        eos(toRead, () => {
          if (onfinish) {
            let cb = onfinish;
            onfinish = null, cb();
          }
        });
      }
      if (readable) {
        if (isNodeStream(tail))
          tail.on("readable", function() {
            if (onreadable) {
              let cb = onreadable;
              onreadable = null, cb();
            }
          }), tail.on("end", function() {
            d.push(null);
          }), d._read = function() {
            for (; ; ) {
              let buf = tail.read();
              if (buf === null) {
                onreadable = d._read;
                return;
              }
              if (!d.push(buf))
                return;
            }
          };
        else if (isWebStream(tail)) {
          let reader = (isTransformStream(tail) ? tail.readable : tail).getReader();
          d._read = async function() {
            for (; ; )
              try {
                let { value, done } = await reader.read();
                if (!d.push(value))
                  return;
                if (done) {
                  d.push(null);
                  return;
                }
              } catch {
                return;
              }
          };
        }
      }
      return d._destroy = function(err, callback) {
        !err && onclose !== null && (err = new AbortError()), onreadable = null, ondrain = null, onfinish = null, onclose === null ? callback(err) : (onclose = callback, isNodeStream(tail) && destroyer(tail, err));
      }, d;
    };
  }
});

// node_modules/readable-stream/lib/internal/streams/operators.js
var require_operators = __commonJS({
  "node_modules/readable-stream/lib/internal/streams/operators.js"(exports2, module2) {
    "use strict";
    var AbortController = globalThis.AbortController || require_abort_controller().AbortController, {
      codes: { ERR_INVALID_ARG_VALUE, ERR_INVALID_ARG_TYPE, ERR_MISSING_ARGS, ERR_OUT_OF_RANGE },
      AbortError
    } = require_errors(), { validateAbortSignal, validateInteger, validateObject } = require_validators(), kWeakHandler = require_primordials().Symbol("kWeak"), kResistStopPropagation = require_primordials().Symbol("kResistStopPropagation"), { finished } = require_end_of_stream(), staticCompose = require_compose(), { addAbortSignalNoValidate } = require_add_abort_signal(), { isWritable, isNodeStream } = require_utils(), { deprecate } = require_util(), {
      ArrayPrototypePush,
      Boolean: Boolean2,
      MathFloor,
      Number: Number2,
      NumberIsNaN,
      Promise: Promise2,
      PromiseReject,
      PromiseResolve,
      PromisePrototypeThen,
      Symbol: Symbol2
    } = require_primordials(), kEmpty = Symbol2("kEmpty"), kEof = Symbol2("kEof");
    function compose(stream, options) {
      if (options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal"), isNodeStream(stream) && !isWritable(stream))
        throw new ERR_INVALID_ARG_VALUE("stream", stream, "must be writable");
      let composedStream = staticCompose(this, stream);
      return options != null && options.signal && addAbortSignalNoValidate(options.signal, composedStream), composedStream;
    }
    function map(fn, options) {
      if (typeof fn != "function")
        throw new ERR_INVALID_ARG_TYPE("fn", ["Function", "AsyncFunction"], fn);
      options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal");
      let concurrency = 1;
      (options == null ? void 0 : options.concurrency) != null && (concurrency = MathFloor(options.concurrency));
      let highWaterMark = concurrency - 1;
      return (options == null ? void 0 : options.highWaterMark) != null && (highWaterMark = MathFloor(options.highWaterMark)), validateInteger(concurrency, "options.concurrency", 1), validateInteger(highWaterMark, "options.highWaterMark", 0), highWaterMark += concurrency, async function* () {
        let signal = require_util().AbortSignalAny(
          [options == null ? void 0 : options.signal].filter(Boolean2)
        ), stream = this, queue = [], signalOpt = {
          signal
        }, next, resume, done = !1, cnt = 0;
        function onCatch() {
          done = !0, afterItemProcessed();
        }
        function afterItemProcessed() {
          cnt -= 1, maybeResume();
        }
        function maybeResume() {
          resume && !done && cnt < concurrency && queue.length < highWaterMark && (resume(), resume = null);
        }
        async function pump() {
          try {
            for await (let val of stream) {
              if (done)
                return;
              if (signal.aborted)
                throw new AbortError();
              try {
                if (val = fn(val, signalOpt), val === kEmpty)
                  continue;
                val = PromiseResolve(val);
              } catch (err) {
                val = PromiseReject(err);
              }
              cnt += 1, PromisePrototypeThen(val, afterItemProcessed, onCatch), queue.push(val), next && (next(), next = null), !done && (queue.length >= highWaterMark || cnt >= concurrency) && await new Promise2((resolve) => {
                resume = resolve;
              });
            }
            queue.push(kEof);
          } catch (err) {
            let val = PromiseReject(err);
            PromisePrototypeThen(val, afterItemProcessed, onCatch), queue.push(val);
          } finally {
            done = !0, next && (next(), next = null);
          }
        }
        pump();
        try {
          for (; ; ) {
            for (; queue.length > 0; ) {
              let val = await queue[0];
              if (val === kEof)
                return;
              if (signal.aborted)
                throw new AbortError();
              val !== kEmpty && (yield val), queue.shift(), maybeResume();
            }
            await new Promise2((resolve) => {
              next = resolve;
            });
          }
        } finally {
          done = !0, resume && (resume(), resume = null);
        }
      }.call(this);
    }
    function asIndexedPairs(options = void 0) {
      return options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal"), async function* () {
        let index = 0;
        for await (let val of this) {
          var _options$signal;
          if (options != null && (_options$signal = options.signal) !== null && _options$signal !== void 0 && _options$signal.aborted)
            throw new AbortError({
              cause: options.signal.reason
            });
          yield [index++, val];
        }
      }.call(this);
    }
    async function some(fn, options = void 0) {
      for await (let unused of filter.call(this, fn, options))
        return !0;
      return !1;
    }
    async function every(fn, options = void 0) {
      if (typeof fn != "function")
        throw new ERR_INVALID_ARG_TYPE("fn", ["Function", "AsyncFunction"], fn);
      return !await some.call(
        this,
        async (...args) => !await fn(...args),
        options
      );
    }
    async function find(fn, options) {
      for await (let result of filter.call(this, fn, options))
        return result;
    }
    async function forEach(fn, options) {
      if (typeof fn != "function")
        throw new ERR_INVALID_ARG_TYPE("fn", ["Function", "AsyncFunction"], fn);
      async function forEachFn(value, options2) {
        return await fn(value, options2), kEmpty;
      }
      for await (let unused of map.call(this, forEachFn, options)) ;
    }
    function filter(fn, options) {
      if (typeof fn != "function")
        throw new ERR_INVALID_ARG_TYPE("fn", ["Function", "AsyncFunction"], fn);
      async function filterFn(value, options2) {
        return await fn(value, options2) ? value : kEmpty;
      }
      return map.call(this, filterFn, options);
    }
    var ReduceAwareErrMissingArgs = class extends ERR_MISSING_ARGS {
      constructor() {
        super("reduce"), this.message = "Reduce of an empty stream requires an initial value";
      }
    };
    async function reduce(reducer, initialValue, options) {
      var _options$signal2;
      if (typeof reducer != "function")
        throw new ERR_INVALID_ARG_TYPE("reducer", ["Function", "AsyncFunction"], reducer);
      options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal");
      let hasInitialValue = arguments.length > 1;
      if (options != null && (_options$signal2 = options.signal) !== null && _options$signal2 !== void 0 && _options$signal2.aborted) {
        let err = new AbortError(void 0, {
          cause: options.signal.reason
        });
        throw this.once("error", () => {
        }), await finished(this.destroy(err)), err;
      }
      let ac = new AbortController(), signal = ac.signal;
      if (options != null && options.signal) {
        let opts = {
          once: !0,
          [kWeakHandler]: this,
          [kResistStopPropagation]: !0
        };
        options.signal.addEventListener("abort", () => ac.abort(), opts);
      }
      let gotAnyItemFromStream = !1;
      try {
        for await (let value of this) {
          var _options$signal3;
          if (gotAnyItemFromStream = !0, options != null && (_options$signal3 = options.signal) !== null && _options$signal3 !== void 0 && _options$signal3.aborted)
            throw new AbortError();
          hasInitialValue ? initialValue = await reducer(initialValue, value, {
            signal
          }) : (initialValue = value, hasInitialValue = !0);
        }
        if (!gotAnyItemFromStream && !hasInitialValue)
          throw new ReduceAwareErrMissingArgs();
      } finally {
        ac.abort();
      }
      return initialValue;
    }
    async function toArray(options) {
      options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal");
      let result = [];
      for await (let val of this) {
        var _options$signal4;
        if (options != null && (_options$signal4 = options.signal) !== null && _options$signal4 !== void 0 && _options$signal4.aborted)
          throw new AbortError(void 0, {
            cause: options.signal.reason
          });
        ArrayPrototypePush(result, val);
      }
      return result;
    }
    function flatMap(fn, options) {
      let values = map.call(this, fn, options);
      return async function* () {
        for await (let val of values)
          yield* val;
      }.call(this);
    }
    function toIntegerOrInfinity(number) {
      if (number = Number2(number), NumberIsNaN(number))
        return 0;
      if (number < 0)
        throw new ERR_OUT_OF_RANGE("number", ">= 0", number);
      return number;
    }
    function drop(number, options = void 0) {
      return options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal"), number = toIntegerOrInfinity(number), async function* () {
        var _options$signal5;
        if (options != null && (_options$signal5 = options.signal) !== null && _options$signal5 !== void 0 && _options$signal5.aborted)
          throw new AbortError();
        for await (let val of this) {
          var _options$signal6;
          if (options != null && (_options$signal6 = options.signal) !== null && _options$signal6 !== void 0 && _options$signal6.aborted)
            throw new AbortError();
          number-- <= 0 && (yield val);
        }
      }.call(this);
    }
    function take(number, options = void 0) {
      return options != null && validateObject(options, "options"), (options == null ? void 0 : options.signal) != null && validateAbortSignal(options.signal, "options.signal"), number = toIntegerOrInfinity(number), async function* () {
        var _options$signal7;
        if (options != null && (_options$signal7 = options.signal) !== null && _options$signal7 !== void 0 && _options$signal7.aborted)
          throw new AbortError();
        for await (let val of this) {
          var _options$signal8;
          if (options != null && (_options$signal8 = options.signal) !== null && _options$signal8 !== void 0 && _options$signal8.aborted)
            throw new AbortError();
          if (number-- > 0 && (yield val), number <= 0)
            return;
        }
      }.call(this);
    }
    module2.exports.streamReturningOperators = {
      asIndexedPairs: deprecate(asIndexedPairs, "readable.asIndexedPairs will be removed in a future version."),
      drop,
      filter,
      flatMap,
      map,
      take,
      compose
    };
    module2.exports.promiseReturningOperators = {
      every,
      forEach,
      reduce,
      toArray,
      some,
      find
    };
  }
});

// node_modules/readable-stream/lib/stream/promises.js
var require_promises = __commonJS({
  "node_modules/readable-stream/lib/stream/promises.js"(exports2, module2) {
    "use strict";
    var { ArrayPrototypePop, Promise: Promise2 } = require_primordials(), { isIterable, isNodeStream, isWebStream } = require_utils(), { pipelineImpl: pl } = require_pipeline(), { finished } = require_end_of_stream();
    require_stream();
    function pipeline(...streams) {
      return new Promise2((resolve, reject) => {
        let signal, end, lastArg = streams[streams.length - 1];
        if (lastArg && typeof lastArg == "object" && !isNodeStream(lastArg) && !isIterable(lastArg) && !isWebStream(lastArg)) {
          let options = ArrayPrototypePop(streams);
          signal = options.signal, end = options.end;
        }
        pl(
          streams,
          (err, value) => {
            err ? reject(err) : resolve(value);
          },
          {
            signal,
            end
          }
        );
      });
    }
    module2.exports = {
      finished,
      pipeline
    };
  }
});

// node_modules/readable-stream/lib/stream.js
var require_stream = __commonJS({
  "node_modules/readable-stream/lib/stream.js"(exports2, module2) {
    "use strict";
    var { Buffer: Buffer2 } = require("buffer"), { ObjectDefineProperty, ObjectKeys, ReflectApply } = require_primordials(), {
      promisify: { custom: customPromisify }
    } = require_util(), { streamReturningOperators, promiseReturningOperators } = require_operators(), {
      codes: { ERR_ILLEGAL_CONSTRUCTOR }
    } = require_errors(), compose = require_compose(), { setDefaultHighWaterMark, getDefaultHighWaterMark } = require_state(), { pipeline } = require_pipeline(), { destroyer } = require_destroy(), eos = require_end_of_stream(), promises = require_promises(), utils = require_utils(), Stream = module2.exports = require_legacy().Stream;
    Stream.isDestroyed = utils.isDestroyed;
    Stream.isDisturbed = utils.isDisturbed;
    Stream.isErrored = utils.isErrored;
    Stream.isReadable = utils.isReadable;
    Stream.isWritable = utils.isWritable;
    Stream.Readable = require_readable();
    for (let key of ObjectKeys(streamReturningOperators)) {
      let fn = function(...args) {
        if (new.target)
          throw ERR_ILLEGAL_CONSTRUCTOR();
        return Stream.Readable.from(ReflectApply(op, this, args));
      }, op = streamReturningOperators[key];
      ObjectDefineProperty(fn, "name", {
        __proto__: null,
        value: op.name
      }), ObjectDefineProperty(fn, "length", {
        __proto__: null,
        value: op.length
      }), ObjectDefineProperty(Stream.Readable.prototype, key, {
        __proto__: null,
        value: fn,
        enumerable: !1,
        configurable: !0,
        writable: !0
      });
    }
    for (let key of ObjectKeys(promiseReturningOperators)) {
      let fn = function(...args) {
        if (new.target)
          throw ERR_ILLEGAL_CONSTRUCTOR();
        return ReflectApply(op, this, args);
      }, op = promiseReturningOperators[key];
      ObjectDefineProperty(fn, "name", {
        __proto__: null,
        value: op.name
      }), ObjectDefineProperty(fn, "length", {
        __proto__: null,
        value: op.length
      }), ObjectDefineProperty(Stream.Readable.prototype, key, {
        __proto__: null,
        value: fn,
        enumerable: !1,
        configurable: !0,
        writable: !0
      });
    }
    Stream.Writable = require_writable();
    Stream.Duplex = require_duplex();
    Stream.Transform = require_transform();
    Stream.PassThrough = require_passthrough();
    Stream.pipeline = pipeline;
    var { addAbortSignal } = require_add_abort_signal();
    Stream.addAbortSignal = addAbortSignal;
    Stream.finished = eos;
    Stream.destroy = destroyer;
    Stream.compose = compose;
    Stream.setDefaultHighWaterMark = setDefaultHighWaterMark;
    Stream.getDefaultHighWaterMark = getDefaultHighWaterMark;
    ObjectDefineProperty(Stream, "promises", {
      __proto__: null,
      configurable: !0,
      enumerable: !0,
      get() {
        return promises;
      }
    });
    ObjectDefineProperty(pipeline, customPromisify, {
      __proto__: null,
      enumerable: !0,
      get() {
        return promises.pipeline;
      }
    });
    ObjectDefineProperty(eos, customPromisify, {
      __proto__: null,
      enumerable: !0,
      get() {
        return promises.finished;
      }
    });
    Stream.Stream = Stream;
    Stream._isUint8Array = function(value) {
      return value instanceof Uint8Array;
    };
    Stream._uint8ArrayToBuffer = function(chunk) {
      return Buffer2.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    };
  }
});

// node_modules/readable-stream/lib/ours/index.js
var require_ours = __commonJS({
  "node_modules/readable-stream/lib/ours/index.js"(exports2, module2) {
    "use strict";
    var Stream = require("stream");
    if (Stream && process.env.READABLE_STREAM === "disable") {
      let promises = Stream.promises;
      module2.exports._uint8ArrayToBuffer = Stream._uint8ArrayToBuffer, module2.exports._isUint8Array = Stream._isUint8Array, module2.exports.isDisturbed = Stream.isDisturbed, module2.exports.isErrored = Stream.isErrored, module2.exports.isReadable = Stream.isReadable, module2.exports.Readable = Stream.Readable, module2.exports.Writable = Stream.Writable, module2.exports.Duplex = Stream.Duplex, module2.exports.Transform = Stream.Transform, module2.exports.PassThrough = Stream.PassThrough, module2.exports.addAbortSignal = Stream.addAbortSignal, module2.exports.finished = Stream.finished, module2.exports.destroy = Stream.destroy, module2.exports.pipeline = Stream.pipeline, module2.exports.compose = Stream.compose, Object.defineProperty(Stream, "promises", {
        configurable: !0,
        enumerable: !0,
        get() {
          return promises;
        }
      }), module2.exports.Stream = Stream.Stream;
    } else {
      let CustomStream = require_stream(), promises = require_promises(), originalDestroy = CustomStream.Readable.destroy;
      module2.exports = CustomStream.Readable, module2.exports._uint8ArrayToBuffer = CustomStream._uint8ArrayToBuffer, module2.exports._isUint8Array = CustomStream._isUint8Array, module2.exports.isDisturbed = CustomStream.isDisturbed, module2.exports.isErrored = CustomStream.isErrored, module2.exports.isReadable = CustomStream.isReadable, module2.exports.Readable = CustomStream.Readable, module2.exports.Writable = CustomStream.Writable, module2.exports.Duplex = CustomStream.Duplex, module2.exports.Transform = CustomStream.Transform, module2.exports.PassThrough = CustomStream.PassThrough, module2.exports.addAbortSignal = CustomStream.addAbortSignal, module2.exports.finished = CustomStream.finished, module2.exports.destroy = CustomStream.destroy, module2.exports.destroy = originalDestroy, module2.exports.pipeline = CustomStream.pipeline, module2.exports.compose = CustomStream.compose, Object.defineProperty(CustomStream, "promises", {
        configurable: !0,
        enumerable: !0,
        get() {
          return promises;
        }
      }), module2.exports.Stream = CustomStream.Stream;
    }
    module2.exports.default = module2.exports;
  }
});

// node_modules/inherits/inherits_browser.js
var require_inherits_browser = __commonJS({
  "node_modules/inherits/inherits_browser.js"(exports2, module2) {
    typeof Object.create == "function" ? module2.exports = function(ctor, superCtor) {
      superCtor && (ctor.super_ = superCtor, ctor.prototype = Object.create(superCtor.prototype, {
        constructor: {
          value: ctor,
          enumerable: !1,
          writable: !0,
          configurable: !0
        }
      }));
    } : module2.exports = function(ctor, superCtor) {
      if (superCtor) {
        ctor.super_ = superCtor;
        var TempCtor = function() {
        };
        TempCtor.prototype = superCtor.prototype, ctor.prototype = new TempCtor(), ctor.prototype.constructor = ctor;
      }
    };
  }
});

// node_modules/inherits/inherits.js
var require_inherits = __commonJS({
  "node_modules/inherits/inherits.js"(exports2, module2) {
    try {
      if (util = require("util"), typeof util.inherits != "function") throw "";
      module2.exports = util.inherits;
    } catch {
      module2.exports = require_inherits_browser();
    }
    var util;
  }
});

// node_modules/bl/BufferList.js
var require_BufferList = __commonJS({
  "node_modules/bl/BufferList.js"(exports2, module2) {
    "use strict";
    var { Buffer: Buffer2 } = require("buffer"), symbol = Symbol.for("BufferList");
    function BufferList(buf) {
      if (!(this instanceof BufferList))
        return new BufferList(buf);
      BufferList._init.call(this, buf);
    }
    BufferList._init = function(buf) {
      Object.defineProperty(this, symbol, { value: !0 }), this._bufs = [], this.length = 0, buf && this.append(buf);
    };
    BufferList.prototype._new = function(buf) {
      return new BufferList(buf);
    };
    BufferList.prototype._offset = function(offset) {
      if (offset === 0)
        return [0, 0];
      let tot = 0;
      for (let i = 0; i < this._bufs.length; i++) {
        let _t = tot + this._bufs[i].length;
        if (offset < _t || i === this._bufs.length - 1)
          return [i, offset - tot];
        tot = _t;
      }
    };
    BufferList.prototype._reverseOffset = function(blOffset) {
      let bufferId = blOffset[0], offset = blOffset[1];
      for (let i = 0; i < bufferId; i++)
        offset += this._bufs[i].length;
      return offset;
    };
    BufferList.prototype.getBuffers = function() {
      return this._bufs;
    };
    BufferList.prototype.get = function(index) {
      if (index > this.length || index < 0)
        return;
      let offset = this._offset(index);
      return this._bufs[offset[0]][offset[1]];
    };
    BufferList.prototype.slice = function(start2, end) {
      return typeof start2 == "number" && start2 < 0 && (start2 += this.length), typeof end == "number" && end < 0 && (end += this.length), this.copy(null, 0, start2, end);
    };
    BufferList.prototype.copy = function(dst, dstStart, srcStart, srcEnd) {
      if ((typeof srcStart != "number" || srcStart < 0) && (srcStart = 0), (typeof srcEnd != "number" || srcEnd > this.length) && (srcEnd = this.length), srcStart >= this.length || srcEnd <= 0)
        return dst || Buffer2.alloc(0);
      let copy2 = !!dst, off = this._offset(srcStart), len = srcEnd - srcStart, bytes = len, bufoff = copy2 && dstStart || 0, start2 = off[1];
      if (srcStart === 0 && srcEnd === this.length) {
        if (!copy2)
          return this._bufs.length === 1 ? this._bufs[0] : Buffer2.concat(this._bufs, this.length);
        for (let i = 0; i < this._bufs.length; i++)
          this._bufs[i].copy(dst, bufoff), bufoff += this._bufs[i].length;
        return dst;
      }
      if (bytes <= this._bufs[off[0]].length - start2)
        return copy2 ? this._bufs[off[0]].copy(dst, dstStart, start2, start2 + bytes) : this._bufs[off[0]].slice(start2, start2 + bytes);
      copy2 || (dst = Buffer2.allocUnsafe(len));
      for (let i = off[0]; i < this._bufs.length; i++) {
        let l = this._bufs[i].length - start2;
        if (bytes > l)
          this._bufs[i].copy(dst, bufoff, start2), bufoff += l;
        else {
          this._bufs[i].copy(dst, bufoff, start2, start2 + bytes), bufoff += l;
          break;
        }
        bytes -= l, start2 && (start2 = 0);
      }
      return dst.length > bufoff ? dst.slice(0, bufoff) : dst;
    };
    BufferList.prototype.shallowSlice = function(start2, end) {
      if (start2 = start2 || 0, end = typeof end != "number" ? this.length : end, start2 < 0 && (start2 += this.length), end < 0 && (end += this.length), start2 === end)
        return this._new();
      let startOffset = this._offset(start2), endOffset = this._offset(end), buffers = this._bufs.slice(startOffset[0], endOffset[0] + 1);
      return endOffset[1] === 0 ? buffers.pop() : buffers[buffers.length - 1] = buffers[buffers.length - 1].slice(0, endOffset[1]), startOffset[1] !== 0 && (buffers[0] = buffers[0].slice(startOffset[1])), this._new(buffers);
    };
    BufferList.prototype.toString = function(encoding, start2, end) {
      return this.slice(start2, end).toString(encoding);
    };
    BufferList.prototype.consume = function(bytes) {
      if (bytes = Math.trunc(bytes), Number.isNaN(bytes) || bytes <= 0) return this;
      for (; this._bufs.length; )
        if (bytes >= this._bufs[0].length)
          bytes -= this._bufs[0].length, this.length -= this._bufs[0].length, this._bufs.shift();
        else {
          this._bufs[0] = this._bufs[0].slice(bytes), this.length -= bytes;
          break;
        }
      return this;
    };
    BufferList.prototype.duplicate = function() {
      let copy = this._new();
      for (let i = 0; i < this._bufs.length; i++)
        copy.append(this._bufs[i]);
      return copy;
    };
    BufferList.prototype.append = function(buf) {
      return this._attach(buf, BufferList.prototype._appendBuffer);
    };
    BufferList.prototype.prepend = function(buf) {
      return this._attach(buf, BufferList.prototype._prependBuffer, !0);
    };
    BufferList.prototype._attach = function(buf, attacher, prepend) {
      if (buf == null)
        return this;
      if (buf.buffer)
        attacher.call(this, Buffer2.from(buf.buffer, buf.byteOffset, buf.byteLength));
      else if (Array.isArray(buf)) {
        let [starting, modifier] = prepend ? [buf.length - 1, -1] : [0, 1];
        for (let i = starting; i >= 0 && i < buf.length; i += modifier)
          this._attach(buf[i], attacher, prepend);
      } else if (this._isBufferList(buf)) {
        let [starting, modifier] = prepend ? [buf._bufs.length - 1, -1] : [0, 1];
        for (let i = starting; i >= 0 && i < buf._bufs.length; i += modifier)
          this._attach(buf._bufs[i], attacher, prepend);
      } else
        typeof buf == "number" && (buf = buf.toString()), attacher.call(this, Buffer2.from(buf));
      return this;
    };
    BufferList.prototype._appendBuffer = function(buf) {
      this._bufs.push(buf), this.length += buf.length;
    };
    BufferList.prototype._prependBuffer = function(buf) {
      this._bufs.unshift(buf), this.length += buf.length;
    };
    BufferList.prototype.indexOf = function(search, offset, encoding) {
      if (encoding === void 0 && typeof offset == "string" && (encoding = offset, offset = void 0), typeof search == "function" || Array.isArray(search))
        throw new TypeError('The "value" argument must be one of type string, Buffer, BufferList, or Uint8Array.');
      if (typeof search == "number" ? search = Buffer2.from([search]) : typeof search == "string" ? search = Buffer2.from(search, encoding) : this._isBufferList(search) ? search = search.slice() : Array.isArray(search.buffer) ? search = Buffer2.from(search.buffer, search.byteOffset, search.byteLength) : Buffer2.isBuffer(search) || (search = Buffer2.from(search)), offset = Number(offset || 0), isNaN(offset) && (offset = 0), offset < 0 && (offset = this.length + offset), offset < 0 && (offset = 0), search.length === 0)
        return offset > this.length ? this.length : offset;
      let blOffset = this._offset(offset), blIndex = blOffset[0], buffOffset = blOffset[1];
      for (; blIndex < this._bufs.length; blIndex++) {
        let buff = this._bufs[blIndex];
        for (; buffOffset < buff.length; )
          if (buff.length - buffOffset >= search.length) {
            let nativeSearchResult = buff.indexOf(search, buffOffset);
            if (nativeSearchResult !== -1)
              return this._reverseOffset([blIndex, nativeSearchResult]);
            buffOffset = buff.length - search.length + 1;
          } else {
            let revOffset = this._reverseOffset([blIndex, buffOffset]);
            if (this._match(revOffset, search))
              return revOffset;
            buffOffset++;
          }
        buffOffset = 0;
      }
      return -1;
    };
    BufferList.prototype._match = function(offset, search) {
      if (this.length - offset < search.length)
        return !1;
      for (let searchOffset = 0; searchOffset < search.length; searchOffset++)
        if (this.get(offset + searchOffset) !== search[searchOffset])
          return !1;
      return !0;
    };
    (function() {
      let methods = {
        readDoubleBE: 8,
        readDoubleLE: 8,
        readFloatBE: 4,
        readFloatLE: 4,
        readBigInt64BE: 8,
        readBigInt64LE: 8,
        readBigUInt64BE: 8,
        readBigUInt64LE: 8,
        readInt32BE: 4,
        readInt32LE: 4,
        readUInt32BE: 4,
        readUInt32LE: 4,
        readInt16BE: 2,
        readInt16LE: 2,
        readUInt16BE: 2,
        readUInt16LE: 2,
        readInt8: 1,
        readUInt8: 1,
        readIntBE: null,
        readIntLE: null,
        readUIntBE: null,
        readUIntLE: null
      };
      for (let m in methods)
        (function(m2) {
          methods[m2] === null ? BufferList.prototype[m2] = function(offset, byteLength) {
            return this.slice(offset, offset + byteLength)[m2](0, byteLength);
          } : BufferList.prototype[m2] = function(offset = 0) {
            return this.slice(offset, offset + methods[m2])[m2](0);
          };
        })(m);
    })();
    BufferList.prototype._isBufferList = function(b) {
      return b instanceof BufferList || BufferList.isBufferList(b);
    };
    BufferList.isBufferList = function(b) {
      return b != null && b[symbol];
    };
    module2.exports = BufferList;
  }
});

// node_modules/bl/bl.js
var require_bl = __commonJS({
  "node_modules/bl/bl.js"(exports2, module2) {
    "use strict";
    var DuplexStream = require_ours().Duplex, inherits = require_inherits(), BufferList = require_BufferList();
    function BufferListStream(callback) {
      if (!(this instanceof BufferListStream))
        return new BufferListStream(callback);
      if (typeof callback == "function") {
        this._callback = callback;
        let piper = function(err) {
          this._callback && (this._callback(err), this._callback = null);
        }.bind(this);
        this.on("pipe", function(src) {
          src.on("error", piper);
        }), this.on("unpipe", function(src) {
          src.removeListener("error", piper);
        }), callback = null;
      }
      BufferList._init.call(this, callback), DuplexStream.call(this);
    }
    inherits(BufferListStream, DuplexStream);
    Object.assign(BufferListStream.prototype, BufferList.prototype);
    BufferListStream.prototype._new = function(callback) {
      return new BufferListStream(callback);
    };
    BufferListStream.prototype._write = function(buf, encoding, callback) {
      this._appendBuffer(buf), typeof callback == "function" && callback();
    };
    BufferListStream.prototype._read = function(size) {
      if (!this.length)
        return this.push(null);
      size = Math.min(size, this.length), this.push(this.slice(0, size)), this.consume(size);
    };
    BufferListStream.prototype.end = function(chunk) {
      DuplexStream.prototype.end.call(this, chunk), this._callback && (this._callback(null, this.slice()), this._callback = null);
    };
    BufferListStream.prototype._destroy = function(err, cb) {
      this._bufs.length = 0, this.length = 0, cb(err);
    };
    BufferListStream.prototype._isBufferList = function(b) {
      return b instanceof BufferListStream || b instanceof BufferList || BufferListStream.isBufferList(b);
    };
    BufferListStream.isBufferList = BufferList.isBufferList;
    module2.exports = BufferListStream;
    module2.exports.BufferListStream = BufferListStream;
    module2.exports.BufferList = BufferList;
  }
});

// node_modules/mqtt-packet/packet.js
var require_packet2 = __commonJS({
  "node_modules/mqtt-packet/packet.js"(exports2, module2) {
    var Packet = class {
      constructor() {
        this.cmd = null, this.retain = !1, this.qos = 0, this.dup = !1, this.length = -1, this.topic = null, this.payload = null;
      }
    };
    module2.exports = Packet;
  }
});

// node_modules/mqtt-packet/constants.js
var require_constants = __commonJS({
  "node_modules/mqtt-packet/constants.js"(exports2, module2) {
    var protocol = module2.exports, { Buffer: Buffer2 } = require("buffer");
    protocol.types = {
      0: "reserved",
      1: "connect",
      2: "connack",
      3: "publish",
      4: "puback",
      5: "pubrec",
      6: "pubrel",
      7: "pubcomp",
      8: "subscribe",
      9: "suback",
      10: "unsubscribe",
      11: "unsuback",
      12: "pingreq",
      13: "pingresp",
      14: "disconnect",
      15: "auth"
    };
    protocol.requiredHeaderFlags = {
      1: 0,
      // 'connect'
      2: 0,
      // 'connack'
      4: 0,
      // 'puback'
      5: 0,
      // 'pubrec'
      6: 2,
      // 'pubrel'
      7: 0,
      // 'pubcomp'
      8: 2,
      // 'subscribe'
      9: 0,
      // 'suback'
      10: 2,
      // 'unsubscribe'
      11: 0,
      // 'unsuback'
      12: 0,
      // 'pingreq'
      13: 0,
      // 'pingresp'
      14: 0,
      // 'disconnect'
      15: 0
      // 'auth'
    };
    protocol.requiredHeaderFlagsErrors = {};
    for (let k in protocol.requiredHeaderFlags) {
      let v = protocol.requiredHeaderFlags[k];
      protocol.requiredHeaderFlagsErrors[k] = "Invalid header flag bits, must be 0x" + v.toString(16) + " for " + protocol.types[k] + " packet";
    }
    protocol.codes = {};
    for (let k in protocol.types) {
      let v = protocol.types[k];
      protocol.codes[v] = k;
    }
    protocol.CMD_SHIFT = 4;
    protocol.CMD_MASK = 240;
    protocol.DUP_MASK = 8;
    protocol.QOS_MASK = 3;
    protocol.QOS_SHIFT = 1;
    protocol.RETAIN_MASK = 1;
    protocol.VARBYTEINT_MASK = 127;
    protocol.VARBYTEINT_FIN_MASK = 128;
    protocol.VARBYTEINT_MAX = 268435455;
    protocol.SESSIONPRESENT_MASK = 1;
    protocol.SESSIONPRESENT_HEADER = Buffer2.from([protocol.SESSIONPRESENT_MASK]);
    protocol.CONNACK_HEADER = Buffer2.from([protocol.codes.connack << protocol.CMD_SHIFT]);
    protocol.USERNAME_MASK = 128;
    protocol.PASSWORD_MASK = 64;
    protocol.WILL_RETAIN_MASK = 32;
    protocol.WILL_QOS_MASK = 24;
    protocol.WILL_QOS_SHIFT = 3;
    protocol.WILL_FLAG_MASK = 4;
    protocol.CLEAN_SESSION_MASK = 2;
    protocol.CONNECT_HEADER = Buffer2.from([protocol.codes.connect << protocol.CMD_SHIFT]);
    protocol.properties = {
      sessionExpiryInterval: 17,
      willDelayInterval: 24,
      receiveMaximum: 33,
      maximumPacketSize: 39,
      topicAliasMaximum: 34,
      requestResponseInformation: 25,
      requestProblemInformation: 23,
      userProperties: 38,
      authenticationMethod: 21,
      authenticationData: 22,
      payloadFormatIndicator: 1,
      messageExpiryInterval: 2,
      contentType: 3,
      responseTopic: 8,
      correlationData: 9,
      maximumQoS: 36,
      retainAvailable: 37,
      assignedClientIdentifier: 18,
      reasonString: 31,
      wildcardSubscriptionAvailable: 40,
      subscriptionIdentifiersAvailable: 41,
      sharedSubscriptionAvailable: 42,
      serverKeepAlive: 19,
      responseInformation: 26,
      serverReference: 28,
      topicAlias: 35,
      subscriptionIdentifier: 11
    };
    protocol.propertiesCodes = {};
    for (let prop in protocol.properties) {
      let id = protocol.properties[prop];
      protocol.propertiesCodes[id] = prop;
    }
    protocol.propertiesTypes = {
      sessionExpiryInterval: "int32",
      willDelayInterval: "int32",
      receiveMaximum: "int16",
      maximumPacketSize: "int32",
      topicAliasMaximum: "int16",
      requestResponseInformation: "byte",
      requestProblemInformation: "byte",
      userProperties: "pair",
      authenticationMethod: "string",
      authenticationData: "binary",
      payloadFormatIndicator: "byte",
      messageExpiryInterval: "int32",
      contentType: "string",
      responseTopic: "string",
      correlationData: "binary",
      maximumQoS: "int8",
      retainAvailable: "byte",
      assignedClientIdentifier: "string",
      reasonString: "string",
      wildcardSubscriptionAvailable: "byte",
      subscriptionIdentifiersAvailable: "byte",
      sharedSubscriptionAvailable: "byte",
      serverKeepAlive: "int16",
      responseInformation: "string",
      serverReference: "string",
      topicAlias: "int16",
      subscriptionIdentifier: "var"
    };
    function genHeader(type) {
      return [0, 1, 2].map((qos) => [0, 1].map((dup) => [0, 1].map((retain) => {
        let buf = Buffer2.alloc(1);
        return buf.writeUInt8(
          protocol.codes[type] << protocol.CMD_SHIFT | (dup ? protocol.DUP_MASK : 0) | qos << protocol.QOS_SHIFT | retain,
          0,
          !0
        ), buf;
      })));
    }
    protocol.PUBLISH_HEADER = genHeader("publish");
    protocol.SUBSCRIBE_HEADER = genHeader("subscribe");
    protocol.SUBSCRIBE_OPTIONS_QOS_MASK = 3;
    protocol.SUBSCRIBE_OPTIONS_NL_MASK = 1;
    protocol.SUBSCRIBE_OPTIONS_NL_SHIFT = 2;
    protocol.SUBSCRIBE_OPTIONS_RAP_MASK = 1;
    protocol.SUBSCRIBE_OPTIONS_RAP_SHIFT = 3;
    protocol.SUBSCRIBE_OPTIONS_RH_MASK = 3;
    protocol.SUBSCRIBE_OPTIONS_RH_SHIFT = 4;
    protocol.SUBSCRIBE_OPTIONS_RH = [0, 16, 32];
    protocol.SUBSCRIBE_OPTIONS_NL = 4;
    protocol.SUBSCRIBE_OPTIONS_RAP = 8;
    protocol.SUBSCRIBE_OPTIONS_QOS = [0, 1, 2];
    protocol.UNSUBSCRIBE_HEADER = genHeader("unsubscribe");
    protocol.ACKS = {
      unsuback: genHeader("unsuback"),
      puback: genHeader("puback"),
      pubcomp: genHeader("pubcomp"),
      pubrel: genHeader("pubrel"),
      pubrec: genHeader("pubrec")
    };
    protocol.SUBACK_HEADER = Buffer2.from([protocol.codes.suback << protocol.CMD_SHIFT]);
    protocol.VERSION3 = Buffer2.from([3]);
    protocol.VERSION4 = Buffer2.from([4]);
    protocol.VERSION5 = Buffer2.from([5]);
    protocol.VERSION131 = Buffer2.from([131]);
    protocol.VERSION132 = Buffer2.from([132]);
    protocol.QOS = [0, 1, 2].map((qos) => Buffer2.from([qos]));
    protocol.EMPTY = {
      pingreq: Buffer2.from([protocol.codes.pingreq << 4, 0]),
      pingresp: Buffer2.from([protocol.codes.pingresp << 4, 0]),
      disconnect: Buffer2.from([protocol.codes.disconnect << 4, 0])
    };
    protocol.MQTT5_PUBACK_PUBREC_CODES = {
      0: "Success",
      16: "No matching subscribers",
      128: "Unspecified error",
      131: "Implementation specific error",
      135: "Not authorized",
      144: "Topic Name invalid",
      145: "Packet identifier in use",
      151: "Quota exceeded",
      153: "Payload format invalid"
    };
    protocol.MQTT5_PUBREL_PUBCOMP_CODES = {
      0: "Success",
      146: "Packet Identifier not found"
    };
    protocol.MQTT5_SUBACK_CODES = {
      0: "Granted QoS 0",
      1: "Granted QoS 1",
      2: "Granted QoS 2",
      128: "Unspecified error",
      131: "Implementation specific error",
      135: "Not authorized",
      143: "Topic Filter invalid",
      145: "Packet Identifier in use",
      151: "Quota exceeded",
      158: "Shared Subscriptions not supported",
      161: "Subscription Identifiers not supported",
      162: "Wildcard Subscriptions not supported"
    };
    protocol.MQTT5_UNSUBACK_CODES = {
      0: "Success",
      17: "No subscription existed",
      128: "Unspecified error",
      131: "Implementation specific error",
      135: "Not authorized",
      143: "Topic Filter invalid",
      145: "Packet Identifier in use"
    };
    protocol.MQTT5_DISCONNECT_CODES = {
      0: "Normal disconnection",
      4: "Disconnect with Will Message",
      128: "Unspecified error",
      129: "Malformed Packet",
      130: "Protocol Error",
      131: "Implementation specific error",
      135: "Not authorized",
      137: "Server busy",
      139: "Server shutting down",
      141: "Keep Alive timeout",
      142: "Session taken over",
      143: "Topic Filter invalid",
      144: "Topic Name invalid",
      147: "Receive Maximum exceeded",
      148: "Topic Alias invalid",
      149: "Packet too large",
      150: "Message rate too high",
      151: "Quota exceeded",
      152: "Administrative action",
      153: "Payload format invalid",
      154: "Retain not supported",
      155: "QoS not supported",
      156: "Use another server",
      157: "Server moved",
      158: "Shared Subscriptions not supported",
      159: "Connection rate exceeded",
      160: "Maximum connect time",
      161: "Subscription Identifiers not supported",
      162: "Wildcard Subscriptions not supported"
    };
    protocol.MQTT5_AUTH_CODES = {
      0: "Success",
      24: "Continue authentication",
      25: "Re-authenticate"
    };
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports2, module2) {
    var s = 1e3, m = s * 60, h = m * 60, d = h * 24, w = d * 7, y = d * 365.25;
    module2.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0)
        return parse3(val);
      if (type === "number" && isFinite(val))
        return options.long ? fmtLong(val) : fmtShort(val);
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse3(str) {
      if (str = String(str), !(str.length > 100)) {
        var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
          str
        );
        if (match) {
          var n = parseFloat(match[1]), type = (match[2] || "ms").toLowerCase();
          switch (type) {
            case "years":
            case "year":
            case "yrs":
            case "yr":
            case "y":
              return n * y;
            case "weeks":
            case "week":
            case "w":
              return n * w;
            case "days":
            case "day":
            case "d":
              return n * d;
            case "hours":
            case "hour":
            case "hrs":
            case "hr":
            case "h":
              return n * h;
            case "minutes":
            case "minute":
            case "mins":
            case "min":
            case "m":
              return n * m;
            case "seconds":
            case "second":
            case "secs":
            case "sec":
            case "s":
              return n * s;
            case "milliseconds":
            case "millisecond":
            case "msecs":
            case "msec":
            case "ms":
              return n;
            default:
              return;
          }
        }
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      return msAbs >= d ? Math.round(ms / d) + "d" : msAbs >= h ? Math.round(ms / h) + "h" : msAbs >= m ? Math.round(ms / m) + "m" : msAbs >= s ? Math.round(ms / s) + "s" : ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      return msAbs >= d ? plural(ms, msAbs, d, "day") : msAbs >= h ? plural(ms, msAbs, h, "hour") : msAbs >= m ? plural(ms, msAbs, m, "minute") : msAbs >= s ? plural(ms, msAbs, s, "second") : ms + " ms";
    }
    function plural(ms, msAbs, n, name) {
      var isPlural = msAbs >= n * 1.5;
      return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports2, module2) {
    function setup(env) {
      createDebug.debug = createDebug, createDebug.default = createDebug, createDebug.coerce = coerce, createDebug.disable = disable, createDebug.enable = enable, createDebug.enabled = enabled, createDebug.humanize = require_ms(), createDebug.destroy = destroy, Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      }), createDebug.names = [], createDebug.skips = [], createDebug.formatters = {};
      function selectColor(namespace) {
        let hash = 0;
        for (let i = 0; i < namespace.length; i++)
          hash = (hash << 5) - hash + namespace.charCodeAt(i), hash |= 0;
        return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime, enableOverride = null, namespacesCache, enabledCache;
        function debug(...args) {
          if (!debug.enabled)
            return;
          let self = debug, curr = Number(/* @__PURE__ */ new Date()), ms = curr - (prevTime || curr);
          self.diff = ms, self.prev = prevTime, self.curr = curr, prevTime = curr, args[0] = createDebug.coerce(args[0]), typeof args[0] != "string" && args.unshift("%O");
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%")
              return "%";
            index++;
            let formatter = createDebug.formatters[format];
            if (typeof formatter == "function") {
              let val = args[index];
              match = formatter.call(self, val), args.splice(index, 1), index--;
            }
            return match;
          }), createDebug.formatArgs.call(self, args), (self.log || createDebug.log).apply(self, args);
        }
        return debug.namespace = namespace, debug.useColors = createDebug.useColors(), debug.color = createDebug.selectColor(namespace), debug.extend = extend, debug.destroy = createDebug.destroy, Object.defineProperty(debug, "enabled", {
          enumerable: !0,
          configurable: !1,
          get: () => enableOverride !== null ? enableOverride : (namespacesCache !== createDebug.namespaces && (namespacesCache = createDebug.namespaces, enabledCache = createDebug.enabled(namespace)), enabledCache),
          set: (v) => {
            enableOverride = v;
          }
        }), typeof createDebug.init == "function" && createDebug.init(debug), debug;
      }
      function extend(namespace, delimiter) {
        let newDebug = createDebug(this.namespace + (typeof delimiter > "u" ? ":" : delimiter) + namespace);
        return newDebug.log = this.log, newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces), createDebug.namespaces = namespaces, createDebug.names = [], createDebug.skips = [];
        let split = (typeof namespaces == "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (let ns of split)
          ns[0] === "-" ? createDebug.skips.push(ns.slice(1)) : createDebug.names.push(ns);
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0, templateIndex = 0, starIndex = -1, matchIndex = 0;
        for (; searchIndex < search.length; )
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*"))
            template[templateIndex] === "*" ? (starIndex = templateIndex, matchIndex = searchIndex, templateIndex++) : (searchIndex++, templateIndex++);
          else if (starIndex !== -1)
            templateIndex = starIndex + 1, matchIndex++, searchIndex = matchIndex;
          else
            return !1;
        for (; templateIndex < template.length && template[templateIndex] === "*"; )
          templateIndex++;
        return templateIndex === template.length;
      }
      function disable() {
        let namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        return createDebug.enable(""), namespaces;
      }
      function enabled(name) {
        for (let skip of createDebug.skips)
          if (matchesTemplate(name, skip))
            return !1;
        for (let ns of createDebug.names)
          if (matchesTemplate(name, ns))
            return !0;
        return !1;
      }
      function coerce(val) {
        return val instanceof Error ? val.stack || val.message : val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      return createDebug.enable(createDebug.load()), createDebug;
    }
    module2.exports = setup;
  }
});

// node_modules/debug/src/browser.js
var require_browser = __commonJS({
  "node_modules/debug/src/browser.js"(exports2, module2) {
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.storage = localstorage();
    exports2.destroy = /* @__PURE__ */ (() => {
      let warned = !1;
      return () => {
        warned || (warned = !0, console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."));
      };
    })();
    exports2.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function useColors() {
      if (typeof window < "u" && window.process && (window.process.type === "renderer" || window.process.__nwjs))
        return !0;
      if (typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/))
        return !1;
      let m;
      return typeof document < "u" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window < "u" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator < "u" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      if (args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module2.exports.humanize(this.diff), !this.useColors)
        return;
      let c = "color: " + this.color;
      args.splice(1, 0, c, "color: inherit");
      let index = 0, lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        match !== "%%" && (index++, match === "%c" && (lastC = index));
      }), args.splice(lastC, 0, c);
    }
    exports2.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        namespaces ? exports2.storage.setItem("debug", namespaces) : exports2.storage.removeItem("debug");
      } catch {
      }
    }
    function load() {
      let r;
      try {
        r = exports2.storage.getItem("debug") || exports2.storage.getItem("DEBUG");
      } catch {
      }
      return !r && typeof process < "u" && "env" in process && (r = process.env.DEBUG), r;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch {
      }
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.j = function(v) {
      try {
        return JSON.stringify(v);
      } catch (error) {
        return "[UnexpectedJSONParseError]: " + error.message;
      }
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports2, module2) {
    var tty = require("tty"), util = require("util");
    exports2.init = init;
    exports2.log = log;
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.destroy = util.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports2.colors = [6, 2, 3, 4, 5, 1];
    try {
      let supportsColor = require("supports-color");
      supportsColor && (supportsColor.stderr || supportsColor).level >= 2 && (exports2.colors = [
        20,
        21,
        26,
        27,
        32,
        33,
        38,
        39,
        40,
        41,
        42,
        43,
        44,
        45,
        56,
        57,
        62,
        63,
        68,
        69,
        74,
        75,
        76,
        77,
        78,
        79,
        80,
        81,
        92,
        93,
        98,
        99,
        112,
        113,
        128,
        129,
        134,
        135,
        148,
        149,
        160,
        161,
        162,
        163,
        164,
        165,
        166,
        167,
        168,
        169,
        170,
        171,
        172,
        173,
        178,
        179,
        184,
        185,
        196,
        197,
        198,
        199,
        200,
        201,
        202,
        203,
        204,
        205,
        206,
        207,
        208,
        209,
        214,
        215,
        220,
        221
      ]);
    } catch {
    }
    exports2.inspectOpts = Object.keys(process.env).filter((key) => /^debug_/i.test(key)).reduce((obj, key) => {
      let prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => k.toUpperCase()), val = process.env[key];
      return /^(yes|on|true|enabled)$/i.test(val) ? val = !0 : /^(no|off|false|disabled)$/i.test(val) ? val = !1 : val === "null" ? val = null : val = Number(val), obj[prop] = val, obj;
    }, {});
    function useColors() {
      return "colors" in exports2.inspectOpts ? !!exports2.inspectOpts.colors : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      let { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        let c = this.color, colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c), prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split(`
`).join(`
` + prefix), args.push(colorCode + "m+" + module2.exports.humanize(this.diff) + "\x1B[0m");
      } else
        args[0] = getDate() + name + " " + args[0];
    }
    function getDate() {
      return exports2.inspectOpts.hideDate ? "" : (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports2.inspectOpts, ...args) + `
`);
    }
    function save(namespaces) {
      namespaces ? process.env.DEBUG = namespaces : delete process.env.DEBUG;
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug) {
      debug.inspectOpts = {};
      let keys = Object.keys(exports2.inspectOpts);
      for (let i = 0; i < keys.length; i++)
        debug.inspectOpts[keys[i]] = exports2.inspectOpts[keys[i]];
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.o = function(v) {
      return this.inspectOpts.colors = this.useColors, util.inspect(v, this.inspectOpts).split(`
`).map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      return this.inspectOpts.colors = this.useColors, util.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports2, module2) {
    typeof process > "u" || process.type === "renderer" || process.browser === !0 || process.__nwjs ? module2.exports = require_browser() : module2.exports = require_node();
  }
});

// node_modules/mqtt-packet/parser.js
var require_parser = __commonJS({
  "node_modules/mqtt-packet/parser.js"(exports2, module2) {
    var bl = require_bl(), { EventEmitter } = require("events"), Packet = require_packet2(), constants = require_constants(), debug = require_src()("mqtt-packet:parser"), Parser = class _Parser extends EventEmitter {
      constructor() {
        super(), this.parser = this.constructor.parser;
      }
      static parser(opt) {
        return this instanceof _Parser ? (this.settings = opt || {}, this._states = [
          "_parseHeader",
          "_parseLength",
          "_parsePayload",
          "_newPacket"
        ], this._resetState(), this) : new _Parser().parser(opt);
      }
      _resetState() {
        debug("_resetState: resetting packet, error, _list, and _stateCounter"), this.packet = new Packet(), this.error = null, this._list = bl(), this._stateCounter = 0;
      }
      parse(buf) {
        for (this.error && this._resetState(), this._list.append(buf), debug("parse: current state: %s", this._states[this._stateCounter]); (this.packet.length !== -1 || this._list.length > 0) && this[this._states[this._stateCounter]]() && !this.error; )
          this._stateCounter++, debug("parse: state complete. _stateCounter is now: %d", this._stateCounter), debug("parse: packet.length: %d, buffer list length: %d", this.packet.length, this._list.length), this._stateCounter >= this._states.length && (this._stateCounter = 0);
        return debug("parse: exited while loop. packet: %d, buffer list length: %d", this.packet.length, this._list.length), this._list.length;
      }
      _parseHeader() {
        let zero = this._list.readUInt8(0), cmdIndex = zero >> constants.CMD_SHIFT;
        this.packet.cmd = constants.types[cmdIndex];
        let headerFlags = zero & 15, requiredHeaderFlags = constants.requiredHeaderFlags[cmdIndex];
        return requiredHeaderFlags != null && headerFlags !== requiredHeaderFlags ? this._emitError(new Error(constants.requiredHeaderFlagsErrors[cmdIndex])) : (this.packet.retain = (zero & constants.RETAIN_MASK) !== 0, this.packet.qos = zero >> constants.QOS_SHIFT & constants.QOS_MASK, this.packet.qos > 2 ? this._emitError(new Error("Packet must not have both QoS bits set to 1")) : (this.packet.dup = (zero & constants.DUP_MASK) !== 0, debug("_parseHeader: packet: %o", this.packet), this._list.consume(1), !0));
      }
      _parseLength() {
        let result = this._parseVarByteNum(!0);
        return result && (this.packet.length = result.value, this._list.consume(result.bytes)), debug("_parseLength %d", result.value), !!result;
      }
      _parsePayload() {
        debug("_parsePayload: payload %O", this._list);
        let result = !1;
        if (this.packet.length === 0 || this._list.length >= this.packet.length) {
          switch (this._pos = 0, this.packet.cmd) {
            case "connect":
              this._parseConnect();
              break;
            case "connack":
              this._parseConnack();
              break;
            case "publish":
              this._parsePublish();
              break;
            case "puback":
            case "pubrec":
            case "pubrel":
            case "pubcomp":
              this._parseConfirmation();
              break;
            case "subscribe":
              this._parseSubscribe();
              break;
            case "suback":
              this._parseSuback();
              break;
            case "unsubscribe":
              this._parseUnsubscribe();
              break;
            case "unsuback":
              this._parseUnsuback();
              break;
            case "pingreq":
            case "pingresp":
              break;
            case "disconnect":
              this._parseDisconnect();
              break;
            case "auth":
              this._parseAuth();
              break;
            default:
              this._emitError(new Error("Not supported"));
          }
          result = !0;
        }
        return debug("_parsePayload complete result: %s", result), result;
      }
      _parseConnect() {
        debug("_parseConnect");
        let topic, payload, password, username, flags = {}, packet = this.packet, protocolId = this._parseString();
        if (protocolId === null) return this._emitError(new Error("Cannot parse protocolId"));
        if (protocolId !== "MQTT" && protocolId !== "MQIsdp")
          return this._emitError(new Error("Invalid protocolId"));
        if (packet.protocolId = protocolId, this._pos >= this._list.length) return this._emitError(new Error("Packet too short"));
        if (packet.protocolVersion = this._list.readUInt8(this._pos), packet.protocolVersion >= 128 && (packet.bridgeMode = !0, packet.protocolVersion = packet.protocolVersion - 128), packet.protocolVersion !== 3 && packet.protocolVersion !== 4 && packet.protocolVersion !== 5)
          return this._emitError(new Error("Invalid protocol version"));
        if (this._pos++, this._pos >= this._list.length)
          return this._emitError(new Error("Packet too short"));
        if (this._list.readUInt8(this._pos) & 1)
          return this._emitError(new Error("Connect flag bit 0 must be 0, but got 1"));
        flags.username = this._list.readUInt8(this._pos) & constants.USERNAME_MASK, flags.password = this._list.readUInt8(this._pos) & constants.PASSWORD_MASK, flags.will = this._list.readUInt8(this._pos) & constants.WILL_FLAG_MASK;
        let willRetain = !!(this._list.readUInt8(this._pos) & constants.WILL_RETAIN_MASK), willQos = (this._list.readUInt8(this._pos) & constants.WILL_QOS_MASK) >> constants.WILL_QOS_SHIFT;
        if (flags.will)
          packet.will = {}, packet.will.retain = willRetain, packet.will.qos = willQos;
        else {
          if (willRetain)
            return this._emitError(new Error("Will Retain Flag must be set to zero when Will Flag is set to 0"));
          if (willQos)
            return this._emitError(new Error("Will QoS must be set to zero when Will Flag is set to 0"));
        }
        if (packet.clean = (this._list.readUInt8(this._pos) & constants.CLEAN_SESSION_MASK) !== 0, this._pos++, packet.keepalive = this._parseNum(), packet.keepalive === -1) return this._emitError(new Error("Packet too short"));
        if (packet.protocolVersion === 5) {
          let properties = this._parseProperties();
          Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
        }
        let clientId = this._parseString();
        if (clientId === null) return this._emitError(new Error("Packet too short"));
        if (packet.clientId = clientId, debug("_parseConnect: packet.clientId: %s", packet.clientId), flags.will) {
          if (packet.protocolVersion === 5) {
            let willProperties = this._parseProperties();
            Object.getOwnPropertyNames(willProperties).length && (packet.will.properties = willProperties);
          }
          if (topic = this._parseString(), topic === null) return this._emitError(new Error("Cannot parse will topic"));
          if (packet.will.topic = topic, debug("_parseConnect: packet.will.topic: %s", packet.will.topic), payload = this._parseBuffer(), payload === null) return this._emitError(new Error("Cannot parse will payload"));
          packet.will.payload = payload, debug("_parseConnect: packet.will.paylaod: %s", packet.will.payload);
        }
        if (flags.username) {
          if (username = this._parseString(), username === null) return this._emitError(new Error("Cannot parse username"));
          packet.username = username, debug("_parseConnect: packet.username: %s", packet.username);
        }
        if (flags.password) {
          if (password = this._parseBuffer(), password === null) return this._emitError(new Error("Cannot parse password"));
          packet.password = password;
        }
        return this.settings = packet, debug("_parseConnect: complete"), packet;
      }
      _parseConnack() {
        debug("_parseConnack");
        let packet = this.packet;
        if (this._list.length < 1) return null;
        let flags = this._list.readUInt8(this._pos++);
        if (flags > 1)
          return this._emitError(new Error("Invalid connack flags, bits 7-1 must be set to 0"));
        if (packet.sessionPresent = !!(flags & constants.SESSIONPRESENT_MASK), this.settings.protocolVersion === 5)
          this._list.length >= 2 ? packet.reasonCode = this._list.readUInt8(this._pos++) : packet.reasonCode = 0;
        else {
          if (this._list.length < 2) return null;
          packet.returnCode = this._list.readUInt8(this._pos++);
        }
        if (packet.returnCode === -1 || packet.reasonCode === -1) return this._emitError(new Error("Cannot parse return code"));
        if (this.settings.protocolVersion === 5) {
          let properties = this._parseProperties();
          Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
        }
        debug("_parseConnack: complete");
      }
      _parsePublish() {
        debug("_parsePublish");
        let packet = this.packet;
        if (packet.topic = this._parseString(), packet.topic === null) return this._emitError(new Error("Cannot parse topic"));
        if (!(packet.qos > 0 && !this._parseMessageId())) {
          if (this.settings.protocolVersion === 5) {
            let properties = this._parseProperties();
            Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
          }
          packet.payload = this._list.slice(this._pos, packet.length), debug("_parsePublish: payload from buffer list: %o", packet.payload);
        }
      }
      _parseSubscribe() {
        debug("_parseSubscribe");
        let packet = this.packet, topic, options, qos, rh, rap, nl, subscription;
        if (packet.subscriptions = [], !!this._parseMessageId()) {
          if (this.settings.protocolVersion === 5) {
            let properties = this._parseProperties();
            Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
          }
          if (packet.length <= 0)
            return this._emitError(new Error("Malformed subscribe, no payload specified"));
          for (; this._pos < packet.length; ) {
            if (topic = this._parseString(), topic === null) return this._emitError(new Error("Cannot parse topic"));
            if (this._pos >= packet.length) return this._emitError(new Error("Malformed Subscribe Payload"));
            if (options = this._parseByte(), this.settings.protocolVersion === 5) {
              if (options & 192)
                return this._emitError(new Error("Invalid subscribe topic flag bits, bits 7-6 must be 0"));
            } else if (options & 252)
              return this._emitError(new Error("Invalid subscribe topic flag bits, bits 7-2 must be 0"));
            if (qos = options & constants.SUBSCRIBE_OPTIONS_QOS_MASK, qos > 2)
              return this._emitError(new Error("Invalid subscribe QoS, must be <= 2"));
            if (nl = (options >> constants.SUBSCRIBE_OPTIONS_NL_SHIFT & constants.SUBSCRIBE_OPTIONS_NL_MASK) !== 0, rap = (options >> constants.SUBSCRIBE_OPTIONS_RAP_SHIFT & constants.SUBSCRIBE_OPTIONS_RAP_MASK) !== 0, rh = options >> constants.SUBSCRIBE_OPTIONS_RH_SHIFT & constants.SUBSCRIBE_OPTIONS_RH_MASK, rh > 2)
              return this._emitError(new Error("Invalid retain handling, must be <= 2"));
            subscription = { topic, qos }, this.settings.protocolVersion === 5 ? (subscription.nl = nl, subscription.rap = rap, subscription.rh = rh) : this.settings.bridgeMode && (subscription.rh = 0, subscription.rap = !0, subscription.nl = !0), debug("_parseSubscribe: push subscription `%s` to subscription", subscription), packet.subscriptions.push(subscription);
          }
        }
      }
      _parseSuback() {
        debug("_parseSuback");
        let packet = this.packet;
        if (this.packet.granted = [], !!this._parseMessageId()) {
          if (this.settings.protocolVersion === 5) {
            let properties = this._parseProperties();
            Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
          }
          if (packet.length <= 0)
            return this._emitError(new Error("Malformed suback, no payload specified"));
          for (; this._pos < this.packet.length; ) {
            let code = this._list.readUInt8(this._pos++);
            if (this.settings.protocolVersion === 5) {
              if (!constants.MQTT5_SUBACK_CODES[code])
                return this._emitError(new Error("Invalid suback code"));
            } else if (code > 2 && code !== 128)
              return this._emitError(new Error("Invalid suback QoS, must be 0, 1, 2 or 128"));
            this.packet.granted.push(code);
          }
        }
      }
      _parseUnsubscribe() {
        debug("_parseUnsubscribe");
        let packet = this.packet;
        if (packet.unsubscriptions = [], !!this._parseMessageId()) {
          if (this.settings.protocolVersion === 5) {
            let properties = this._parseProperties();
            Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
          }
          if (packet.length <= 0)
            return this._emitError(new Error("Malformed unsubscribe, no payload specified"));
          for (; this._pos < packet.length; ) {
            let topic = this._parseString();
            if (topic === null) return this._emitError(new Error("Cannot parse topic"));
            debug("_parseUnsubscribe: push topic `%s` to unsubscriptions", topic), packet.unsubscriptions.push(topic);
          }
        }
      }
      _parseUnsuback() {
        debug("_parseUnsuback");
        let packet = this.packet;
        if (!this._parseMessageId()) return this._emitError(new Error("Cannot parse messageId"));
        if ((this.settings.protocolVersion === 3 || this.settings.protocolVersion === 4) && packet.length !== 2)
          return this._emitError(new Error("Malformed unsuback, payload length must be 2"));
        if (packet.length <= 0)
          return this._emitError(new Error("Malformed unsuback, no payload specified"));
        if (this.settings.protocolVersion === 5) {
          let properties = this._parseProperties();
          for (Object.getOwnPropertyNames(properties).length && (packet.properties = properties), packet.granted = []; this._pos < this.packet.length; ) {
            let code = this._list.readUInt8(this._pos++);
            if (!constants.MQTT5_UNSUBACK_CODES[code])
              return this._emitError(new Error("Invalid unsuback code"));
            this.packet.granted.push(code);
          }
        }
      }
      // parse packets like puback, pubrec, pubrel, pubcomp
      _parseConfirmation() {
        debug("_parseConfirmation: packet.cmd: `%s`", this.packet.cmd);
        let packet = this.packet;
        if (this._parseMessageId(), this.settings.protocolVersion === 5) {
          if (packet.length > 2) {
            switch (packet.reasonCode = this._parseByte(), this.packet.cmd) {
              case "puback":
              case "pubrec":
                if (!constants.MQTT5_PUBACK_PUBREC_CODES[packet.reasonCode])
                  return this._emitError(new Error("Invalid " + this.packet.cmd + " reason code"));
                break;
              case "pubrel":
              case "pubcomp":
                if (!constants.MQTT5_PUBREL_PUBCOMP_CODES[packet.reasonCode])
                  return this._emitError(new Error("Invalid " + this.packet.cmd + " reason code"));
                break;
            }
            debug("_parseConfirmation: packet.reasonCode `%d`", packet.reasonCode);
          } else
            packet.reasonCode = 0;
          if (packet.length > 3) {
            let properties = this._parseProperties();
            Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
          }
        }
        return !0;
      }
      // parse disconnect packet
      _parseDisconnect() {
        let packet = this.packet;
        if (debug("_parseDisconnect"), this.settings.protocolVersion === 5) {
          this._list.length > 0 ? (packet.reasonCode = this._parseByte(), constants.MQTT5_DISCONNECT_CODES[packet.reasonCode] || this._emitError(new Error("Invalid disconnect reason code"))) : packet.reasonCode = 0;
          let properties = this._parseProperties();
          Object.getOwnPropertyNames(properties).length && (packet.properties = properties);
        }
        return debug("_parseDisconnect result: true"), !0;
      }
      // parse auth packet
      _parseAuth() {
        debug("_parseAuth");
        let packet = this.packet;
        if (this.settings.protocolVersion !== 5)
          return this._emitError(new Error("Not supported auth packet for this version MQTT"));
        if (packet.reasonCode = this._parseByte(), !constants.MQTT5_AUTH_CODES[packet.reasonCode])
          return this._emitError(new Error("Invalid auth reason code"));
        let properties = this._parseProperties();
        return Object.getOwnPropertyNames(properties).length && (packet.properties = properties), debug("_parseAuth: result: true"), !0;
      }
      _parseMessageId() {
        let packet = this.packet;
        return packet.messageId = this._parseNum(), packet.messageId === null ? (this._emitError(new Error("Cannot parse messageId")), !1) : (debug("_parseMessageId: packet.messageId %d", packet.messageId), !0);
      }
      _parseString(maybeBuffer) {
        let length = this._parseNum(), end = length + this._pos;
        if (length === -1 || end > this._list.length || end > this.packet.length) return null;
        let result = this._list.toString("utf8", this._pos, end);
        return this._pos += length, debug("_parseString: result: %s", result), result;
      }
      _parseStringPair() {
        return debug("_parseStringPair"), {
          name: this._parseString(),
          value: this._parseString()
        };
      }
      _parseBuffer() {
        let length = this._parseNum(), end = length + this._pos;
        if (length === -1 || end > this._list.length || end > this.packet.length) return null;
        let result = this._list.slice(this._pos, end);
        return this._pos += length, debug("_parseBuffer: result: %o", result), result;
      }
      _parseNum() {
        if (this._list.length - this._pos < 2) return -1;
        let result = this._list.readUInt16BE(this._pos);
        return this._pos += 2, debug("_parseNum: result: %s", result), result;
      }
      _parse4ByteNum() {
        if (this._list.length - this._pos < 4) return -1;
        let result = this._list.readUInt32BE(this._pos);
        return this._pos += 4, debug("_parse4ByteNum: result: %s", result), result;
      }
      _parseVarByteNum(fullInfoFlag) {
        debug("_parseVarByteNum");
        let maxBytes = 4, bytes = 0, mul = 1, value = 0, result = !1, current, padding = this._pos ? this._pos : 0;
        for (; bytes < maxBytes && padding + bytes < this._list.length; ) {
          if (current = this._list.readUInt8(padding + bytes++), value += mul * (current & constants.VARBYTEINT_MASK), mul *= 128, !(current & constants.VARBYTEINT_FIN_MASK)) {
            result = !0;
            break;
          }
          if (this._list.length <= bytes)
            break;
        }
        return !result && bytes === maxBytes && this._list.length >= bytes && this._emitError(new Error("Invalid variable byte integer")), padding && (this._pos += bytes), result ? fullInfoFlag ? result = { bytes, value } : result = value : result = !1, debug("_parseVarByteNum: result: %o", result), result;
      }
      _parseByte() {
        let result;
        return this._pos < this._list.length && (result = this._list.readUInt8(this._pos), this._pos++), debug("_parseByte: result: %o", result), result;
      }
      _parseByType(type) {
        switch (debug("_parseByType: type: %s", type), type) {
          case "byte":
            return this._parseByte() !== 0;
          case "int8":
            return this._parseByte();
          case "int16":
            return this._parseNum();
          case "int32":
            return this._parse4ByteNum();
          case "var":
            return this._parseVarByteNum();
          case "string":
            return this._parseString();
          case "pair":
            return this._parseStringPair();
          case "binary":
            return this._parseBuffer();
        }
      }
      _parseProperties() {
        debug("_parseProperties");
        let length = this._parseVarByteNum(), end = this._pos + length, result = {};
        for (; this._pos < end; ) {
          let type = this._parseByte();
          if (!type)
            return this._emitError(new Error("Cannot parse property code type")), !1;
          let name = constants.propertiesCodes[type];
          if (!name)
            return this._emitError(new Error("Unknown property")), !1;
          if (name === "userProperties") {
            result[name] || (result[name] = /* @__PURE__ */ Object.create(null));
            let currentUserProperty = this._parseByType(constants.propertiesTypes[name]);
            if (result[name][currentUserProperty.name])
              if (Array.isArray(result[name][currentUserProperty.name]))
                result[name][currentUserProperty.name].push(currentUserProperty.value);
              else {
                let currentValue = result[name][currentUserProperty.name];
                result[name][currentUserProperty.name] = [currentValue], result[name][currentUserProperty.name].push(currentUserProperty.value);
              }
            else
              result[name][currentUserProperty.name] = currentUserProperty.value;
            continue;
          }
          result[name] ? Array.isArray(result[name]) ? result[name].push(this._parseByType(constants.propertiesTypes[name])) : (result[name] = [result[name]], result[name].push(this._parseByType(constants.propertiesTypes[name]))) : result[name] = this._parseByType(constants.propertiesTypes[name]);
        }
        return result;
      }
      _newPacket() {
        return debug("_newPacket"), this.packet && (this._list.consume(this.packet.length), debug("_newPacket: parser emit packet: packet.cmd: %s, packet.payload: %s, packet.length: %d", this.packet.cmd, this.packet.payload, this.packet.length), this.emit("packet", this.packet)), debug("_newPacket: new packet"), this.packet = new Packet(), this._pos = 0, !0;
      }
      _emitError(err) {
        debug("_emitError", err), this.error = err, this.emit("error", err);
      }
    };
    module2.exports = Parser;
  }
});

// node_modules/mqtt-packet/numbers.js
var require_numbers = __commonJS({
  "node_modules/mqtt-packet/numbers.js"(exports2, module2) {
    var { Buffer: Buffer2 } = require("buffer"), max = 65536, cache = {}, SubOk = Buffer2.isBuffer(Buffer2.from([1, 2]).subarray(0, 1));
    function generateBuffer(i) {
      let buffer = Buffer2.allocUnsafe(2);
      return buffer.writeUInt8(i >> 8, 0), buffer.writeUInt8(i & 255, 1), buffer;
    }
    function generateCache() {
      for (let i = 0; i < max; i++)
        cache[i] = generateBuffer(i);
    }
    function genBufVariableByteInt(num) {
      let digit = 0, pos = 0, buffer = Buffer2.allocUnsafe(4);
      do
        digit = num % 128 | 0, num = num / 128 | 0, num > 0 && (digit = digit | 128), buffer.writeUInt8(digit, pos++);
      while (num > 0 && pos < 4);
      return num > 0 && (pos = 0), SubOk ? buffer.subarray(0, pos) : buffer.slice(0, pos);
    }
    function generate4ByteBuffer(num) {
      let buffer = Buffer2.allocUnsafe(4);
      return buffer.writeUInt32BE(num, 0), buffer;
    }
    module2.exports = {
      cache,
      generateCache,
      generateNumber: generateBuffer,
      genBufVariableByteInt,
      generate4ByteBuffer
    };
  }
});

// node_modules/process-nextick-args/index.js
var require_process_nextick_args = __commonJS({
  "node_modules/process-nextick-args/index.js"(exports2, module2) {
    "use strict";
    typeof process > "u" || !process.version || process.version.indexOf("v0.") === 0 || process.version.indexOf("v1.") === 0 && process.version.indexOf("v1.8.") !== 0 ? module2.exports = { nextTick } : module2.exports = process;
    function nextTick(fn, arg1, arg2, arg3) {
      if (typeof fn != "function")
        throw new TypeError('"callback" argument must be a function');
      var len = arguments.length, args, i;
      switch (len) {
        case 0:
        case 1:
          return process.nextTick(fn);
        case 2:
          return process.nextTick(function() {
            fn.call(null, arg1);
          });
        case 3:
          return process.nextTick(function() {
            fn.call(null, arg1, arg2);
          });
        case 4:
          return process.nextTick(function() {
            fn.call(null, arg1, arg2, arg3);
          });
        default:
          for (args = new Array(len - 1), i = 0; i < args.length; )
            args[i++] = arguments[i];
          return process.nextTick(function() {
            fn.apply(null, args);
          });
      }
    }
  }
});

// node_modules/mqtt-packet/writeToStream.js
var require_writeToStream = __commonJS({
  "node_modules/mqtt-packet/writeToStream.js"(exports2, module2) {
    var protocol = require_constants(), { Buffer: Buffer2 } = require("buffer"), empty = Buffer2.allocUnsafe(0), zeroBuf = Buffer2.from([0]), numbers = require_numbers(), nextTick = require_process_nextick_args().nextTick, debug = require_src()("mqtt-packet:writeToStream"), numCache = numbers.cache, generateNumber = numbers.generateNumber, generateCache = numbers.generateCache, genBufVariableByteInt = numbers.genBufVariableByteInt, generate4ByteBuffer = numbers.generate4ByteBuffer, writeNumber = writeNumberCached, toGenerate = !0;
    function generate(packet, stream, opts) {
      switch (debug("generate called"), stream.cork && (stream.cork(), nextTick(uncork, stream)), toGenerate && (toGenerate = !1, generateCache()), debug("generate: packet.cmd: %s", packet.cmd), packet.cmd) {
        case "connect":
          return connect(packet, stream, opts);
        case "connack":
          return connack(packet, stream, opts);
        case "publish":
          return publish2(packet, stream, opts);
        case "puback":
        case "pubrec":
        case "pubrel":
        case "pubcomp":
          return confirmation(packet, stream, opts);
        case "subscribe":
          return subscribe(packet, stream, opts);
        case "suback":
          return suback(packet, stream, opts);
        case "unsubscribe":
          return unsubscribe(packet, stream, opts);
        case "unsuback":
          return unsuback(packet, stream, opts);
        case "pingreq":
        case "pingresp":
          return emptyPacket(packet, stream, opts);
        case "disconnect":
          return disconnect(packet, stream, opts);
        case "auth":
          return auth(packet, stream, opts);
        default:
          return stream.destroy(new Error("Unknown command")), !1;
      }
    }
    Object.defineProperty(generate, "cacheNumbers", {
      get() {
        return writeNumber === writeNumberCached;
      },
      set(value) {
        value ? ((!numCache || Object.keys(numCache).length === 0) && (toGenerate = !0), writeNumber = writeNumberCached) : (toGenerate = !1, writeNumber = writeNumberGenerated);
      }
    });
    function uncork(stream) {
      stream.uncork();
    }
    function connect(packet, stream, opts) {
      let settings = packet || {}, protocolId = settings.protocolId || "MQTT", protocolVersion = settings.protocolVersion || 4, will = settings.will, clean = settings.clean, keepalive = settings.keepalive || 0, clientId = settings.clientId || "", username = settings.username, password = settings.password, properties = settings.properties;
      clean === void 0 && (clean = !0);
      let length = 0;
      if (!protocolId || typeof protocolId != "string" && !Buffer2.isBuffer(protocolId))
        return stream.destroy(new Error("Invalid protocolId")), !1;
      if (length += protocolId.length + 2, protocolVersion !== 3 && protocolVersion !== 4 && protocolVersion !== 5)
        return stream.destroy(new Error("Invalid protocol version")), !1;
      if (length += 1, (typeof clientId == "string" || Buffer2.isBuffer(clientId)) && (clientId || protocolVersion >= 4) && (clientId || clean))
        length += Buffer2.byteLength(clientId) + 2;
      else {
        if (protocolVersion < 4)
          return stream.destroy(new Error("clientId must be supplied before 3.1.1")), !1;
        if (clean * 1 === 0)
          return stream.destroy(new Error("clientId must be given if cleanSession set to 0")), !1;
      }
      if (typeof keepalive != "number" || keepalive < 0 || keepalive > 65535 || keepalive % 1 !== 0)
        return stream.destroy(new Error("Invalid keepalive")), !1;
      length += 2, length += 1;
      let propertiesData, willProperties;
      if (protocolVersion === 5) {
        if (propertiesData = getProperties(stream, properties), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      if (will) {
        if (typeof will != "object")
          return stream.destroy(new Error("Invalid will")), !1;
        if (!will.topic || typeof will.topic != "string")
          return stream.destroy(new Error("Invalid will topic")), !1;
        if (length += Buffer2.byteLength(will.topic) + 2, length += 2, will.payload)
          if (will.payload.length >= 0)
            typeof will.payload == "string" ? length += Buffer2.byteLength(will.payload) : length += will.payload.length;
          else
            return stream.destroy(new Error("Invalid will payload")), !1;
        if (willProperties = {}, protocolVersion === 5) {
          if (willProperties = getProperties(stream, will.properties), !willProperties)
            return !1;
          length += willProperties.length;
        }
      }
      let providedUsername = !1;
      if (username != null)
        if (isStringOrBuffer(username))
          providedUsername = !0, length += Buffer2.byteLength(username) + 2;
        else
          return stream.destroy(new Error("Invalid username")), !1;
      if (password != null) {
        if (!providedUsername)
          return stream.destroy(new Error("Username is required to use password")), !1;
        if (isStringOrBuffer(password))
          length += byteLength(password) + 2;
        else
          return stream.destroy(new Error("Invalid password")), !1;
      }
      stream.write(protocol.CONNECT_HEADER), writeVarByteInt(stream, length), writeStringOrBuffer(stream, protocolId), settings.bridgeMode && (protocolVersion += 128), stream.write(
        protocolVersion === 131 ? protocol.VERSION131 : protocolVersion === 132 ? protocol.VERSION132 : protocolVersion === 4 ? protocol.VERSION4 : protocolVersion === 5 ? protocol.VERSION5 : protocol.VERSION3
      );
      let flags = 0;
      return flags |= username != null ? protocol.USERNAME_MASK : 0, flags |= password != null ? protocol.PASSWORD_MASK : 0, flags |= will && will.retain ? protocol.WILL_RETAIN_MASK : 0, flags |= will && will.qos ? will.qos << protocol.WILL_QOS_SHIFT : 0, flags |= will ? protocol.WILL_FLAG_MASK : 0, flags |= clean ? protocol.CLEAN_SESSION_MASK : 0, stream.write(Buffer2.from([flags])), writeNumber(stream, keepalive), protocolVersion === 5 && propertiesData.write(), writeStringOrBuffer(stream, clientId), will && (protocolVersion === 5 && willProperties.write(), writeString(stream, will.topic), writeStringOrBuffer(stream, will.payload)), username != null && writeStringOrBuffer(stream, username), password != null && writeStringOrBuffer(stream, password), !0;
    }
    function connack(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, rc = version3 === 5 ? settings.reasonCode : settings.returnCode, properties = settings.properties, length = 2;
      if (typeof rc != "number")
        return stream.destroy(new Error("Invalid return code")), !1;
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getProperties(stream, properties), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(protocol.CONNACK_HEADER), writeVarByteInt(stream, length), stream.write(settings.sessionPresent ? protocol.SESSIONPRESENT_HEADER : zeroBuf), stream.write(Buffer2.from([rc])), propertiesData != null && propertiesData.write(), !0;
    }
    function publish2(packet, stream, opts) {
      debug("publish: packet: %o", packet);
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, qos = settings.qos || 0, retain = settings.retain ? protocol.RETAIN_MASK : 0, topic = settings.topic, payload = settings.payload || empty, id = settings.messageId, properties = settings.properties, length = 0;
      if (typeof topic == "string") length += Buffer2.byteLength(topic) + 2;
      else if (Buffer2.isBuffer(topic)) length += topic.length + 2;
      else
        return stream.destroy(new Error("Invalid topic")), !1;
      if (Buffer2.isBuffer(payload) ? length += payload.length : length += Buffer2.byteLength(payload), qos && typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      qos && (length += 2);
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getProperties(stream, properties), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(protocol.PUBLISH_HEADER[qos][settings.dup ? 1 : 0][retain ? 1 : 0]), writeVarByteInt(stream, length), writeNumber(stream, byteLength(topic)), stream.write(topic), qos > 0 && writeNumber(stream, id), propertiesData != null && propertiesData.write(), debug("publish: payload: %o", payload), stream.write(payload);
    }
    function confirmation(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, type = settings.cmd || "puback", id = settings.messageId, dup = settings.dup && type === "pubrel" ? protocol.DUP_MASK : 0, qos = 0, reasonCode = settings.reasonCode, properties = settings.properties, length = version3 === 5 ? 3 : 2;
      if (type === "pubrel" && (qos = 1), typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      let propertiesData = null;
      if (version3 === 5 && typeof properties == "object") {
        if (propertiesData = getPropertiesByMaximumPacketSize(stream, properties, opts, length), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(protocol.ACKS[type][qos][dup][0]), length === 3 && (length += reasonCode !== 0 ? 1 : -1), writeVarByteInt(stream, length), writeNumber(stream, id), version3 === 5 && length !== 2 && stream.write(Buffer2.from([reasonCode])), propertiesData !== null ? propertiesData.write() : length === 4 && stream.write(Buffer2.from([0])), !0;
    }
    function subscribe(packet, stream, opts) {
      debug("subscribe: packet: ");
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, dup = settings.dup ? protocol.DUP_MASK : 0, id = settings.messageId, subs = settings.subscriptions, properties = settings.properties, length = 0;
      if (typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      length += 2;
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getProperties(stream, properties), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      if (typeof subs == "object" && subs.length)
        for (let i = 0; i < subs.length; i += 1) {
          let itopic = subs[i].topic, iqos = subs[i].qos;
          if (typeof itopic != "string")
            return stream.destroy(new Error("Invalid subscriptions - invalid topic")), !1;
          if (typeof iqos != "number")
            return stream.destroy(new Error("Invalid subscriptions - invalid qos")), !1;
          if (version3 === 5) {
            if (typeof (subs[i].nl || !1) != "boolean")
              return stream.destroy(new Error("Invalid subscriptions - invalid No Local")), !1;
            if (typeof (subs[i].rap || !1) != "boolean")
              return stream.destroy(new Error("Invalid subscriptions - invalid Retain as Published")), !1;
            let rh = subs[i].rh || 0;
            if (typeof rh != "number" || rh > 2)
              return stream.destroy(new Error("Invalid subscriptions - invalid Retain Handling")), !1;
          }
          length += Buffer2.byteLength(itopic) + 2 + 1;
        }
      else
        return stream.destroy(new Error("Invalid subscriptions")), !1;
      debug("subscribe: writing to stream: %o", protocol.SUBSCRIBE_HEADER), stream.write(protocol.SUBSCRIBE_HEADER[1][dup ? 1 : 0][0]), writeVarByteInt(stream, length), writeNumber(stream, id), propertiesData !== null && propertiesData.write();
      let result = !0;
      for (let sub of subs) {
        let jtopic = sub.topic, jqos = sub.qos, jnl = +sub.nl, jrap = +sub.rap, jrh = sub.rh, joptions;
        writeString(stream, jtopic), joptions = protocol.SUBSCRIBE_OPTIONS_QOS[jqos], version3 === 5 && (joptions |= jnl ? protocol.SUBSCRIBE_OPTIONS_NL : 0, joptions |= jrap ? protocol.SUBSCRIBE_OPTIONS_RAP : 0, joptions |= jrh ? protocol.SUBSCRIBE_OPTIONS_RH[jrh] : 0), result = stream.write(Buffer2.from([joptions]));
      }
      return result;
    }
    function suback(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, id = settings.messageId, granted = settings.granted, properties = settings.properties, length = 0;
      if (typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      if (length += 2, typeof granted == "object" && granted.length)
        for (let i = 0; i < granted.length; i += 1) {
          if (typeof granted[i] != "number")
            return stream.destroy(new Error("Invalid qos vector")), !1;
          length += 1;
        }
      else
        return stream.destroy(new Error("Invalid qos vector")), !1;
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getPropertiesByMaximumPacketSize(stream, properties, opts, length), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(protocol.SUBACK_HEADER), writeVarByteInt(stream, length), writeNumber(stream, id), propertiesData !== null && propertiesData.write(), stream.write(Buffer2.from(granted));
    }
    function unsubscribe(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, id = settings.messageId, dup = settings.dup ? protocol.DUP_MASK : 0, unsubs = settings.unsubscriptions, properties = settings.properties, length = 0;
      if (typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      if (length += 2, typeof unsubs == "object" && unsubs.length)
        for (let i = 0; i < unsubs.length; i += 1) {
          if (typeof unsubs[i] != "string")
            return stream.destroy(new Error("Invalid unsubscriptions")), !1;
          length += Buffer2.byteLength(unsubs[i]) + 2;
        }
      else
        return stream.destroy(new Error("Invalid unsubscriptions")), !1;
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getProperties(stream, properties), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      stream.write(protocol.UNSUBSCRIBE_HEADER[1][dup ? 1 : 0][0]), writeVarByteInt(stream, length), writeNumber(stream, id), propertiesData !== null && propertiesData.write();
      let result = !0;
      for (let j = 0; j < unsubs.length; j++)
        result = writeString(stream, unsubs[j]);
      return result;
    }
    function unsuback(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, id = settings.messageId, dup = settings.dup ? protocol.DUP_MASK : 0, granted = settings.granted, properties = settings.properties, type = settings.cmd, qos = 0, length = 2;
      if (typeof id != "number")
        return stream.destroy(new Error("Invalid messageId")), !1;
      if (version3 === 5)
        if (typeof granted == "object" && granted.length)
          for (let i = 0; i < granted.length; i += 1) {
            if (typeof granted[i] != "number")
              return stream.destroy(new Error("Invalid qos vector")), !1;
            length += 1;
          }
        else
          return stream.destroy(new Error("Invalid qos vector")), !1;
      let propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getPropertiesByMaximumPacketSize(stream, properties, opts, length), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(protocol.ACKS[type][qos][dup][0]), writeVarByteInt(stream, length), writeNumber(stream, id), propertiesData !== null && propertiesData.write(), version3 === 5 && stream.write(Buffer2.from(granted)), !0;
    }
    function emptyPacket(packet, stream, opts) {
      return stream.write(protocol.EMPTY[packet.cmd]);
    }
    function disconnect(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, reasonCode = settings.reasonCode, properties = settings.properties, length = version3 === 5 ? 1 : 0, propertiesData = null;
      if (version3 === 5) {
        if (propertiesData = getPropertiesByMaximumPacketSize(stream, properties, opts, length), !propertiesData)
          return !1;
        length += propertiesData.length;
      }
      return stream.write(Buffer2.from([protocol.codes.disconnect << 4])), writeVarByteInt(stream, length), version3 === 5 && stream.write(Buffer2.from([reasonCode])), propertiesData !== null && propertiesData.write(), !0;
    }
    function auth(packet, stream, opts) {
      let version3 = opts ? opts.protocolVersion : 4, settings = packet || {}, reasonCode = settings.reasonCode, properties = settings.properties, length = version3 === 5 ? 1 : 0;
      version3 !== 5 && stream.destroy(new Error("Invalid mqtt version for auth packet"));
      let propertiesData = getPropertiesByMaximumPacketSize(stream, properties, opts, length);
      return propertiesData ? (length += propertiesData.length, stream.write(Buffer2.from([protocol.codes.auth << 4])), writeVarByteInt(stream, length), stream.write(Buffer2.from([reasonCode])), propertiesData !== null && propertiesData.write(), !0) : !1;
    }
    var varByteIntCache = {};
    function writeVarByteInt(stream, num) {
      if (num > protocol.VARBYTEINT_MAX)
        return stream.destroy(new Error(`Invalid variable byte integer: ${num}`)), !1;
      let buffer = varByteIntCache[num];
      return buffer || (buffer = genBufVariableByteInt(num), num < 16384 && (varByteIntCache[num] = buffer)), debug("writeVarByteInt: writing to stream: %o", buffer), stream.write(buffer);
    }
    function writeString(stream, string) {
      let strlen = Buffer2.byteLength(string);
      return writeNumber(stream, strlen), debug("writeString: %s", string), stream.write(string, "utf8");
    }
    function writeStringPair(stream, name, value) {
      writeString(stream, name), writeString(stream, value);
    }
    function writeNumberCached(stream, number) {
      return debug("writeNumberCached: number: %d", number), debug("writeNumberCached: %o", numCache[number]), stream.write(numCache[number]);
    }
    function writeNumberGenerated(stream, number) {
      let generatedNumber = generateNumber(number);
      return debug("writeNumberGenerated: %o", generatedNumber), stream.write(generatedNumber);
    }
    function write4ByteNumber(stream, number) {
      let generated4ByteBuffer = generate4ByteBuffer(number);
      return debug("write4ByteNumber: %o", generated4ByteBuffer), stream.write(generated4ByteBuffer);
    }
    function writeStringOrBuffer(stream, toWrite) {
      typeof toWrite == "string" ? writeString(stream, toWrite) : toWrite ? (writeNumber(stream, toWrite.length), stream.write(toWrite)) : writeNumber(stream, 0);
    }
    function getProperties(stream, properties) {
      if (typeof properties != "object" || properties.length != null)
        return {
          length: 1,
          write() {
            writeProperties(stream, {}, 0);
          }
        };
      let propertiesLength = 0;
      function getLengthProperty(name, value) {
        let type = protocol.propertiesTypes[name], length = 0;
        switch (type) {
          case "byte": {
            if (typeof value != "boolean")
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 2;
            break;
          }
          case "int8": {
            if (typeof value != "number" || value < 0 || value > 255)
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 2;
            break;
          }
          case "binary": {
            if (value && value === null)
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 1 + Buffer2.byteLength(value) + 2;
            break;
          }
          case "int16": {
            if (typeof value != "number" || value < 0 || value > 65535)
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 3;
            break;
          }
          case "int32": {
            if (typeof value != "number" || value < 0 || value > 4294967295)
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 5;
            break;
          }
          case "var": {
            if (typeof value != "number" || value < 0 || value > 268435455)
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 1 + Buffer2.byteLength(genBufVariableByteInt(value));
            break;
          }
          case "string": {
            if (typeof value != "string")
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += 3 + Buffer2.byteLength(value.toString());
            break;
          }
          case "pair": {
            if (typeof value != "object")
              return stream.destroy(new Error(`Invalid ${name}: ${value}`)), !1;
            length += Object.getOwnPropertyNames(value).reduce((result, name2) => {
              let currentValue = value[name2];
              return Array.isArray(currentValue) ? result += currentValue.reduce((currentLength, value2) => (currentLength += 3 + Buffer2.byteLength(name2.toString()) + 2 + Buffer2.byteLength(value2.toString()), currentLength), 0) : result += 3 + Buffer2.byteLength(name2.toString()) + 2 + Buffer2.byteLength(value[name2].toString()), result;
            }, 0);
            break;
          }
          default:
            return stream.destroy(new Error(`Invalid property ${name}: ${value}`)), !1;
        }
        return length;
      }
      if (properties)
        for (let propName in properties) {
          let propLength = 0, propValueLength = 0, propValue = properties[propName];
          if (propValue !== void 0) {
            if (Array.isArray(propValue))
              for (let valueIndex = 0; valueIndex < propValue.length; valueIndex++) {
                if (propValueLength = getLengthProperty(propName, propValue[valueIndex]), !propValueLength)
                  return !1;
                propLength += propValueLength;
              }
            else {
              if (propValueLength = getLengthProperty(propName, propValue), !propValueLength)
                return !1;
              propLength = propValueLength;
            }
            if (!propLength) return !1;
            propertiesLength += propLength;
          }
        }
      return {
        length: Buffer2.byteLength(genBufVariableByteInt(propertiesLength)) + propertiesLength,
        write() {
          writeProperties(stream, properties, propertiesLength);
        }
      };
    }
    function getPropertiesByMaximumPacketSize(stream, properties, opts, length) {
      let mayEmptyProps = ["reasonString", "userProperties"], maximumPacketSize = opts && opts.properties && opts.properties.maximumPacketSize ? opts.properties.maximumPacketSize : 0, propertiesData = getProperties(stream, properties);
      if (maximumPacketSize)
        for (; length + propertiesData.length > maximumPacketSize; ) {
          let currentMayEmptyProp = mayEmptyProps.shift();
          if (currentMayEmptyProp && properties[currentMayEmptyProp])
            delete properties[currentMayEmptyProp], propertiesData = getProperties(stream, properties);
          else
            return !1;
        }
      return propertiesData;
    }
    function writeProperty(stream, propName, value) {
      switch (protocol.propertiesTypes[propName]) {
        case "byte": {
          stream.write(Buffer2.from([protocol.properties[propName]])), stream.write(Buffer2.from([+value]));
          break;
        }
        case "int8": {
          stream.write(Buffer2.from([protocol.properties[propName]])), stream.write(Buffer2.from([value]));
          break;
        }
        case "binary": {
          stream.write(Buffer2.from([protocol.properties[propName]])), writeStringOrBuffer(stream, value);
          break;
        }
        case "int16": {
          stream.write(Buffer2.from([protocol.properties[propName]])), writeNumber(stream, value);
          break;
        }
        case "int32": {
          stream.write(Buffer2.from([protocol.properties[propName]])), write4ByteNumber(stream, value);
          break;
        }
        case "var": {
          stream.write(Buffer2.from([protocol.properties[propName]])), writeVarByteInt(stream, value);
          break;
        }
        case "string": {
          stream.write(Buffer2.from([protocol.properties[propName]])), writeString(stream, value);
          break;
        }
        case "pair": {
          Object.getOwnPropertyNames(value).forEach((name) => {
            let currentValue = value[name];
            Array.isArray(currentValue) ? currentValue.forEach((value2) => {
              stream.write(Buffer2.from([protocol.properties[propName]])), writeStringPair(stream, name.toString(), value2.toString());
            }) : (stream.write(Buffer2.from([protocol.properties[propName]])), writeStringPair(stream, name.toString(), currentValue.toString()));
          });
          break;
        }
        default:
          return stream.destroy(new Error(`Invalid property ${propName} value: ${value}`)), !1;
      }
    }
    function writeProperties(stream, properties, propertiesLength) {
      writeVarByteInt(stream, propertiesLength);
      for (let propName in properties)
        if (Object.prototype.hasOwnProperty.call(properties, propName) && properties[propName] != null) {
          let value = properties[propName];
          if (Array.isArray(value))
            for (let valueIndex = 0; valueIndex < value.length; valueIndex++)
              writeProperty(stream, propName, value[valueIndex]);
          else
            writeProperty(stream, propName, value);
        }
    }
    function byteLength(bufOrString) {
      return bufOrString ? bufOrString instanceof Buffer2 ? bufOrString.length : Buffer2.byteLength(bufOrString) : 0;
    }
    function isStringOrBuffer(field) {
      return typeof field == "string" || field instanceof Buffer2;
    }
    module2.exports = generate;
  }
});

// node_modules/mqtt-packet/generate.js
var require_generate = __commonJS({
  "node_modules/mqtt-packet/generate.js"(exports2, module2) {
    var writeToStream = require_writeToStream(), { EventEmitter } = require("events"), { Buffer: Buffer2 } = require("buffer");
    function generate(packet, opts) {
      let stream = new Accumulator();
      return writeToStream(packet, stream, opts), stream.concat();
    }
    var Accumulator = class extends EventEmitter {
      constructor() {
        super(), this._array = new Array(20), this._i = 0;
      }
      write(chunk) {
        return this._array[this._i++] = chunk, !0;
      }
      concat() {
        let length = 0, lengths = new Array(this._array.length), list = this._array, pos = 0, i;
        for (i = 0; i < list.length && list[i] !== void 0; i++)
          typeof list[i] != "string" ? lengths[i] = list[i].length : lengths[i] = Buffer2.byteLength(list[i]), length += lengths[i];
        let result = Buffer2.allocUnsafe(length);
        for (i = 0; i < list.length && list[i] !== void 0; i++)
          typeof list[i] != "string" ? (list[i].copy(result, pos), pos += lengths[i]) : (result.write(list[i], pos), pos += lengths[i]);
        return result;
      }
      destroy(err) {
        err && this.emit("error", err);
      }
    };
    module2.exports = generate;
  }
});

// node_modules/mqtt-packet/mqtt.js
var require_mqtt = __commonJS({
  "node_modules/mqtt-packet/mqtt.js"(exports2) {
    exports2.parser = require_parser().parser;
    exports2.generate = require_generate();
    exports2.writeToStream = require_writeToStream();
  }
});

// node_modules/wrappy/wrappy.js
var require_wrappy = __commonJS({
  "node_modules/wrappy/wrappy.js"(exports2, module2) {
    module2.exports = wrappy;
    function wrappy(fn, cb) {
      if (fn && cb) return wrappy(fn)(cb);
      if (typeof fn != "function")
        throw new TypeError("need wrapper function");
      return Object.keys(fn).forEach(function(k) {
        wrapper[k] = fn[k];
      }), wrapper;
      function wrapper() {
        for (var args = new Array(arguments.length), i = 0; i < args.length; i++)
          args[i] = arguments[i];
        var ret = fn.apply(this, args), cb2 = args[args.length - 1];
        return typeof ret == "function" && ret !== cb2 && Object.keys(cb2).forEach(function(k) {
          ret[k] = cb2[k];
        }), ret;
      }
    }
  }
});

// node_modules/once/once.js
var require_once = __commonJS({
  "node_modules/once/once.js"(exports2, module2) {
    var wrappy = require_wrappy();
    module2.exports = wrappy(once);
    module2.exports.strict = wrappy(onceStrict);
    once.proto = once(function() {
      Object.defineProperty(Function.prototype, "once", {
        value: function() {
          return once(this);
        },
        configurable: !0
      }), Object.defineProperty(Function.prototype, "onceStrict", {
        value: function() {
          return onceStrict(this);
        },
        configurable: !0
      });
    });
    function once(fn) {
      var f = function() {
        return f.called ? f.value : (f.called = !0, f.value = fn.apply(this, arguments));
      };
      return f.called = !1, f;
    }
    function onceStrict(fn) {
      var f = function() {
        if (f.called)
          throw new Error(f.onceError);
        return f.called = !0, f.value = fn.apply(this, arguments);
      }, name = fn.name || "Function wrapped with `once`";
      return f.onceError = name + " shouldn't be called more than once", f.called = !1, f;
    }
  }
});

// node_modules/end-of-stream/index.js
var require_end_of_stream2 = __commonJS({
  "node_modules/end-of-stream/index.js"(exports2, module2) {
    var once = require_once(), noop = function() {
    }, qnt = global.Bare ? queueMicrotask : process.nextTick.bind(process), isRequest = function(stream) {
      return stream.setHeader && typeof stream.abort == "function";
    }, isChildProcess = function(stream) {
      return stream.stdio && Array.isArray(stream.stdio) && stream.stdio.length === 3;
    }, eos = function(stream, opts, callback) {
      if (typeof opts == "function") return eos(stream, null, opts);
      opts || (opts = {}), callback = once(callback || noop);
      var ws = stream._writableState, rs = stream._readableState, readable = opts.readable || opts.readable !== !1 && stream.readable, writable = opts.writable || opts.writable !== !1 && stream.writable, cancelled = !1, onlegacyfinish = function() {
        stream.writable || onfinish();
      }, onfinish = function() {
        writable = !1, readable || callback.call(stream);
      }, onend = function() {
        readable = !1, writable || callback.call(stream);
      }, onexit = function(exitCode) {
        callback.call(stream, exitCode ? new Error("exited with error code: " + exitCode) : null);
      }, onerror = function(err) {
        callback.call(stream, err);
      }, onclose = function() {
        qnt(onclosenexttick);
      }, onclosenexttick = function() {
        if (!cancelled) {
          if (readable && !(rs && rs.ended && !rs.destroyed)) return callback.call(stream, new Error("premature close"));
          if (writable && !(ws && ws.ended && !ws.destroyed)) return callback.call(stream, new Error("premature close"));
        }
      }, onrequest = function() {
        stream.req.on("finish", onfinish);
      };
      return isRequest(stream) ? (stream.on("complete", onfinish), stream.on("abort", onclose), stream.req ? onrequest() : stream.on("request", onrequest)) : writable && !ws && (stream.on("end", onlegacyfinish), stream.on("close", onlegacyfinish)), isChildProcess(stream) && stream.on("exit", onexit), stream.on("end", onend), stream.on("finish", onfinish), opts.error !== !1 && stream.on("error", onerror), stream.on("close", onclose), function() {
        cancelled = !0, stream.removeListener("complete", onfinish), stream.removeListener("abort", onclose), stream.removeListener("request", onrequest), stream.req && stream.req.removeListener("finish", onfinish), stream.removeListener("end", onlegacyfinish), stream.removeListener("close", onlegacyfinish), stream.removeListener("finish", onfinish), stream.removeListener("exit", onexit), stream.removeListener("end", onend), stream.removeListener("error", onerror), stream.removeListener("close", onclose);
      };
    };
    module2.exports = eos;
  }
});

// node_modules/aedes/lib/write.js
var require_write = __commonJS({
  "node_modules/aedes/lib/write.js"(exports2, module2) {
    "use strict";
    var mqtt = require_mqtt();
    function write(client, packet, done) {
      let error = null;
      if (client.connecting || client.connected)
        try {
          if (!mqtt.writeToStream(packet, client.conn) && !client.errored) {
            client.conn.once("drain", done);
            return;
          }
        } catch {
          error = new Error("packet received not valid");
        }
      else
        error = new Error("connection closed");
      setImmediate(done, error, client);
    }
    module2.exports = write;
  }
});

// node_modules/aedes/lib/qos-packet.js
var require_qos_packet = __commonJS({
  "node_modules/aedes/lib/qos-packet.js"(exports2, module2) {
    "use strict";
    var Packet = require_packet(), util = require("util");
    function QoSPacket(original, client) {
      Packet.call(this, original, client.broker), this.writeCallback = client._onError.bind(client), original.messageId ? this.messageId = original.messageId : (this.messageId = client._nextId, client._nextId >= 65535 ? client._nextId = 1 : client._nextId++);
    }
    util.inherits(QoSPacket, Packet);
    module2.exports = QoSPacket;
  }
});

// node_modules/fastfall/fall.js
var require_fall = __commonJS({
  "node_modules/fastfall/fall.js"(exports2, module2) {
    "use strict";
    var reusify = require_reusify(), empty = [];
    function fastfall(context, template) {
      Array.isArray(context) && (template = context, context = null);
      var queue = reusify(Holder);
      return template ? compiled : fall;
      function fall() {
        var current = queue.get();
        current.release = release, arguments.length === 3 ? (current.context = arguments[0], current.list = arguments[1], current.callback = arguments[2] || noop) : (current.context = context, current.list = arguments[0], current.callback = arguments[1] || noop), current.work();
      }
      function release(holder) {
        queue.release(holder);
      }
      function compiled() {
        var current = queue.get();
        current.release = release, current.list = template;
        var args, i, len = arguments.length - 1;
        switch (current.context = this || context, current.callback = arguments[len] || noop, len) {
          case 0:
            current.work();
            break;
          case 1:
            current.work(null, arguments[0]);
            break;
          case 2:
            current.work(null, arguments[0], arguments[1]);
            break;
          case 3:
            current.work(null, arguments[0], arguments[1], arguments[2]);
            break;
          case 4:
            current.work(null, arguments[0], arguments[1], arguments[2], arguments[3]);
            break;
          default:
            for (args = new Array(len + 1), args[0] = null, i = 0; i < len; i++)
              args[i + 1] = arguments[i];
            current.work.apply(null, args);
        }
      }
    }
    function noop() {
    }
    function Holder() {
      this.list = empty, this.callback = noop, this.count = 0, this.context = void 0, this.release = noop;
      var that = this;
      this.work = function work() {
        if (arguments.length > 0 && arguments[0])
          return that.callback.call(that.context, arguments[0]);
        var len = arguments.length, i, args, func;
        if (that.count < that.list.length)
          switch (func = that.list[that.count++], len) {
            case 0:
            case 1:
              return func.call(that.context, work);
            case 2:
              return func.call(that.context, arguments[1], work);
            case 3:
              return func.call(that.context, arguments[1], arguments[2], work);
            case 4:
              return func.call(that.context, arguments[1], arguments[2], arguments[3], work);
            default:
              for (args = new Array(len), i = 1; i < len; i++)
                args[i - 1] = arguments[i];
              args[len - 1] = work, func.apply(that.context, args);
          }
        else {
          switch (len) {
            case 0:
              that.callback.call(that.context);
              break;
            case 1:
              that.callback.call(that.context, arguments[0]);
              break;
            case 2:
              that.callback.call(that.context, arguments[0], arguments[1]);
              break;
            case 3:
              that.callback.call(that.context, arguments[0], arguments[1], arguments[2]);
              break;
            case 4:
              that.callback.call(that.context, arguments[0], arguments[1], arguments[2], arguments[3]);
              break;
            default:
              for (args = new Array(len), i = 0; i < len; i++)
                args[i] = arguments[i];
              that.callback.apply(that.context, args);
          }
          that.context = void 0, that.list = empty, that.count = 0, that.release(that);
        }
      };
    }
    module2.exports = fastfall;
  }
});

// node_modules/aedes/lib/utils.js
var require_utils2 = __commonJS({
  "node_modules/aedes/lib/utils.js"(exports2, module2) {
    "use strict";
    var { Transform, Writable } = require("stream");
    function validateTopic(topic, message) {
      if (!topic || topic.length === 0)
        return new Error("impossible to " + message + " to an empty topic");
      let end = topic.length - 1, endMinus = end - 1, slashInPreEnd = endMinus > 0 && topic.charCodeAt(endMinus) !== 47;
      for (let i = 0; i < topic.length; i++)
        switch (topic.charCodeAt(i)) {
          case 35: {
            if (i !== end || slashInPreEnd)
              return new Error("# is only allowed in " + message + " in the last position");
            break;
          }
          case 43: {
            let pastChar = i < end - 1 && topic.charCodeAt(i + 1) !== 47, preChar = i > 1 && topic.charCodeAt(i - 1) !== 47;
            if (pastChar || preChar)
              return new Error("+ is only allowed in " + message + " between /");
            break;
          }
        }
    }
    function through(transform) {
      return new Transform({
        objectMode: !0,
        transform
      });
    }
    function bulk(fn) {
      return new Writable({
        objectMode: !0,
        writev: function(chunks, cb) {
          fn(chunks.map((chunk) => chunk.chunk), cb);
        }
      });
    }
    module2.exports = {
      validateTopic,
      through,
      bulk,
      $SYS_PREFIX: "$SYS/"
    };
  }
});

// node_modules/aedes/lib/handlers/subscribe.js
var require_subscribe = __commonJS({
  "node_modules/aedes/lib/handlers/subscribe.js"(exports2, module2) {
    "use strict";
    var fastfall = require_fall(), Packet = require_packet(), { through } = require_utils2(), { validateTopic, $SYS_PREFIX } = require_utils2(), write = require_write(), subscribeTopicActions = fastfall([
      authorize,
      storeSubscriptions,
      addSubs
    ]), restoreTopicActions = fastfall([
      authorize,
      addSubs
    ]);
    function SubAck(packet, granted) {
      this.cmd = "suback", this.messageId = packet.messageId, this.granted = granted;
    }
    function Subscription(qos, func, rh, rap, nl) {
      this.qos = qos, this.func = func, this.rh = rh, this.rap = rap, this.nl = nl;
    }
    function SubscribeState(client, packet, restore, finish) {
      this.client = client, this.packet = packet, this.actions = restore ? restoreTopicActions : subscribeTopicActions, this.finish = finish, this.subState = [];
    }
    function SubState(client, packet, granted, rh, rap, nl) {
      this.client = client, this.packet = packet, this.granted = granted, this.rh = rh, this.rap = rap, this.nl = nl;
    }
    function _dedupe(subs) {
      let dedupeSubs = {};
      for (let i = 0; i < subs.length; i++) {
        let sub = subs[i];
        dedupeSubs[sub.topic] = sub;
      }
      let ret = [];
      for (let key in dedupeSubs)
        ret.push(dedupeSubs[key]);
      return ret;
    }
    function handleSubscribe(client, packet, restore, done) {
      packet.subscriptions = packet.subscriptions.length === 1 ? packet.subscriptions : _dedupe(packet.subscriptions), client.broker._parallel(
        new SubscribeState(client, packet, restore, done),
        // what will be this in the functions
        doSubscribe,
        // function to call
        packet.subscriptions,
        // first argument of the function
        restore ? done : completeSubscribe
        // the function to be called when the parallel ends
      );
    }
    function doSubscribe(sub, done) {
      let s = new SubState(this.client, this.packet, sub.qos, sub.rh, sub.rap, sub.nl);
      this.subState.push(s), this.actions.call(s, sub, done);
    }
    function authorize(sub, done) {
      let err = validateTopic(sub.topic, "SUBSCRIBE");
      if (err)
        return done(err);
      let client = this.client;
      client.broker.authorizeSubscribe(client, sub, done);
    }
    function blockDollarSignTopics(func) {
      return function(packet, cb) {
        packet.topic.charCodeAt(0) === 36 ? cb() : func(packet, cb);
      };
    }
    function storeSubscriptions(sub, done) {
      if (!sub || typeof sub != "object")
        return this.granted = 128, done(null, null);
      let packet = this.packet, client = this.client;
      if (client.clean)
        return done(null, sub);
      client.broker.persistence.addSubscriptions(client, packet.subscriptions, function(err) {
        done(err, sub);
      });
    }
    function addSubs(sub, done) {
      if (!sub || typeof sub != "object")
        return done();
      let client = this.client, broker = client.broker, topic = sub.topic, qos = sub.qos, rh = this.rh, rap = this.rap, nl = this.nl, func = qos > 0 ? client.deliverQoS : client.deliver0, deliverFunc = func;
      func = function(_packet, cb) {
        _packet = new Packet(_packet, broker), _packet.nl = nl, rap || (_packet.retain = !1), deliverFunc(_packet, cb);
      }, isStartsWithWildcard(topic) && (func = blockDollarSignTopics(func)), !(client.closed || client.broker.closed) && (client.subscriptions[topic] ? client.subscriptions[topic].qos !== qos || client.subscriptions[topic].rh !== rh || client.subscriptions[topic].rap !== rap || client.subscriptions[topic].nl !== nl ? (broker.unsubscribe(topic, client.subscriptions[topic].func), client.subscriptions[topic] = new Subscription(qos, func, rh, rap, nl), broker.subscribe(topic, func, done)) : done() : (client.subscriptions[topic] = new Subscription(qos, func, rh, rap, nl), broker.subscribe(topic, func, done)));
    }
    function isStartsWithWildcard(topic) {
      let code = topic.charCodeAt(0);
      return code === 43 || code === 35;
    }
    function completeSubscribe(err) {
      let done = this.finish;
      if (err)
        return done(err);
      let packet = this.packet, client = this.client;
      packet.messageId !== void 0 ? write(
        client,
        new SubAck(packet, this.subState.map((obj) => obj.granted)),
        done
      ) : done();
      let broker = client.broker, subs = packet.subscriptions, topics = [];
      for (let i = 0; i < subs.length; i++)
        this.subState[i].granted !== 128 && topics.push(subs[i].topic), subs[i].qos = this.subState[i].granted;
      this.subState = [], broker.emit("subscribe", subs, client), broker.publish({
        topic: $SYS_PREFIX + broker.id + "/new/subscribes",
        payload: Buffer.from(JSON.stringify({
          clientId: client.id,
          subs
        }), "utf8")
      }, noop), topics.length > 0 && broker.persistence.createRetainedStreamCombi(topics).pipe(through(function(packet2, enc, cb) {
        packet2 = new Packet({
          cmd: packet2.cmd,
          qos: packet2.qos,
          topic: packet2.topic,
          payload: packet2.payload,
          retain: !0
        }, broker), packet2.brokerId = null, client.deliverQoS(packet2, cb);
      }));
    }
    function noop() {
    }
    module2.exports = handleSubscribe;
  }
});

// node_modules/aedes/lib/handlers/unsubscribe.js
var require_unsubscribe = __commonJS({
  "node_modules/aedes/lib/handlers/unsubscribe.js"(exports2, module2) {
    "use strict";
    var write = require_write(), { validateTopic, $SYS_PREFIX } = require_utils2();
    function UnSubAck(packet) {
      this.cmd = "unsuback", this.messageId = packet.messageId;
    }
    function UnsubscribeState(client, packet, finish) {
      this.client = client, this.packet = packet, this.finish = finish;
    }
    function handleUnsubscribe(client, packet, done) {
      let broker = client.broker, unsubscriptions = packet.unsubscriptions, err;
      for (let i = 0; i < unsubscriptions.length; i++)
        if (err = validateTopic(unsubscriptions[i], "UNSUBSCRIBE"), err)
          return done(err);
      if (packet.messageId !== void 0) {
        if (client.clean)
          return actualUnsubscribe(client, packet, done);
        broker.persistence.removeSubscriptions(client, unsubscriptions, function(err2) {
          if (err2)
            return done(err2);
          actualUnsubscribe(client, packet, done);
        });
      } else
        actualUnsubscribe(client, packet, done);
    }
    function actualUnsubscribe(client, packet, done) {
      client.broker._parallel(
        new UnsubscribeState(client, packet, done),
        doUnsubscribe,
        packet.unsubscriptions,
        completeUnsubscribe
      );
    }
    function doUnsubscribe(sub, done) {
      let client = this.client, broker = client.broker, s = client.subscriptions[sub];
      if (s) {
        let func = s.func;
        delete client.subscriptions[sub], broker.unsubscribe(
          sub,
          func,
          done
        );
      } else
        done();
    }
    function completeUnsubscribe(err) {
      let client = this.client;
      if (err) {
        client.emit("error", err);
        return;
      }
      let packet = this.packet, done = this.finish;
      packet.messageId !== void 0 ? write(
        client,
        new UnSubAck(packet),
        done
      ) : done(), (!client.closed || client.clean === !0) && packet.unsubscriptions.length > 0 && (client.broker.emit("unsubscribe", packet.unsubscriptions, client), client.broker.publish({
        topic: $SYS_PREFIX + client.broker.id + "/new/unsubscribes",
        payload: Buffer.from(JSON.stringify({
          clientId: client.id,
          subs: packet.unsubscriptions
        }), "utf8")
      }, noop));
    }
    function noop() {
    }
    module2.exports = handleUnsubscribe;
  }
});

// node_modules/retimer/time.js
var require_time = __commonJS({
  "node_modules/retimer/time.js"(exports2, module2) {
    "use strict";
    module2.exports = function() {
      let t = process.hrtime();
      return Math.floor(t[0] * 1e3 + t[1] / 1e6);
    };
  }
});

// node_modules/retimer/timers.js
var require_timers = __commonJS({
  "node_modules/retimer/timers.js"(exports2, module2) {
    module2.exports = {
      clearInterval,
      clearTimeout,
      setInterval,
      setTimeout
    };
  }
});

// node_modules/retimer/retimer.js
var require_retimer = __commonJS({
  "node_modules/retimer/retimer.js"(exports2, module2) {
    "use strict";
    var getTime = require_time(), { clearTimeout: clearTimeout2, setTimeout: setTimeout2 } = require_timers(), Retimer = class {
      constructor(callback, timeout, args) {
        let that = this;
        this._started = getTime(), this._rescheduled = 0, this._scheduled = timeout, this._args = args, this._triggered = !1, this._timerWrapper = () => {
          that._rescheduled > 0 ? (that._scheduled = that._rescheduled - (getTime() - that._started), that._schedule(that._scheduled)) : (that._triggered = !0, callback.apply(null, that._args));
        }, this._timer = setTimeout2(this._timerWrapper, timeout);
      }
      reschedule(timeout) {
        timeout || (timeout = this._scheduled);
        let now = getTime();
        now + timeout - (this._started + this._scheduled) < 0 ? (clearTimeout2(this._timer), this._schedule(timeout)) : this._triggered ? this._schedule(timeout) : (this._started = now, this._rescheduled = timeout);
      }
      _schedule(timeout) {
        this._triggered = !1, this._started = getTime(), this._rescheduled = 0, this._scheduled = timeout, this._timer = setTimeout2(this._timerWrapper, timeout);
      }
      clear() {
        clearTimeout2(this._timer);
      }
    };
    function retimer() {
      if (typeof arguments[0] != "function")
        throw new Error("callback needed");
      if (typeof arguments[1] != "number")
        throw new Error("timeout needed");
      let args;
      if (arguments.length > 0) {
        args = new Array(arguments.length - 2);
        for (var i = 0; i < args.length; i++)
          args[i] = arguments[i + 2];
      }
      return new Retimer(arguments[0], arguments[1], args);
    }
    module2.exports = retimer;
    module2.exports.Retimer = Retimer;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/rng.js
function rng2() {
  return poolPtr2 > rnds8Pool2.length - 16 && (import_crypto.default.randomFillSync(rnds8Pool2), poolPtr2 = 0), rnds8Pool2.slice(poolPtr2, poolPtr2 += 16);
}
var import_crypto, rnds8Pool2, poolPtr2, init_rng2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/rng.js"() {
    import_crypto = __toESM(require("crypto")), rnds8Pool2 = new Uint8Array(256), poolPtr2 = rnds8Pool2.length;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/regex.js
var regex_default2, init_regex2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/regex.js"() {
    regex_default2 = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000)$/i;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/validate.js
function validate2(uuid) {
  return typeof uuid == "string" && regex_default2.test(uuid);
}
var validate_default2, init_validate2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/validate.js"() {
    init_regex2();
    validate_default2 = validate2;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/stringify.js
function stringify2(arr, offset = 0) {
  let uuid = (byteToHex2[arr[offset + 0]] + byteToHex2[arr[offset + 1]] + byteToHex2[arr[offset + 2]] + byteToHex2[arr[offset + 3]] + "-" + byteToHex2[arr[offset + 4]] + byteToHex2[arr[offset + 5]] + "-" + byteToHex2[arr[offset + 6]] + byteToHex2[arr[offset + 7]] + "-" + byteToHex2[arr[offset + 8]] + byteToHex2[arr[offset + 9]] + "-" + byteToHex2[arr[offset + 10]] + byteToHex2[arr[offset + 11]] + byteToHex2[arr[offset + 12]] + byteToHex2[arr[offset + 13]] + byteToHex2[arr[offset + 14]] + byteToHex2[arr[offset + 15]]).toLowerCase();
  if (!validate_default2(uuid))
    throw TypeError("Stringified UUID is invalid");
  return uuid;
}
var byteToHex2, stringify_default2, init_stringify2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/stringify.js"() {
    init_validate2();
    byteToHex2 = [];
    for (let i = 0; i < 256; ++i)
      byteToHex2.push((i + 256).toString(16).substr(1));
    stringify_default2 = stringify2;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/v1.js
function v12(options, buf, offset) {
  let i = buf && offset || 0, b = buf || new Array(16);
  options = options || {};
  let node = options.node || _nodeId2, clockseq = options.clockseq !== void 0 ? options.clockseq : _clockseq2;
  if (node == null || clockseq == null) {
    let seedBytes = options.random || (options.rng || rng2)();
    node == null && (node = _nodeId2 = [seedBytes[0] | 1, seedBytes[1], seedBytes[2], seedBytes[3], seedBytes[4], seedBytes[5]]), clockseq == null && (clockseq = _clockseq2 = (seedBytes[6] << 8 | seedBytes[7]) & 16383);
  }
  let msecs = options.msecs !== void 0 ? options.msecs : Date.now(), nsecs = options.nsecs !== void 0 ? options.nsecs : _lastNSecs2 + 1, dt = msecs - _lastMSecs2 + (nsecs - _lastNSecs2) / 1e4;
  if (dt < 0 && options.clockseq === void 0 && (clockseq = clockseq + 1 & 16383), (dt < 0 || msecs > _lastMSecs2) && options.nsecs === void 0 && (nsecs = 0), nsecs >= 1e4)
    throw new Error("uuid.v1(): Can't create more than 10M uuids/sec");
  _lastMSecs2 = msecs, _lastNSecs2 = nsecs, _clockseq2 = clockseq, msecs += 122192928e5;
  let tl = ((msecs & 268435455) * 1e4 + nsecs) % 4294967296;
  b[i++] = tl >>> 24 & 255, b[i++] = tl >>> 16 & 255, b[i++] = tl >>> 8 & 255, b[i++] = tl & 255;
  let tmh = msecs / 4294967296 * 1e4 & 268435455;
  b[i++] = tmh >>> 8 & 255, b[i++] = tmh & 255, b[i++] = tmh >>> 24 & 15 | 16, b[i++] = tmh >>> 16 & 255, b[i++] = clockseq >>> 8 | 128, b[i++] = clockseq & 255;
  for (let n = 0; n < 6; ++n)
    b[i + n] = node[n];
  return buf || stringify_default2(b);
}
var _nodeId2, _clockseq2, _lastMSecs2, _lastNSecs2, v1_default2, init_v12 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/v1.js"() {
    init_rng2();
    init_stringify2();
    _lastMSecs2 = 0, _lastNSecs2 = 0;
    v1_default2 = v12;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/parse.js
function parse2(uuid) {
  if (!validate_default2(uuid))
    throw TypeError("Invalid UUID");
  let v, arr = new Uint8Array(16);
  return arr[0] = (v = parseInt(uuid.slice(0, 8), 16)) >>> 24, arr[1] = v >>> 16 & 255, arr[2] = v >>> 8 & 255, arr[3] = v & 255, arr[4] = (v = parseInt(uuid.slice(9, 13), 16)) >>> 8, arr[5] = v & 255, arr[6] = (v = parseInt(uuid.slice(14, 18), 16)) >>> 8, arr[7] = v & 255, arr[8] = (v = parseInt(uuid.slice(19, 23), 16)) >>> 8, arr[9] = v & 255, arr[10] = (v = parseInt(uuid.slice(24, 36), 16)) / 1099511627776 & 255, arr[11] = v / 4294967296 & 255, arr[12] = v >>> 24 & 255, arr[13] = v >>> 16 & 255, arr[14] = v >>> 8 & 255, arr[15] = v & 255, arr;
}
var parse_default2, init_parse2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/parse.js"() {
    init_validate2();
    parse_default2 = parse2;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/v35.js
function stringToBytes2(str) {
  str = unescape(encodeURIComponent(str));
  let bytes = [];
  for (let i = 0; i < str.length; ++i)
    bytes.push(str.charCodeAt(i));
  return bytes;
}
function v35_default(name, version3, hashfunc) {
  function generateUUID(value, namespace, buf, offset) {
    if (typeof value == "string" && (value = stringToBytes2(value)), typeof namespace == "string" && (namespace = parse_default2(namespace)), namespace.length !== 16)
      throw TypeError("Namespace must be array-like (16 iterable integer values, 0-255)");
    let bytes = new Uint8Array(16 + value.length);
    if (bytes.set(namespace), bytes.set(value, namespace.length), bytes = hashfunc(bytes), bytes[6] = bytes[6] & 15 | version3, bytes[8] = bytes[8] & 63 | 128, buf) {
      offset = offset || 0;
      for (let i = 0; i < 16; ++i)
        buf[offset + i] = bytes[i];
      return buf;
    }
    return stringify_default2(bytes);
  }
  try {
    generateUUID.name = name;
  } catch {
  }
  return generateUUID.DNS = DNS2, generateUUID.URL = URL2, generateUUID;
}
var DNS2, URL2, init_v352 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/v35.js"() {
    init_stringify2();
    init_parse2();
    DNS2 = "6ba7b810-9dad-11d1-80b4-00c04fd430c8", URL2 = "6ba7b811-9dad-11d1-80b4-00c04fd430c8";
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/md5.js
function md52(bytes) {
  return Array.isArray(bytes) ? bytes = Buffer.from(bytes) : typeof bytes == "string" && (bytes = Buffer.from(bytes, "utf8")), import_crypto2.default.createHash("md5").update(bytes).digest();
}
var import_crypto2, md5_default2, init_md52 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/md5.js"() {
    import_crypto2 = __toESM(require("crypto"));
    md5_default2 = md52;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/v3.js
var v32, v3_default2, init_v32 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/v3.js"() {
    init_v352();
    init_md52();
    v32 = v35_default("v3", 48, md5_default2), v3_default2 = v32;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/v4.js
function v42(options, buf, offset) {
  options = options || {};
  let rnds = options.random || (options.rng || rng2)();
  if (rnds[6] = rnds[6] & 15 | 64, rnds[8] = rnds[8] & 63 | 128, buf) {
    offset = offset || 0;
    for (let i = 0; i < 16; ++i)
      buf[offset + i] = rnds[i];
    return buf;
  }
  return stringify_default2(rnds);
}
var v4_default2, init_v42 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/v4.js"() {
    init_rng2();
    init_stringify2();
    v4_default2 = v42;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/sha1.js
function sha12(bytes) {
  return Array.isArray(bytes) ? bytes = Buffer.from(bytes) : typeof bytes == "string" && (bytes = Buffer.from(bytes, "utf8")), import_crypto3.default.createHash("sha1").update(bytes).digest();
}
var import_crypto3, sha1_default2, init_sha12 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/sha1.js"() {
    import_crypto3 = __toESM(require("crypto"));
    sha1_default2 = sha12;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/v5.js
var v52, v5_default2, init_v52 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/v5.js"() {
    init_v352();
    init_sha12();
    v52 = v35_default("v5", 80, sha1_default2), v5_default2 = v52;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/nil.js
var nil_default2, init_nil2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/nil.js"() {
    nil_default2 = "00000000-0000-0000-0000-000000000000";
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/version.js
function version2(uuid) {
  if (!validate_default2(uuid))
    throw TypeError("Invalid UUID");
  return parseInt(uuid.substr(14, 1), 16);
}
var version_default2, init_version2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/version.js"() {
    init_validate2();
    version_default2 = version2;
  }
});

// node_modules/hyperid/node_modules/uuid/dist/esm-node/index.js
var esm_node_exports2 = {};
__export(esm_node_exports2, {
  NIL: () => nil_default2,
  parse: () => parse_default2,
  stringify: () => stringify_default2,
  v1: () => v1_default2,
  v3: () => v3_default2,
  v4: () => v4_default2,
  v5: () => v5_default2,
  validate: () => validate_default2,
  version: () => version_default2
});
var init_esm_node2 = __esm({
  "node_modules/hyperid/node_modules/uuid/dist/esm-node/index.js"() {
    init_v12();
    init_v32();
    init_v42();
    init_v52();
    init_nil2();
    init_version2();
    init_validate2();
    init_stringify2();
    init_parse2();
  }
});

// node_modules/hyperid/uuid-node.js
var require_uuid_node = __commonJS({
  "node_modules/hyperid/uuid-node.js"(exports2, module2) {
    "use strict";
    var uuid = (init_esm_node2(), __toCommonJS(esm_node_exports2)), crypto9 = require("crypto");
    module2.exports = typeof crypto9.randomUUID == "function" ? crypto9.randomUUID : uuid.v4;
  }
});

// node_modules/uuid-parse/uuid-parse.js
var require_uuid_parse = __commonJS({
  "node_modules/uuid-parse/uuid-parse.js"(exports2, module2) {
    "use strict";
    var _byteToHex = [], _hexToByte = {};
    for (i = 0; i < 256; i++)
      _byteToHex[i] = (i + 256).toString(16).substr(1), _hexToByte[_byteToHex[i]] = i;
    var i;
    function parse3(s, buf, offset) {
      var i2 = buf && offset || 0, ii = 0;
      for (buf = buf || [], s.toLowerCase().replace(/[0-9a-f]{2}/g, function(oct) {
        ii < 16 && (buf[i2 + ii++] = _hexToByte[oct]);
      }); ii < 16; )
        buf[i2 + ii++] = 0;
      return buf;
    }
    function unparse(buf, offset) {
      var i2 = offset || 0, bth = _byteToHex;
      return bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]] + "-" + bth[buf[i2++]] + bth[buf[i2++]] + "-" + bth[buf[i2++]] + bth[buf[i2++]] + "-" + bth[buf[i2++]] + bth[buf[i2++]] + "-" + bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]] + bth[buf[i2++]];
    }
    module2.exports = {
      parse: parse3,
      unparse
    };
  }
});

// node_modules/base64-js/index.js
var require_base64_js = __commonJS({
  "node_modules/base64-js/index.js"(exports2) {
    "use strict";
    exports2.byteLength = byteLength;
    exports2.toByteArray = toByteArray;
    exports2.fromByteArray = fromByteArray;
    var lookup = [], revLookup = [], Arr = typeof Uint8Array < "u" ? Uint8Array : Array, code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (i = 0, len = code.length; i < len; ++i)
      lookup[i] = code[i], revLookup[code.charCodeAt(i)] = i;
    var i, len;
    revLookup[45] = 62;
    revLookup[95] = 63;
    function getLens(b64) {
      var len2 = b64.length;
      if (len2 % 4 > 0)
        throw new Error("Invalid string. Length must be a multiple of 4");
      var validLen = b64.indexOf("=");
      validLen === -1 && (validLen = len2);
      var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
      return [validLen, placeHoldersLen];
    }
    function byteLength(b64) {
      var lens = getLens(b64), validLen = lens[0], placeHoldersLen = lens[1];
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    function _byteLength(b64, validLen, placeHoldersLen) {
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    function toByteArray(b64) {
      var tmp, lens = getLens(b64), validLen = lens[0], placeHoldersLen = lens[1], arr = new Arr(_byteLength(b64, validLen, placeHoldersLen)), curByte = 0, len2 = placeHoldersLen > 0 ? validLen - 4 : validLen, i2;
      for (i2 = 0; i2 < len2; i2 += 4)
        tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)], arr[curByte++] = tmp >> 16 & 255, arr[curByte++] = tmp >> 8 & 255, arr[curByte++] = tmp & 255;
      return placeHoldersLen === 2 && (tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4, arr[curByte++] = tmp & 255), placeHoldersLen === 1 && (tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2, arr[curByte++] = tmp >> 8 & 255, arr[curByte++] = tmp & 255), arr;
    }
    function tripletToBase64(num) {
      return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
    }
    function encodeChunk(uint8, start2, end) {
      for (var tmp, output = [], i2 = start2; i2 < end; i2 += 3)
        tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255), output.push(tripletToBase64(tmp));
      return output.join("");
    }
    function fromByteArray(uint8) {
      for (var tmp, len2 = uint8.length, extraBytes = len2 % 3, parts = [], maxChunkLength = 16383, i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength)
        parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
      return extraBytes === 1 ? (tmp = uint8[len2 - 1], parts.push(
        lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
      )) : extraBytes === 2 && (tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1], parts.push(
        lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
      )), parts.join("");
    }
  }
});

// node_modules/ieee754/index.js
var require_ieee754 = __commonJS({
  "node_modules/ieee754/index.js"(exports2) {
    /*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> */
    exports2.read = function(buffer, offset, isLE, mLen, nBytes) {
      var e, m, eLen = nBytes * 8 - mLen - 1, eMax = (1 << eLen) - 1, eBias = eMax >> 1, nBits = -7, i = isLE ? nBytes - 1 : 0, d = isLE ? -1 : 1, s = buffer[offset + i];
      for (i += d, e = s & (1 << -nBits) - 1, s >>= -nBits, nBits += eLen; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8)
        ;
      for (m = e & (1 << -nBits) - 1, e >>= -nBits, nBits += mLen; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8)
        ;
      if (e === 0)
        e = 1 - eBias;
      else {
        if (e === eMax)
          return m ? NaN : (s ? -1 : 1) * (1 / 0);
        m = m + Math.pow(2, mLen), e = e - eBias;
      }
      return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
    };
    exports2.write = function(buffer, value, offset, isLE, mLen, nBytes) {
      var e, m, c, eLen = nBytes * 8 - mLen - 1, eMax = (1 << eLen) - 1, eBias = eMax >> 1, rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0, i = isLE ? 0 : nBytes - 1, d = isLE ? 1 : -1, s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
      for (value = Math.abs(value), isNaN(value) || value === 1 / 0 ? (m = isNaN(value) ? 1 : 0, e = eMax) : (e = Math.floor(Math.log(value) / Math.LN2), value * (c = Math.pow(2, -e)) < 1 && (e--, c *= 2), e + eBias >= 1 ? value += rt / c : value += rt * Math.pow(2, 1 - eBias), value * c >= 2 && (e++, c /= 2), e + eBias >= eMax ? (m = 0, e = eMax) : e + eBias >= 1 ? (m = (value * c - 1) * Math.pow(2, mLen), e = e + eBias) : (m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen), e = 0)); mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8)
        ;
      for (e = e << mLen | m, eLen += mLen; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8)
        ;
      buffer[offset + i - d] |= s * 128;
    };
  }
});

// node_modules/buffer/index.js
var require_buffer = __commonJS({
  "node_modules/buffer/index.js"(exports2) {
    "use strict";
    /*!
     * The buffer module from node.js, for the browser.
     *
     * @author   Feross Aboukhadijeh <https://feross.org>
     * @license  MIT
     */
    var base64 = require_base64_js(), ieee754 = require_ieee754(), customInspectSymbol = typeof Symbol == "function" && typeof Symbol.for == "function" ? Symbol.for("nodejs.util.inspect.custom") : null;
    exports2.Buffer = Buffer2;
    exports2.SlowBuffer = SlowBuffer;
    exports2.INSPECT_MAX_BYTES = 50;
    var K_MAX_LENGTH = 2147483647;
    exports2.kMaxLength = K_MAX_LENGTH;
    Buffer2.TYPED_ARRAY_SUPPORT = typedArraySupport();
    !Buffer2.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function" && console.error(
      "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
    );
    function typedArraySupport() {
      try {
        var arr = new Uint8Array(1), proto = { foo: function() {
          return 42;
        } };
        return Object.setPrototypeOf(proto, Uint8Array.prototype), Object.setPrototypeOf(arr, proto), arr.foo() === 42;
      } catch {
        return !1;
      }
    }
    Object.defineProperty(Buffer2.prototype, "parent", {
      enumerable: !0,
      get: function() {
        if (Buffer2.isBuffer(this))
          return this.buffer;
      }
    });
    Object.defineProperty(Buffer2.prototype, "offset", {
      enumerable: !0,
      get: function() {
        if (Buffer2.isBuffer(this))
          return this.byteOffset;
      }
    });
    function createBuffer(length) {
      if (length > K_MAX_LENGTH)
        throw new RangeError('The value "' + length + '" is invalid for option "size"');
      var buf = new Uint8Array(length);
      return Object.setPrototypeOf(buf, Buffer2.prototype), buf;
    }
    function Buffer2(arg2, encodingOrOffset, length) {
      if (typeof arg2 == "number") {
        if (typeof encodingOrOffset == "string")
          throw new TypeError(
            'The "string" argument must be of type string. Received type number'
          );
        return allocUnsafe(arg2);
      }
      return from(arg2, encodingOrOffset, length);
    }
    Buffer2.poolSize = 8192;
    function from(value, encodingOrOffset, length) {
      if (typeof value == "string")
        return fromString(value, encodingOrOffset);
      if (ArrayBuffer.isView(value))
        return fromArrayView(value);
      if (value == null)
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer) || typeof SharedArrayBuffer < "u" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer)))
        return fromArrayBuffer(value, encodingOrOffset, length);
      if (typeof value == "number")
        throw new TypeError(
          'The "value" argument must not be of type number. Received type number'
        );
      var valueOf = value.valueOf && value.valueOf();
      if (valueOf != null && valueOf !== value)
        return Buffer2.from(valueOf, encodingOrOffset, length);
      var b = fromObject(value);
      if (b) return b;
      if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] == "function")
        return Buffer2.from(
          value[Symbol.toPrimitive]("string"),
          encodingOrOffset,
          length
        );
      throw new TypeError(
        "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
      );
    }
    Buffer2.from = function(value, encodingOrOffset, length) {
      return from(value, encodingOrOffset, length);
    };
    Object.setPrototypeOf(Buffer2.prototype, Uint8Array.prototype);
    Object.setPrototypeOf(Buffer2, Uint8Array);
    function assertSize(size) {
      if (typeof size != "number")
        throw new TypeError('"size" argument must be of type number');
      if (size < 0)
        throw new RangeError('The value "' + size + '" is invalid for option "size"');
    }
    function alloc(size, fill, encoding) {
      return assertSize(size), size <= 0 ? createBuffer(size) : fill !== void 0 ? typeof encoding == "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill) : createBuffer(size);
    }
    Buffer2.alloc = function(size, fill, encoding) {
      return alloc(size, fill, encoding);
    };
    function allocUnsafe(size) {
      return assertSize(size), createBuffer(size < 0 ? 0 : checked(size) | 0);
    }
    Buffer2.allocUnsafe = function(size) {
      return allocUnsafe(size);
    };
    Buffer2.allocUnsafeSlow = function(size) {
      return allocUnsafe(size);
    };
    function fromString(string, encoding) {
      if ((typeof encoding != "string" || encoding === "") && (encoding = "utf8"), !Buffer2.isEncoding(encoding))
        throw new TypeError("Unknown encoding: " + encoding);
      var length = byteLength(string, encoding) | 0, buf = createBuffer(length), actual = buf.write(string, encoding);
      return actual !== length && (buf = buf.slice(0, actual)), buf;
    }
    function fromArrayLike(array) {
      for (var length = array.length < 0 ? 0 : checked(array.length) | 0, buf = createBuffer(length), i = 0; i < length; i += 1)
        buf[i] = array[i] & 255;
      return buf;
    }
    function fromArrayView(arrayView) {
      if (isInstance(arrayView, Uint8Array)) {
        var copy = new Uint8Array(arrayView);
        return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
      }
      return fromArrayLike(arrayView);
    }
    function fromArrayBuffer(array, byteOffset, length) {
      if (byteOffset < 0 || array.byteLength < byteOffset)
        throw new RangeError('"offset" is outside of buffer bounds');
      if (array.byteLength < byteOffset + (length || 0))
        throw new RangeError('"length" is outside of buffer bounds');
      var buf;
      return byteOffset === void 0 && length === void 0 ? buf = new Uint8Array(array) : length === void 0 ? buf = new Uint8Array(array, byteOffset) : buf = new Uint8Array(array, byteOffset, length), Object.setPrototypeOf(buf, Buffer2.prototype), buf;
    }
    function fromObject(obj) {
      if (Buffer2.isBuffer(obj)) {
        var len = checked(obj.length) | 0, buf = createBuffer(len);
        return buf.length === 0 || obj.copy(buf, 0, 0, len), buf;
      }
      if (obj.length !== void 0)
        return typeof obj.length != "number" || numberIsNaN(obj.length) ? createBuffer(0) : fromArrayLike(obj);
      if (obj.type === "Buffer" && Array.isArray(obj.data))
        return fromArrayLike(obj.data);
    }
    function checked(length) {
      if (length >= K_MAX_LENGTH)
        throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
      return length | 0;
    }
    function SlowBuffer(length) {
      return +length != length && (length = 0), Buffer2.alloc(+length);
    }
    Buffer2.isBuffer = function(b) {
      return b != null && b._isBuffer === !0 && b !== Buffer2.prototype;
    };
    Buffer2.compare = function(a, b) {
      if (isInstance(a, Uint8Array) && (a = Buffer2.from(a, a.offset, a.byteLength)), isInstance(b, Uint8Array) && (b = Buffer2.from(b, b.offset, b.byteLength)), !Buffer2.isBuffer(a) || !Buffer2.isBuffer(b))
        throw new TypeError(
          'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
        );
      if (a === b) return 0;
      for (var x = a.length, y = b.length, i = 0, len = Math.min(x, y); i < len; ++i)
        if (a[i] !== b[i]) {
          x = a[i], y = b[i];
          break;
        }
      return x < y ? -1 : y < x ? 1 : 0;
    };
    Buffer2.isEncoding = function(encoding) {
      switch (String(encoding).toLowerCase()) {
        case "hex":
        case "utf8":
        case "utf-8":
        case "ascii":
        case "latin1":
        case "binary":
        case "base64":
        case "ucs2":
        case "ucs-2":
        case "utf16le":
        case "utf-16le":
          return !0;
        default:
          return !1;
      }
    };
    Buffer2.concat = function(list, length) {
      if (!Array.isArray(list))
        throw new TypeError('"list" argument must be an Array of Buffers');
      if (list.length === 0)
        return Buffer2.alloc(0);
      var i;
      if (length === void 0)
        for (length = 0, i = 0; i < list.length; ++i)
          length += list[i].length;
      var buffer = Buffer2.allocUnsafe(length), pos = 0;
      for (i = 0; i < list.length; ++i) {
        var buf = list[i];
        if (isInstance(buf, Uint8Array))
          pos + buf.length > buffer.length ? Buffer2.from(buf).copy(buffer, pos) : Uint8Array.prototype.set.call(
            buffer,
            buf,
            pos
          );
        else if (Buffer2.isBuffer(buf))
          buf.copy(buffer, pos);
        else
          throw new TypeError('"list" argument must be an Array of Buffers');
        pos += buf.length;
      }
      return buffer;
    };
    function byteLength(string, encoding) {
      if (Buffer2.isBuffer(string))
        return string.length;
      if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer))
        return string.byteLength;
      if (typeof string != "string")
        throw new TypeError(
          'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
        );
      var len = string.length, mustMatch = arguments.length > 2 && arguments[2] === !0;
      if (!mustMatch && len === 0) return 0;
      for (var loweredCase = !1; ; )
        switch (encoding) {
          case "ascii":
          case "latin1":
          case "binary":
            return len;
          case "utf8":
          case "utf-8":
            return utf8ToBytes(string).length;
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return len * 2;
          case "hex":
            return len >>> 1;
          case "base64":
            return base64ToBytes(string).length;
          default:
            if (loweredCase)
              return mustMatch ? -1 : utf8ToBytes(string).length;
            encoding = ("" + encoding).toLowerCase(), loweredCase = !0;
        }
    }
    Buffer2.byteLength = byteLength;
    function slowToString(encoding, start2, end) {
      var loweredCase = !1;
      if ((start2 === void 0 || start2 < 0) && (start2 = 0), start2 > this.length || ((end === void 0 || end > this.length) && (end = this.length), end <= 0) || (end >>>= 0, start2 >>>= 0, end <= start2))
        return "";
      for (encoding || (encoding = "utf8"); ; )
        switch (encoding) {
          case "hex":
            return hexSlice(this, start2, end);
          case "utf8":
          case "utf-8":
            return utf8Slice(this, start2, end);
          case "ascii":
            return asciiSlice(this, start2, end);
          case "latin1":
          case "binary":
            return latin1Slice(this, start2, end);
          case "base64":
            return base64Slice(this, start2, end);
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return utf16leSlice(this, start2, end);
          default:
            if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
            encoding = (encoding + "").toLowerCase(), loweredCase = !0;
        }
    }
    Buffer2.prototype._isBuffer = !0;
    function swap(b, n, m) {
      var i = b[n];
      b[n] = b[m], b[m] = i;
    }
    Buffer2.prototype.swap16 = function() {
      var len = this.length;
      if (len % 2 !== 0)
        throw new RangeError("Buffer size must be a multiple of 16-bits");
      for (var i = 0; i < len; i += 2)
        swap(this, i, i + 1);
      return this;
    };
    Buffer2.prototype.swap32 = function() {
      var len = this.length;
      if (len % 4 !== 0)
        throw new RangeError("Buffer size must be a multiple of 32-bits");
      for (var i = 0; i < len; i += 4)
        swap(this, i, i + 3), swap(this, i + 1, i + 2);
      return this;
    };
    Buffer2.prototype.swap64 = function() {
      var len = this.length;
      if (len % 8 !== 0)
        throw new RangeError("Buffer size must be a multiple of 64-bits");
      for (var i = 0; i < len; i += 8)
        swap(this, i, i + 7), swap(this, i + 1, i + 6), swap(this, i + 2, i + 5), swap(this, i + 3, i + 4);
      return this;
    };
    Buffer2.prototype.toString = function() {
      var length = this.length;
      return length === 0 ? "" : arguments.length === 0 ? utf8Slice(this, 0, length) : slowToString.apply(this, arguments);
    };
    Buffer2.prototype.toLocaleString = Buffer2.prototype.toString;
    Buffer2.prototype.equals = function(b) {
      if (!Buffer2.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
      return this === b ? !0 : Buffer2.compare(this, b) === 0;
    };
    Buffer2.prototype.inspect = function() {
      var str = "", max = exports2.INSPECT_MAX_BYTES;
      return str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim(), this.length > max && (str += " ... "), "<Buffer " + str + ">";
    };
    customInspectSymbol && (Buffer2.prototype[customInspectSymbol] = Buffer2.prototype.inspect);
    Buffer2.prototype.compare = function(target, start2, end, thisStart, thisEnd) {
      if (isInstance(target, Uint8Array) && (target = Buffer2.from(target, target.offset, target.byteLength)), !Buffer2.isBuffer(target))
        throw new TypeError(
          'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
        );
      if (start2 === void 0 && (start2 = 0), end === void 0 && (end = target ? target.length : 0), thisStart === void 0 && (thisStart = 0), thisEnd === void 0 && (thisEnd = this.length), start2 < 0 || end > target.length || thisStart < 0 || thisEnd > this.length)
        throw new RangeError("out of range index");
      if (thisStart >= thisEnd && start2 >= end)
        return 0;
      if (thisStart >= thisEnd)
        return -1;
      if (start2 >= end)
        return 1;
      if (start2 >>>= 0, end >>>= 0, thisStart >>>= 0, thisEnd >>>= 0, this === target) return 0;
      for (var x = thisEnd - thisStart, y = end - start2, len = Math.min(x, y), thisCopy = this.slice(thisStart, thisEnd), targetCopy = target.slice(start2, end), i = 0; i < len; ++i)
        if (thisCopy[i] !== targetCopy[i]) {
          x = thisCopy[i], y = targetCopy[i];
          break;
        }
      return x < y ? -1 : y < x ? 1 : 0;
    };
    function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
      if (buffer.length === 0) return -1;
      if (typeof byteOffset == "string" ? (encoding = byteOffset, byteOffset = 0) : byteOffset > 2147483647 ? byteOffset = 2147483647 : byteOffset < -2147483648 && (byteOffset = -2147483648), byteOffset = +byteOffset, numberIsNaN(byteOffset) && (byteOffset = dir ? 0 : buffer.length - 1), byteOffset < 0 && (byteOffset = buffer.length + byteOffset), byteOffset >= buffer.length) {
        if (dir) return -1;
        byteOffset = buffer.length - 1;
      } else if (byteOffset < 0)
        if (dir) byteOffset = 0;
        else return -1;
      if (typeof val == "string" && (val = Buffer2.from(val, encoding)), Buffer2.isBuffer(val))
        return val.length === 0 ? -1 : arrayIndexOf(buffer, val, byteOffset, encoding, dir);
      if (typeof val == "number")
        return val = val & 255, typeof Uint8Array.prototype.indexOf == "function" ? dir ? Uint8Array.prototype.indexOf.call(buffer, val, byteOffset) : Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset) : arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
      throw new TypeError("val must be string, number or Buffer");
    }
    function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
      var indexSize = 1, arrLength = arr.length, valLength = val.length;
      if (encoding !== void 0 && (encoding = String(encoding).toLowerCase(), encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le")) {
        if (arr.length < 2 || val.length < 2)
          return -1;
        indexSize = 2, arrLength /= 2, valLength /= 2, byteOffset /= 2;
      }
      function read(buf, i2) {
        return indexSize === 1 ? buf[i2] : buf.readUInt16BE(i2 * indexSize);
      }
      var i;
      if (dir) {
        var foundIndex = -1;
        for (i = byteOffset; i < arrLength; i++)
          if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
            if (foundIndex === -1 && (foundIndex = i), i - foundIndex + 1 === valLength) return foundIndex * indexSize;
          } else
            foundIndex !== -1 && (i -= i - foundIndex), foundIndex = -1;
      } else
        for (byteOffset + valLength > arrLength && (byteOffset = arrLength - valLength), i = byteOffset; i >= 0; i--) {
          for (var found = !0, j = 0; j < valLength; j++)
            if (read(arr, i + j) !== read(val, j)) {
              found = !1;
              break;
            }
          if (found) return i;
        }
      return -1;
    }
    Buffer2.prototype.includes = function(val, byteOffset, encoding) {
      return this.indexOf(val, byteOffset, encoding) !== -1;
    };
    Buffer2.prototype.indexOf = function(val, byteOffset, encoding) {
      return bidirectionalIndexOf(this, val, byteOffset, encoding, !0);
    };
    Buffer2.prototype.lastIndexOf = function(val, byteOffset, encoding) {
      return bidirectionalIndexOf(this, val, byteOffset, encoding, !1);
    };
    function hexWrite(buf, string, offset, length) {
      offset = Number(offset) || 0;
      var remaining = buf.length - offset;
      length ? (length = Number(length), length > remaining && (length = remaining)) : length = remaining;
      var strLen = string.length;
      length > strLen / 2 && (length = strLen / 2);
      for (var i = 0; i < length; ++i) {
        var parsed = parseInt(string.substr(i * 2, 2), 16);
        if (numberIsNaN(parsed)) return i;
        buf[offset + i] = parsed;
      }
      return i;
    }
    function utf8Write(buf, string, offset, length) {
      return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
    }
    function asciiWrite(buf, string, offset, length) {
      return blitBuffer(asciiToBytes(string), buf, offset, length);
    }
    function base64Write(buf, string, offset, length) {
      return blitBuffer(base64ToBytes(string), buf, offset, length);
    }
    function ucs2Write(buf, string, offset, length) {
      return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
    }
    Buffer2.prototype.write = function(string, offset, length, encoding) {
      if (offset === void 0)
        encoding = "utf8", length = this.length, offset = 0;
      else if (length === void 0 && typeof offset == "string")
        encoding = offset, length = this.length, offset = 0;
      else if (isFinite(offset))
        offset = offset >>> 0, isFinite(length) ? (length = length >>> 0, encoding === void 0 && (encoding = "utf8")) : (encoding = length, length = void 0);
      else
        throw new Error(
          "Buffer.write(string, encoding, offset[, length]) is no longer supported"
        );
      var remaining = this.length - offset;
      if ((length === void 0 || length > remaining) && (length = remaining), string.length > 0 && (length < 0 || offset < 0) || offset > this.length)
        throw new RangeError("Attempt to write outside buffer bounds");
      encoding || (encoding = "utf8");
      for (var loweredCase = !1; ; )
        switch (encoding) {
          case "hex":
            return hexWrite(this, string, offset, length);
          case "utf8":
          case "utf-8":
            return utf8Write(this, string, offset, length);
          case "ascii":
          case "latin1":
          case "binary":
            return asciiWrite(this, string, offset, length);
          case "base64":
            return base64Write(this, string, offset, length);
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return ucs2Write(this, string, offset, length);
          default:
            if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
            encoding = ("" + encoding).toLowerCase(), loweredCase = !0;
        }
    };
    Buffer2.prototype.toJSON = function() {
      return {
        type: "Buffer",
        data: Array.prototype.slice.call(this._arr || this, 0)
      };
    };
    function base64Slice(buf, start2, end) {
      return start2 === 0 && end === buf.length ? base64.fromByteArray(buf) : base64.fromByteArray(buf.slice(start2, end));
    }
    function utf8Slice(buf, start2, end) {
      end = Math.min(buf.length, end);
      for (var res = [], i = start2; i < end; ) {
        var firstByte = buf[i], codePoint = null, bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
        if (i + bytesPerSequence <= end) {
          var secondByte, thirdByte, fourthByte, tempCodePoint;
          switch (bytesPerSequence) {
            case 1:
              firstByte < 128 && (codePoint = firstByte);
              break;
            case 2:
              secondByte = buf[i + 1], (secondByte & 192) === 128 && (tempCodePoint = (firstByte & 31) << 6 | secondByte & 63, tempCodePoint > 127 && (codePoint = tempCodePoint));
              break;
            case 3:
              secondByte = buf[i + 1], thirdByte = buf[i + 2], (secondByte & 192) === 128 && (thirdByte & 192) === 128 && (tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63, tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343) && (codePoint = tempCodePoint));
              break;
            case 4:
              secondByte = buf[i + 1], thirdByte = buf[i + 2], fourthByte = buf[i + 3], (secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128 && (tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63, tempCodePoint > 65535 && tempCodePoint < 1114112 && (codePoint = tempCodePoint));
          }
        }
        codePoint === null ? (codePoint = 65533, bytesPerSequence = 1) : codePoint > 65535 && (codePoint -= 65536, res.push(codePoint >>> 10 & 1023 | 55296), codePoint = 56320 | codePoint & 1023), res.push(codePoint), i += bytesPerSequence;
      }
      return decodeCodePointsArray(res);
    }
    var MAX_ARGUMENTS_LENGTH = 4096;
    function decodeCodePointsArray(codePoints) {
      var len = codePoints.length;
      if (len <= MAX_ARGUMENTS_LENGTH)
        return String.fromCharCode.apply(String, codePoints);
      for (var res = "", i = 0; i < len; )
        res += String.fromCharCode.apply(
          String,
          codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
        );
      return res;
    }
    function asciiSlice(buf, start2, end) {
      var ret = "";
      end = Math.min(buf.length, end);
      for (var i = start2; i < end; ++i)
        ret += String.fromCharCode(buf[i] & 127);
      return ret;
    }
    function latin1Slice(buf, start2, end) {
      var ret = "";
      end = Math.min(buf.length, end);
      for (var i = start2; i < end; ++i)
        ret += String.fromCharCode(buf[i]);
      return ret;
    }
    function hexSlice(buf, start2, end) {
      var len = buf.length;
      (!start2 || start2 < 0) && (start2 = 0), (!end || end < 0 || end > len) && (end = len);
      for (var out = "", i = start2; i < end; ++i)
        out += hexSliceLookupTable[buf[i]];
      return out;
    }
    function utf16leSlice(buf, start2, end) {
      for (var bytes = buf.slice(start2, end), res = "", i = 0; i < bytes.length - 1; i += 2)
        res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
      return res;
    }
    Buffer2.prototype.slice = function(start2, end) {
      var len = this.length;
      start2 = ~~start2, end = end === void 0 ? len : ~~end, start2 < 0 ? (start2 += len, start2 < 0 && (start2 = 0)) : start2 > len && (start2 = len), end < 0 ? (end += len, end < 0 && (end = 0)) : end > len && (end = len), end < start2 && (end = start2);
      var newBuf = this.subarray(start2, end);
      return Object.setPrototypeOf(newBuf, Buffer2.prototype), newBuf;
    };
    function checkOffset(offset, ext, length) {
      if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
      if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
    }
    Buffer2.prototype.readUintLE = Buffer2.prototype.readUIntLE = function(offset, byteLength2, noAssert) {
      offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, noAssert || checkOffset(offset, byteLength2, this.length);
      for (var val = this[offset], mul = 1, i = 0; ++i < byteLength2 && (mul *= 256); )
        val += this[offset + i] * mul;
      return val;
    };
    Buffer2.prototype.readUintBE = Buffer2.prototype.readUIntBE = function(offset, byteLength2, noAssert) {
      offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, noAssert || checkOffset(offset, byteLength2, this.length);
      for (var val = this[offset + --byteLength2], mul = 1; byteLength2 > 0 && (mul *= 256); )
        val += this[offset + --byteLength2] * mul;
      return val;
    };
    Buffer2.prototype.readUint8 = Buffer2.prototype.readUInt8 = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 1, this.length), this[offset];
    };
    Buffer2.prototype.readUint16LE = Buffer2.prototype.readUInt16LE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 2, this.length), this[offset] | this[offset + 1] << 8;
    };
    Buffer2.prototype.readUint16BE = Buffer2.prototype.readUInt16BE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 2, this.length), this[offset] << 8 | this[offset + 1];
    };
    Buffer2.prototype.readUint32LE = Buffer2.prototype.readUInt32LE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
    };
    Buffer2.prototype.readUint32BE = Buffer2.prototype.readUInt32BE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
    };
    Buffer2.prototype.readIntLE = function(offset, byteLength2, noAssert) {
      offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, noAssert || checkOffset(offset, byteLength2, this.length);
      for (var val = this[offset], mul = 1, i = 0; ++i < byteLength2 && (mul *= 256); )
        val += this[offset + i] * mul;
      return mul *= 128, val >= mul && (val -= Math.pow(2, 8 * byteLength2)), val;
    };
    Buffer2.prototype.readIntBE = function(offset, byteLength2, noAssert) {
      offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, noAssert || checkOffset(offset, byteLength2, this.length);
      for (var i = byteLength2, mul = 1, val = this[offset + --i]; i > 0 && (mul *= 256); )
        val += this[offset + --i] * mul;
      return mul *= 128, val >= mul && (val -= Math.pow(2, 8 * byteLength2)), val;
    };
    Buffer2.prototype.readInt8 = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 1, this.length), this[offset] & 128 ? (255 - this[offset] + 1) * -1 : this[offset];
    };
    Buffer2.prototype.readInt16LE = function(offset, noAssert) {
      offset = offset >>> 0, noAssert || checkOffset(offset, 2, this.length);
      var val = this[offset] | this[offset + 1] << 8;
      return val & 32768 ? val | 4294901760 : val;
    };
    Buffer2.prototype.readInt16BE = function(offset, noAssert) {
      offset = offset >>> 0, noAssert || checkOffset(offset, 2, this.length);
      var val = this[offset + 1] | this[offset] << 8;
      return val & 32768 ? val | 4294901760 : val;
    };
    Buffer2.prototype.readInt32LE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
    };
    Buffer2.prototype.readInt32BE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
    };
    Buffer2.prototype.readFloatLE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), ieee754.read(this, offset, !0, 23, 4);
    };
    Buffer2.prototype.readFloatBE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 4, this.length), ieee754.read(this, offset, !1, 23, 4);
    };
    Buffer2.prototype.readDoubleLE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 8, this.length), ieee754.read(this, offset, !0, 52, 8);
    };
    Buffer2.prototype.readDoubleBE = function(offset, noAssert) {
      return offset = offset >>> 0, noAssert || checkOffset(offset, 8, this.length), ieee754.read(this, offset, !1, 52, 8);
    };
    function checkInt(buf, value, offset, ext, max, min) {
      if (!Buffer2.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
      if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
      if (offset + ext > buf.length) throw new RangeError("Index out of range");
    }
    Buffer2.prototype.writeUintLE = Buffer2.prototype.writeUIntLE = function(value, offset, byteLength2, noAssert) {
      if (value = +value, offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, !noAssert) {
        var maxBytes = Math.pow(2, 8 * byteLength2) - 1;
        checkInt(this, value, offset, byteLength2, maxBytes, 0);
      }
      var mul = 1, i = 0;
      for (this[offset] = value & 255; ++i < byteLength2 && (mul *= 256); )
        this[offset + i] = value / mul & 255;
      return offset + byteLength2;
    };
    Buffer2.prototype.writeUintBE = Buffer2.prototype.writeUIntBE = function(value, offset, byteLength2, noAssert) {
      if (value = +value, offset = offset >>> 0, byteLength2 = byteLength2 >>> 0, !noAssert) {
        var maxBytes = Math.pow(2, 8 * byteLength2) - 1;
        checkInt(this, value, offset, byteLength2, maxBytes, 0);
      }
      var i = byteLength2 - 1, mul = 1;
      for (this[offset + i] = value & 255; --i >= 0 && (mul *= 256); )
        this[offset + i] = value / mul & 255;
      return offset + byteLength2;
    };
    Buffer2.prototype.writeUint8 = Buffer2.prototype.writeUInt8 = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 1, 255, 0), this[offset] = value & 255, offset + 1;
    };
    Buffer2.prototype.writeUint16LE = Buffer2.prototype.writeUInt16LE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 2, 65535, 0), this[offset] = value & 255, this[offset + 1] = value >>> 8, offset + 2;
    };
    Buffer2.prototype.writeUint16BE = Buffer2.prototype.writeUInt16BE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 2, 65535, 0), this[offset] = value >>> 8, this[offset + 1] = value & 255, offset + 2;
    };
    Buffer2.prototype.writeUint32LE = Buffer2.prototype.writeUInt32LE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 4, 4294967295, 0), this[offset + 3] = value >>> 24, this[offset + 2] = value >>> 16, this[offset + 1] = value >>> 8, this[offset] = value & 255, offset + 4;
    };
    Buffer2.prototype.writeUint32BE = Buffer2.prototype.writeUInt32BE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 4, 4294967295, 0), this[offset] = value >>> 24, this[offset + 1] = value >>> 16, this[offset + 2] = value >>> 8, this[offset + 3] = value & 255, offset + 4;
    };
    Buffer2.prototype.writeIntLE = function(value, offset, byteLength2, noAssert) {
      if (value = +value, offset = offset >>> 0, !noAssert) {
        var limit = Math.pow(2, 8 * byteLength2 - 1);
        checkInt(this, value, offset, byteLength2, limit - 1, -limit);
      }
      var i = 0, mul = 1, sub = 0;
      for (this[offset] = value & 255; ++i < byteLength2 && (mul *= 256); )
        value < 0 && sub === 0 && this[offset + i - 1] !== 0 && (sub = 1), this[offset + i] = (value / mul >> 0) - sub & 255;
      return offset + byteLength2;
    };
    Buffer2.prototype.writeIntBE = function(value, offset, byteLength2, noAssert) {
      if (value = +value, offset = offset >>> 0, !noAssert) {
        var limit = Math.pow(2, 8 * byteLength2 - 1);
        checkInt(this, value, offset, byteLength2, limit - 1, -limit);
      }
      var i = byteLength2 - 1, mul = 1, sub = 0;
      for (this[offset + i] = value & 255; --i >= 0 && (mul *= 256); )
        value < 0 && sub === 0 && this[offset + i + 1] !== 0 && (sub = 1), this[offset + i] = (value / mul >> 0) - sub & 255;
      return offset + byteLength2;
    };
    Buffer2.prototype.writeInt8 = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 1, 127, -128), value < 0 && (value = 255 + value + 1), this[offset] = value & 255, offset + 1;
    };
    Buffer2.prototype.writeInt16LE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 2, 32767, -32768), this[offset] = value & 255, this[offset + 1] = value >>> 8, offset + 2;
    };
    Buffer2.prototype.writeInt16BE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 2, 32767, -32768), this[offset] = value >>> 8, this[offset + 1] = value & 255, offset + 2;
    };
    Buffer2.prototype.writeInt32LE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 4, 2147483647, -2147483648), this[offset] = value & 255, this[offset + 1] = value >>> 8, this[offset + 2] = value >>> 16, this[offset + 3] = value >>> 24, offset + 4;
    };
    Buffer2.prototype.writeInt32BE = function(value, offset, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkInt(this, value, offset, 4, 2147483647, -2147483648), value < 0 && (value = 4294967295 + value + 1), this[offset] = value >>> 24, this[offset + 1] = value >>> 16, this[offset + 2] = value >>> 8, this[offset + 3] = value & 255, offset + 4;
    };
    function checkIEEE754(buf, value, offset, ext, max, min) {
      if (offset + ext > buf.length) throw new RangeError("Index out of range");
      if (offset < 0) throw new RangeError("Index out of range");
    }
    function writeFloat(buf, value, offset, littleEndian, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22), ieee754.write(buf, value, offset, littleEndian, 23, 4), offset + 4;
    }
    Buffer2.prototype.writeFloatLE = function(value, offset, noAssert) {
      return writeFloat(this, value, offset, !0, noAssert);
    };
    Buffer2.prototype.writeFloatBE = function(value, offset, noAssert) {
      return writeFloat(this, value, offset, !1, noAssert);
    };
    function writeDouble(buf, value, offset, littleEndian, noAssert) {
      return value = +value, offset = offset >>> 0, noAssert || checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292), ieee754.write(buf, value, offset, littleEndian, 52, 8), offset + 8;
    }
    Buffer2.prototype.writeDoubleLE = function(value, offset, noAssert) {
      return writeDouble(this, value, offset, !0, noAssert);
    };
    Buffer2.prototype.writeDoubleBE = function(value, offset, noAssert) {
      return writeDouble(this, value, offset, !1, noAssert);
    };
    Buffer2.prototype.copy = function(target, targetStart, start2, end) {
      if (!Buffer2.isBuffer(target)) throw new TypeError("argument should be a Buffer");
      if (start2 || (start2 = 0), !end && end !== 0 && (end = this.length), targetStart >= target.length && (targetStart = target.length), targetStart || (targetStart = 0), end > 0 && end < start2 && (end = start2), end === start2 || target.length === 0 || this.length === 0) return 0;
      if (targetStart < 0)
        throw new RangeError("targetStart out of bounds");
      if (start2 < 0 || start2 >= this.length) throw new RangeError("Index out of range");
      if (end < 0) throw new RangeError("sourceEnd out of bounds");
      end > this.length && (end = this.length), target.length - targetStart < end - start2 && (end = target.length - targetStart + start2);
      var len = end - start2;
      return this === target && typeof Uint8Array.prototype.copyWithin == "function" ? this.copyWithin(targetStart, start2, end) : Uint8Array.prototype.set.call(
        target,
        this.subarray(start2, end),
        targetStart
      ), len;
    };
    Buffer2.prototype.fill = function(val, start2, end, encoding) {
      if (typeof val == "string") {
        if (typeof start2 == "string" ? (encoding = start2, start2 = 0, end = this.length) : typeof end == "string" && (encoding = end, end = this.length), encoding !== void 0 && typeof encoding != "string")
          throw new TypeError("encoding must be a string");
        if (typeof encoding == "string" && !Buffer2.isEncoding(encoding))
          throw new TypeError("Unknown encoding: " + encoding);
        if (val.length === 1) {
          var code = val.charCodeAt(0);
          (encoding === "utf8" && code < 128 || encoding === "latin1") && (val = code);
        }
      } else typeof val == "number" ? val = val & 255 : typeof val == "boolean" && (val = Number(val));
      if (start2 < 0 || this.length < start2 || this.length < end)
        throw new RangeError("Out of range index");
      if (end <= start2)
        return this;
      start2 = start2 >>> 0, end = end === void 0 ? this.length : end >>> 0, val || (val = 0);
      var i;
      if (typeof val == "number")
        for (i = start2; i < end; ++i)
          this[i] = val;
      else {
        var bytes = Buffer2.isBuffer(val) ? val : Buffer2.from(val, encoding), len = bytes.length;
        if (len === 0)
          throw new TypeError('The value "' + val + '" is invalid for argument "value"');
        for (i = 0; i < end - start2; ++i)
          this[i + start2] = bytes[i % len];
      }
      return this;
    };
    var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
    function base64clean(str) {
      if (str = str.split("=")[0], str = str.trim().replace(INVALID_BASE64_RE, ""), str.length < 2) return "";
      for (; str.length % 4 !== 0; )
        str = str + "=";
      return str;
    }
    function utf8ToBytes(string, units) {
      units = units || 1 / 0;
      for (var codePoint, length = string.length, leadSurrogate = null, bytes = [], i = 0; i < length; ++i) {
        if (codePoint = string.charCodeAt(i), codePoint > 55295 && codePoint < 57344) {
          if (!leadSurrogate) {
            if (codePoint > 56319) {
              (units -= 3) > -1 && bytes.push(239, 191, 189);
              continue;
            } else if (i + 1 === length) {
              (units -= 3) > -1 && bytes.push(239, 191, 189);
              continue;
            }
            leadSurrogate = codePoint;
            continue;
          }
          if (codePoint < 56320) {
            (units -= 3) > -1 && bytes.push(239, 191, 189), leadSurrogate = codePoint;
            continue;
          }
          codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
        } else leadSurrogate && (units -= 3) > -1 && bytes.push(239, 191, 189);
        if (leadSurrogate = null, codePoint < 128) {
          if ((units -= 1) < 0) break;
          bytes.push(codePoint);
        } else if (codePoint < 2048) {
          if ((units -= 2) < 0) break;
          bytes.push(
            codePoint >> 6 | 192,
            codePoint & 63 | 128
          );
        } else if (codePoint < 65536) {
          if ((units -= 3) < 0) break;
          bytes.push(
            codePoint >> 12 | 224,
            codePoint >> 6 & 63 | 128,
            codePoint & 63 | 128
          );
        } else if (codePoint < 1114112) {
          if ((units -= 4) < 0) break;
          bytes.push(
            codePoint >> 18 | 240,
            codePoint >> 12 & 63 | 128,
            codePoint >> 6 & 63 | 128,
            codePoint & 63 | 128
          );
        } else
          throw new Error("Invalid code point");
      }
      return bytes;
    }
    function asciiToBytes(str) {
      for (var byteArray = [], i = 0; i < str.length; ++i)
        byteArray.push(str.charCodeAt(i) & 255);
      return byteArray;
    }
    function utf16leToBytes(str, units) {
      for (var c, hi, lo, byteArray = [], i = 0; i < str.length && !((units -= 2) < 0); ++i)
        c = str.charCodeAt(i), hi = c >> 8, lo = c % 256, byteArray.push(lo), byteArray.push(hi);
      return byteArray;
    }
    function base64ToBytes(str) {
      return base64.toByteArray(base64clean(str));
    }
    function blitBuffer(src, dst, offset, length) {
      for (var i = 0; i < length && !(i + offset >= dst.length || i >= src.length); ++i)
        dst[i + offset] = src[i];
      return i;
    }
    function isInstance(obj, type) {
      return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
    }
    function numberIsNaN(obj) {
      return obj !== obj;
    }
    var hexSliceLookupTable = function() {
      for (var alphabet = "0123456789abcdef", table = new Array(256), i = 0; i < 16; ++i)
        for (var i16 = i * 16, j = 0; j < 16; ++j)
          table[i16 + j] = alphabet[i] + alphabet[j];
      return table;
    }();
  }
});

// node_modules/hyperid/hyperid.js
var require_hyperid = __commonJS({
  "node_modules/hyperid/hyperid.js"(exports2, module2) {
    "use strict";
    var uuidv4 = require_uuid_node(), parser = require_uuid_parse(), Buffer2 = loadBuffer();
    function loadBuffer() {
      let b = require("buffer");
      return b && b.Buffer ? b.Buffer : require_buffer().Buffer;
    }
    var base64Padding = Buffer2.from("==", "base64");
    function hyperid(opts) {
      let fixedLength = !1, urlSafe = !1, maxInt = Math.pow(2, 31) - 1;
      typeof opts == "boolean" ? fixedLength = opts : (opts = opts || {}, maxInt = opts.maxInt || Math.pow(2, 31) - 1, urlSafe = !!opts.urlSafe, fixedLength = !!opts.fixedLength), generate.uuid = uuidv4(), generate.decode = decode;
      let id = baseId(generate.uuid, urlSafe), count = Math.floor(opts.startFrom || 0);
      if (isNaN(maxInt)) throw new Error(`maxInt must be a number. recieved ${opts.maxInt}`);
      if (isNaN(count) || !(maxInt > count && count >= 0))
        throw new Error([
          `when passed, opts.startFrom must be a number between 0 and ${maxInt}.`,
          "Only the integer part matters.",
          `- got: ${opts.startFrom}`
        ].join(`
`));
      return generate;
      function generate() {
        let result;
        return count === maxInt && (generate.uuid = uuidv4(), id = baseId(generate.uuid, urlSafe), count = 0), fixedLength ? result = id + `0000000000${count}`.slice(-10) : result = id + count, count = count + 1 | 0, result;
      }
    }
    function baseId(id, urlSafe) {
      let base64Id = Buffer2.concat([Buffer2.from(parser.parse(id)), base64Padding]).toString("base64");
      return urlSafe ? base64Id.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "-") : base64Id.replace(/=+$/, "/");
    }
    function decode(id, opts) {
      if (opts = opts || {}, !!opts.urlSafe && (id = id.replace(/-([^-]*)$/, "/$1").replace(/-/g, "+").replace(/_/g, "/")), id.length < 22)
        return null;
      let lastSlashIndex = id.lastIndexOf("/");
      if (lastSlashIndex === -1)
        return null;
      let uuidPart = id.substring(0, lastSlashIndex), countPart = Number(id.substring(lastSlashIndex + 1));
      return !uuidPart || isNaN(countPart) ? null : {
        uuid: parser.unparse(Buffer2.from(uuidPart + "==", "base64")),
        count: countPart
      };
    }
    module2.exports = hyperid;
    module2.exports.decode = decode;
  }
});

// node_modules/aedes/lib/handlers/connect.js
var require_connect = __commonJS({
  "node_modules/aedes/lib/handlers/connect.js"(exports2, module2) {
    "use strict";
    var retimer = require_retimer(), { pipeline } = require("stream"), write = require_write(), QoSPacket = require_qos_packet(), { through } = require_utils2(), handleSubscribe = require_subscribe(), uniqueId = require_hyperid()();
    function Connack(arg2) {
      this.cmd = "connack", this.returnCode = arg2.returnCode, this.sessionPresent = arg2.sessionPresent;
    }
    function ClientPacketStatus(client, packet) {
      this.client = client, this.packet = packet;
    }
    var connectActions = [
      authenticate,
      setKeepAlive,
      fetchSubs,
      restoreSubs,
      storeWill,
      registerClient,
      doConnack,
      emptyQueue
    ], errorMessages = [
      "",
      "unacceptable protocol version",
      "identifier rejected",
      "Server unavailable",
      "bad user name or password",
      "not authorized",
      "keep alive limit exceeded"
    ];
    function handleConnect(client, packet, done) {
      clearTimeout(client._connectTimer), client._connectTimer = null, client.connecting = !0, client.broker.preConnect(client, packet, negate);
      function negate(err, successful) {
        !err && successful === !0 ? setImmediate(init, client, packet, done) : (client.connecting = !1, done(err));
      }
    }
    function init(client, packet, done) {
      let clientId = packet.clientId, returnCode = 0;
      if ((packet.protocolVersion < 3 || packet.protocolVersion > 4) && (returnCode = 1), packet.protocolVersion === 3 && clientId.length > client.broker.maxClientsIdLength && (returnCode = 2), client.broker.keepaliveLimit && (!packet.keepalive || packet.keepalive > client.broker.keepaliveLimit) && (returnCode = 6), returnCode > 0) {
        let error = new Error(errorMessages[returnCode]);
        error.errorCode = returnCode, doConnack(
          { client, returnCode, sessionPresent: !1 },
          done.bind(this, error)
        );
        return;
      }
      client.id = clientId || "aedes_" + uniqueId(), client.clean = packet.clean, client.version = packet.protocolVersion, client._will = packet.will, client.broker._series(
        new ClientPacketStatus(client, packet),
        connectActions,
        { returnCode: 0, sessionPresent: !1 },
        // [MQTT-3.1.4-4], [MQTT-3.2.2-4]
        function(err) {
          this.client.connecting = !1, err || (this.client.connected = !0, this.client.broker.emit("clientReady", client), this.client.emit("connected")), done(err);
        }
      );
    }
    function authenticate(arg2, done) {
      let client = this.client;
      client.pause(), client.broker.authenticate(
        client,
        this.packet.username,
        this.packet.password,
        negate
      );
      function negate(err, successful) {
        if (!(client.closed || client.broker.closed)) {
          if (!err && successful)
            return client._authorized = !0, done();
          if (err) {
            let errCode = err.returnCode;
            errCode && errCode >= 2 && errCode <= 5 ? arg2.returnCode = errCode : arg2.returnCode = 5, err.message || (err.message = errorMessages[arg2.returnCode]);
          } else
            arg2.returnCode = 5, err = new Error(errorMessages[arg2.returnCode]);
          err.errorCode = arg2.returnCode, arg2.client = client, doConnack(
            arg2,
            // [MQTT-3.2.2-5]
            client.close.bind(client, done.bind(this, err))
          );
        }
      }
    }
    function setKeepAlive(arg2, done) {
      if (this.packet.keepalive > 0) {
        let client = this.client;
        client._keepaliveInterval = this.packet.keepalive * 1500 + 1, client._keepaliveTimer = retimer(function() {
          client.broker.emit("keepaliveTimeout", client), client.emit("error", new Error("keep alive timeout"));
        }, client._keepaliveInterval);
      }
      done();
    }
    function fetchSubs(arg2, done) {
      let client = this.client;
      if (!this.packet.clean) {
        client.broker.persistence.subscriptionsByClient({
          id: client.id,
          done,
          arg: arg2
        }, gotSubs);
        return;
      }
      arg2.sessionPresent = !1, client.broker.persistence.cleanSubscriptions(
        client,
        done
      );
    }
    function gotSubs(err, subs, client) {
      if (err)
        return client.done(err);
      client.arg.subs = subs, client.done();
    }
    function restoreSubs(arg2, done) {
      if (arg2.subs) {
        handleSubscribe(this.client, { subscriptions: arg2.subs }, !0, done), arg2.sessionPresent = !!arg2.subs;
        return;
      }
      arg2.sessionPresent = !1, done();
    }
    function storeWill(arg2, done) {
      let client = this.client;
      client.will = client._will, client.broker.persistence.delWill(client, function() {
        client.will ? client.broker.persistence.putWill(
          client,
          client.will,
          done
        ) : done();
      });
    }
    function registerClient(arg2, done) {
      let client = this.client;
      client.broker.registerClient(client), done();
    }
    function doConnack(arg2, done) {
      let client = arg2.client || this.client, connack = new Connack(arg2);
      write(client, connack, function(err) {
        err || (client.broker.emit("connackSent", connack, client), client.connackSent = !0), done(err);
      });
    }
    function emptyQueue(arg2, done) {
      let client = this.client, persistence = client.broker.persistence, outgoing = persistence.outgoingStream(client);
      client.resume(), pipeline(
        outgoing,
        through(function(data, enc, next) {
          let packet = new QoSPacket(data, client);
          packet.writeCallback = (error, _client) => next(error), persistence.outgoingUpdate(client, packet, emptyQueueFilter);
        }),
        done
      );
    }
    function emptyQueueFilter(err, client, packet) {
      let next = packet.writeCallback;
      if (err)
        return client.emit("error", err), next();
      let authorized = packet.cmd === "publish" ? client.broker.authorizeForward(client, packet) : !0, persistence = client.broker.persistence;
      client.clean || !authorized ? persistence.outgoingClearMessageId(client, packet, next) : write(client, packet, next);
    }
    module2.exports = handleConnect;
  }
});

// node_modules/aedes/lib/handlers/publish.js
var require_publish = __commonJS({
  "node_modules/aedes/lib/handlers/publish.js"(exports2, module2) {
    "use strict";
    var write = require_write();
    function PubAck(packet) {
      this.cmd = "puback", this.messageId = packet.messageId;
    }
    function PubRec(packet) {
      this.cmd = "pubrec", this.messageId = packet.messageId;
    }
    var publishActions = [
      authorizePublish,
      enqueuePublish
    ];
    function handlePublish(client, packet, done) {
      let topic = packet.topic, err;
      if (topic.length === 0)
        return err = new Error("empty topic not allowed in PUBLISH"), done(err);
      if (topic.indexOf("#") > -1)
        return err = new Error("# is not allowed in PUBLISH"), done(err);
      if (topic.indexOf("+") > -1)
        return err = new Error("+ is not allowed in PUBLISH"), done(err);
      client.broker._series(client, publishActions, packet, done);
    }
    function enqueuePublish(packet, done) {
      let client = this;
      switch (packet.qos) {
        case 2:
          client.broker.persistence.incomingStorePacket(client, packet, function(err) {
            if (err)
              return done(err);
            write(client, new PubRec(packet), done);
          });
          break;
        case 1:
          write(client, new PubAck(packet), function(err) {
            if (err)
              return done(err);
            client.broker.publish(packet, client, done);
          });
          break;
        case 0:
          client.broker.publish(packet, client, done);
          break;
        default:
      }
    }
    function authorizePublish(packet, done) {
      this.broker.authorizePublish(this, packet, done);
    }
    module2.exports = handlePublish;
  }
});

// node_modules/aedes/lib/handlers/puback.js
var require_puback = __commonJS({
  "node_modules/aedes/lib/handlers/puback.js"(exports2, module2) {
    "use strict";
    function handlePuback(client, packet, done) {
      client.broker.persistence.outgoingClearMessageId(client, packet, function(err, origPacket) {
        client.broker.emit("ack", origPacket, client), done(err);
      });
    }
    module2.exports = handlePuback;
  }
});

// node_modules/aedes/lib/handlers/pubrel.js
var require_pubrel = __commonJS({
  "node_modules/aedes/lib/handlers/pubrel.js"(exports2, module2) {
    "use strict";
    var write = require_write();
    function ClientPacketStatus(client, packet) {
      this.client = client, this.packet = packet;
    }
    function PubComp(packet) {
      this.cmd = "pubcomp", this.messageId = packet.messageId;
    }
    var pubrelActions = [
      pubrelGet,
      pubrelPublish,
      pubrelWrite,
      pubrelDel
    ];
    function handlePubrel(client, packet, done) {
      client.broker._series(
        new ClientPacketStatus(client, packet),
        pubrelActions,
        {},
        done
      );
    }
    function pubrelGet(arg2, done) {
      this.client.broker.persistence.incomingGetPacket(this.client, this.packet, reply);
      function reply(err, packet) {
        arg2.packet = packet, done(err);
      }
    }
    function pubrelPublish(arg2, done) {
      this.client.broker.publish(arg2.packet, this.client, done);
    }
    function pubrelWrite(arg2, done) {
      write(this.client, new PubComp(arg2.packet), done);
    }
    function pubrelDel(arg2, done) {
      this.client.broker.persistence.incomingDelPacket(this.client, arg2.packet, done);
    }
    module2.exports = handlePubrel;
  }
});

// node_modules/aedes/lib/handlers/pubrec.js
var require_pubrec = __commonJS({
  "node_modules/aedes/lib/handlers/pubrec.js"(exports2, module2) {
    "use strict";
    var write = require_write();
    function PubRel(packet) {
      this.cmd = "pubrel", this.messageId = packet.messageId;
    }
    function handlePubrec(client, packet, done) {
      let pubrel = new PubRel(packet);
      if (client.clean) {
        write(client, pubrel, done);
        return;
      }
      client.broker.persistence.outgoingUpdate(
        client,
        pubrel,
        reply
      );
      function reply(err) {
        err ? done(err) : write(client, pubrel, done);
      }
    }
    module2.exports = handlePubrec;
  }
});

// node_modules/aedes/lib/handlers/ping.js
var require_ping = __commonJS({
  "node_modules/aedes/lib/handlers/ping.js"(exports2, module2) {
    "use strict";
    var write = require_write(), pingResp = {
      cmd: "pingresp"
    };
    function handlePing(client, packet, done) {
      client.broker.emit("ping", packet, client), write(client, pingResp, done);
    }
    module2.exports = handlePing;
  }
});

// node_modules/aedes/lib/handlers/index.js
var require_handlers = __commonJS({
  "node_modules/aedes/lib/handlers/index.js"(exports2, module2) {
    "use strict";
    var handleConnect = require_connect(), handleSubscribe = require_subscribe(), handleUnsubscribe = require_unsubscribe(), handlePublish = require_publish(), handlePuback = require_puback(), handlePubrel = require_pubrel(), handlePubrec = require_pubrec(), handlePing = require_ping();
    function handle(client, packet, done) {
      if (packet.cmd === "connect") {
        if (client.connecting || client.connected) {
          finish(client.conn, packet, done);
          return;
        }
        handleConnect(client, packet, done);
        return;
      }
      if (!client.connecting && !client.connected) {
        finish(client.conn, packet, done);
        return;
      }
      switch (packet.cmd) {
        case "publish":
          handlePublish(client, packet, done);
          break;
        case "subscribe":
          handleSubscribe(client, packet, !1, done);
          break;
        case "unsubscribe":
          handleUnsubscribe(client, packet, done);
          break;
        case "pubcomp":
        case "puback":
          handlePuback(client, packet, done);
          break;
        case "pubrel":
          handlePubrel(client, packet, done);
          break;
        case "pubrec":
          handlePubrec(client, packet, done);
          break;
        case "pingreq":
          handlePing(client, packet, done);
          break;
        case "disconnect":
          client._disconnected = !0, client.conn.destroy(), done();
          return;
        default:
          client.conn.destroy(), done();
          return;
      }
      client._keepaliveInterval > 0 && client._keepaliveTimer.reschedule(client._keepaliveInterval);
    }
    function finish(conn, packet, done) {
      conn.destroy();
      let error = new Error("Invalid protocol");
      error.info = packet, done(error);
    }
    module2.exports = handle;
  }
});

// node_modules/aedes/lib/client.js
var require_client = __commonJS({
  "node_modules/aedes/lib/client.js"(exports2, module2) {
    "use strict";
    var mqtt = require_mqtt(), EventEmitter = require("events"), util = require("util"), eos = require_end_of_stream2(), Packet = require_packet(), write = require_write(), QoSPacket = require_qos_packet(), handleSubscribe = require_subscribe(), handleUnsubscribe = require_unsubscribe(), handle = require_handlers(), { pipeline } = require("stream"), { through } = require_utils2();
    module2.exports = Client;
    function Client(broker, conn, req) {
      let that = this;
      this.closed = !1, this.connecting = !1, this.connected = !1, this.connackSent = !1, this.errored = !1, this.id = null, this.clean = !0, this.version = null, this.subscriptions = {}, this.duplicates = {}, this.broker = broker, this.conn = conn, conn.client = this, this._disconnected = !1, this._authorized = !1, this._parsingBatch = 1, this._nextId = Math.ceil(Math.random() * 65535), this.req = req, this.connDetails = req ? req.connDetails : null, this.will = null, this._will = null, this._parser = mqtt.parser(), this._parser.client = this, this._parser._queue = [], this._parser.on("packet", enqueue), this.once("connected", dequeue);
      function nextBatch(err) {
        if (err) {
          that.emit("error", err);
          return;
        }
        let client = that;
        if (!client._paused && (that._parsingBatch--, that._parsingBatch <= 0)) {
          that._parsingBatch = 0;
          let buf = client.conn.read(null);
          buf && client._parser.parse(buf);
        }
      }
      this._nextBatch = nextBatch, conn.on("readable", nextBatch), this.on("error", onError), conn.on("error", this.emit.bind(this, "error")), this._parser.on("error", this.emit.bind(this, "error")), conn.on("end", this.close.bind(this)), this._eos = eos(this.conn, this.close.bind(this));
      let getToForwardPacket = (_packet) => _packet.clientId === that.id && _packet.nl ? void 0 : dedupe(that, _packet) && that.broker.authorizeForward(that, _packet);
      this.deliver0 = function(_packet, cb) {
        let toForward = getToForwardPacket(_packet);
        toForward ? setImmediate(() => {
          let packet = new Packet(toForward, broker);
          packet.qos = 0, write(that, packet, function(err) {
            that._onError(err), cb();
          });
        }) : setImmediate(cb);
      }, this.deliverQoS = function(_packet, cb) {
        if (_packet.qos === 0) {
          that.deliver0(_packet, cb);
          return;
        }
        let toForward = getToForwardPacket(_packet);
        toForward ? setImmediate(() => {
          let packet = new QoSPacket(toForward, that), clientSub = that.subscriptions[packet.topic];
          clientSub && (clientSub.qos || 0) < packet.qos && (packet.qos = clientSub.qos), packet.writeCallback = cb, that.clean || packet.retain ? writeQoS(null, that, packet) : broker.persistence.outgoingUpdate(that, packet, writeQoS);
        }) : (that.clean === !1 && that.broker.persistence.outgoingClearMessageId(that, _packet, noop), setImmediate(cb));
      }, this._keepaliveTimer = null, this._keepaliveInterval = -1, this._connectTimer = setTimeout(function() {
        that.emit("error", new Error("connect did not arrive in time"));
      }, broker.connectTimeout);
    }
    function dedupe(client, packet) {
      let id = packet.brokerId;
      if (!id)
        return !0;
      let duplicates = client.duplicates, counter = packet.brokerCounter, result = (duplicates[id] || 0) < counter;
      return result && (duplicates[id] = counter), result;
    }
    function writeQoS(err, client, packet) {
      err ? (client.emit("error", err), packet.writeCallback()) : write(client, packet, function(err2) {
        err2 && client.emit("error", err2), packet.writeCallback();
      });
    }
    function drainRequest(req) {
      req.callback();
    }
    function onError(err) {
      if (!err) return;
      this.errored = !0, this.conn.removeAllListeners("error"), this.conn.on("error", noop);
      let state = this.conn._writableState;
      (typeof state.getBuffer == "function" ? state.getBuffer() : state.buffer).forEach(drainRequest), this.broker.emit(this.id ? "clientError" : "connectionError", this, err), this.close();
    }
    util.inherits(Client, EventEmitter);
    Client.prototype._onError = onError;
    Client.prototype.publish = function(message, done) {
      let packet = new Packet(message, this.broker), that = this;
      if (packet.qos === 0) {
        this.deliver0(packet, done);
        return;
      }
      !this.clean && this.id ? this.broker.persistence.outgoingEnqueue({
        clientId: this.id
      }, packet, function(err) {
        if (err)
          return done(err);
        that.deliverQoS(packet, done);
      }) : that.deliverQoS(packet, done);
    };
    Client.prototype.subscribe = function(packet, done) {
      packet.subscriptions || (Array.isArray(packet) || (packet = [packet]), packet = {
        subscriptions: packet
      }), handleSubscribe(this, packet, !1, done);
    };
    Client.prototype.unsubscribe = function(packet, done) {
      packet.unsubscriptions || (Array.isArray(packet) || (packet = [packet]), packet = {
        unsubscriptions: packet
      }), handleUnsubscribe(this, packet, done);
    };
    Client.prototype.close = function(done) {
      if (this.closed) {
        typeof done == "function" && done();
        return;
      }
      let that = this, conn = this.conn;
      this.closed = !0, this._parser.removeAllListeners("packet"), conn.removeAllListeners("readable"), this._parser._queue = null, this._keepaliveTimer && (this._keepaliveTimer.clear(), this._keepaliveInterval = -1, this._keepaliveTimer = null), this._connectTimer && (clearTimeout(this._connectTimer), this._connectTimer = null), this._eos(), this._eos = noop, handleUnsubscribe(
        this,
        {
          unsubscriptions: Object.keys(this.subscriptions)
        },
        finish
      );
      function finish() {
        let will = that.will;
        !that._disconnected && will ? that.broker.authorizePublish(that, will, function(err) {
          if (err)
            return done2();
          that.broker.publish(will, that, done2);
          function done2() {
            that.broker.persistence.delWill({
              id: that.id,
              brokerId: that.broker.id
            }, noop);
          }
        }) : will && that.broker.persistence.delWill({
          id: that.id,
          brokerId: that.broker.id
        }, noop), that.will = null, that._will = null, that.connected = !1, that.connecting = !1, conn.removeAllListeners("error"), conn.on("error", noop), that.broker.clients[that.id] && that._authorized && that.broker.unregisterClient(that), that.conn.emit("drain"), that.conn.removeAllListeners("drain"), conn.destroy(), typeof done == "function" && done();
      }
    };
    Client.prototype.pause = function() {
      this._paused = !0;
    };
    Client.prototype.resume = function() {
      this._paused = !1, this._nextBatch();
    };
    function enqueue(packet) {
      let client = this.client;
      client._parsingBatch++, client.connackSent || client._parsingBatch === 1 ? handle(client, packet, client._nextBatch) : this._queue.length < client.broker.queueLimit ? this._queue.push(packet) : this.emit("error", new Error("Client queue limit reached"));
    }
    function dequeue() {
      let q = this._parser._queue;
      if (q) {
        for (let i = 0, len = q.length; i < len; i++)
          handle(this, q[i], this._nextBatch);
        this._parser._queue = null;
      }
    }
    Client.prototype.emptyOutgoingQueue = function(done) {
      let client = this, persistence = client.broker.persistence;
      function filter(packet, enc, next) {
        persistence.outgoingClearMessageId(client, packet, next);
      }
      pipeline(
        persistence.outgoingStream(client),
        through(filter),
        done
      );
    };
    function noop() {
    }
  }
});

// node_modules/aedes/package.json
var require_package = __commonJS({
  "node_modules/aedes/package.json"(exports2, module2) {
    module2.exports = {
      name: "aedes",
      version: "0.51.3",
      description: "Stream-based MQTT broker",
      main: "aedes.js",
      types: "aedes.d.ts",
      scripts: {
        lint: "npm run lint:standard && npm run lint:typescript && npm run lint:markdown",
        "lint:fix": "standard --fix && eslint -c types/.eslintrc.json --fix aedes.d.ts types/**/*.ts test/types/**/*.test-d.ts",
        "lint:standard": "standard --verbose | snazzy",
        "lint:typescript": "eslint -c types/.eslintrc.json aedes.d.ts types/**/*.ts test/types/**/*.test-d.ts",
        "lint:markdown": "markdownlint docs/*.md README.md",
        test: "npm run lint && npm run unit && npm run test:typescript",
        "test:ci": "npm run lint && npm run unit -- --cov --no-check-coverage --coverage-report=lcovonly && npm run test:typescript",
        "test:report": "npm run lint && npm run unit:report && npm run test:typescript",
        "test:typescript": "tsd",
        unit: "tap -J test/*.js",
        "unit:report": "tap -J test/*.js --cov --coverage-report=html --coverage-report=cobertura | tee out.tap",
        "license-checker": 'license-checker --production --onlyAllow="MIT;ISC;BSD-3-Clause;BSD-2-Clause;0BSD"',
        release: "read -p 'GITHUB_TOKEN: ' GITHUB_TOKEN && export GITHUB_TOKEN=$GITHUB_TOKEN && release-it --disable-metrics"
      },
      "release-it": {
        github: {
          release: !0
        },
        git: {
          tagName: "v${version}"
        },
        hooks: {
          "before:init": [
            "npm run test:ci"
          ]
        },
        npm: {
          publish: !0
        }
      },
      "pre-commit": [
        "test"
      ],
      tsd: {
        directory: "test/types"
      },
      standard: {
        ignore: [
          "types/*",
          "test/types/*"
        ]
      },
      repository: {
        type: "git",
        url: "git+https://github.com/moscajs/aedes.git"
      },
      keywords: [
        "mqtt",
        "broker",
        "server",
        "mqtt-server",
        "stream",
        "streams",
        "publish",
        "subscribe",
        "pubsub",
        "messaging",
        "mosca",
        "mosquitto",
        "iot",
        "internet",
        "of",
        "things"
      ],
      author: "Matteo Collina <hello@matteocollina.com>",
      contributors: [
        {
          name: "Gavin D'mello",
          url: "https://github.com/GavinDmello"
        },
        {
          name: "Behrad Zari",
          url: "https://github.com/behrad"
        },
        {
          name: "Gnought",
          url: "https://github.com/gnought"
        },
        {
          name: "Daniel Lando",
          url: "https://github.com/robertsLando"
        }
      ],
      license: "MIT",
      funding: {
        type: "opencollective",
        url: "https://opencollective.com/aedes"
      },
      bugs: {
        url: "https://github.com/moscajs/aedes/issues"
      },
      homepage: "https://github.com/moscajs/aedes#readme",
      engines: {
        node: ">=16"
      },
      devDependencies: {
        "@sinonjs/fake-timers": "^11.2.2",
        "@types/node": "^20.11.17",
        "@typescript-eslint/eslint-plugin": "^7.0.1",
        "@typescript-eslint/parser": "^7.0.1",
        "concat-stream": "^2.0.0",
        duplexify: "^4.1.2",
        "license-checker": "^25.0.1",
        "markdownlint-cli": "^0.41.0",
        mqtt: "^5.3.5",
        "mqtt-connection": "^4.1.0",
        "pre-commit": "^1.2.2",
        proxyquire: "^2.1.3",
        "release-it": "^17.0.5",
        snazzy: "^9.0.0",
        standard: "^17.1.0",
        tap: "^16.3.10",
        tsd: "^0.31.0",
        typescript: "^5.3.3",
        "websocket-stream": "^5.5.2"
      },
      dependencies: {
        "aedes-packet": "^3.0.0",
        "aedes-persistence": "^9.1.2",
        "end-of-stream": "^1.4.4",
        fastfall: "^1.5.1",
        fastparallel: "^2.4.1",
        fastseries: "^2.0.0",
        hyperid: "^3.2.0",
        mqemitter: "^6.0.0",
        "mqtt-packet": "^9.0.0",
        retimer: "^4.0.0",
        reusify: "^1.0.4",
        uuid: "^10.0.0"
      }
    };
  }
});

// node_modules/aedes/aedes.js
var require_aedes = __commonJS({
  "node_modules/aedes/aedes.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events"), util = require("util"), parallel = require_parallel(), series = require_series(), { v4: uuidv4 } = (init_esm_node(), __toCommonJS(esm_node_exports)), reusify = require_reusify(), { pipeline } = require("stream"), Packet = require_packet(), memory = require_persistence(), mqemitter = require_mqemitter(), Client = require_client(), { $SYS_PREFIX, bulk } = require_utils2();
    module2.exports = Aedes2.createBroker = Aedes2;
    var defaultOptions = {
      concurrency: 100,
      heartbeatInterval: 6e4,
      // 1 minute
      connectTimeout: 3e4,
      // 30 secs
      decodeProtocol: null,
      preConnect: defaultPreConnect,
      authenticate: defaultAuthenticate,
      authorizePublish: defaultAuthorizePublish,
      authorizeSubscribe: defaultAuthorizeSubscribe,
      authorizeForward: defaultAuthorizeForward,
      published: defaultPublished,
      trustProxy: !1,
      trustedProxies: [],
      queueLimit: 42,
      maxClientsIdLength: 23,
      keepaliveLimit: 0
    };
    function Aedes2(opts) {
      let that = this;
      if (!(this instanceof Aedes2))
        return new Aedes2(opts);
      opts = Object.assign({}, defaultOptions, opts), this.id = opts.id || uuidv4(), this.counter = 0, this.queueLimit = opts.queueLimit, this.connectTimeout = opts.connectTimeout, this.keepaliveLimit = opts.keepaliveLimit, this.maxClientsIdLength = opts.maxClientsIdLength, this.mq = opts.mq || mqemitter({
        concurrency: opts.concurrency,
        matchEmptyLevels: !0
        // [MQTT-4.7.1-3]
      }), this.handle = function(conn, req) {
        return conn.setMaxListeners(opts.concurrency * 2), new Client(that, conn, req);
      }, this.persistence = opts.persistence || memory(), this.persistence.broker = this, this._parallel = parallel(), this._series = series(), this._enqueuers = reusify(DoEnqueues), this.preConnect = opts.preConnect, this.authenticate = opts.authenticate, this.authorizePublish = opts.authorizePublish, this.authorizeSubscribe = opts.authorizeSubscribe, this.authorizeForward = opts.authorizeForward, this.published = opts.published, this.decodeProtocol = opts.decodeProtocol, this.trustProxy = opts.trustProxy, this.trustedProxies = opts.trustedProxies, this.clients = {}, this.brokers = {};
      let heartbeatTopic = $SYS_PREFIX + that.id + "/heartbeat", birthTopic = $SYS_PREFIX + that.id + "/birth";
      this._heartbeatInterval = setInterval(heartbeat, opts.heartbeatInterval);
      let bufId = Buffer.from(that.id, "utf8");
      that.publish({
        topic: birthTopic,
        payload: bufId
      }, noop);
      function heartbeat() {
        that.publish({
          topic: heartbeatTopic,
          payload: bufId
        }, noop);
      }
      function deleteOldBrokers(broker) {
        that.brokers[broker] + 3 * opts.heartbeatInterval < Date.now() && delete that.brokers[broker];
      }
      this._clearWillInterval = setInterval(function() {
        Object.keys(that.brokers).forEach(deleteOldBrokers), pipeline(
          that.persistence.streamWill(that.brokers),
          bulk(receiveWills),
          function(err) {
            err && that.emit("error", err);
          }
        );
      }, opts.heartbeatInterval * 4);
      function receiveWills(chunks, done) {
        that._parallel(that, checkAndPublish, chunks, done);
      }
      function checkAndPublish(will, done) {
        if (that.brokers[will.brokerId] !== void 0 && that.brokers[will.brokerId] + 3 * opts.heartbeatInterval >= Date.now()) return done();
        this.authorizePublish(that.clients[will.clientId] || null, will, function(err) {
          if (err)
            return doneWill();
          that.publish(will, doneWill);
          function doneWill(err2) {
            if (err2)
              return done(err2);
            that.persistence.delWill({
              id: will.clientId,
              brokerId: will.brokerId
            }, done);
          }
        });
      }
      this.mq.on($SYS_PREFIX + "+/heartbeat", function(packet, done) {
        that.brokers[packet.payload.toString()] = Date.now(), done();
      }), this.mq.on($SYS_PREFIX + "+/birth", function(packet, done) {
        let brokerId = packet.payload.toString();
        if (brokerId !== that.id)
          for (let clientId in that.clients)
            delete that.clients[clientId].duplicates[brokerId];
        done();
      }), this.mq.on($SYS_PREFIX + "+/new/clients", function(packet, done) {
        let serverId = packet.topic.split("/")[1], clientId = packet.payload.toString();
        that.clients[clientId] && serverId !== that.id ? that.clients[clientId].closed ? (that.deleteClient(clientId), done()) : that.clients[clientId].close(done) : done();
      }), this.connectedClients = 0, this.closed = !1;
    }
    util.inherits(Aedes2, EventEmitter);
    function storeRetained(packet, done) {
      packet.retain ? this.broker.persistence.storeRetained(packet, done) : done();
    }
    function emitPacket(packet, done) {
      this.client && (packet.clientId = this.client.id), this.broker.mq.emit(packet, done);
    }
    function enqueueOffline(packet, done) {
      let enqueuer = this.broker._enqueuers.get();
      enqueuer.complete = done, enqueuer.packet = packet, enqueuer.topic = packet.topic, enqueuer.broker = this.broker, this.broker.persistence.subscriptionsByTopic(
        packet.topic,
        enqueuer.done
      );
    }
    function DoEnqueues() {
      this.next = null, this.complete = null, this.packet = null, this.topic = null, this.broker = null;
      let that = this;
      this.done = function(err, subs) {
        let broker = that.broker;
        if (err) {
          broker.emit("error", err);
          return;
        }
        that.topic.indexOf($SYS_PREFIX) === 0 && (subs = subs.filter(removeSharp));
        let packet = that.packet, complete = that.complete;
        that.packet = null, that.complete = null, that.topic = null, broker.persistence.outgoingEnqueueCombi(subs, packet, complete), broker._enqueuers.release(that);
      };
    }
    function removeSharp(sub) {
      let code = sub.topic.charCodeAt(0);
      return code !== 43 && code !== 35;
    }
    function callPublished(_, done) {
      this.broker.published(this.packet, this.client, done), this.broker.emit("publish", this.packet, this.client);
    }
    var publishFuncsSimple = [
      storeRetained,
      emitPacket,
      callPublished
    ], publishFuncsQoS = [
      storeRetained,
      enqueueOffline,
      emitPacket,
      callPublished
    ];
    Aedes2.prototype.publish = function(packet, client, done) {
      typeof client == "function" && (done = client, client = null);
      let p = new Packet(packet, this), publishFuncs = p.qos > 0 ? publishFuncsQoS : publishFuncsSimple;
      this._series(new PublishState(this, client, packet), publishFuncs, p, done);
    };
    Aedes2.prototype.subscribe = function(topic, func, done) {
      this.mq.on(topic, func, done);
    };
    Aedes2.prototype.unsubscribe = function(topic, func, done) {
      this.mq.removeListener(topic, func, done);
    };
    Aedes2.prototype.registerClient = function(client) {
      let that = this;
      this.clients[client.id] ? this.clients[client.id].close(function() {
        that._finishRegisterClient(client);
      }) : this._finishRegisterClient(client);
    };
    Aedes2.prototype._finishRegisterClient = function(client) {
      this.connectedClients++, this.clients[client.id] = client, this.emit("client", client), this.publish({
        topic: $SYS_PREFIX + this.id + "/new/clients",
        payload: Buffer.from(client.id, "utf8")
      }, noop);
    };
    Aedes2.prototype.unregisterClient = function(client) {
      this.deleteClient(client.id), this.emit("clientDisconnect", client), this.publish({
        topic: $SYS_PREFIX + this.id + "/disconnect/clients",
        payload: Buffer.from(client.id, "utf8")
      }, noop);
    };
    Aedes2.prototype.deleteClient = function(clientId) {
      this.connectedClients--, delete this.clients[clientId];
    };
    function closeClient(client, cb) {
      this.clients[client].close(cb);
    }
    Aedes2.prototype.close = function(cb = noop) {
      let that = this;
      if (this.closed)
        return cb();
      this.closed = !0, clearInterval(this._heartbeatInterval), clearInterval(this._clearWillInterval), this._parallel(this, closeClient, Object.keys(this.clients), doneClose);
      function doneClose() {
        that.emit("closed"), that.mq.close(cb);
      }
    };
    Aedes2.prototype.version = require_package().version;
    function defaultPreConnect(client, packet, callback) {
      callback(null, !0);
    }
    function defaultAuthenticate(client, username, password, callback) {
      callback(null, !0);
    }
    function defaultAuthorizePublish(client, packet, callback) {
      if (packet.topic.startsWith($SYS_PREFIX))
        return callback(new Error($SYS_PREFIX + " topic is reserved"));
      callback(null);
    }
    function defaultAuthorizeSubscribe(client, sub, callback) {
      callback(null, sub);
    }
    function defaultAuthorizeForward(client, packet) {
      return packet;
    }
    function defaultPublished(packet, client, callback) {
      callback(null);
    }
    function PublishState(broker, client, packet) {
      this.broker = broker, this.client = client, this.packet = packet;
    }
    function noop() {
    }
  }
});

// node_modules/ws/lib/constants.js
var require_constants2 = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"], hasBlob = typeof Blob < "u";
    hasBlob && BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: Symbol("kIsForOnEventAttribute"),
      kListener: Symbol("kListener"),
      kStatusCode: Symbol("status-code"),
      kWebSocket: Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { EMPTY_BUFFER } = require_constants2(), FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      let target = Buffer.allocUnsafe(totalLength), offset = 0;
      for (let i = 0; i < list.length; i++) {
        let buf = list[i];
        target.set(buf, offset), offset += buf.length;
      }
      return offset < totalLength ? new FastBuffer(target.buffer, target.byteOffset, offset) : target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++)
        output[offset + i] = source[i] ^ mask[i & 3];
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++)
        buffer[i] ^= mask[i & 3];
    }
    function toArrayBuffer(buf) {
      return buf.length === buf.buffer.byteLength ? buf.buffer : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      if (toBuffer.readOnly = !0, Buffer.isBuffer(data)) return data;
      let buf;
      return data instanceof ArrayBuffer ? buf = new FastBuffer(data) : ArrayBuffer.isView(data) ? buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength) : (buf = Buffer.from(data), toBuffer.readOnly = !1), buf;
    }
    module2.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (!process.env.WS_NO_BUFFER_UTIL)
      try {
        let bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          length < 48 ? _mask(source, mask, output, offset, length) : bufferUtil.mask(source, mask, output, offset, length);
        }, module2.exports.unmask = function(buffer, mask) {
          buffer.length < 32 ? _unmask(buffer, mask) : bufferUtil.unmask(buffer, mask);
        };
      } catch {
      }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = Symbol("kDone"), kRun = Symbol("kRun"), Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--, this[kRun]();
        }, this.concurrency = concurrency || 1 / 0, this.jobs = [], this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job), this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending !== this.concurrency && this.jobs.length) {
          let job = this.jobs.shift();
          this.pending++, job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib"), bufferUtil = require_buffer_util(), Limiter = require_limiter(), { kStatusCode } = require_constants2(), FastBuffer = Buffer[Symbol.species], TRAILER = Buffer.from([0, 0, 255, 255]), kPerMessageDeflate = Symbol("permessage-deflate"), kTotalLength = Symbol("total-length"), kCallback = Symbol("callback"), kBuffers = Symbol("buffers"), kError = Symbol("error"), zlibLimiter, PerMessageDeflate = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       * @param {Boolean} [isServer=false] Create the instance in either server or
       *     client mode
       * @param {Number} [maxPayload=0] The maximum allowed message length
       */
      constructor(options, isServer, maxPayload) {
        if (this._maxPayload = maxPayload | 0, this._options = options || {}, this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024, this._isServer = !!isServer, this._deflate = null, this._inflate = null, this.params = null, !zlibLimiter) {
          let concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        let params = {};
        return this._options.serverNoContextTakeover && (params.server_no_context_takeover = !0), this._options.clientNoContextTakeover && (params.client_no_context_takeover = !0), this._options.serverMaxWindowBits && (params.server_max_window_bits = this._options.serverMaxWindowBits), this._options.clientMaxWindowBits ? params.client_max_window_bits = this._options.clientMaxWindowBits : this._options.clientMaxWindowBits == null && (params.client_max_window_bits = !0), params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        return configurations = this.normalizeParams(configurations), this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations), this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate && (this._inflate.close(), this._inflate = null), this._deflate) {
          let callback = this._deflate[kCallback];
          this._deflate.close(), this._deflate = null, callback && callback(
            new Error(
              "The deflate stream was closed while data was being processed"
            )
          );
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        let opts = this._options, accepted = offers.find((params) => !(opts.serverNoContextTakeover === !1 && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === !1 || typeof opts.serverMaxWindowBits == "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits == "number" && !params.client_max_window_bits));
        if (!accepted)
          throw new Error("None of the extension offers can be accepted");
        return opts.serverNoContextTakeover && (accepted.server_no_context_takeover = !0), opts.clientNoContextTakeover && (accepted.client_no_context_takeover = !0), typeof opts.serverMaxWindowBits == "number" && (accepted.server_max_window_bits = opts.serverMaxWindowBits), typeof opts.clientMaxWindowBits == "number" ? accepted.client_max_window_bits = opts.clientMaxWindowBits : (accepted.client_max_window_bits === !0 || opts.clientMaxWindowBits === !1) && delete accepted.client_max_window_bits, accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        let params = response[0];
        if (this._options.clientNoContextTakeover === !1 && params.client_no_context_takeover)
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        if (!params.client_max_window_bits)
          typeof this._options.clientMaxWindowBits == "number" && (params.client_max_window_bits = this._options.clientMaxWindowBits);
        else if (this._options.clientMaxWindowBits === !1 || typeof this._options.clientMaxWindowBits == "number" && params.client_max_window_bits > this._options.clientMaxWindowBits)
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        return configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1)
              throw new Error(`Parameter "${key}" must have only a single value`);
            if (value = value[0], key === "client_max_window_bits") {
              if (value !== !0) {
                let num = +value;
                if (!Number.isInteger(num) || num < 8 || num > 15)
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                value = num;
              } else if (!this._isServer)
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
            } else if (key === "server_max_window_bits") {
              let num = +value;
              if (!Number.isInteger(num) || num < 8 || num > 15)
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              value = num;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== !0)
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
            } else
              throw new Error(`Unknown parameter "${key}"`);
            params[key] = value;
          });
        }), configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done(), callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done(), callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        let endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          let key = `${endpoint}_max_window_bits`, windowBits = typeof this.params[key] != "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          }), this._inflate[kPerMessageDeflate] = this, this._inflate[kTotalLength] = 0, this._inflate[kBuffers] = [], this._inflate.on("error", inflateOnError), this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback, this._inflate.write(data), fin && this._inflate.write(TRAILER), this._inflate.flush(() => {
          let err = this._inflate[kError];
          if (err) {
            this._inflate.close(), this._inflate = null, callback(err);
            return;
          }
          let data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          this._inflate._readableState.endEmitted ? (this._inflate.close(), this._inflate = null) : (this._inflate[kTotalLength] = 0, this._inflate[kBuffers] = [], fin && this.params[`${endpoint}_no_context_takeover`] && this._inflate.reset()), callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        let endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          let key = `${endpoint}_max_window_bits`, windowBits = typeof this.params[key] != "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          }), this._deflate[kTotalLength] = 0, this._deflate[kBuffers] = [], this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback, this._deflate.write(data), this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate)
            return;
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          fin && (data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4)), this._deflate[kCallback] = null, this._deflate[kTotalLength] = 0, this._deflate[kBuffers] = [], fin && this.params[`${endpoint}_no_context_takeover`] && this._deflate.reset(), callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk), this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      if (this[kTotalLength] += chunk.length, this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded"), this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH", this[kError][kStatusCode] = 1009, this.removeListener("data", inflateOnData), this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null, err[kStatusCode] = 1007, this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer"), { hasBlob } = require_constants2(), tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      let len = buf.length, i = 0;
      for (; i < len; )
        if (!(buf[i] & 128))
          i++;
        else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192)
            return !1;
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160)
            return !1;
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244)
            return !1;
          i += 4;
        } else
          return !1;
      return !0;
    }
    function isBlob(value) {
      return hasBlob && typeof value == "object" && typeof value.arrayBuffer == "function" && typeof value.type == "string" && typeof value.stream == "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8)
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    else if (!process.env.WS_NO_UTF_8_VALIDATE)
      try {
        let isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch {
      }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream"), PerMessageDeflate = require_permessage_deflate(), {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants2(), { concat, toArrayBuffer, unmask } = require_buffer_util(), { isValidStatusCode, isValidUTF8 } = require_validation(), FastBuffer = Buffer[Symbol.species], GET_INFO = 0, GET_PAYLOAD_LENGTH_16 = 1, GET_PAYLOAD_LENGTH_64 = 2, GET_MASK = 3, GET_DATA = 4, INFLATING = 5, DEFER_EVENT = 6, Receiver = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super(), this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : !0, this._binaryType = options.binaryType || BINARY_TYPES[0], this._extensions = options.extensions || {}, this._isServer = !!options.isServer, this._maxPayload = options.maxPayload | 0, this._skipUTF8Validation = !!options.skipUTF8Validation, this[kWebSocket] = void 0, this._bufferedBytes = 0, this._buffers = [], this._compressed = !1, this._payloadLength = 0, this._mask = void 0, this._fragmented = 0, this._masked = !1, this._fin = !1, this._opcode = 0, this._totalPayloadLength = 0, this._messageLength = 0, this._fragments = [], this._errored = !1, this._loop = !1, this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        this._bufferedBytes += chunk.length, this._buffers.push(chunk), this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        if (this._bufferedBytes -= n, n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          let buf = this._buffers[0];
          return this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          ), new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        let dst = Buffer.allocUnsafe(n);
        do {
          let buf = this._buffers[0], offset = dst.length - n;
          n >= buf.length ? dst.set(this._buffers.shift(), offset) : (dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset), this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          )), n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = !0;
        do
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = !1;
              return;
          }
        while (this._loop);
        this._errored || cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = !1;
          return;
        }
        let buf = this.consume(2);
        if (buf[0] & 48) {
          let error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        let compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
          let error = this.createError(
            RangeError,
            "RSV1 must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        if (this._fin = (buf[0] & 128) === 128, this._opcode = buf[0] & 15, this._payloadLength = buf[1] & 127, this._opcode === 0) {
          if (compressed) {
            let error = this.createError(
              RangeError,
              "RSV1 must be clear",
              !0,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            let error = this.createError(
              RangeError,
              "invalid opcode 0",
              !0,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            let error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              !0,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            let error = this.createError(
              RangeError,
              "FIN must be set",
              !0,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            let error = this.createError(
              RangeError,
              "RSV1 must be clear",
              !0,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            let error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              !0,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          let error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            !0,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented && (this._fragmented = this._opcode), this._masked = (buf[1] & 128) === 128, this._isServer) {
          if (!this._masked) {
            let error = this.createError(
              RangeError,
              "MASK must be set",
              !0,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          let error = this.createError(
            RangeError,
            "MASK must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        this._payloadLength === 126 ? this._state = GET_PAYLOAD_LENGTH_16 : this._payloadLength === 127 ? this._state = GET_PAYLOAD_LENGTH_64 : this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = !1;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0), this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = !1;
          return;
        }
        let buf = this.consume(8), num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 21) - 1) {
          let error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            !1,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4), this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8 && (this._totalPayloadLength += this._payloadLength, this._totalPayloadLength > this._maxPayload && this._maxPayload > 0)) {
          let error = this.createError(
            RangeError,
            "Max payload size exceeded",
            !1,
            1009,
            "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
          );
          cb(error);
          return;
        }
        this._masked ? this._state = GET_MASK : this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = !1;
          return;
        }
        this._mask = this.consume(4), this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = !1;
            return;
          }
          data = this.consume(this._payloadLength), this._masked && this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3] && unmask(data, this._mask);
        }
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING, this.decompress(data, cb);
          return;
        }
        data.length && (this._messageLength = this._totalPayloadLength, this._fragments.push(data)), this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        this._extensions[PerMessageDeflate.extensionName].decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            if (this._messageLength += buf.length, this._messageLength > this._maxPayload && this._maxPayload > 0) {
              let error = this.createError(
                RangeError,
                "Max payload size exceeded",
                !1,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb), this._state === GET_INFO && this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        let messageLength = this._messageLength, fragments = this._fragments;
        if (this._totalPayloadLength = 0, this._messageLength = 0, this._fragmented = 0, this._fragments = [], this._opcode === 2) {
          let data;
          this._binaryType === "nodebuffer" ? data = concat(fragments, messageLength) : this._binaryType === "arraybuffer" ? data = toArrayBuffer(concat(fragments, messageLength)) : this._binaryType === "blob" ? data = new Blob(fragments) : data = fragments, this._allowSynchronousEvents ? (this.emit("message", data, !0), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
            this.emit("message", data, !0), this._state = GET_INFO, this.startLoop(cb);
          }));
        } else {
          let buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            let error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              !0,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          this._state === INFLATING || this._allowSynchronousEvents ? (this.emit("message", buf, !1), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
            this.emit("message", buf, !1), this._state = GET_INFO, this.startLoop(cb);
          }));
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0)
            this._loop = !1, this.emit("conclude", 1005, EMPTY_BUFFER), this.end();
          else {
            let code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              let error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                !0,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            let buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              let error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                !0,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = !1, this.emit("conclude", code, buf), this.end();
          }
          this._state = GET_INFO;
          return;
        }
        this._allowSynchronousEvents ? (this.emit(this._opcode === 9 ? "ping" : "pong", data), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
          this.emit(this._opcode === 9 ? "ping" : "pong", data), this._state = GET_INFO, this.startLoop(cb);
        }));
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = !1, this._errored = !0;
        let err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        return Error.captureStackTrace(err, this.createError), err.code = errorCode, err[kStatusCode] = statusCode, err;
      }
    };
    module2.exports = Receiver;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream"), { randomFillSync } = require("crypto"), PerMessageDeflate = require_permessage_deflate(), { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants2(), { isBlob, isValidStatusCode } = require_validation(), { mask: applyMask, toBuffer } = require_buffer_util(), kByteLength = Symbol("kByteLength"), maskBuffer = Buffer.alloc(4), RANDOM_POOL_SIZE = 8 * 1024, randomPool, randomPoolPointer = RANDOM_POOL_SIZE, DEFAULT = 0, DEFLATING = 1, GET_BLOB_DATA = 2, Sender = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {}, generateMask && (this._generateMask = generateMask, this._maskBuffer = Buffer.alloc(4)), this._socket = socket, this._firstFragment = !0, this._compress = !1, this._bufferedBytes = 0, this._queue = [], this._state = DEFAULT, this.onerror = NOOP, this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask, merge = !1, offset = 2, skipMasking = !1;
        options.mask && (mask = options.maskBuffer || maskBuffer, options.generateMask ? options.generateMask(mask) : (randomPoolPointer === RANDOM_POOL_SIZE && (randomPool === void 0 && (randomPool = Buffer.alloc(RANDOM_POOL_SIZE)), randomFillSync(randomPool, 0, RANDOM_POOL_SIZE), randomPoolPointer = 0), mask[0] = randomPool[randomPoolPointer++], mask[1] = randomPool[randomPoolPointer++], mask[2] = randomPool[randomPoolPointer++], mask[3] = randomPool[randomPoolPointer++]), skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0, offset = 6);
        let dataLength;
        typeof data == "string" ? (!options.mask || skipMasking) && options[kByteLength] !== void 0 ? dataLength = options[kByteLength] : (data = Buffer.from(data), dataLength = data.length) : (dataLength = data.length, merge = options.mask && options.readOnly && !skipMasking);
        let payloadLength = dataLength;
        dataLength >= 65536 ? (offset += 8, payloadLength = 127) : dataLength > 125 && (offset += 2, payloadLength = 126);
        let target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        return target[0] = options.fin ? options.opcode | 128 : options.opcode, options.rsv1 && (target[0] |= 64), target[1] = payloadLength, payloadLength === 126 ? target.writeUInt16BE(dataLength, 2) : payloadLength === 127 && (target[2] = target[3] = 0, target.writeUIntBE(dataLength, 4, 6)), options.mask ? (target[1] |= 128, target[offset - 4] = mask[0], target[offset - 3] = mask[1], target[offset - 2] = mask[2], target[offset - 1] = mask[3], skipMasking ? [target, data] : merge ? (applyMask(data, mask, target, offset, dataLength), [target]) : (applyMask(data, mask, data, 0, dataLength), [target, data])) : [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0)
          buf = EMPTY_BUFFER;
        else {
          if (typeof code != "number" || !isValidStatusCode(code))
            throw new TypeError("First argument must be a valid error code number");
          if (data === void 0 || !data.length)
            buf = Buffer.allocUnsafe(2), buf.writeUInt16BE(code, 0);
          else {
            let length = Buffer.byteLength(data);
            if (length > 123)
              throw new RangeError("The message must not be greater than 123 bytes");
            buf = Buffer.allocUnsafe(2 + length), buf.writeUInt16BE(code, 0), typeof data == "string" ? buf.write(data, 2) : buf.set(data, 2);
          }
        }
        let options = {
          [kByteLength]: buf.length,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: !1,
          rsv1: !1
        };
        this._state !== DEFAULT ? this.enqueue([this.dispatch, buf, !1, options, cb]) : this.sendFrame(_Sender.frame(buf, options), cb);
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength, readOnly;
        if (typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), byteLength > 125)
          throw new RangeError("The data size must not be greater than 125 bytes");
        let options = {
          [kByteLength]: byteLength,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: !1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, !1, options, cb]) : this.getBlobData(data, !1, options, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, !1, options, cb]) : this.sendFrame(_Sender.frame(data, options), cb);
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength, readOnly;
        if (typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), byteLength > 125)
          throw new RangeError("The data size must not be greater than 125 bytes");
        let options = {
          [kByteLength]: byteLength,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: !1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, !1, options, cb]) : this.getBlobData(data, !1, options, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, !1, options, cb]) : this.sendFrame(_Sender.frame(data, options), cb);
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        let perMessageDeflate = this._extensions[PerMessageDeflate.extensionName], opcode = options.binary ? 2 : 1, rsv1 = options.compress, byteLength, readOnly;
        typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), this._firstFragment ? (this._firstFragment = !1, rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"] && (rsv1 = byteLength >= perMessageDeflate._threshold), this._compress = rsv1) : (rsv1 = !1, opcode = 0), options.fin && (this._firstFragment = !0);
        let opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, this._compress, opts, cb]) : this.getBlobData(data, this._compress, opts, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, this._compress, opts, cb]) : this.dispatch(data, this._compress, opts, cb);
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength], this._state = GET_BLOB_DATA, blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            let err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          let data = toBuffer(arrayBuffer);
          compress ? this.dispatch(data, compress, options, cb) : (this._state = DEFAULT, this.sendFrame(_Sender.frame(data, options), cb), this.dequeue());
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        let perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        this._bufferedBytes += options[kByteLength], this._state = DEFLATING, perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            let err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength], this._state = DEFAULT, options.readOnly = !1, this.sendFrame(_Sender.frame(buf, options), cb), this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        for (; this._state === DEFAULT && this._queue.length; ) {
          let params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength], Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength], this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {Buffer[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        list.length === 2 ? (this._socket.cork(), this._socket.write(list[0]), this._socket.write(list[1], cb), this._socket.uncork()) : this._socket.write(list[0], cb);
      }
    };
    module2.exports = Sender;
    function callCallbacks(sender, err, cb) {
      typeof cb == "function" && cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        let params = sender._queue[i], callback = params[params.length - 1];
        typeof callback == "function" && callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb), sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants2(), kCode = Symbol("kCode"), kData = Symbol("kData"), kError = Symbol("kError"), kMessage = Symbol("kMessage"), kReason = Symbol("kReason"), kTarget = Symbol("kTarget"), kType = Symbol("kType"), kWasClean = Symbol("kWasClean"), Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null, this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: !0 });
    Object.defineProperty(Event.prototype, "type", { enumerable: !0 });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type), this[kCode] = options.code === void 0 ? 0 : options.code, this[kReason] = options.reason === void 0 ? "" : options.reason, this[kWasClean] = options.wasClean === void 0 ? !1 : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: !0 });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: !0 });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: !0 });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type), this[kError] = options.error === void 0 ? null : options.error, this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: !0 });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: !0 });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type), this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: !0 });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (let listener of this.listeners(type))
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute])
            return;
        let wrapper;
        if (type === "message")
          wrapper = function(data, isBinary) {
            let event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "close")
          wrapper = function(code, message) {
            let event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "error")
          wrapper = function(error) {
            let event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "open")
          wrapper = function() {
            let event = new Event("open");
            event[kTarget] = this, callListener(handler, this, event);
          };
        else
          return;
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute], wrapper[kListener] = handler, options.once ? this.once(type, wrapper) : this.on(type, wrapper);
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (let listener of this.listeners(type))
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      typeof listener == "object" && listener.handleEvent ? listener.handleEvent.call(listener, event) : listener.call(thisArg, event);
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      dest[name] === void 0 ? dest[name] = [elem] : dest[name].push(elem);
    }
    function parse3(header) {
      let offers = /* @__PURE__ */ Object.create(null), params = /* @__PURE__ */ Object.create(null), mustUnescape = !1, isEscaping = !1, inQuotes = !1, extensionName, paramName, start2 = -1, code = -1, end = -1, i = 0;
      for (; i < header.length; i++)
        if (code = header.charCodeAt(i), extensionName === void 0)
          if (end === -1 && tokenChars[code] === 1)
            start2 === -1 && (start2 = i);
          else if (i !== 0 && (code === 32 || code === 9))
            end === -1 && start2 !== -1 && (end = i);
          else if (code === 59 || code === 44) {
            if (start2 === -1)
              throw new SyntaxError(`Unexpected character at index ${i}`);
            end === -1 && (end = i);
            let name = header.slice(start2, end);
            code === 44 ? (push(offers, name, params), params = /* @__PURE__ */ Object.create(null)) : extensionName = name, start2 = end = -1;
          } else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (paramName === void 0)
          if (end === -1 && tokenChars[code] === 1)
            start2 === -1 && (start2 = i);
          else if (code === 32 || code === 9)
            end === -1 && start2 !== -1 && (end = i);
          else if (code === 59 || code === 44) {
            if (start2 === -1)
              throw new SyntaxError(`Unexpected character at index ${i}`);
            end === -1 && (end = i), push(params, header.slice(start2, end), !0), code === 44 && (push(offers, extensionName, params), params = /* @__PURE__ */ Object.create(null), extensionName = void 0), start2 = end = -1;
          } else if (code === 61 && start2 !== -1 && end === -1)
            paramName = header.slice(start2, i), start2 = end = -1;
          else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (isEscaping) {
          if (tokenChars[code] !== 1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          start2 === -1 ? start2 = i : mustUnescape || (mustUnescape = !0), isEscaping = !1;
        } else if (inQuotes)
          if (tokenChars[code] === 1)
            start2 === -1 && (start2 = i);
          else if (code === 34 && start2 !== -1)
            inQuotes = !1, end = i;
          else if (code === 92)
            isEscaping = !0;
          else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (code === 34 && header.charCodeAt(i - 1) === 61)
          inQuotes = !0;
        else if (end === -1 && tokenChars[code] === 1)
          start2 === -1 && (start2 = i);
        else if (start2 !== -1 && (code === 32 || code === 9))
          end === -1 && (end = i);
        else if (code === 59 || code === 44) {
          if (start2 === -1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          end === -1 && (end = i);
          let value = header.slice(start2, end);
          mustUnescape && (value = value.replace(/\\/g, ""), mustUnescape = !1), push(params, paramName, value), code === 44 && (push(offers, extensionName, params), params = /* @__PURE__ */ Object.create(null), extensionName = void 0), paramName = void 0, start2 = end = -1;
        } else
          throw new SyntaxError(`Unexpected character at index ${i}`);
      if (start2 === -1 || inQuotes || code === 32 || code === 9)
        throw new SyntaxError("Unexpected end of input");
      end === -1 && (end = i);
      let token = header.slice(start2, end);
      return extensionName === void 0 ? push(offers, token, params) : (paramName === void 0 ? push(params, token, !0) : mustUnescape ? push(params, paramName, token.replace(/\\/g, "")) : push(params, paramName, token), push(offers, extensionName, params)), offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension) => {
        let configurations = extensions[extension];
        return Array.isArray(configurations) || (configurations = [configurations]), configurations.map((params) => [extension].concat(
          Object.keys(params).map((k) => {
            let values = params[k];
            return Array.isArray(values) || (values = [values]), values.map((v) => v === !0 ? k : `${k}=${v}`).join("; ");
          })
        ).join("; ")).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse: parse3 };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events"), https = require("https"), http2 = require("http"), net2 = require("net"), tls = require("tls"), { randomBytes, createHash } = require("crypto"), { Duplex, Readable } = require("stream"), { URL: URL3 } = require("url"), PerMessageDeflate = require_permessage_deflate(), Receiver = require_receiver(), Sender = require_sender(), { isBlob } = require_validation(), {
      BINARY_TYPES,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants2(), {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target(), { format, parse: parse3 } = require_extension(), { toBuffer } = require_buffer_util(), closeTimeout = 30 * 1e3, kAborted = Symbol("kAborted"), protocolVersions = [8, 13], readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"], subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/, WebSocket = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super(), this._binaryType = BINARY_TYPES[0], this._closeCode = 1006, this._closeFrameReceived = !1, this._closeFrameSent = !1, this._closeMessage = EMPTY_BUFFER, this._closeTimer = null, this._errorEmitted = !1, this._extensions = {}, this._paused = !1, this._protocol = "", this._readyState = _WebSocket.CONNECTING, this._receiver = null, this._sender = null, this._socket = null, address !== null ? (this._bufferedAmount = 0, this._isServer = !1, this._redirects = 0, protocols === void 0 ? protocols = [] : Array.isArray(protocols) || (typeof protocols == "object" && protocols !== null ? (options = protocols, protocols = []) : protocols = [protocols]), initAsClient(this, address, protocols, options)) : (this._autoPong = options.autoPong, this._isServer = !0);
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        BINARY_TYPES.includes(type) && (this._binaryType = type, this._receiver && (this._receiver._binaryType = type));
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        return this._socket ? this._socket._writableState.length + this._sender._bufferedBytes : this._bufferedAmount;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        let receiver = new Receiver({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        }), sender = new Sender(socket, this._extensions, options.generateMask);
        this._receiver = receiver, this._sender = sender, this._socket = socket, receiver[kWebSocket] = this, sender[kWebSocket] = this, socket[kWebSocket] = this, receiver.on("conclude", receiverOnConclude), receiver.on("drain", receiverOnDrain), receiver.on("error", receiverOnError), receiver.on("message", receiverOnMessage), receiver.on("ping", receiverOnPing), receiver.on("pong", receiverOnPong), sender.onerror = senderOnError, socket.setTimeout && socket.setTimeout(0), socket.setNoDelay && socket.setNoDelay(), head.length > 0 && socket.unshift(head), socket.on("close", socketOnClose), socket.on("data", socketOnData), socket.on("end", socketOnEnd), socket.on("error", socketOnError), this._readyState = _WebSocket.OPEN, this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED, this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        this._extensions[PerMessageDeflate.extensionName] && this._extensions[PerMessageDeflate.extensionName].cleanup(), this._receiver.removeAllListeners(), this._readyState = _WebSocket.CLOSED, this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState !== _WebSocket.CLOSED) {
          if (this.readyState === _WebSocket.CONNECTING) {
            abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
            return;
          }
          if (this.readyState === _WebSocket.CLOSING) {
            this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted) && this._socket.end();
            return;
          }
          this._readyState = _WebSocket.CLOSING, this._sender.close(code, data, !this._isServer, (err) => {
            err || (this._closeFrameSent = !0, (this._closeFrameReceived || this._receiver._writableState.errorEmitted) && this._socket.end());
          }), setCloseTimer(this);
        }
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED || (this._paused = !0, this._socket.pause());
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof data == "function" ? (cb = data, data = mask = void 0) : typeof mask == "function" && (cb = mask, mask = void 0), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        mask === void 0 && (mask = !this._isServer), this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof data == "function" ? (cb = data, data = mask = void 0) : typeof mask == "function" && (cb = mask, mask = void 0), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        mask === void 0 && (mask = !this._isServer), this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED || (this._paused = !1, this._receiver._writableState.needDrain || this._socket.resume());
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof options == "function" && (cb = options, options = {}), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        let opts = {
          binary: typeof data != "string",
          mask: !this._isServer,
          compress: !0,
          fin: !0,
          ...options
        };
        this._extensions[PerMessageDeflate.extensionName] || (opts.compress = !1), this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState !== _WebSocket.CLOSED) {
          if (this.readyState === _WebSocket.CONNECTING) {
            abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
            return;
          }
          this._socket && (this._readyState = _WebSocket.CLOSING, this._socket.destroy());
        }
      }
    };
    Object.defineProperty(WebSocket, "CONNECTING", {
      enumerable: !0,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket.prototype, "CONNECTING", {
      enumerable: !0,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket, "OPEN", {
      enumerable: !0,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket.prototype, "OPEN", {
      enumerable: !0,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket, "CLOSING", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket.prototype, "CLOSING", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket, "CLOSED", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket.prototype, "CLOSED", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket.prototype, property, { enumerable: !0 });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket.prototype, `on${method}`, {
        enumerable: !0,
        get() {
          for (let listener of this.listeners(method))
            if (listener[kForOnEventAttribute]) return listener[kListener];
          return null;
        },
        set(handler) {
          for (let listener of this.listeners(method))
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          typeof handler == "function" && this.addEventListener(method, handler, {
            [kForOnEventAttribute]: !0
          });
        }
      });
    });
    WebSocket.prototype.addEventListener = addEventListener;
    WebSocket.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket;
    function initAsClient(websocket, address, protocols, options) {
      let opts = {
        allowSynchronousEvents: !0,
        autoPong: !0,
        protocolVersion: protocolVersions[1],
        maxPayload: 104857600,
        skipUTF8Validation: !1,
        perMessageDeflate: !0,
        followRedirects: !1,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (websocket._autoPong = opts.autoPong, !protocolVersions.includes(opts.protocolVersion))
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      let parsedUrl;
      if (address instanceof URL3)
        parsedUrl = address;
      else
        try {
          parsedUrl = new URL3(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      parsedUrl.protocol === "http:" ? parsedUrl.protocol = "ws:" : parsedUrl.protocol === "https:" && (parsedUrl.protocol = "wss:"), websocket._url = parsedUrl.href;
      let isSecure = parsedUrl.protocol === "wss:", isIpcUrl = parsedUrl.protocol === "ws+unix:", invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl ? invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https", or "ws+unix:"` : isIpcUrl && !parsedUrl.pathname ? invalidUrlMessage = "The URL's pathname is empty" : parsedUrl.hash && (invalidUrlMessage = "The URL contains a fragment identifier"), invalidUrlMessage) {
        let err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0)
          throw err;
        emitErrorAndClose(websocket, err);
        return;
      }
      let defaultPort = isSecure ? 443 : 80, key = randomBytes(16).toString("base64"), request = isSecure ? https.request : http2.request, protocolSet = /* @__PURE__ */ new Set(), perMessageDeflate;
      if (opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect), opts.defaultPort = opts.defaultPort || defaultPort, opts.port = parsedUrl.port || defaultPort, opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname, opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      }, opts.path = parsedUrl.pathname + parsedUrl.search, opts.timeout = opts.handshakeTimeout, opts.perMessageDeflate && (perMessageDeflate = new PerMessageDeflate(
        opts.perMessageDeflate !== !0 ? opts.perMessageDeflate : {},
        !1,
        opts.maxPayload
      ), opts.headers["Sec-WebSocket-Extensions"] = format({
        [PerMessageDeflate.extensionName]: perMessageDeflate.offer()
      })), protocols.length) {
        for (let protocol of protocols) {
          if (typeof protocol != "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol))
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin && (opts.protocolVersion < 13 ? opts.headers["Sec-WebSocket-Origin"] = opts.origin : opts.headers.Origin = opts.origin), (parsedUrl.username || parsedUrl.password) && (opts.auth = `${parsedUrl.username}:${parsedUrl.password}`), isIpcUrl) {
        let parts = opts.path.split(":");
        opts.socketPath = parts[0], opts.path = parts[1];
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl, websocket._originalSecure = isSecure, websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          let headers = options && options.headers;
          if (options = { ...options, headers: {} }, headers)
            for (let [key2, value] of Object.entries(headers))
              options.headers[key2.toLowerCase()] = value;
        } else if (websocket.listenerCount("redirect") === 0) {
          let isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : !1 : websocket._originalIpc ? !1 : parsedUrl.host === websocket._originalHostOrSocketPath;
          (!isSameHost || websocket._originalSecure && !isSecure) && (delete opts.headers.authorization, delete opts.headers.cookie, isSameHost || delete opts.headers.host, opts.auth = void 0);
        }
        opts.auth && !options.headers.authorization && (options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64")), req = websocket._req = request(opts), websocket._redirects && websocket.emit("redirect", websocket.url, req);
      } else
        req = websocket._req = request(opts);
      opts.timeout && req.on("timeout", () => {
        abortHandshake(websocket, req, "Opening handshake has timed out");
      }), req.on("error", (err) => {
        req === null || req[kAborted] || (req = websocket._req = null, emitErrorAndClose(websocket, err));
      }), req.on("response", (res) => {
        let location = res.headers.location, statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL3(location, address);
          } catch {
            let err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else websocket.emit("unexpected-response", req, res) || abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${res.statusCode}`
        );
      }), req.on("upgrade", (res, socket, head) => {
        if (websocket.emit("upgrade", res), websocket.readyState !== WebSocket.CONNECTING) return;
        req = websocket._req = null;
        let upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        let digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        let serverProt = res.headers["sec-websocket-protocol"], protError;
        if (serverProt !== void 0 ? protocolSet.size ? protocolSet.has(serverProt) || (protError = "Server sent an invalid subprotocol") : protError = "Server sent a subprotocol but none was requested" : protocolSet.size && (protError = "Server sent no subprotocol"), protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        serverProt && (websocket._protocol = serverProt);
        let secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            abortHandshake(websocket, socket, "Server sent a Sec-WebSocket-Extensions header but no extension was requested");
            return;
          }
          let extensions;
          try {
            extensions = parse3(secWebSocketExtensions);
          } catch {
            abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
            return;
          }
          let extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
            abortHandshake(websocket, socket, "Server indicated an extension that was not requested");
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
          } catch {
            abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
            return;
          }
          websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      }), opts.finishRequest ? opts.finishRequest(req, websocket) : req.end();
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket.CLOSING, websocket._errorEmitted = !0, websocket.emit("error", err), websocket.emitClose();
    }
    function netConnect(options) {
      return options.path = options.socketPath, net2.connect(options);
    }
    function tlsConnect(options) {
      return options.path = void 0, !options.servername && options.servername !== "" && (options.servername = net2.isIP(options.host) ? "" : options.host), tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket.CLOSING;
      let err = new Error(message);
      Error.captureStackTrace(err, abortHandshake), stream.setHeader ? (stream[kAborted] = !0, stream.abort(), stream.socket && !stream.socket.destroyed && stream.socket.destroy(), process.nextTick(emitErrorAndClose, websocket, err)) : (stream.destroy(err), stream.once("error", websocket.emit.bind(websocket, "error")), stream.once("close", websocket.emitClose.bind(websocket)));
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        let length = isBlob(data) ? data.size : toBuffer(data).length;
        websocket._socket ? websocket._sender._bufferedBytes += length : websocket._bufferedAmount += length;
      }
      if (cb) {
        let err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      let websocket = this[kWebSocket];
      websocket._closeFrameReceived = !0, websocket._closeMessage = reason, websocket._closeCode = code, websocket._socket[kWebSocket] !== void 0 && (websocket._socket.removeListener("data", socketOnData), process.nextTick(resume, websocket._socket), code === 1005 ? websocket.close() : websocket.close(code, reason));
    }
    function receiverOnDrain() {
      let websocket = this[kWebSocket];
      websocket.isPaused || websocket._socket.resume();
    }
    function receiverOnError(err) {
      let websocket = this[kWebSocket];
      websocket._socket[kWebSocket] !== void 0 && (websocket._socket.removeListener("data", socketOnData), process.nextTick(resume, websocket._socket), websocket.close(err[kStatusCode])), websocket._errorEmitted || (websocket._errorEmitted = !0, websocket.emit("error", err));
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      let websocket = this[kWebSocket];
      websocket._autoPong && websocket.pong(data, !this._isServer, NOOP), websocket.emit("ping", data);
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      let websocket = this[kWebSocket];
      websocket.readyState !== WebSocket.CLOSED && (websocket.readyState === WebSocket.OPEN && (websocket._readyState = WebSocket.CLOSING, setCloseTimer(websocket)), this._socket.end(), websocket._errorEmitted || (websocket._errorEmitted = !0, websocket.emit("error", err)));
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        closeTimeout
      );
    }
    function socketOnClose() {
      let websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose), this.removeListener("data", socketOnData), this.removeListener("end", socketOnEnd), websocket._readyState = WebSocket.CLOSING;
      let chunk;
      !this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && (chunk = websocket._socket.read()) !== null && websocket._receiver.write(chunk), websocket._receiver.end(), this[kWebSocket] = void 0, clearTimeout(websocket._closeTimer), websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted ? websocket.emitClose() : (websocket._receiver.on("error", receiverOnFinish), websocket._receiver.on("finish", receiverOnFinish));
    }
    function socketOnData(chunk) {
      this[kWebSocket]._receiver.write(chunk) || this.pause();
    }
    function socketOnEnd() {
      let websocket = this[kWebSocket];
      websocket._readyState = WebSocket.CLOSING, websocket._receiver.end(), this.end();
    }
    function socketOnError() {
      let websocket = this[kWebSocket];
      this.removeListener("error", socketOnError), this.on("error", NOOP), websocket && (websocket._readyState = WebSocket.CLOSING, this.destroy());
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream2 = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      !this.destroyed && this._writableState.finished && this.destroy();
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError), this.destroy(), this.listenerCount("error") === 0 && this.emit("error", err);
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = !0, duplex = new Duplex({
        ...options,
        autoDestroy: !1,
        emitClose: !1,
        objectMode: !1,
        writableObjectMode: !1
      });
      return ws.on("message", function(msg, isBinary) {
        let data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        duplex.push(data) || ws.pause();
      }), ws.once("error", function(err) {
        duplex.destroyed || (terminateOnDestroy = !1, duplex.destroy(err));
      }), ws.once("close", function() {
        duplex.destroyed || duplex.push(null);
      }), duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err), process.nextTick(emitClose, duplex);
          return;
        }
        let called = !1;
        ws.once("error", function(err2) {
          called = !0, callback(err2);
        }), ws.once("close", function() {
          called || callback(err), process.nextTick(emitClose, duplex);
        }), terminateOnDestroy && ws.terminate();
      }, duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function() {
            duplex._final(callback);
          });
          return;
        }
        ws._socket !== null && (ws._socket._writableState.finished ? (callback(), duplex._readableState.endEmitted && duplex.destroy()) : (ws._socket.once("finish", function() {
          callback();
        }), ws.close()));
      }, duplex._read = function() {
        ws.isPaused && ws.resume();
      }, duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      }, duplex.on("end", duplexOnEnd), duplex.on("error", duplexOnError), duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse3(header) {
      let protocols = /* @__PURE__ */ new Set(), start2 = -1, end = -1, i = 0;
      for (i; i < header.length; i++) {
        let code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1)
          start2 === -1 && (start2 = i);
        else if (i !== 0 && (code === 32 || code === 9))
          end === -1 && start2 !== -1 && (end = i);
        else if (code === 44) {
          if (start2 === -1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          end === -1 && (end = i);
          let protocol2 = header.slice(start2, end);
          if (protocols.has(protocol2))
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          protocols.add(protocol2), start2 = end = -1;
        } else
          throw new SyntaxError(`Unexpected character at index ${i}`);
      }
      if (start2 === -1 || end !== -1)
        throw new SyntaxError("Unexpected end of input");
      let protocol = header.slice(start2, i);
      if (protocols.has(protocol))
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      return protocols.add(protocol), protocols;
    }
    module2.exports = { parse: parse3 };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events"), http2 = require("http"), { Duplex } = require("stream"), { createHash } = require("crypto"), extension = require_extension(), PerMessageDeflate = require_permessage_deflate(), subprotocol = require_subprotocol(), WebSocket = require_websocket(), { GUID, kWebSocket } = require_constants2(), keyRegex = /^[+/0-9A-Za-z]{22}==$/, RUNNING = 0, CLOSING = 1, CLOSED = 2, WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        if (super(), options = {
          allowSynchronousEvents: !0,
          autoPong: !0,
          maxPayload: 100 * 1024 * 1024,
          skipUTF8Validation: !1,
          perMessageDeflate: !1,
          handleProtocols: null,
          clientTracking: !0,
          verifyClient: null,
          noServer: !1,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket,
          ...options
        }, options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer)
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        if (options.port != null ? (this._server = http2.createServer((req, res) => {
          let body = http2.STATUS_CODES[426];
          res.writeHead(426, {
            "Content-Length": body.length,
            "Content-Type": "text/plain"
          }), res.end(body);
        }), this._server.listen(
          options.port,
          options.host,
          options.backlog,
          callback
        )) : options.server && (this._server = options.server), this._server) {
          let emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        options.perMessageDeflate === !0 && (options.perMessageDeflate = {}), options.clientTracking && (this.clients = /* @__PURE__ */ new Set(), this._shouldEmitClose = !1), this.options = options, this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer)
          throw new Error('The server is operating in "noServer" mode');
        return this._server ? this._server.address() : null;
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          cb && this.once("close", () => {
            cb(new Error("The server is not running"));
          }), process.nextTick(emitClose, this);
          return;
        }
        if (cb && this.once("close", cb), this._state !== CLOSING)
          if (this._state = CLOSING, this.options.noServer || this.options.server)
            this._server && (this._removeListeners(), this._removeListeners = this._server = null), this.clients ? this.clients.size ? this._shouldEmitClose = !0 : process.nextTick(emitClose, this) : process.nextTick(emitClose, this);
          else {
            let server2 = this._server;
            this._removeListeners(), this._removeListeners = this._server = null, server2.close(() => {
              emitClose(this);
            });
          }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          let index = req.url.indexOf("?");
          if ((index !== -1 ? req.url.slice(0, index) : req.url) !== this.options.path) return !1;
        }
        return !0;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        let key = req.headers["sec-websocket-key"], upgrade = req.headers.upgrade, version3 = +req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, "Invalid HTTP method");
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Upgrade header");
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Key header");
          return;
        }
        if (version3 !== 8 && version3 !== 13) {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Version header");
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        let secWebSocketProtocol = req.headers["sec-websocket-protocol"], protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0)
          try {
            protocols = subprotocol.parse(secWebSocketProtocol);
          } catch {
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Sec-WebSocket-Protocol header");
            return;
          }
        let secWebSocketExtensions = req.headers["sec-websocket-extensions"], extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          let perMessageDeflate = new PerMessageDeflate(
            this.options.perMessageDeflate,
            !0,
            this.options.maxPayload
          );
          try {
            let offers = extension.parse(secWebSocketExtensions);
            offers[PerMessageDeflate.extensionName] && (perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]), extensions[PerMessageDeflate.extensionName] = perMessageDeflate);
          } catch {
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid or unacceptable Sec-WebSocket-Extensions header");
            return;
          }
        }
        if (this.options.verifyClient) {
          let info2 = {
            origin: req.headers[`${version3 === 8 ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info2, (verified, code, message, headers) => {
              if (!verified)
                return abortHandshake(socket, code || 401, message, headers);
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info2)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket])
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        let headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${createHash("sha1").update(key + GUID).digest("base64")}`
        ], ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          let protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          protocol && (headers.push(`Sec-WebSocket-Protocol: ${protocol}`), ws._protocol = protocol);
        }
        if (extensions[PerMessageDeflate.extensionName]) {
          let params = extensions[PerMessageDeflate.extensionName].params, value = extension.format({
            [PerMessageDeflate.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`), ws._extensions = extensions;
        }
        this.emit("headers", headers, req), socket.write(headers.concat(`\r
`).join(`\r
`)), socket.removeListener("error", socketOnError), ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        }), this.clients && (this.clients.add(ws), ws.on("close", () => {
          this.clients.delete(ws), this._shouldEmitClose && !this.clients.size && process.nextTick(emitClose, this);
        })), cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (let event of Object.keys(map)) server2.on(event, map[event]);
      return function() {
        for (let event of Object.keys(map))
          server2.removeListener(event, map[event]);
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED, server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code], headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      }, socket.once("finish", socket.destroy), socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join(`\r
`) + `\r
\r
` + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message) {
      if (server2.listenerCount("wsClientError")) {
        let err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError), server2.emit("wsClientError", err, socket, req);
      } else
        abortHandshake(socket, code, message);
    }
  }
});

// node_modules/ws/index.js
var require_ws = __commonJS({
  "node_modules/ws/index.js"(exports2, module2) {
    "use strict";
    var WebSocket = require_websocket();
    WebSocket.createWebSocketStream = require_stream2();
    WebSocket.Server = require_websocket_server();
    WebSocket.Receiver = require_receiver();
    WebSocket.Sender = require_sender();
    WebSocket.WebSocket = WebSocket;
    WebSocket.WebSocketServer = WebSocket.Server;
    module2.exports = WebSocket;
  }
});

// src/ports.js
var require_ports = __commonJS({
  "src/ports.js"(exports2, module2) {
    "use strict";
    var fs2 = require("fs"), os2 = require("os"), path2 = require("path"), net2 = require("net"), KNOWN = [
      { app: "cue-flash", name: "CueControl (Cue Flash)", ports: { http: 3e3 } },
      { app: "bitfocus-companion", name: "Bitfocus Companion", ports: { web: 8e3, satellite: 16622, satelliteWs: 16623 } },
      { app: "vmix", name: "vMix web controller", ports: { web: 8088 } },
      { app: "qlab", name: "QLab", ports: { osc: 53e3, oscReply: 53001 } }
    ];
    function registryFile() {
      if (process.env.UPSTAGE_PORTS_FILE) return process.env.UPSTAGE_PORTS_FILE;
      if (process.platform === "win32") {
        let base2 = process.env.ProgramData || process.env.PROGRAMDATA || "C:\\ProgramData";
        return path2.join(base2, "Upstage Systems", "ports.json");
      }
      return process.platform === "darwin" ? path2.join(os2.homedir(), "Library", "Application Support", "Upstage Systems", "ports.json") : path2.join(process.env.XDG_CONFIG_HOME || path2.join(os2.homedir(), ".config"), "upstage-systems", "ports.json");
    }
    function read() {
      try {
        let data = JSON.parse(fs2.readFileSync(registryFile(), "utf8"));
        if (data && typeof data.apps == "object") return data;
      } catch {
      }
      return { version: 1, apps: {} };
    }
    function write(appId, entry) {
      let file = registryFile();
      try {
        let data = read();
        entry ? data.apps[appId] = Object.assign({}, entry, { updated: (/* @__PURE__ */ new Date()).toISOString() }) : delete data.apps[appId], fs2.mkdirSync(path2.dirname(file), { recursive: !0 });
        let tmp = file + "." + process.pid + ".tmp";
        return fs2.writeFileSync(tmp, JSON.stringify(data, null, 2)), fs2.renameSync(tmp, file), !0;
      } catch {
        return !1;
      }
    }
    function taken(appId) {
      let out = {}, add = (name, ports2) => {
        for (let k of Object.keys(ports2 || {})) {
          let p = parseInt(ports2[k], 10);
          p > 0 && !out[p] && (out[p] = name);
        }
      }, data = read();
      for (let id of Object.keys(data.apps))
        id !== appId && add(data.apps[id].name || id, data.apps[id].ports);
      for (let k of KNOWN)
        k.app !== appId && !data.apps[k.app] && add(k.name, k.ports);
      return out;
    }
    function canBind(port, host) {
      return new Promise((resolve) => {
        let s = net2.createServer();
        s.once("error", () => resolve(!1)), s.listen({ port, host: host || "0.0.0.0", exclusive: !0 }, () => s.close(() => resolve(!0)));
      });
    }
    function candidates(saved2, preferred) {
      let list = [], push = (p) => {
        p = parseInt(p, 10), p > 0 && p < 65536 && list.indexOf(p) < 0 && list.push(p);
      };
      push(saved2);
      for (let i = 0; i <= 30; i++) push(preferred + i);
      return list;
    }
    async function plan(appId, wanted) {
      let others = taken(appId), mine = (read().apps[appId] || {}).ports || {}, chosen = {}, notes = [], used = {};
      for (let kind of Object.keys(wanted)) {
        let w = wanted[kind];
        if (w.fixed) {
          chosen[kind] = w.fixed;
          continue;
        }
        for (let p of candidates(mine[kind], w.preferred))
          if (!used[p]) {
            if (others[p]) {
              (p === w.preferred || p === mine[kind]) && notes.push(kind + " port " + p + " belongs to " + others[p]);
              continue;
            }
            if (!await canBind(p)) {
              (p === w.preferred || p === mine[kind]) && notes.push(kind + " port " + p + " is in use by another program on this computer");
              continue;
            }
            chosen[kind] = p, used[p] = !0;
            break;
          }
        chosen[kind] || notes.push("No free " + kind + " port found near " + w.preferred);
      }
      return { ports: chosen, notes, file: registryFile(), others };
    }
    module2.exports = { registryFile, read, write, taken, canBind, plan, KNOWN };
  }
});

// src/server.js
var http = require("http"), net = require("net"), fs = require("fs"), path = require("path"), os = require("os"), crypto8 = require("crypto"), Aedes = require_aedes(), { WebSocketServer, createWebSocketStream } = require_ws(), ports = require_ports(), VERSION = "1.1.0", APP_ID = "prompter", APP_NAME = "Upstage Prompter", PREFERRED_HTTP = 8420, PREFERRED_MQTT = 1883, ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", SALT = "upstage-prompter-v1", ITER = 2e4;
function arg(name, fallback) {
  let i = process.argv.indexOf("--" + name);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : process.env["PROMPTER_" + name.toUpperCase().replace(/-/g, "_")] || fallback;
}
var flag = (name) => process.argv.indexOf("--" + name) > 0, FIXED_HTTP = parseInt(arg("port", ""), 10) || 0, FIXED_MQTT = parseInt(arg("mqtt-port", ""), 10) || 0, PORT = 0, MQTT_PORT = 0, portNotes = [];
function findRoot() {
  let given = arg("root", "");
  if (given) return path.resolve(given);
  let dir = __dirname;
  for (let i = 0; i < 4; i++) {
    if (fs.existsSync(path.join(dir, "prompter.html"))) return dir;
    dir = path.dirname(dir);
  }
  return path.resolve(__dirname, "..");
}
var ROOT = findRoot();
function dataDir() {
  let given = arg("data", "");
  return given ? path.resolve(given) : process.platform === "win32" && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Upstage Systems", "Prompter") : __dirname;
}
var DATA_DIR = dataDir();
try {
  fs.mkdirSync(DATA_DIR, { recursive: !0 });
} catch {
}
var DATA_FILE = path.join(DATA_DIR, "prompter-data.json"), aedes = Aedes(), latestStatus = /* @__PURE__ */ new Map(), saved = {};
try {
  saved = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
} catch {
  saved = {};
}
var saveTimer = null;
function persist() {
  clearTimeout(saveTimer), saveTimer = setTimeout(() => {
    fs.writeFile(DATA_FILE, JSON.stringify(saved), () => {
    });
  }, 500);
}
for (let topic of Object.keys(saved))
  aedes.publish({ topic, payload: Buffer.from(saved[topic], "utf8"), qos: 0, retain: !0 }, () => {
  });
aedes.on("publish", (packet) => {
  packet.topic.startsWith("upstage/prompter/") && (packet.retain && /\/script$/.test(packet.topic) && (packet.payload.length ? saved[packet.topic] = packet.payload.toString("utf8") : delete saved[packet.topic], persist()), /\/status$/.test(packet.topic) && latestStatus.set(packet.topic.split("/")[3], packet.payload.toString("utf8")));
});
var derived = /* @__PURE__ */ new Map();
function cleanCode(s) {
  return String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 8);
}
function validCode(s) {
  let c = cleanCode(s);
  return c.length === 8 && c.split("").every((ch) => ALPHABET.includes(ch));
}
function derive(code) {
  if (code = cleanCode(code), !derived.has(code)) {
    let bits = crypto8.pbkdf2Sync(code, SALT, ITER, 64, "sha256");
    derived.set(code, { key: bits.subarray(0, 32), id: bits.subarray(32, 44).toString("hex") });
  }
  return derived.get(code);
}
function base(code) {
  return "upstage/prompter/v1/" + derive(code).id + "/";
}
function decrypt(code, text) {
  try {
    let box = JSON.parse(text);
    if (!box || box.e !== 1) return box;
    let data = Buffer.from(box.d, "base64"), d = crypto8.createDecipheriv("aes-256-gcm", derive(code).key, Buffer.from(box.iv, "base64"));
    return d.setAuthTag(data.subarray(data.length - 16)), JSON.parse(Buffer.concat([d.update(data.subarray(0, data.length - 16)), d.final()]).toString("utf8"));
  } catch {
    return null;
  }
}
var seq = Date.now();
function command(code, cmd, value) {
  return encrypt(code, { c: cmd, v: value === "" || value === void 0 ? null : value, f: "server", n: ++seq });
}
function encrypt(code, obj) {
  let iv = crypto8.randomBytes(12), c = crypto8.createCipheriv("aes-256-gcm", derive(code).key, iv), ct = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final(), c.getAuthTag()]);
  return JSON.stringify({ e: 1, iv: iv.toString("base64"), d: ct.toString("base64") });
}
function publish(topic, payload, retain) {
  return new Promise((resolve, reject) => {
    aedes.publish({ topic, payload: Buffer.from(payload, "utf8"), qos: 0, retain: !!retain }, (err) => err ? reject(err) : resolve());
  });
}
var MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8"
};
function configJs() {
  return `/* Written by the Prompter server: use its built-in relay. */
window.PROMPTER_CONFIG = ` + JSON.stringify({ broker: "local", server: !0, plain: !0, session: !1, mqttPort: MQTT_PORT || null, version: VERSION }) + `;
`;
}
function send(res, status, body, type, extra) {
  res.writeHead(status, Object.assign({ "Content-Type": type || "application/json", "Cache-Control": "no-cache", "Access-Control-Allow-Origin": "*" }, extra || {})), res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.setEncoding("utf8"), req.on("data", (chunk) => {
      data.length < 2e6 && (data += chunk);
    }), req.on("end", () => resolve(data));
  });
}
async function api(req, res, parts) {
  let code = parts[0];
  if (!validCode(code)) return send(res, 400, JSON.stringify({ ok: !1, error: "Room code must be the 8 letters and numbers shown on the iPad." }));
  let cmd = decodeURIComponent(parts[1] || "").toLowerCase(), value = parts.slice(2).map(decodeURIComponent).join(" "), topics = base(code);
  if (!cmd || cmd === "status") {
    let raw = latestStatus.get(derive(code).id), st = raw && decrypt(code, raw) || { online: !1 };
    return send(res, 200, JSON.stringify(st));
  }
  if (cmd === "script") {
    if (req.method !== "POST") return send(res, 405, JSON.stringify({ ok: !1, error: "POST the script text, or JSON with title and text." }));
    let body = await readBody(req), script;
    try {
      script = JSON.parse(body);
    } catch {
      script = { title: "", text: body };
    }
    return !script || typeof script.text != "string" || !script.text.trim() ? send(res, 400, JSON.stringify({ ok: !1, error: "The script is empty." })) : (await publish(topics + "script", encrypt(code, { title: String(script.title || ""), text: script.text, rev: Date.now(), f: "server" }), !0), send(res, 200, JSON.stringify({ ok: !0, sent: "script", words: (script.text.match(/\S+/g) || []).length })));
  }
  if (!/^[a-z+\-]+$/.test(cmd)) return send(res, 400, JSON.stringify({ ok: !1, error: "Unknown command." }));
  await publish(topics + "cmd", command(code, cmd, value), !1);
  let msg = value ? cmd + " " + value : cmd;
  return send(res, 200, JSON.stringify({ ok: !0, sent: msg }));
}
function serveFile(req, res, urlPath) {
  if (urlPath === "/js/config.js") return send(res, 200, configJs(), MIME[".js"]);
  let rel = decodeURIComponent(urlPath);
  rel.endsWith("/") && (rel += "index.html");
  let file = path.resolve(ROOT, "." + rel), inside = file === ROOT || file.startsWith(ROOT + path.sep), hidden = rel.split("/").some((p) => p.startsWith(".")) || rel.startsWith("/server/");
  if (!inside || hidden) return send(res, 404, "Not found", "text/plain");
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, "Not found", "text/plain");
    let type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream", range = req.headers.range;
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      let m = range.slice(6).split("-"), start2 = m[0] ? parseInt(m[0], 10) : 0, end = m[1] ? Math.min(parseInt(m[1], 10), st.size - 1) : st.size - 1;
      res.writeHead(206, { "Content-Type": type, "Content-Range": "bytes " + start2 + "-" + end + "/" + st.size, "Accept-Ranges": "bytes", "Content-Length": end - start2 + 1, "Cache-Control": "no-cache" }), fs.createReadStream(file, { start: start2, end }).pipe(res);
      return;
    }
    if (res.writeHead(200, { "Content-Type": type, "Content-Length": st.size, "Accept-Ranges": "bytes", "Cache-Control": "no-cache" }), req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
var server = http.createServer((req, res) => {
  let urlPath = req.url.split("?")[0];
  if (req.method === "OPTIONS") return send(res, 204, "", "text/plain", { "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type" });
  if (urlPath.startsWith("/api/")) {
    let parts = urlPath.slice(5).split("/").filter(Boolean);
    api(req, res, parts).catch((e) => send(res, 500, JSON.stringify({ ok: !1, error: e.message })));
    return;
  }
  if (urlPath === "/health") return send(res, 200, JSON.stringify(info()));
  if (urlPath === "/server" || urlPath === "/server.html") return send(res, 200, statusPage(), MIME[".html"]);
  serveFile(req, res, urlPath);
}), wss = new WebSocketServer({ noServer: !0, handleProtocols: (protocols) => protocols.has("mqtt") ? "mqtt" : !1 });
server.on("upgrade", (req, socket, head) => {
  if (req.url.split("?")[0] !== "/mqtt") {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => aedes.handle(createWebSocketStream(ws)));
});
function lanAddresses() {
  let out = [], ifaces = os.networkInterfaces();
  for (let name of Object.keys(ifaces))
    for (let a of ifaces[name] || [])
      (a.family === "IPv4" || a.family === 4) && !a.internal && !/^169\.254\./.test(a.address) && out.push({ ip: a.address, name });
  let score = (x) => (/^(192\.168|10)\./.test(x.ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(x.ip) ? 0 : 1) + (/vethernet|virtual|vmware|vbox|hyper-v|wsl|docker|tailscale|zerotier/i.test(x.name) ? 2 : 0);
  return out.sort((x, y) => score(x) - score(y)).map((x) => x.ip);
}
function info() {
  let ips = lanAddresses(), host = ips[0] || "localhost";
  return {
    ok: !0,
    app: APP_NAME,
    version: VERSION,
    httpPort: PORT,
    mqttPort: MQTT_PORT || null,
    addresses: ips,
    prompter: "http://" + host + ":" + PORT + "/prompter.html",
    remote: "http://" + host + ":" + PORT + "/remote.html",
    notes: portNotes,
    registry: ports.registryFile()
  };
}
function esc(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function statusPage() {
  let i = info(), rows = (i.addresses.length ? i.addresses : ["localhost"]).map((ip) => "<li><code>http://" + esc(ip) + ":" + PORT + "/prompter.html</code></li>").join(""), notes = i.notes.length ? '<div class="card note"><div class="label">Ports</div><ul>' + i.notes.map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul></div>" : "";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Upstage Prompter server</title><link rel="icon" href="assets/logos/favicon.svg"><link rel="stylesheet" href="assets/app.css"><style>body{padding:32px}.wrap{max-width:760px;margin:0 auto}.card{background:var(--surface);border:1px solid var(--border);border-radius:4px;padding:20px;margin:0 0 16px}.label{font:600 13px/1 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px}h1{font:600 36px/1.1 var(--font-display);text-transform:uppercase;margin:0 0 20px}code{font-family:var(--font-mono)}ul{margin:0;padding-left:20px;line-height:1.8}.row{display:flex;flex-wrap:wrap;align-items:center}.row>*{margin:0 24px 12px 0}#qr{width:180px;height:180px;background:#fff;padding:10px;border-radius:4px}.note{border-color:var(--accent)}a{color:var(--signal)}</style></head><body><div class="wrap"><h1>Prompter server is running</h1><div class="card"><div class="label">On the iPad</div><div class="row"><div id="qr"></div><div>Open this address in Safari on the iPad, on the same Wi-Fi as this computer:<ul>' + rows + '</ul></div></div></div><div class="card"><div class="label">Companion</div><ul><li>Generic HTTP: <code>http://' + esc(i.addresses[0] || "localhost") + ":" + PORT + "/api/&lt;ROOM CODE&gt;/play</code></li>" + (MQTT_PORT ? "<li>Generic MQTT: host <code>" + esc(i.addresses[0] || "localhost") + "</code>, port <code>" + MQTT_PORT + "</code></li>" : "<li>MQTT is off because no free port was found.</li>") + "</ul></div>" + notes + '<div class="card"><div class="label">This computer</div><ul><li>Web port <code>' + PORT + "</code>" + (MQTT_PORT ? ", MQTT port <code>" + MQTT_PORT + "</code>" : "") + "</li><li>Ports are recorded for other Upstage apps in <code>" + esc(i.registry) + "</code></li><li>Version " + VERSION + '</li></ul></div><p><a href="prompter.html">Open the prompter on this computer</a> &middot; <a href="remote.html">Open the remote</a></p></div><script src="vendor/qrcode.js"></script><script>try{var q=qrcode(0,"M");q.addData(' + JSON.stringify(i.prompter) + ');q.make();document.getElementById("qr").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});}catch(e){}</script></body></html>';
}
function listen(srv, port) {
  return new Promise((resolve, reject) => {
    let onErr = (e) => {
      srv.removeListener("listening", onOk), reject(e);
    }, onOk = () => {
      srv.removeListener("error", onErr), resolve();
    };
    srv.once("error", onErr), srv.once("listening", onOk), srv.listen(port);
  });
}
async function choosePorts() {
  let wanted = {
    http: FIXED_HTTP ? { fixed: FIXED_HTTP } : { preferred: PREFERRED_HTTP },
    mqtt: FIXED_MQTT ? { fixed: FIXED_MQTT } : { preferred: PREFERRED_MQTT }
  };
  return ports.plan(APP_ID, wanted);
}
async function checkOnly() {
  let p = await choosePorts(), others = Object.keys(p.others).map(Number).sort((a, b) => a - b).map((n) => n + " " + p.others[n]);
  console.log("Upstage Prompter will use web port " + (p.ports.http || "none") + " and MQTT port " + (p.ports.mqtt || "none") + ".");
  for (let n of p.notes) console.log("Note: " + n + ".");
  others.length && console.log("Ports kept free for other apps: " + others.join(", ") + "."), flag("register") && p.ports.http && ports.write(APP_ID, { name: APP_NAME, ports: p.ports, path: __filename, version: VERSION });
}
async function start() {
  let tcp = net.createServer(aedes.handle);
  for (let attempt = 0; attempt < 3; attempt++) {
    let p = await choosePorts();
    attempt === 0 && portNotes.push(...p.notes), p.ports.http || (console.error(`
No free web port. Close another program, or start with --port 8490.
`), process.exit(1));
    try {
      await listen(server, p.ports.http), PORT = p.ports.http;
    } catch (e) {
      (FIXED_HTTP || e.code !== "EADDRINUSE") && (console.error(e.code === "EADDRINUSE" ? `
Port ` + p.ports.http + ` is already in use. Close the other program, or start with another --port.
` : e), process.exit(1));
      continue;
    }
    if (p.ports.mqtt)
      try {
        await listen(tcp, p.ports.mqtt), MQTT_PORT = p.ports.mqtt;
      } catch (e) {
        portNotes.push("MQTT port " + p.ports.mqtt + " could not be opened (" + e.code + "), so Companion MQTT is off. HTTP commands still work.");
      }
    break;
  }
  PORT || (console.error(`
Could not open a web port.
`), process.exit(1)), PORT !== PREFERRED_HTTP && !FIXED_HTTP && portNotes.push("The web pages use port " + PORT + " instead of " + PREFERRED_HTTP + "."), MQTT_PORT && MQTT_PORT !== PREFERRED_MQTT && !FIXED_MQTT && portNotes.push("Companion MQTT uses port " + MQTT_PORT + " instead of " + PREFERRED_MQTT + "."), ports.write(APP_ID, { name: APP_NAME, ports: Object.assign({ http: PORT }, MQTT_PORT ? { mqtt: MQTT_PORT } : {}), path: __filename, version: VERSION });
  let i = info();
  try {
    fs.writeFileSync(path.join(DATA_DIR, "server.json"), JSON.stringify(Object.assign({ pid: process.pid, started: (/* @__PURE__ */ new Date()).toISOString() }, i), null, 2));
  } catch {
  }
  let line = (label, value) => console.log("  " + (label + ":").padEnd(17) + value);
  console.log(`
Upstage Prompter server ` + VERSION + ` is running. No internet needed.
`), line("iPad prompter", i.prompter), line("Phone remote", i.remote), line("Companion HTTP", "http://" + (i.addresses[0] || "localhost") + ":" + PORT + "/api/<ROOM CODE>/play"), line("Companion MQTT", MQTT_PORT ? (i.addresses[0] || "localhost") + " port " + MQTT_PORT : "off"), i.addresses.length > 1 && console.log(`
  This computer has more than one address: ` + i.addresses.join(", ") + `
  Use the one on the same Wi-Fi as the iPad and phone.`);
  for (let n of portNotes) console.log("  Note: " + n);
  console.log(`
Leave this running while you prompt. Press Ctrl+C to stop.
`);
}
process.on("SIGINT", () => {
  console.log(`
Stopping.`), process.exit(0);
});
process.on("SIGTERM", () => process.exit(0));
flag("check-ports") ? checkOnly().then(() => process.exit(0)) : flag("unregister") ? (ports.write(APP_ID, null), console.log("Removed Upstage Prompter from the port registry."), process.exit(0)) : start();
