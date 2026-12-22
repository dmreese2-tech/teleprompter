/* Upstage Prompter: the phone remote. Plain ES2017 for older iPhones too. */
(function () {
  'use strict';
  var L = window.PrompterLink;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  var CFG = L.config();
  var SESSION = !!CFG.session;
  /* Online sessions are short-lived, so this phone keeps the code only for
     this browser tab. With the local server it keeps it for next time. */
  function keepRoom(c) {
    if (SESSION) { try { sessionStorage.setItem('upstage-prompter:room', c || ''); } catch (e) { /* ignore */ } }
    else L.store('remoteRoom', c);
  }
  function keptRoom() {
    if (!SESSION) return L.store('remoteRoom');
    try { return sessionStorage.getItem('upstage-prompter:room'); } catch (e) { return null; }
  }
  var hash = L.readHash();
  var code = L.validCode(hash.room) ? L.cleanCode(hash.room) : keptRoom();
  var broker = hash.b || L.store('remoteBroker') || L.defaultBroker();
  if (!L.validCode(code)) code = null;
  if (code) keepRoom(code);
  var me = L.deviceId();
  L.store('remoteBroker', broker);
  if (hash.room || hash.b) {
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
  }

  var room = null, st = null, lastSeen = 0, onScript = null, dirty = false, lastHello = 0;
  var dragging = {};

  /* ---------- tabs ---------- */
  function tab(name) {
    all('nav button').forEach(function (b) { b.className = b.getAttribute('data-tab') === name ? 'on' : ''; });
    ['run', 'script', 'display', 'setup'].forEach(function (t) { $('tab-' + t).hidden = t !== name; });
    L.store('remoteTab', name);
  }
  all('nav button').forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); }); });

  var toastTimer = null;
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').className = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').className = 'hide'; }, 1800);
  }

  /* ---------- sending ---------- */
  function locked() { return !!(st && st.online && st.owner && st.owner !== me); }
  function send(cmd, value) {
    if (locked()) { toast('Another phone has control of this prompter'); return false; }
    if (!room || !room.send(cmd, value)) { toast(code ? 'Not connected yet' : 'Join a room first'); return false; }
    if (navigator.vibrate) navigator.vibrate(10);
    return true;
  }
  all('[data-cmd]').forEach(function (b) {
    b.addEventListener('click', function () { send(b.getAttribute('data-cmd')); });
  });
  $('takeCtl').addEventListener('click', function () { if (room) { lastHello = Date.now(); room.send('hello'); } });
  $('play').addEventListener('click', function () { send(st && st.playing ? 'pause' : 'play'); });

  function slider(id, cmd, fmt) {
    var el = $(id);
    var t = null;
    el.addEventListener('input', function () {
      dragging[id] = Date.now();
      if (fmt) fmt(parseFloat(el.value));
      if (t) return;
      t = setTimeout(function () { t = null; send(cmd, el.value); }, 120);
    });
    el.addEventListener('change', function () { dragging[id] = 0; send(cmd, el.value); });
  }
  slider('speed', 'speed', function (v) { $('speedVal').textContent = v; });
  slider('pos', 'jump', function (v) { $('posVal').textContent = Math.round(v) + '%'; });
  slider('font', 'font', function (v) { $('fontVal').textContent = v + ' px'; });
  slider('spacing', 'spacing', function (v) { $('spacingVal').textContent = v.toFixed(2); });
  slider('margin', 'margin', function (v) { $('marginVal').textContent = v + '%'; });
  slider('line', 'line', function (v) { $('lineVal').textContent = v + '%'; });

  $('tMirror').addEventListener('click', function () { send('mirror', st && st.mirror ? 'off' : 'on'); });
  $('tFlip').addEventListener('click', function () { send('flip', st && st.flip ? 'off' : 'on'); });
  $('tCenter').addEventListener('click', function () { send('align', st && st.align === 'center' ? 'left' : 'center'); });
  $('tYellow').addEventListener('click', function () { send('color', st && st.color === 'yellow' ? 'white' : 'yellow'); });
  $('tBand').addEventListener('click', function () { send('band', st && st.band === false ? 'on' : 'off'); });
  $('tCount').addEventListener('click', function () {
    var c = st ? st.countdown || 0 : 0;
    send('countdown', c === 0 ? 3 : (c === 3 ? 5 : 0));
  });

  /* ---------- status from the iPad ---------- */
  function busy(id) { return dragging[id] && Date.now() - dragging[id] < 1500; }
  function setVal(id, v) { if (!busy(id) && v !== undefined) $(id).value = v; }
  function onOffBtn(id, on, label) { $(id).className = 'btn' + (on ? ' on' : ''); if (label) $(id).textContent = label; }

  function showStatus() {
    var online = st && st.online && Date.now() - lastSeen < 25000;
    if (!room || room.state !== 'online') return;
    $('dot').className = 'dot ' + (online ? (locked() ? 'error' : 'online') : 'connecting');
    $('conn').textContent = online ? (locked() ? 'Another phone has control' : 'iPad online') : 'iPad offline';
    var free = online && st && !st.owner;
    $('lockNote').hidden = !(online && (locked() || free));
    $('lockTitle').textContent = free ? 'No phone has control' : 'Another phone has control';
    $('lockText').textContent = free ? 'Someone at the iPad let control go. Tap Take control to drive the prompter from this phone.' : 'This prompter takes commands from the first phone that joined. To move control to this phone, tap Pair on the iPad, then Let another phone take over, then tap Take control here.';
    $('takeCtl').hidden = !free;
    if (!st || !st.online) return;
    $('play').textContent = st.playing ? 'Pause' : 'Play';
    setVal('speed', st.speed);
    if (!busy('speed')) $('speedVal').textContent = st.speed;
    setVal('pos', st.pos);
    if (!busy('pos')) $('posVal').textContent = Math.round(st.pos) + '%';
    setVal('font', st.font); $('fontVal').textContent = $('font').value + ' px';
    setVal('spacing', st.spacing); $('spacingVal').textContent = parseFloat($('spacing').value).toFixed(2);
    setVal('margin', st.margin); $('marginVal').textContent = $('margin').value + '%';
    setVal('line', st.line); $('lineVal').textContent = $('line').value + '%';
    onOffBtn('tMirror', st.mirror);
    onOffBtn('tFlip', st.flip);
    onOffBtn('tCenter', st.align === 'center');
    onOffBtn('tYellow', st.color === 'yellow');
    onOffBtn('tBand', st.band !== false);
    onOffBtn('tCount', st.countdown > 0, st.countdown > 0 ? 'Countdown ' + st.countdown + 's' : 'Countdown off');
    all('.sections .btn').forEach(function (b, i) { b.className = 'btn' + (i + 1 === st.section ? ' on' : ''); });
    updateNow();
  }
  setInterval(showStatus, 5000);

  function minutes(words, speed) {
    if (!words) return '';
    var m = words / 150;
    return m < 1 ? 'under a minute at speaking pace' : 'about ' + Math.round(m) + ' min at speaking pace';
  }
  function updateNow() {
    if (!onScript) {
      $('nowTitle').textContent = 'No script yet';
      $('nowInfo').textContent = 'Open the Script tab to send one.';
      return;
    }
    $('nowTitle').textContent = onScript.title || 'Untitled script';
    var w = L.wordCount(onScript.text);
    var bits = [w + ' words'];
    if (st && st.online) bits.push((st.playing ? 'playing' : 'paused') + ' at ' + Math.round(st.pos) + '%');
    $('nowInfo').textContent = bits.join(', ');
  }

  function drawSections() {
    var box = $('sections');
    box.innerHTML = '';
    var secs = onScript ? L.sections(L.parseScript(onScript.text)) : [];
    $('secCard').hidden = !secs.length;
    secs.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      var n = document.createElement('span');
      n.textContent = i + 1;
      b.appendChild(n);
      b.appendChild(document.createTextNode(s.text));
      b.addEventListener('click', function () { send('section', i + 1); });
      box.appendChild(b);
    });
  }

  /* ---------- script editing ---------- */
  var draft = L.store('draft') || { title: '', text: '' };
  $('title').value = draft.title || '';
  $('text').value = draft.text || '';
  function countWords() {
    var w = L.wordCount($('text').value);
    var secs = L.sections(L.parseScript($('text').value)).length;
    $('count').textContent = w ? w + ' words, ' + minutes(w) + (secs ? ', ' + secs + ' sections' : '') : '';
  }
  function keepDraft() {
    dirty = true;
    L.store('draft', { title: $('title').value, text: $('text').value });
    countWords();
  }
  $('title').addEventListener('input', keepDraft);
  $('text').addEventListener('input', keepDraft);
  countWords();

  $('send').addEventListener('click', function () {
    var text = $('text').value;
    if (!text.trim()) { toast('The script is empty'); return; }
    if (!room || room.state !== 'online') { toast(code ? 'Not connected yet' : 'Join a room first'); return; }
    if (locked()) { toast('Another phone has control of this prompter'); return; }
    var s = { title: $('title').value.trim(), text: text, rev: Date.now() };
    $('send').disabled = true;
    room.sendScript(s).then(function (ok) {
      $('send').disabled = false;
      if (!ok) { toast('Not sent, try again'); return; }
      dirty = false;
      onScript = s;
      drawSections(); updateNow();
      toast('Sent to iPad');
      tab('run');
    });
  });
  $('clear').addEventListener('click', function () {
    if ($('text').value && !$('clear').getAttribute('data-sure')) {
      $('clear').setAttribute('data-sure', '1');
      $('clear').textContent = 'Tap again';
      setTimeout(function () { $('clear').removeAttribute('data-sure'); $('clear').textContent = 'Clear'; }, 2500);
      return;
    }
    $('clear').removeAttribute('data-sure'); $('clear').textContent = 'Clear';
    $('title').value = ''; $('text').value = '';
    keepDraft();
  });
  $('file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      $('text').value = String(r.result || '');
      if (!$('title').value) $('title').value = f.name.replace(/\.[^.]+$/, '');
      keepDraft();
      toast('Loaded ' + f.name);
    };
    r.readAsText(f);
    this.value = '';
  });

  /* ---------- room and relay ---------- */
  function fillBrokers() {
    var sel = $('broker');
    sel.innerHTML = '';
    L.BROKERS.forEach(function (b) {
      var o = document.createElement('option');
      o.value = b.id; o.textContent = b.name;
      sel.appendChild(o);
    });
    var o;
    if ((window.PROMPTER_CONFIG || {}).server) {
      o = document.createElement('option');
      o.value = 'local'; o.textContent = L.localBroker().name + ' (no internet)';
      sel.insertBefore(o, sel.firstChild);
    }
    o = document.createElement('option');
    o.value = 'custom'; o.textContent = 'My own relay';
    sel.appendChild(o);
    var custom = /^wss?:\/\//i.test(broker);
    sel.value = custom ? 'custom' : broker;
    $('customUrl').value = custom ? broker : '';
    $('customWrap').hidden = !custom;
  }
  $('broker').addEventListener('change', function () { $('customWrap').hidden = this.value !== 'custom'; });
  $('useBroker').addEventListener('click', function () {
    var v = $('broker').value === 'custom' ? $('customUrl').value.trim() : $('broker').value;
    if ($('broker').value === 'custom' && !/^wss?:\/\/\S+$/i.test(v)) { toast('Enter a wss:// address'); return; }
    broker = v; L.store('remoteBroker', broker);
    connect();
    toast('Relay changed');
  });

  function showCompanion() {
    var b = L.findBroker(broker);
    var plain = !!CFG.plain;
    $('companionOnline').hidden = plain;
    $('companionLocal').hidden = !plain;
    if (!plain) return;
    $('cHost').textContent = b.tcp;
    $('cPort').textContent = b.custom ? '(your relay\u2019s MQTT port)' : String(b.port);
    $('httpWrap').hidden = !b.local;
    if (b.local && room && room.code) {
      var base = location.protocol + '//' + location.host + '/api/' + room.code + '/';
      $('cHttp').textContent = base + 'play';
    }
    var t = room && room.base ? room.topics() : null;
    $('cCmd').textContent = t ? t.cmd : 'Join a room first';
    $('cStatus').textContent = t ? t.status : 'Join a room first';
  }
  all('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = $(b.getAttribute('data-copy')).textContent;
      var done = function () { toast('Copied'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
      } else { legacyCopy(text); done(); }
    });
  });
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    var range = document.createRange(); range.selectNodeContents(ta);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    ta.setSelectionRange(0, text.length);
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  $('codeIn').addEventListener('input', function () {
    var c = L.cleanCode(this.value);
    this.value = c.length > 4 ? c.slice(0, 4) + '-' + c.slice(4) : c;
  });
  $('join').addEventListener('click', function () {
    var c = L.cleanCode($('codeIn').value);
    if (!L.validCode(c)) { toast('Codes have 8 letters and numbers'); return; }
    code = c; keepRoom(code);
    st = null; onScript = null; drawSections(); updateNow();
    connect();
    tab('run');
    toast('Joined ' + L.prettyCode(code));
  });

  function setConn(s, detail) {
    if (s === 'online') { showStatus(); if (!st) { $('dot').className = 'dot connecting'; $('conn').textContent = 'Waiting for iPad'; } return; }
    $('dot').className = 'dot ' + (s === 'error' ? 'error' : 'connecting');
    $('conn').textContent = s === 'error' ? 'Error' : 'Connecting';
    if (s === 'error') toast(detail || 'Connection error');
  }

  function connect() {
    if (room) room.stop();
    room = null;
    $('codeIn').value = code ? L.prettyCode(code) : '';
    if (!code) {
      $('dot').className = 'dot error';
      $('conn').textContent = 'No room';
      showCompanion();
      tab('setup');
      return;
    }
    room = new L.Room(code, { role: 'remote', broker: broker });
    room.on('state', setConn);
    room.on('connect', function () { showCompanion(); lastHello = Date.now(); room.send('hello'); });
    room.on('status', function (s) {
      if (s && s.moved) { st = null; toast('The iPad moved to a new code. Scan it again.'); }
      else { st = s; lastSeen = Date.now(); }
      showStatus();
    });
    room.on('script', function (s) {
      onScript = s;
      if (s && !dirty && !$('text').value) {
        $('title').value = s.title || ''; $('text').value = s.text || '';
        countWords();
      }
      drawSections(); updateNow(); showStatus();
    });
    room.start().then(showCompanion);
  }

  fillBrokers();
  tab(code ? (L.store('remoteTab') || 'run') : 'setup');
  connect();
})();
