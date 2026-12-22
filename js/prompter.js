/* Upstage Prompter: the iPad display.
   Plain ES2017, no libraries beyond the QR code generator, so it runs on
   iOS 12 Safari and later. */
(function () {
  'use strict';
  var L = window.PrompterLink;
  var $ = function (id) { return document.getElementById(id); };

  var DEFAULTS = { speed: 3, font: 64, spacing: 1.35, margin: 8, line: 30, mirror: false, flip: false, color: 'white', align: 'left', band: true, countdown: 0 };
  var LIMITS = { speed: [0.5, 15], font: [24, 180], spacing: [1, 2.2], margin: [0, 30], line: [10, 70], countdown: [0, 10] };

  var settings = Object.assign({}, DEFAULTS, L.store('settings') || {});
  var CFG = L.config();
  /* Online, every visit starts a new session with a new code, so an old
     code someone saw can't reach this prompter. The Prompter server on a
     local network keeps the code, so Companion buttons keep working. */
  var SESSION = !!CFG.session;
  var hash = L.readHash();
  var code = L.validCode(hash.room) ? L.cleanCode(hash.room) : (!SESSION && L.validCode(L.store('room')) ? L.store('room') : L.newCode());
  var broker = hash.b || L.store('broker') || L.defaultBroker();
  if (!SESSION) L.store('room', code);
  L.store('broker', broker);
  if (hash.room || hash.b) {
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
  }

  var script = L.store('script') || null;
  var stage = $('stage'), content = $('content'), reading = $('reading');
  var y = 0, maxY = 0, padTop = 0, playing = false, last = 0, anim = null, countTimer = null;
  var headEls = [];
  var room = null;
  /* The first phone to join controls this session. Others can see the
     prompter is busy but can't drive it, until someone at the iPad taps
     Let another phone take over, or starts a new session. */
  var owner = null, seen = {};
  function loadOwner() {
    owner = SESSION ? null : (L.store('owner:' + code) || null);
    seen = SESSION ? {} : (L.store('seen:' + code) || {});
  }
  function saveOwner() {
    if (SESSION) return;
    L.store('owner:' + code, owner);
    L.store('seen:' + code, seen);
  }
  var seenTimer = null;
  function saveSeenSoon() { if (!SESSION && !seenTimer) seenTimer = setTimeout(function () { seenTimer = null; L.store('seen:' + code, seen); }, 2000); }
  function trusted(from, plain) {
    if (plain) return true; // plain words only reach here from the local Prompter server
    if (from === 'server') return !!CFG.server;
    if (!from || !/^[0-9a-f]{16}$/.test(from)) return false;
    if (!owner) {
      owner = from;
      saveOwner();
      drawOwner();
      toast('Phone connected');
      statusNow();
      return true;
    }
    return from === owner;
  }
  function onCmd(c) {
    if (!c || !c.cmd) return;
    if (!c.plain) {
      if (c.n <= (seen[c.from] || 0)) return; // a copy of an old message
      if (!trusted(c.from, false)) { if (c.cmd === 'hello' || c.cmd === 'status') statusNow(); return; }
      seen[c.from] = c.n;
      saveSeenSoon();
    }
    if (c.cmd === 'hello') { statusNow(); return; }
    run(c);
  }
  function releaseOwner() {
    owner = null;
    saveOwner();
    drawOwner();
    toast('The next phone to tap Take control gets it');
    statusNow();
  }
  function drawOwner() {
    $('ownerLine').textContent = owner ? 'A phone has control of this prompter.' : 'No phone has control. The next phone to join, or to tap Take control, gets it.';
    $('release').hidden = !owner;
  }

  function clamp(v, k) { var l = LIMITS[k]; return Math.min(l[1], Math.max(l[0], v)); }
  function num(v, d) { var n = parseFloat(v); return isNaN(n) ? d : n; }
  function save() { L.store('settings', settings); }

  /* ---------- drawing ---------- */
  function render() {
    content.innerHTML = '';
    headEls = [];
    var blocks = L.parseScript(script ? script.text : '');
    if (!blocks.length) blocks = [{ type: 'cue', text: 'Waiting for a script from the remote' }];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i], el;
      if (b.type === 'h') { el = document.createElement('h2'); headEls.push(el); }
      else if (b.type === 'cue') { el = document.createElement('div'); el.className = 'cue'; }
      else el = document.createElement('p');
      el.textContent = b.text;
      content.appendChild(el);
    }
    var end = document.createElement('div');
    end.className = 'end';
    end.textContent = 'End';
    content.appendChild(end);
    layout(true);
  }

  function layout(keepPos) {
    var frac = maxY > 0 ? y / maxY : 0;
    var vh = stage.clientHeight;
    padTop = Math.round(vh * settings.line / 100);
    content.style.fontSize = settings.font + 'px';
    content.style.lineHeight = settings.spacing;
    content.style.paddingLeft = settings.margin + '%';
    content.style.paddingRight = settings.margin + '%';
    content.style.paddingTop = padTop + 'px';
    content.style.paddingBottom = (vh - padTop) + 'px';
    reading.style.top = padTop + Math.round(settings.font * settings.spacing / 2) + 'px';
    reading.style.fontSize = settings.font * settings.spacing + 'px';
    stage.className = (settings.mirror ? 'mirror ' : '') + (settings.flip ? 'flip' : '');
    document.body.className = (settings.color === 'yellow' ? 'yellow ' : '') + (settings.align === 'center' ? 'center ' : '') + (settings.band ? '' : 'noband');
    maxY = Math.max(0, content.offsetHeight - vh);
    if (keepPos) y = frac * maxY;
    y = Math.min(maxY, Math.max(0, y));
    paint();
  }

  function paint() {
    var t = 'translate3d(0,' + (-Math.round(y * 2) / 2) + 'px,0)';
    content.style.webkitTransform = t;
    content.style.transform = t;
  }

  /* ---------- motion ---------- */
  function pxPerSec() { return settings.speed * settings.font * 0.4; }

  function tick(t) {
    var dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    var moved = false;
    if (anim) {
      var k = Math.min(1, (t - anim.start) / anim.dur);
      if (!anim.start) { anim.start = t; k = 0; }
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      y = anim.from + (anim.to - anim.from) * e;
      if (k >= 1) anim = null;
      moved = true;
    } else if (playing) {
      y += pxPerSec() * dt;
      if (y >= maxY) { y = maxY; setPlaying(false); toast('End of script'); }
      moved = true;
    }
    if (moved) { paint(); statusSoon(); }
    requestAnimationFrame(tick);
  }

  function goTo(target, smooth) {
    target = Math.min(maxY, Math.max(0, target));
    if (smooth === false) { anim = null; y = target; paint(); }
    else anim = { from: y, to: target, start: 0, dur: 450 };
    statusSoon();
  }

  function setPlaying(on) {
    clearInterval(countTimer);
    $('count').hidden = true;
    if (on && !script) { toast('No script yet'); on = false; }
    if (on && y >= maxY - 1) y = 0;
    if (on && !playing && settings.countdown > 0) {
      var n = Math.round(settings.countdown);
      $('count').hidden = false;
      $('count').textContent = n;
      countTimer = setInterval(function () {
        n--;
        if (n <= 0) { clearInterval(countTimer); $('count').hidden = true; playing = true; afterPlay(); }
        else $('count').textContent = n;
      }, 1000);
      return;
    }
    playing = !!on;
    afterPlay();
  }
  function afterPlay() {
    $('hPlay').textContent = playing ? 'Pause' : 'Play';
    statusNow();
  }

  function lineStep() { return settings.font * settings.spacing; }

  function sectionY(el) { return el.offsetTop - padTop; }
  function currentSection() {
    var idx = -1;
    for (var i = 0; i < headEls.length; i++) if (sectionY(headEls[i]) <= y + 2) idx = i;
    return idx;
  }

  /* ---------- commands (from the remote, Companion or the keyboard) ---------- */
  function setSetting(k, v) {
    if (LIMITS[k]) v = clamp(v, k);
    settings[k] = v;
    save();
    $('hSpeed').textContent = settings.speed;
    layout(true);
    statusNow();
  }

  function onOff(v, cur) {
    v = String(v === undefined ? '' : v).toLowerCase();
    if (v === 'on' || v === '1' || v === 'true') return true;
    if (v === 'off' || v === '0' || v === 'false') return false;
    return !cur;
  }

  function run(c) {
    var cmd = c.cmd, v = c.value;
    switch (cmd) {
      case 'play': case 'go': case 'start': setPlaying(true); break;
      case 'pause': case 'hold': setPlaying(false); break;
      case 'toggle': case 'playpause': setPlaying(!playing); break;
      case 'stop': setPlaying(false); goTo(0); break;
      case 'top': case 'home': case 'restart': goTo(0); break;
      case 'end': goTo(maxY); break;
      case 'faster': setSetting('speed', settings.speed + num(v, 0.5)); toast('Speed ' + settings.speed); break;
      case 'slower': setSetting('speed', settings.speed - num(v, 0.5)); toast('Speed ' + settings.speed); break;
      case 'speed': setSetting('speed', num(v, settings.speed)); break;
      case 'forward': case 'down': goTo(y + lineStep() * num(v, 3)); break;
      case 'back': case 'up': goTo(y - lineStep() * num(v, 3)); break;
      case 'jump': case 'pos': case 'position': goTo(maxY * num(v, 0) / 100, c.smooth !== false); break;
      case 'next': {
        for (var i = 0; i < headEls.length; i++) { if (sectionY(headEls[i]) > y + 2) { goTo(sectionY(headEls[i])); return; } }
        goTo(maxY); break;
      }
      case 'prev': case 'previous': {
        var cur = currentSection();
        var tgt = cur;
        if (cur >= 0 && y - sectionY(headEls[cur]) < lineStep()) tgt = cur - 1;
        goTo(tgt >= 0 ? sectionY(headEls[tgt]) : 0); break;
      }
      case 'section': case 'marker': {
        var n = Math.round(num(v, 1)) - 1;
        if (headEls[n]) goTo(sectionY(headEls[n])); break;
      }
      case 'font': case 'size': setSetting('font', num(v, settings.font)); break;
      case 'bigger': case 'font+': setSetting('font', settings.font + num(v, 4)); break;
      case 'smaller': case 'font-': setSetting('font', settings.font - num(v, 4)); break;
      case 'spacing': setSetting('spacing', num(v, settings.spacing)); break;
      case 'margin': setSetting('margin', num(v, settings.margin)); break;
      case 'line': case 'readline': setSetting('line', num(v, settings.line)); break;
      case 'mirror': setSetting('mirror', onOff(v, settings.mirror)); break;
      case 'flip': setSetting('flip', onOff(v, settings.flip)); break;
      case 'band': setSetting('band', onOff(v, settings.band)); break;
      case 'color': case 'colour': setSetting('color', String(v || '').toLowerCase() === 'yellow' ? 'yellow' : 'white'); break;
      case 'align': setSetting('align', String(v || '').toLowerCase() === 'center' ? 'center' : 'left'); break;
      case 'countdown': setSetting('countdown', Math.round(num(v, 0))); break;
      case 'reset': settings = Object.assign({}, DEFAULTS); save(); layout(true); statusNow(); break;
      case 'pair': showPair(true); break;
      case 'unpair': case 'hidepair': showPair(false); break;
      case 'status': case 'ping': statusNow(); break;
      default: return;
    }
  }

  /* ---------- status back to the remotes ---------- */
  var statusTimer = null, lastStatus = 0;
  function status() {
    return {
      online: true, playing: playing, speed: settings.speed, font: settings.font, spacing: settings.spacing,
      margin: settings.margin, line: settings.line, mirror: settings.mirror, flip: settings.flip, color: settings.color,
      align: settings.align, band: settings.band, countdown: settings.countdown,
      pos: maxY > 0 ? Math.round(y / maxY * 1000) / 10 : 0,
      section: currentSection() + 1, sections: headEls.length,
      rev: script ? script.rev : 0, pairing: !$('pair').hidden, owner: owner || ''
    };
  }
  function statusNow() {
    clearTimeout(statusTimer); statusTimer = null;
    lastStatus = Date.now();
    if (room) room.sendStatus(status());
  }
  function statusSoon() {
    if (statusTimer) return;
    var wait = Math.max(0, 300 - (Date.now() - lastStatus));
    statusTimer = setTimeout(statusNow, wait);
  }

  /* ---------- pairing ---------- */
  function remoteUrl() {
    var u = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + 'remote.html#room=' + code;
    if (broker !== L.defaultBroker()) u += '&b=' + encodeURIComponent(broker);
    return u;
  }
  function drawPair() {
    $('code').textContent = L.prettyCode(code);
    $('hCode').textContent = L.prettyCode(code);
    var url = remoteUrl();
    $('url').textContent = url;
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      $('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch (e) { $('qr').textContent = ''; }
  }
  function showPair(on) {
    $('pair').hidden = !on;
    $('pairClose').textContent = script ? 'Show script' : 'Hide';
    statusSoon();
  }

  function setConn(s, detail) {
    var cls = s === 'online' ? 'online' : (s === 'error' ? 'error' : 'connecting');
    $('dot').className = 'dot ' + cls;
    $('hDot').className = 'dot ' + cls;
    var name = L.findBroker(broker).name;
    $('conn').textContent = s === 'online' ? 'Connected (' + name + ')' : (s === 'error' ? detail : 'Connecting (' + name + ')\u2026');
  }

  function startRoom() {
    if (room) room.stop();
    room = new L.Room(code, { role: 'prompter', broker: broker });
    room.on('state', setConn);
    room.on('connect', statusNow);
    room.on('cmd', onCmd);
    room.on('script', function (s) {
      if (!s) return;
      if (script && s.rev === script.rev && s.text === script.text) return;
      if (s.f ? !trusted(String(s.f), false) : !room.plain) return;
      if (script && (+s.rev || 0) < (+script.rev || 0)) return; // an older copy
      var fresh = !script || s.rev !== script.rev;
      script = { title: s.title || '', text: String(s.text || ''), rev: s.rev || Date.now() };
      L.store('script', script);
      render();
      if (fresh) { setPlaying(false); goTo(0, false); toast(script.title ? 'Loaded: ' + script.title : 'Script loaded'); }
      showPair(false);
      statusNow();
    });
    room.start();
  }

  /* ---------- on-screen controls ---------- */
  var hudTimer = null;
  function showHud() {
    $('hud').className = '';
    clearTimeout(hudTimer);
    hudTimer = setTimeout(function () { $('hud').className = 'hide'; }, 5000);
  }
  var toastTimer = null;
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').className = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').className = 'hide'; }, 1600);
  }

  function bind(id, fn) {
    $(id).addEventListener('click', function (e) { e.stopPropagation(); fn(); showHud(); wake(); });
  }
  bind('hPlay', function () { setPlaying(!playing); });
  bind('hTop', function () { run({ cmd: 'top' }); });
  bind('hSlow', function () { run({ cmd: 'slower' }); });
  bind('hFast', function () { run({ cmd: 'faster' }); });
  bind('hSmall', function () { run({ cmd: 'smaller' }); });
  bind('hBig', function () { run({ cmd: 'bigger' }); });
  bind('hMirror', function () { run({ cmd: 'mirror' }); });
  bind('hPair', function () { showPair(true); });
  $('pairClose').addEventListener('click', function () { showPair(false); wake(); });
  $('newCode').addEventListener('click', function () {
    if (room) room.sendStatus({ online: false, moved: true });
    code = L.newCode();
    if (!SESSION) L.store('room', code);
    loadOwner();
    drawOwner();
    drawPair();
    startRoom();
  });
  $('release').addEventListener('click', function () { releaseOwner(); wake(); });

  var fsEl = document.documentElement;
  var canFs = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen) && !window.navigator.standalone;
  if (!canFs) $('fsBtn').style.display = 'none';
  $('fsBtn').addEventListener('click', function () {
    wake();
    try {
      var r = fsEl.requestFullscreen ? fsEl.requestFullscreen() : fsEl.webkitRequestFullscreen();
      if (r && r.catch) r.catch(function () { toast('Use Add to Home Screen'); });
    } catch (e) { toast('Use Add to Home Screen'); }
  });
  if (window.navigator.standalone) $('tip').textContent = 'Set Auto-Lock to Never in Settings while you prompt, so the iPad stays awake.';

  /* Tap the script to show the controls; drag it to move by hand. */
  var touchY = null, touchMoved = false;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    touchY = e.touches[0].clientY; touchMoved = false;
  }, { passive: true });
  stage.addEventListener('touchmove', function (e) {
    if (touchY === null) return;
    var ny = e.touches[0].clientY, d = ny - touchY;
    if (Math.abs(d) > 6) touchMoved = true;
    if (touchMoved) {
      anim = null;
      y = Math.min(maxY, Math.max(0, y - (settings.flip ? -d : d)));
      touchY = ny;
      paint();
      statusSoon();
    }
    e.preventDefault();
  }, { passive: false });
  stage.addEventListener('touchend', function () {
    if (touchY !== null && !touchMoved) showHud();
    touchY = null;
    wake();
  });
  stage.addEventListener('click', function () { showHud(); wake(); });
  document.addEventListener('wheel', function (e) {
    anim = null;
    y = Math.min(maxY, Math.max(0, y + e.deltaY));
    paint(); statusSoon();
  }, { passive: true });

  /* Keyboards and Bluetooth page-turner pedals. */
  document.addEventListener('keydown', function (e) {
    var k = e.key;
    var map = {
      ' ': 'toggle', Enter: 'toggle', ArrowDown: 'faster', ArrowUp: 'slower', ArrowRight: 'forward', ArrowLeft: 'back',
      PageDown: 'next', PageUp: 'prev', Home: 'top', End: 'end', '+': 'bigger', '=': 'bigger', '-': 'smaller', m: 'mirror', M: 'mirror', p: 'pair', P: 'pair', Escape: 'unpair'
    };
    if (map[k]) { e.preventDefault(); run({ cmd: map[k] }); wake(); }
  });

  /* Keep the screen awake where the browser allows it. */
  var wakeLock = null, waking = false;
  function wake() {
    if (navigator.wakeLock && navigator.wakeLock.request) {
      if (wakeLock || waking) return;
      waking = true;
      navigator.wakeLock.request('screen').then(function (l) {
        wakeLock = l; waking = false;
        l.addEventListener('release', function () { wakeLock = null; });
      }).catch(function () { waking = false; });
    } else {
      var v = $('wake');
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { /* needs a tap */ }); }
    }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { wake(); statusNow(); } });

  var resizeTimer = null;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { layout(true); }, 120); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { layout(true); }, 300); });

  /* ---------- start ---------- */
  $('hSpeed').textContent = settings.speed;
  if (SESSION) $('newCode').textContent = 'New session';
  loadOwner();
  drawOwner();
  drawPair();
  render();
  showPair(SESSION || !script);
  startRoom();
  requestAnimationFrame(tick);
  setInterval(statusNow, 10000);
  window.__prompter = { run: run, status: status };
})();
