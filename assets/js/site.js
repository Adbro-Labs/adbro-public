/* Adbro, Version 2. No framework. Matter.js loads only when the hat is near. */
const WA = '919995859916', MAIL = 'info@adbro.in';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, motion = root.classList.contains('motion'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
let vw = innerWidth, vh = innerHeight;
const mouse = { x: vw / 2, y: vh / 2, on: false };

/* One loop that sleeps when nothing moves. A scene returns true to keep it awake. */
const scenes = []; let awake = false, then = 0;
const wake = () => { if (!awake) { awake = true; then = performance.now(); requestAnimationFrame(tick); } };
const tick = now => { const dt = clamp((now - then) / 16.67, .2, 4); then = now; let busy = false; for (const s of scenes) if (s(dt, now)) busy = true; if (busy) requestAnimationFrame(tick); else awake = false; };
addEventListener('scroll', () => { $('.top').classList.toggle('solid', scrollY > 30); wake(); }, { passive: true });
addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; wake(); });
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType !== 'touch'; wake(); }, { passive: true });
$('.top').classList.toggle('solid', scrollY > 30);
const near = e => { const r = e.getBoundingClientRect(); return r.bottom > -80 && r.top < vh + 80 && r; };

/* Menu */
const burger = $('.burger'), menu = on => { root.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Close' : 'Menu'; };
burger.onclick = () => menu(!root.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));

/* Soft sounds. They play only after the visitor touches something, never by themselves, and the speaker button switches them off for good.
   To start with sound off, change true to false in the next line. */
const SOUND_AT_START = true;
const keep = { get: k => { try { return localStorage.getItem(k); } catch {} }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const muteBtn = $('.mute'); let soundOn = keep.get('adbro-sound') ? keep.get('adbro-sound') === 'on' : SOUND_AT_START && motion;
let actx = null, bank = null, master = null, sndAt = 0;
const basePath = $('link[rel="stylesheet"]')?.getAttribute('href')?.startsWith('/') ? '/' : '';
const loadSounds = () => { if (loadSounds.on) return; loadSounds.on = true; const e = document.createElement('script'); e.src = basePath + 'assets/js/sounds.js'; e.onload = openSounds; document.head.append(e); };
const openSounds = () => {
  const S = window.ADBRO_SOUNDS; if (!S || !actx || bank) return; bank = 'wait'; const b = atob(S.mp3), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  actx.decodeAudioData(u.buffer, r => { bank = r; if (openSounds.next && performance.now() - openSounds.next[2] < 700) snd(...openSounds.next); }, () => {});
};
/* snd('pop'), or snd('pop', { rate: 1.2, vol: .5 }) */
const snd = (n, o = {}, t = performance.now()) => {
  sndAt = performance.now(); if (!soundOn || document.hidden) return; if (!actx || !bank || bank === 'wait') { openSounds.next = [n, o, t]; return; }
  const m = window.ADBRO_SOUNDS.map[n]; if (!m || actx.state !== 'running') return; const a = actx.createBufferSource(), g = actx.createGain(), at = actx.currentTime, len = m[1] + .06; a.buffer = bank; a.playbackRate.value = o.rate || 1; g.gain.setValueAtTime(o.vol ?? 1, at); g.gain.setTargetAtTime(0, at + len / a.playbackRate.value - .03, .012); a.connect(g).connect(master); a.start(at, m[0], len);
};
const unlock = () => {
  if (!soundOn) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  if (!actx) { actx = new C(); master = actx.createGain(); master.gain.value = .55; master.connect(actx.destination); } if (actx.state !== 'running') actx.resume(); loadSounds(); openSounds();
};
['pointerup', 'touchend', 'click', 'keydown'].forEach(k => addEventListener(k, unlock, { capture: true, passive: true }));
addEventListener('load', () => soundOn && (window.requestIdleCallback || setTimeout)(loadSounds));
const showSound = () => { muteBtn.setAttribute('aria-pressed', soundOn); muteBtn.title = soundOn ? 'Sound effects are on' : 'Sound effects are off'; }; showSound();
muteBtn.onclick = () => { soundOn = !soundOn; keep.set('adbro-sound', soundOn ? 'on' : 'off'); showSound(); if (soundOn) { unlock(); snd('pop'); } };
/* Buttons without a sound of their own get a light tap. */
document.addEventListener('click', e => { if (e.target.closest('button,summary,.ticks label') && performance.now() - sndAt > 60) snd('tap'); });

/* The yellow hint bubble. It goes away the first time the thing is used. */
const hint = (host, text, cls = '', off = host) => {
  if (!host) return null; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const b = document.createElement('span'); b.className = 'tapme ' + cls; b.textContent = text; b.setAttribute('aria-hidden', 'true'); host.append(b);
  const gone = () => { b.classList.add('bye'); setTimeout(() => b.remove(), 300); ['pointerdown', 'input', 'keydown'].forEach(k => off.removeEventListener(k, gone)); };
  ['pointerdown', 'input', 'keydown'].forEach(k => off.addEventListener(k, gone, { passive: true })); return b;
};

/* Star sparks, one canvas for the whole page */
const sparks = (() => {
  if (!motion) return () => {};
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'sparks'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const tint = ['#FFC629', '#FFC629', '#CB007B', '#61A60E', '#FFFFFF']; let L = [], dirty = false;
  const size = () => { c.width = innerWidth; c.height = innerHeight; }; size(); addEventListener('resize', size);
  scenes.push(dt => {
    if (!L.length && !dirty) return false;
    g.clearRect(0, 0, c.width, c.height); dirty = L.length > 0;
    L = L.filter(p => (p.l -= .018 * dt * p.f) > 0);
    for (const p of L) {
      p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.min(1, p.l * 2.4); g.fillStyle = p.c; g.beginPath();
      if (p.sq) g.rect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); else for (let k = 0; k < 10; k++) { const q = k % 2 ? p.r * .48 : p.r, t = k * Math.PI / 5; g.lineTo(q * Math.sin(t), -q * Math.cos(t)); }
      g.fill(); g.restore();
    }
    return true;
  });
  return (x, y, n, { pow = 8, up = 3, r = 9, paper = false, f = 1, gr = .22 } = {}) => {
    for (let i = 0; i < n && L.length < 260; i++) { const a = Math.random() * 6.283, v = pow * (.3 + Math.random()); L.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, a, va: (Math.random() - .5) * .3, r: r * (.5 + Math.random()), l: 1, f, gr, c: tint[Math.random() * tint.length | 0], sq: paper && Math.random() < .5 }); }
    wake();
  };
})();

/* The walking man. Each foot follows one smooth path: the heel lands, the sole rolls, the toes push off, the foot swings through.
   Hip and knee angles are solved from the foot, so a planted foot never slides or jumps. No physics engine: small tables made once,
   a few sines per frame and one small spring for the suitcase. */
const kam = svg => {
  const P = {}; ['root', 'fl', 'fls', 'flf', 'nl', 'nls', 'nlf', 'fa', 'ff', 'cup', 'steam', 'top', 'head', 'na', 'nf', 'case'].forEach(k => P[k] = svg.querySelector('.k-' + k));
  const folds = ['nl', 'fl'].map(k => svg.querySelector(`.k-${k}s .k-fold`));
  const R = Math.PI / 180, W = Math.PI * 2, HX = 285, HY = 393, L = 140, FLOOR = 717, FLAT = 2.1, stride = 340, OFF = 0.58, N = 200, EASE = 0;
  /* angle of the foot at each tenth of a cycle, toes up is plus; 0 is the heel landing */
  const TILT = [15, FLAT, FLAT, FLAT, 0, -15, -46, -50, -16, 11], SOLE = [[24, 40], [-58, 43], [-84, 31]];
  const slope = i => { const a = TILT[i % 10] - TILT[(i + 9) % 10], b = TILT[(i + 1) % 10] - TILT[i % 10]; return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const tilt = p => { p = (p - Math.floor(p)) * 10; const i = Math.floor(p), f = p - i, a = TILT[i], b = TILT[(i + 1) % 10], g = f * f, h = g * f; return (2 * h - 3 * g + 1) * a + (h - 2 * g + f) * slope(i) + (3 * g - 2 * h) * b + (h - g) * slope(i + 1); };
  /* where the sole touches, rounded so it rolls instead of tipping over corners */
  const touch = t => { const c = Math.cos(t * R), s = Math.sin(t * R), q = SOLE.map(([u, v]) => [u * c - v * s, u * s + v * c]), m = Math.max(...q.map(e => e[1])); let w = 0, x = 0, y = 0; for (const e of q) { const k = Math.exp((e[1] - m) / 2.5); w += k; x += e[0] * k; y += e[1] * k; } return [x / w, y / w]; };
  const X = [], Y = [], T = [], n0 = Math.round(OFF * N); let x = -110;
  for (let i = 0; i <= n0; i++) { const t = tilt(i / N), c = touch(t); if (i) x += stride / N - c[1] * (t - T[i - 1]) * R; X[i] = x; Y[i] = -c[1]; T[i] = t; }
  const vx = (X[n0] - X[n0 - 2]) / 2, vy = (Y[n0] - Y[n0 - 2]) / 2, wx = X[1] - X[0], wy = Y[1] - Y[0], M = N - n0;
  for (let i = n0 + 1; i < N; i++) { const f = (i - n0) / M, g = f * f, h = g * f, H = (a, va, b, vb) => (2 * h - 3 * g + 1) * a + (h - 2 * g + f) * va * M + (3 * g - 2 * h) * b + (h - g) * vb * M; X[i] = H(X[n0], vx * EASE, X[0], wx); Y[i] = H(Y[n0], vy, Y[0], wy) - 8 * Math.sin(Math.PI * f) ** 2; T[i] = tilt(i / N); }
  const soft = A => { for (let r = 0; r < 6; r++) { const B = A.slice(); for (let i = 0; i < N; i++) A[i] = (B[(i + N - 2) % N] + 2 * B[(i + N - 1) % N] + 3 * B[i] + 2 * B[(i + 1) % N] + B[(i + 2) % N]) / 9; } }; [X, Y, T].forEach(soft);
  const get = (A, p) => { p = (p - Math.floor(p)) * N; const i = Math.floor(p) % N, f = p - Math.floor(p); return A[i] + (A[(i + 1) % N] - A[i]) * f; };
  /* hip height above the floor: highest over the standing leg, lowest with both feet down */
  const hip = (p, a) => 325 - a * (9.5 + 5.5 * Math.cos(2 * W * (p - .055)));
  const leg = (p, a, rest) => { const mix = (u, v) => u + (v - u) * a, x = mix(rest, get(X, p)), y = mix(-42, get(Y, p)), t = mix(FLAT, get(T, p)); return [x, y, t]; };
  const bend = ([x, y, t], h) => { y += h; let d = Math.hypot(x, y); d = d < 275 ? d : 279.6 - 4.6 * Math.exp((275 - d) / 4.6); const k = 2 * Math.acos(d / 2 / L) / R, th = Math.atan2(-x, y) / R; return [th + k / 2, k, t]; };
  const phase = d => d / stride, rot = (k, a, x, y) => P[k].setAttribute('transform', `rotate(${a.toFixed(2)} ${x} ${y})`);
  let sw = 0, sv = 0;
  /* p: phase, a: 0 standing to 1 walking, dt: 1 = one frame at 60 fps, kick: extra push for the suitcase */
  const step = (p, a = 1, dt = 1, kick = 0) => {
    const h = hip(p, a), c = Math.cos(p * W) * a, s = Math.sin(p * W) * a, s2 = Math.sin(p * W * 2) * a;
    P.root.setAttribute('transform', `translate(0 ${(FLOOR - h - HY).toFixed(2)})`);
    [['nl', p, 20], ['fl', p + .5, -24]].forEach(([k, q, rest], i) => { const [u, b, t] = bend(leg(q, a, rest), h); rot(k, u, HX, HY); rot(k + 's', -b, HX, HY + L); rot(k + 'f', t - u + b, HX, HY + 2 * L); folds[i].style.opacity = Math.min(1, b / 45).toFixed(2); });
    const lean = 1.2 * a + .5 * Math.cos(p * W * 2) * a; rot('top', lean, HX, HY); rot('head', -lean * .9 + .5 * s2, 278, 118);
    const up = -9 * c - 2, el = -7 - 6 * c + 3 * a; rot('na', up - lean, 290, 165); rot('nf', el, 278, 285);
    const u2 = 7 * c, e2 = -3 * c + 2 * s2; rot('fa', u2, 288, 165); rot('ff', e2, 290, 284); rot('cup', -(u2 + e2) * .85, 170, 325); rot('steam', 5 * s, 170, 282);
    const want = 5 * Math.sin(p * W - .5) * a, e = Math.min(dt, 3); sv += ((want - sw) * .05 + kick) * e; sv *= Math.pow(.9, e); sw += sv * e;
    rot('case', sw - (up + el), 235, 412);
    return Math.abs(sv) + Math.abs(want - sw) > .02;
  };
  return { step, phase, stride };
};
const art = $('.manart'), cloneMan = to => { if (!art) return null; const s = art.cloneNode(true); s.removeAttribute('role'); s.removeAttribute('aria-label'); s.setAttribute('aria-hidden', 'true'); to.append(s); return s; };

/* Walks a figure by how far it really moved, so the feet stay on the floor. px: movement this frame, plus is forward. */
const walker = (svg, tall) => {
  const k = kam(svg); let a = 0, dist = 0, last = 0, h = 0, n = 0;
  return (px, dt, kick = 0) => {
    if (!h || n++ % 40 === 0) h = tall() || 600; const v = clamp(px / dt / h * 726, -15, 15); a = mix(a, clamp(Math.abs(v) / 2.4), clamp(.16 * dt)); if (a < .004) a = 0; dist += v * dt;
    const busy = k.step(k.phase(dist), a, dt, kick + (Math.abs(v) - last) * -.12); last = Math.abs(v); return busy || a > 0;
  };
};

/* He walks in from the right. On the home page he walks on as you scroll. */
const enter = (man, svg, hit, scroll) => {
  const walk = walker(svg, () => svg.clientHeight || svg.getBoundingClientRect().height); let inn = 0, seen = null, px = 0, push = 0, n = 0;
  scenes.push(dt => {
    if (scrollY > vh * 1.2) return false; if (inn < 1) inn = clamp(inn + dt / 125);
    const e = 1 - (1 - inn) ** 2.2, want = (1 - e) * vw * .6 - (scroll ? scrollY * .3 : 0); px = mix(px, mouse.on ? (mouse.x / vw - .5) * -18 : 0, clamp(.06 * dt)); if (seen === null) seen = want;
    const d = seen - want; seen = want; const k = push; push = 0; const busy = walk(d, dt, k); man.style.transform = `translate3d(${want + px}px,0,0)`; return inn < 1 || busy || Math.abs(d) > .1;
  });
  hit.onclick = () => { const r = $('.k-case', svg).getBoundingClientRect(); hit.classList.add('done'); push = 3; const k = n++ % 3; snd('case', { rate: 1 + k * .05 }); sparks(r.left + r.width / 2, r.top + r.height * .2, 70, { pow: 11 + k * 2, up: 13, r: 12, paper: true, f: .62, gr: .34 }); wake(); };
  wake();
};
const hero = $('.hero');
if (hero && motion) enter($('.man', hero), art, $('.case', hero), true);
const visitor = $('.head .guest .manart');
if (visitor && motion) { const g = visitor.parentElement; g.classList.add('walks'); enter(g, visitor, g, false); hint(g, 'Tap the suitcase', 'h-case'); }

/* Rails: native swipe on touch, drag with a mouse, arrow keys. */
const rail = el => {
  let down = null, v = 0, last = 0, moved = 0;
  const step = (d, from = el.scrollLeft) => { const L = [...el.children], mid = from + el.clientWidth / 2, c = L.map(e => e.offsetLeft - el.offsetLeft + e.offsetWidth / 2); let i = 0; c.forEach((p, k) => { if (Math.abs(p - mid) < Math.abs(c[i] - mid)) i = k; }); i = clamp(i + d, 0, L.length - 1); el.scrollTo({ left: c[i] - el.clientWidth / 2, behavior: motion ? 'smooth' : 'auto' }); };
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { down = { x: e.clientX, s: el.scrollLeft }; last = e.clientX; v = 0; moved = 0; } });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - down.x; moved = Math.abs(d); if (moved > 4) el.classList.add('held'); v = mix(v, e.clientX - last, .5); last = e.clientX; el.scrollLeft = down.s - d; });
  const up = () => { if (!down) return; down = null; if (moved > 4) { snd('swipe'); step(Math.abs(v) > 3 ? (v < 0 ? 1 : -1) * (moved < el.clientWidth * .4 ? 1 : 0) : 0); setTimeout(() => el.classList.remove('held'), 480); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  /* A short flick is enough to move one card. */
  let f = null; el.addEventListener('touchstart', e => { f = { x: e.touches[0].clientX, y: e.touches[0].clientY, s: el.scrollLeft, t: e.timeStamp }; }, { passive: true });
  el.addEventListener('touchend', e => { if (!f) return; const c = e.changedTouches[0], x = c.clientX - f.x, g = f; f = null; if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(c.clientY - g.y) * 1.5 && e.timeStamp - g.t < 380) { snd('swipe'); step(x < 0 ? 1 : -1, g.s); } }, { passive: true });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
  return { step };
};
const rails = new Map($$('.rail').map(e => [e, rail(e)]));

const recent = $('.recent');
if (recent) {
  const el = $('.rail', recent), bar = $('input', recent), path = $('.path', recent), stroll = $('.stroll', recent), svg = cloneMan(stroll), walk = walker(svg, () => stroll.offsetHeight), pics = $$('picture', el);
  let x = 0, dir = 1, turn = -1, grab = false; hint(stroll, 'Drag me', 'h-man', bar);
  const p = () => el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
  bar.addEventListener('input', () => { grab = true; el.classList.add('held'); el.scrollLeft = bar.value / 1000 * (el.scrollWidth - el.clientWidth); wake(); });
  bar.addEventListener('change', () => { grab = false; rails.get(el).step(0); setTimeout(() => el.classList.remove('held'), 480); });
  el.addEventListener('scroll', () => { if (!grab) bar.value = p() * 1000; wake(); }, { passive: true });
  scenes.push(dt => {
    if (!near(recent)) return false;
    const want = p() * (path.clientWidth - stroll.offsetWidth), d = (want - x) * (motion ? clamp(.14 * dt) : 1); x += d;
    if (Math.abs(d) > .15) dir = d > 0 ? 1 : -1; turn = mix(turn, -dir, motion ? clamp(.2 * dt) : 1);
    stroll.style.transform = `translate3d(${x}px,0,0)`; svg.style.transform = `scaleX(${turn})`; const busy = motion && walk(Math.abs(d), dt);
    if (motion) pics.forEach(e => { const r = e.parentElement.getBoundingClientRect(); if (r.right > -50 && r.left < vw + 50) e.style.setProperty('--slip', (r.left + r.width / 2 - vw / 2) / vw * -4.5 + '%'); });
    return busy || Math.abs(d) > .05 || Math.abs(turn + dir) > .01;
  }); wake();
}

/* The pencil's eyes follow the pointer, or the field being typed in.
   On a phone they follow the finger, the scroll and the tilt, and glance around when nothing happens. */
const pals = $$('.pal'), act = (p, c, ms) => { p.classList.remove(c); p.getBoundingClientRect(); p.classList.add(c); clearTimeout(p['t' + c]); p['t' + c] = setTimeout(() => p.classList.remove(c), ms); };
if (motion && pals.length) {
  const finger = { x: 0, y: 0, t: -9e9 }, tilt = { x: 0, y: 0 }, looks = [[0, 0], [-13, 2], [13, 2], [0, -12], [9, -9], [-9, 9]]; let sv = 0, sy = scrollY;
  scenes.push((dt, now) => {
    let busy = false; const f = document.activeElement, field = f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && f.type !== 'range' && f.type !== 'checkbox' && f.getBoundingClientRect(), touched = performance.now() - finger.t < 1400;
    if (!fine) { sv = mix(sv, clamp((scrollY - sy) / dt, -45, 45), clamp(.2 * dt)); sy = scrollY; if (Math.abs(sv) < .05) sv = 0; else busy = true; }
    for (const p of pals) {
      const r = near(p); if (!r) continue; const t = field || (mouse.on ? { left: mouse.x, top: mouse.y, width: 0, height: 0 } : touched ? { left: finger.x, top: finger.y, width: 0, height: 0 } : null);
      let gx = 0, gy = 0;
      if (t) { const dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height / 2 - r.top - r.height * .37, m = Math.hypot(dx, dy) || 1, k = Math.min(14, m / 12); gx = dx / m * k; gy = dy / m * k; }
      else if (Math.abs(sv) > 2) gy = Math.sign(sv) * 13;
      else if (!fine) { const g = p.g || looks[0]; gx = clamp(g[0] + tilt.x, -14, 14); gy = clamp(g[1] + tilt.y, -13, 13); }
      p.ex = mix(p.ex || 0, gx, clamp(.2 * dt)); p.ey = mix(p.ey || 0, gy, clamp(.2 * dt)); $('.pup', p).style.transform = `translate(${p.ex}px,${p.ey}px)`;
      if (!fine) $('.bod', p).style.rotate = clamp(sv * .32, -10, 10) + 'deg';
      if (Math.hypot(p.ex - gx, p.ey - gy) > .1) busy = true;
    }
    return busy;
  });
  if (!fine) {
    const at = e => { const t = e.touches[0]; finger.x = t.clientX; finger.y = t.clientY; finger.t = performance.now(); wake(); clearTimeout(finger.w); finger.w = setTimeout(wake, 1450); };
    addEventListener('touchstart', at, { passive: true }); addEventListener('touchmove', at, { passive: true });
    setInterval(() => { if (document.hidden) return; let any = false; pals.forEach(p => { if (near(p)) { p.g = looks[Math.random() * looks.length | 0]; any = true; } }); if (any) wake(); }, 1700);
    /* Tilt works where the phone gives it without asking (Android). iPhones would show a permission box, so we skip it there. */
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let base = null; addEventListener('deviceorientation', e => { if (e.gamma === null) return; base = base ?? e.beta; const x = clamp(e.gamma / 28, -1, 1) * 11, y = clamp((e.beta - base) / 28, -1, 1) * 9; if (Math.hypot(x - tilt.x, y - tilt.y) > 1.2) { tilt.x = x; tilt.y = y; wake(); } }); }
  }
  /* Says hello when it comes into view. Tap it for a jump, a spin or a wave. */
  const hello = new IntersectionObserver(L => L.forEach(e => e.isIntersecting && act(e.target, 'hi', 1700)), { threshold: .6 });
  pals.forEach(p => { hello.observe(p); if (p.classList.contains('mbox')) return; let n = 0; p.addEventListener('click', () => { const r = p.getBoundingClientRect(); act(p, ['jump', 'spin', 'jump'][n++ % 3], 900); snd('hop', { rate: 1 + n % 3 * .1 }); setTimeout(() => snd('land'), 620); act(p, 'hi', 1700); sparks(r.left + r.width / 2, r.top + r.height * .2, 26, { pow: 9, up: 9 }); }); });
}
addEventListener('focusin', wake);

/* Pencil hops from word to word. */
const hop = $('.hop');
if (hop && motion) {
  const line = $('.line', hop), W = $$('span', line), pen = $('.hopper', hop), [ll, lr] = [$('.ll', pen), $('.lr', pen)]; let mids = [], q = 0, lastI = -1, wordAt = 0, dotAt = 0;
  /* A soft touch on each word, but only at reading speed. A fast scroll stays silent. */
  const CALM = 260, REST = 300;
  const touch = (t, behind) => { const gap = t - wordAt; wordAt = t; if (gap > CALM && behind < 1.2 && t - dotAt > REST) { dotAt = t; snd('dot', { rate: .96 + Math.random() * .08 }); } };
  const measure = () => { mids = W.map(e => e.offsetLeft + e.offsetWidth / 2); }; measure(); document.fonts.ready.then(() => { measure(); wake(); }); addEventListener('resize', measure);
  scenes.push(dt => {
    const r = near(hop); if (!r) return false;
    const want = clamp((-r.top) / (r.height - vh)) * (W.length - 1); q = mix(q, want, clamp(.16 * dt)); if (Math.abs(q - want) < .002) q = want;
    const i = Math.min(W.length - 1, Math.floor(q)), f = q - i, e = f * f * (3 - 2 * f), at = mix(mids[i], mids[Math.min(i + 1, W.length - 1)], e), air = Math.sin(Math.PI * f), now = Math.round(q);
    line.style.transform = `translate3d(${pen.offsetLeft - at}px,0,0)`;
    pen.style.transform = `translate3d(0,${-air * vh * .15}px,0) rotate(${Math.sin(f * 6.283) * 7}deg) scale(${1 - (1 - air) * .03},${.97 + air * .06})`;
    ll.style.transform = `rotate(${air * 16}deg)`; lr.style.transform = `rotate(${-air * 16}deg)`; ll.style.transformOrigin = lr.style.transformOrigin = '220px 520px';
    if (now !== lastI) { if (lastI >= 0) touch(performance.now(), Math.abs(q - want)); lastI = now; W.forEach((w, k) => { w.classList.toggle('lit', k <= now); w.classList.toggle('now', k === now); }); }
    return q !== want;
  });
}

/* The wand wakes the four services. */
const spells = $('.spells');
if (spells && motion) {
  const wand = $('.wand', spells), cards = $$('.spell', spells); let x = null, y = 0, a = 20, cur = null;
  const cast = (c, loud) => { if (cur === c) return; cur && cur.classList.remove('on'); cur = c; if (!c) return; const first = !c.classList.contains('lit'); c.classList.add('lit', 'on'); if (loud) { if (first) snd('magic', { rate: .8 + cards.indexOf(c) * .1, vol: .8 }); const r = wand.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height * .21, first ? 34 : 9, { pow: 7, r: 10 }); } };
  cards.forEach(c => c.addEventListener('focus', () => cast(c, false)));
  scenes.push(dt => {
    const r = near(spells); if (!r) { cur && cast(null); return false; }
    const inside = fine && mouse.on && mouse.y > r.top && mouse.y < r.bottom; let tx, ty, ta;
    const w = wand.clientWidth, tip = w * .5;
    if (inside) { tx = mouse.x - tip; ty = mouse.y - r.top - tip - 6; const u = document.elementFromPoint(mouse.x, mouse.y); cast(u && u.closest('.spell'), true); ta = -22 + (mouse.x / vw - .5) * -30; }
    else if (fine) { const h = $('.say', spells).getBoundingClientRect(); tx = vw * .8; ty = h.top - r.top - 10; ta = 24; if (document.activeElement?.closest?.('.spell') !== cur) cast(null); }
    else {
      let best = null, bd = 1e9; for (const c of cards) { const b = c.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh * .5); if (d < bd) { bd = d; best = b; best.c = c; } }
      if (bd < best.height * .75) { tx = best.right - w * .92; ty = best.top - r.top - w * .3; ta = 26; } else { tx = vw - w * 1.05; ty = 30; ta = 20; best = null; }
      if (x !== null && (!best || Math.abs(ty - y) < 90)) cast(best && best.c, true);
    }
    if (x === null) { x = tx; y = ty; }
    const k = clamp((inside ? .32 : .12) * dt), dx = (tx - x) * k, dy = (ty - y) * k; x += dx; y += dy; a = mix(a, ta + clamp(dx, -25, 25), .15 * dt);
    if (inside && Math.hypot(dx, dy) > 5 && Math.random() < .5) sparks(x + tip, y + r.top + tip, 1, { pow: 1.6, up: 0, r: 7, gr: .08 });
    wand.style.transform = `translate3d(${x}px,${y}px,0) rotate(${a}deg)`;
    return Math.hypot(tx - x, ty - y) > .3 || Math.abs(ta - a) > .3;
  });
}

/* Decks: throw the top card, it goes to the back. */
$$('.deck').forEach(d => {
  const fill = () => [...d.children].slice(0, 3).forEach(c => { const i = $('img[data-src]', c); if (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); } });
  const mark = () => [...d.children].forEach((c, i) => c.setAttribute('aria-hidden', i > 0)); mark();
  let busy = false, s = null;
  const next = (dir, dy = 0) => {
    if (busy) return; const c = d.children[0]; busy = true;
    const done = () => { c.style.transition = 'none'; c.classList.remove('away'); c.style.transform = ''; d.append(c); c.offsetWidth; c.style.transition = ''; busy = false; fill(); mark(); };
    snd('swipe'); d.onthrow?.(dir); if (!motion) return done();
    c.classList.add('away'); c.style.transform = `translate(${dir * (vw * .6 + d.offsetWidth * .6)}px,${dy - 40}px) rotate(${dir * 26}deg)`; setTimeout(done, 330);
  };
  const prev = () => { if (busy) return; const c = d.children[d.children.length - 1]; const i = $('img[data-src]', c); if (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); } c.style.transition = 'none'; if (motion) c.style.transform = `translate(${-vw}px,0) rotate(-26deg)`; d.prepend(c); c.offsetWidth; c.style.transition = ''; c.style.transform = ''; mark(); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { fill(); o.disconnect(); } }, { rootMargin: '1200px' }).observe(d);
  d.addEventListener('pointerdown', e => { if (e.button || busy) return; s = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, m: 0 }; });
  d.addEventListener('pointermove', e => {
    if (!s || s.id !== e.pointerId) return; const x = e.clientX - s.x, y = e.clientY - s.y; s.m = Math.max(s.m, Math.hypot(x, y));
    if (!s.go && Math.abs(x) > 7) { s.go = true; d.setPointerCapture(s.id); d.classList.add('held'); }
    if (s.go) { d.children[0].style.transform = `translate(${x}px,${y * .35}px) rotate(${x / 22}deg)`; d.onpull?.(x); }
  });
  const end = e => {
    if (!s || s.id !== e.pointerId) return; const x = e.clientX - s.x, v = x / Math.max(1, e.timeStamp - s.t), g = s; s = null; d.classList.remove('held');
    if (e.type === 'pointercancel') { d.children[0].style.transform = ''; d.onpull?.(0); return; }
    if (g.m < 7) next(1); else if (g.go && (Math.abs(x) > d.offsetWidth * .22 || Math.abs(v) > .45)) next(Math.sign(x), (e.clientY - g.y) * .5); else { d.children[0].style.transform = ''; d.onpull?.(0); }
  };
  d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
  d.addEventListener('keydown', e => { if (['ArrowRight', 'Enter', ' '].includes(e.key)) { e.preventDefault(); next(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } });
});

/* The pencil stands on the quote card. Pull the card and he wobbles; throw it and he hops, then lands on the next one. */
$$('.perch').forEach(w => {
  const d = $('.says', w), p = $('.percher', w), pal = $('.pal', p); let n = 0; hint(d, 'Swipe me', 'h-card'); if (!motion) return;
  d.onpull = x => { p.style.transition = x ? 'none' : ''; p.style.transform = x ? `translateX(${x * .22}px) rotate(${clamp(-x / 9, -20, 20)}deg)` : ''; };
  d.onthrow = dir => {
    const from = p.style.transform || 'none', flip = n++ % 3 === 2 ? dir * 360 : 0; p.style.transition = 'none'; p.style.transform = ''; act(pal, 'hi', 1300);
    p.animate([{ transform: from, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${dir * 16}px,-96px) rotate(${flip ? flip * .5 : dir * 9}deg)`, offset: .45, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(0,0) rotate(${flip}deg) scale(1,1)`, offset: .8 }, { transform: `translate(0,0) rotate(${flip}deg) scale(1.1,.86)`, offset: .88 }, { transform: `translate(0,0) rotate(${flip}deg) scale(1,1)` }], { duration: 700 });
    setTimeout(() => { const r = p.getBoundingClientRect(); snd('land', { vol: .5 }); sparks(r.left + r.width / 2, r.bottom, 12, { pow: 5, up: 3, r: 7 }); d.children[0]?.animate([{ translate: '0 0' }, { translate: '0 9px' }, { translate: '0 0' }], { duration: 260 }); }, 570);
  };
});

/* The hat throws services out. Throw, drop or tap them back in to ask for them. */
const askFor = L => 'contact.html' + (L.length ? '#need=' + encodeURIComponent(L.join('|')) : '');
const magic = $('.magic');
if (magic) {
  const ul = $('.pills', magic), items = $$('li', ul), basket = $('.basket', magic), link = $('a', basket), tip = $('button', basket), hb = $('.hat-b', magic), hf = $('.hat-f', magic), picked = [];
  const name = li => li.textContent, show = () => { basket.hidden = !picked.length; link.href = askFor(picked.map(name)); link.textContent = picked.length === 1 ? `Ask about: ${name(picked[0]).toLowerCase()}` : `Ask about ${picked.length} things`; };
  const bump = () => [hb, hf].forEach(h => { h.classList.remove('bump'); h.getBoundingClientRect(); h.classList.add('bump'); });
  if (!motion) {
    $('.hint', magic).textContent = 'Tap the ones you need.';
    ul.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const li = b.parentElement, i = picked.indexOf(li); i < 0 ? picked.push(li) : picked.splice(i, 1); b.setAttribute('aria-pressed', i < 0); show(); });
    tip.onclick = () => { picked.splice(0).forEach(li => li.firstChild.setAttribute('aria-pressed', false)); show(); };
  } else {
    let M, eng, B = [], spare = [], out = [], live = false, seen = false, run = false, held = null, H, W, mouth, wall, hatW, last = 0;
    const geo = () => { W = ul.offsetWidth; H = ul.offsetHeight; hatW = hf.getBoundingClientRect().width; const hh = hatW * 540 / 520; mouth = { x: W / 2, y: H - hh + hatW * .37, w: hatW * .27, hh }; };
    const makeWalls = () => { const o = { isStatic: true, friction: .6 }, R = M.Bodies.rectangle, se = $('.say', magic), sayB = se ? se.offsetTop + se.offsetHeight + 16 : 0; return [R(W / 2, H + 60, W * 4, 120, o), R(-60, H / 2, 120, H * 8, o), R(W + 60, H / 2, 120, H * 8, o), R(W / 2, H - mouth.hh * .28, hatW * .5, mouth.hh * .56, o), ...(sayB > 0 && sayB < H * .5 ? [R(W / 2, sayB - 60, W * 4, 120, o)] : [])]; };
    const place = b => b.e.style.transform = `translate3d(${b.position.x - b.w / 2}px,${b.position.y - b.h / 2}px,0) rotate(${b.angle}rad)`;
    const toss = (b, i = 0) => setTimeout(() => { b.busy = false; b.mine = false; M.Sleeping.set(b, false); M.Body.setPosition(b, { x: mouth.x, y: mouth.y - 14 }); M.Body.setAngle(b, 0); if (!b.inw) { M.Composite.add(eng.world, b); b.inw = true; } const s = i % 2 ? 1 : -1; M.Body.setVelocity(b, { x: s * (2 + Math.random() * W / 95), y: -(H / 76 + Math.random() * 5) }); M.Body.setAngularVelocity(b, s * .12); b.e.style.opacity = 1; place(b); b.e.firstChild.setAttribute('aria-pressed', false); if (i % 4 === 0) { bump(); const r = ul.getBoundingClientRect(); sparks(r.left + mouth.x, r.top + mouth.y, 5, { pow: 6, up: 9 }); } go(); }, i * 75);
    const collect = b => {
      if (b.busy) return; b.busy = true; snd('swish'); M.Composite.remove(eng.world, b); b.inw = false; const x0 = b.position.x, y0 = b.position.y, a0 = b.angle, t0 = performance.now(), top = Math.min(y0, mouth.y) - 110; b.e.classList.remove('held');
      const T = 620, fly = n => {
        const t = clamp((n - t0) / T), r = ul.getBoundingClientRect();
        let x, y; if (t < .75) { const k = t / .75; x = mix(x0, mouth.x, k); y = (1 - k) ** 2 * y0 + 2 * k * (1 - k) * (top * 2 - (y0 + mouth.y) / 2) + k * k * (mouth.y - 10); } else { x = mouth.x; y = mouth.y - 10 + (t - .75) * 4 * hatW * .5; }
        M.Body.setPosition(b, { x, y }); M.Body.setAngle(b, a0 * (1 - t)); place(b); b.e.style.zIndex = t < .7 ? 5 : 2; b.e.style.scale = 1;
        if (t < 1) requestAnimationFrame(fly); else { b.e.style.opacity = 0; b.e.style.zIndex = ''; picked.push(b.e); b.e.firstChild.setAttribute('aria-pressed', true); show(); bump(); snd('basket'); sparks(r.left + mouth.x, r.top + mouth.y, 14, { pow: 6, up: 7 }); }
      }; requestAnimationFrame(fly);
    };
    const boot = () => {
      M = window.Matter; eng = M.Engine.create({ enableSleeping: true }); geo(); live = true; const R = M.Bodies.rectangle;
      wall = makeWalls(); M.Composite.add(eng.world, wall);
      B = items.map(e => { const w = e.offsetWidth, h = e.offsetHeight, b = R(W / 2, 0, w, h, { chamfer: { radius: h / 2 - .5 }, restitution: .4, friction: .3, density: .002 }); b.e = e; b.w = w; b.h = h; b.busy = true; return b; });
      const show = vw < 720 ? 18 : B.length; spare = B.slice(show); out = B.slice(0, show); out.forEach(toss);
    };
    const step = now => {
      if (!run) return; const n = clamp(Math.round((now - last) / 16.7), 1, 3); last = now;
      if (held && held.go) { const b = held.b; M.Sleeping.set(b, false); M.Body.setVelocity(b, { x: (held.x - b.position.x) * .25, y: (held.y - b.position.y) * .25 }); M.Body.setAngularVelocity(b, b.angularVelocity * .9); }
      for (let i = 0; i < n; i++) M.Engine.update(eng, 1000 / 60);
      for (const b of B) {
        if (!b.inw || b.isSleeping) continue; place(b); const p = b.position, off = mouth.x - p.x;
        /* A throw that comes down over the hat goes in, even when other pills cover the mouth. */
        if (b.mine && !(held && held.b === b) && b.velocity.y > 0 && p.y < mouth.y && p.y > mouth.y - hatW * .8 && Math.abs(off) < hatW * .36) { collect(b); continue; }
        if (b.mine && !(held && held.b === b) && p.y < mouth.y && b.velocity.y > 0 && Math.abs(off) < hatW * .8) M.Body.setVelocity(b, { x: mix(b.velocity.x, off * .09, .25), y: b.velocity.y });
        if (Math.abs(p.x - mouth.x) < mouth.w && p.y > mouth.y - 26 && p.y < mouth.y + 50 && b.velocity.y >= -.5) { if (b.mine) { if (held && held.b === b) held = null; collect(b); } else M.Body.setVelocity(b, { x: (p.x < mouth.x ? -1 : 1) * (4 + Math.random() * 4), y: -9 - Math.random() * 4 }); }
        if (p.y > H + 200 || p.y < -H * 3 || p.x < -200 || p.x > W + 200) toss(b);
      }
      if (B.some(b => b.inw && !b.isSleeping) || held) requestAnimationFrame(step); else run = false;
    };
    const go = () => { if (live && seen && !run) { run = true; last = performance.now(); requestAnimationFrame(step); } };
    const load = () => { if (load.on) return; load.on = true; const s = document.createElement('script'); s.src = basePath + 'assets/js/matter.min.js'; s.onload = () => { if (seen && !live) boot(); }; document.head.append(s); };
    new IntersectionObserver(e => e[0].isIntersecting && load(), { rootMargin: '150% 0px' }).observe(magic);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (!seen) run = false; else if (window.Matter && !live) boot(); else go(); }, { threshold: .3 }).observe(magic);
    const at = e => { const r = ul.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    ul.addEventListener('pointerdown', e => { const li = e.target.closest('li'), b = li && B.find(b => b.e === li); if (!b || b.busy || e.button) return; const p = at(e); held = { b, ...p, sx: p.x, sy: p.y, go: false, m: 0, touch: e.pointerType === 'touch' }; if (held.touch) { const h = held; h.t = setTimeout(() => { if (held === h) { grab(); navigator.vibrate?.(8); } }, 150); } });
    /* Touch: a quick swipe still scrolls the page; press for a moment and the pill is yours to throw. */
    const grab = () => { held.go = true; held.b.mine = true; held.b.e.classList.add('held'); go(); };
    ul.addEventListener('touchmove', e => { if (held && held.go) e.preventDefault(); }, { passive: false }); ul.addEventListener('contextmenu', e => e.preventDefault());
    if (!fine) $('.hint', magic).textContent = 'Tap one to drop it in the hat, or hold it and throw. Tap the hat for more.';
    addEventListener('pointermove', e => { if (!held) return; Object.assign(held, at(e)); held.m = Math.max(held.m, Math.hypot(held.x - held.sx, held.y - held.sy)); if (held.m > 6 && !held.go && !held.touch) grab(); });
    addEventListener('pointerup', () => { if (!held) return; const h = held; held = null; clearTimeout(h.t); h.b.e.classList.remove('held'); if (!h.go && h.m < 10) collect(h.b); });
    addEventListener('pointercancel', () => { if (held) { clearTimeout(held.t); held.b.e.classList.remove('held'); held = null; } });
    ul.addEventListener('click', e => { if (e.detail === 0) { const b = B.find(b => b.e === e.target.closest('li')); if (b && b.inw) collect(b); } });
    /* Tap the hat: phones swap in the next handful, big screens throw everything again. */
    $('.shake', magic).onclick = () => {
      if (!live) return; const free = out.filter(b => b.inw && !b.busy); bump(); snd('magic'); snd('pop'); setTimeout(() => snd('pop', { rate: 1.2 }), 110); setTimeout(() => snd('pop', { rate: 1.4 }), 230);
      if (!spare.length) return free.forEach(toss);
      const go2 = spare.splice(0, 12), back = free.slice(0, go2.length + Math.max(0, free.length - 18));
      back.forEach(b => { M.Composite.remove(eng.world, b); b.inw = false; b.busy = true; b.e.style.opacity = 0; }); out = out.filter(b => !back.includes(b)).concat(go2); spare.push(...back); go2.forEach(toss);
    };
    tip.onclick = () => { const L = picked.splice(0); show(); snd('pop'); L.forEach((e, i) => toss(B.find(b => b.e === e), i)); };
    hint($('.shake', magic), 'Tap the hat', 'h-hat');
    let lw = innerWidth; addEventListener('resize', () => { if (!live || innerWidth === lw) return; lw = innerWidth; M.Composite.remove(eng.world, wall); geo(); wall = makeWalls(); M.Composite.add(eng.world, wall); B.filter(b => b.inw).forEach(toss); });
  }
}

/* A little stage for the man, with the visitor as the director. */
const way = $('.walkway');
if (way && motion) {
  const box = document.createElement('div'), sec = way.parentElement; let svg = $('.manart', way); if (svg) { svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('role'); box.append(svg); way.append(box); } else { way.append(box); svg = cloneMan(box); }
  const k = kam(svg), go = $('.w-go', sec), slowB = $('.w-slow', sec), sp = $('.wctl input', sec); let x = null, d = -1, turn = 1, v = 0, run = 1, slow = 1, a = 0, dist = 0, push = 0, W = 0, w = 0, u = 0, heard = false, foot = 0, n = 0;
  go.onclick = () => { run = 1 - run; heard = true; go.textContent = run ? 'Stop' : 'Walk'; go.classList.toggle('green', !run); wake(); };
  slowB.onclick = () => { slow = slow === 1 ? .2 : 1; heard = true; slowB.setAttribute('aria-pressed', slow !== 1); wake(); };
  const kick = () => { push = 3; snd('swish', { rate: .8 }); const r = $('.k-case', svg).getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height * .3, 22, { pow: 7, up: 8 }); wake(); }; $('.w-kick', sec).onclick = kick; box.addEventListener('click', kick);
  sp.oninput = () => { heard = true; wake(); }; const tip = hint(box, 'Tap the suitcase', 'h-case'); let tipX = 0;
  scenes.push(t => {
    if (!near(way)) return false; const dt = t * slow; if (n++ % 30 === 0) { W = way.clientWidth; w = box.offsetWidth; u = box.offsetHeight / 726; } if (x === null) { x = W * .62; }
    const v0 = v; v += (run * sp.value / 100 * 5 - v) * Math.min(1, .07 * dt); if (!run && v < .02) v = 0; a = Math.min(1, v / 2.8); dist += v * dt;
    if (x > W - w * .85) d = -1; if (x < -w * .12) d = 1; x += d * v * u * dt; turn += (-d - turn) * Math.min(1, .16 * dt);
    box.style.transform = `translate3d(${x}px,0,0)`; if (n % 30 === 1) { tip.style.marginLeft = '0px'; tipX = tip.offsetLeft - tip.offsetWidth; } tip.style.marginLeft = Math.max(0, 10 - x - tipX) + 'px'; svg.style.transform = `scaleX(${turn.toFixed(3)})`; const kk = push + (v - v0) * -.5; push = 0; const ph = k.phase(dist), busy = k.step(ph, a, dt, kk);
    const f = Math.floor(ph * 2 + .1); if (f !== foot) { foot = f; if (heard && v > .8) snd(f % 2 ? 'step' : 'step2', { rate: .9 + Math.random() * .15, vol: .8 }); }
    return run > 0 || v > 0 || busy || Math.abs(turn + d) > .01;
  });
}

/* Work: filter, then a full-screen swipe viewer */
const view = $('.view');
if (view) {
  const tiles = $$('.tiles li'), brands = $('.projects'), chips = $$('.all .chip[data-f]'), el = $('.rail', view), count = $('.count', view); let from = null;
  const show = (c, soft) => { const f = c.dataset.f; chips.forEach(x => x.setAttribute('aria-pressed', x === c)); const go = () => { brands.classList.toggle('show', f === 'branding'); tiles.forEach(t => t.hidden = f !== 'all' && t.dataset.c !== f); }; soft && motion && document.startViewTransition ? document.startViewTransition(go).ready.catch(() => {}) : go(); };
  chips.forEach(c => c.onclick = () => { show(c, true); history.replaceState(null, '', c.dataset.f === 'all' ? location.pathname : '#' + c.dataset.f); }); /* the address keeps the tab, so Back returns to it */
  const byHash = () => { const c = chips.find(c => '#' + c.dataset.f === location.hash); c && show(c); return c; }; byHash(); addEventListener('hashchange', byHash);
  const say = () => { const L = [...el.children], i = L.reduce((b, e, k) => Math.abs(e.offsetLeft + e.offsetWidth / 2 - el.scrollLeft - vw / 2) < Math.abs(L[b].offsetLeft + L[b].offsetWidth / 2 - el.scrollLeft - vw / 2) ? k : b, 0); count.textContent = `${i + 1} of ${L.length}`; };
  tiles.forEach(t => $('button', t).onclick = e => { from = e.currentTarget; const L = tiles.filter(x => !x.hidden); el.replaceChildren(...L.map(x => { const li = document.createElement('li'), im = $('img', x).cloneNode(), p = document.createElement('p'); p.append($('b', x).cloneNode(true), $('span', x).cloneNode(true)); if (im.srcset) im.sizes = '90vw'; im.style.setProperty('--ar', im.getAttribute('width') / im.getAttribute('height')); li.append(im, p); if (x.dataset.p) { const a = document.createElement('a'); a.className = 'btn'; a.href = x.dataset.p; a.textContent = 'See the full project'; li.append(a); } return li; })); view.showModal(); const c = el.children[L.indexOf(t)]; el.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - vw / 2, behavior: 'instant' }); say(); el.focus(); });
  const lucky = $('.lucky'); lucky.onclick = () => { snd('magic'); burst(lucky, 24); const L = tiles.filter(x => !x.hidden && x.offsetParent), P = L.length ? L : (show(chips[0]), tiles); setTimeout(() => $('button', P[Math.random() * P.length | 0]).click(), motion ? 420 : 0); };
  el.addEventListener('scroll', say, { passive: true }); $('.shut', view).onclick = () => view.close(); view.addEventListener('close', () => from && from.focus());
}

/* Services: tapped chips jump into the hat in the corner */
const pocket = $('.pocket');
if (pocket) {
  const L = []; $$('.pick').forEach(c => c.onclick = () => {
    const i = L.indexOf(c.textContent), on = i < 0; snd(on ? 'swish' : 'tap'); on ? L.push(c.textContent) : L.splice(i, 1); c.setAttribute('aria-pressed', on);
    const set = () => { pocket.href = askFor(L); $('b', pocket).textContent = L.length; pocket.classList.toggle('has', L.length > 0); };
    if (!on || !motion) return set();
    if (L.length === 1) set(); const a = c.getBoundingClientRect(), f = c.cloneNode(true), w = pocket.offsetWidth, tx = vw - 20 - w / 2 - a.left - a.width / 2, ty = vh - 16 - w * .75 - a.top - a.height / 2; f.className = 'chip fly'; f.setAttribute('aria-hidden', true); f.tabIndex = -1; f.style.left = a.left + 'px'; f.style.top = a.top + 'px'; document.body.append(f);
    f.animate([{ transform: 'none' }, { transform: `translate(${tx * .5}px,${Math.min(0, ty) - 130}px) rotate(-14deg)`, easing: 'ease-in' }, { transform: `translate(${tx}px,${ty}px) rotate(10deg) scale(.5)` }], { duration: 620, easing: 'ease-out' }).onfinish = () => { f.remove(); set(); snd('basket'); sparks(vw - 20 - w / 2, vh - 16 - w * .8, 14, { pow: 5, up: 7 }); };
  });
}

/* Contact: choices become a ready message */
const form = $('#brief');
if (form) {
  const chips = $$('.chip', form), want = new URLSearchParams(location.hash.slice(1)).get('need'), pre = want ? want.split('|') : [];
  chips.forEach(c => { if (pre.includes(c.textContent)) c.setAttribute('aria-pressed', true); c.onclick = () => { const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on); if (on) dispatchEvent(new CustomEvent('adbro-pick')); }; });
  const text = () => { const n = $('#name').value.trim(), need = chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent), t = $('#note').value.trim(); return [`Hi Adbro${n ? `, this is ${n}` : ''}.`, need.length && `I need: ${need.join(', ')}.`, t].filter(Boolean).join('\n'); };
  form.addEventListener('submit', e => { e.preventDefault(); open(`https://wa.me/${WA}?text=${encodeURIComponent(text())}`, '_blank', 'noopener'); });
  $('#mail').onclick = () => location.href = `mailto:${MAIL}?subject=${encodeURIComponent('New project for Adbro')}&body=${encodeURIComponent(text())}`;
}
wake();

/* ================= Rev 1 ================= */
/* Service icons move while they are on screen; blog card drawings move on hover, or when in view on touch. */
const live = new IntersectionObserver(L => L.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { threshold: .35 });
$$('.group').forEach(e => live.observe(e));
$$('.posts li').forEach(li => { if (fine) { const p = $('.pic', li); li.addEventListener('mouseenter', () => p.classList.add('on')); li.addEventListener('mouseleave', () => p.classList.remove('on')); li.addEventListener('focusin', () => p.classList.add('on')); li.addEventListener('focusout', () => p.classList.remove('on')); } else live.observe($('.pic', li)); });

/* Things below the first screen rise in once. */
if (motion) {
  const io = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); setTimeout(() => e.target.classList.remove('in', 'seen'), 1000); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.posts li, .projects li, .flow figure, .prose>h2, .toy, .flips, .shot, .qs section, .group>div:last-child, .people figure, .tell>div, .lands a').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('in'); io.observe(e); } });
}

/* Reading: the pencil draws its line, and the big sentences light up word by word. */
const prose = $('.prose, .flow');
if (prose && motion) {
  const ink = $('.inkline'), fills = $$('.fill', prose).map(e => [e, $$('span', e)]); let r = 0;
  scenes.push(dt => {
    const b = prose.getBoundingClientRect(), want = clamp((vh * .75 - b.top) / b.height), d = (want - r) * clamp(.18 * dt); r += d;
    ink.style.setProperty('--r', r.toFixed(4)); ink.classList.toggle('show', b.top < vh * .7 && b.bottom > vh * .75);
    for (const [e, w] of fills) { const q = e.getBoundingClientRect(); if (q.bottom < -100 || q.top > vh + 100) continue; const n = clamp((vh * .86 - q.top) / (vh * .42)) * w.length; w.forEach((s, i) => s.classList.toggle('lit', i < n)); }
    return Math.abs(d) > .0004;
  });
}
const burst = (e, n = 26) => { const r = e.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, n, { pow: 9, up: 8 }); };
$$('.size').forEach(t => { const i = $('input', t), s = $('.say2', t), at = [[24, 'Shop board'], [48, 'Paper bag'], [72, 'Visiting card'], [92, 'WhatsApp picture'], [101, 'Browser tab. Still us?']]; i.oninput = () => { const v = +i.value; t.style.setProperty('--z', (Math.pow(1 - v / 100, 1.5) * .94 + .06).toFixed(3)); s.textContent = at.find(a => v < a[0])[1]; }; });
$$('.qty').forEach(t => { const i = $('input', t), n = $('b', t), s = $('.say2', t); i.oninput = () => { const v = +i.value, q = Math.round(10 * Math.pow(1000, v / 100)), k = q < 100 ? 10 : q < 1000 ? 50 : 500; n.textContent = Math.max(10, Math.round(q / k) * k).toLocaleString('en-IN'); t.style.setProperty('--k1', 100 - v + '%'); s.textContent = q < 400 ? 'Go digital. Making plates for this few would cost more than the print.' : q < 1500 ? 'The middle ground. Ask for both prices and compare.' : 'Go offset. The plates are paid once, and every extra copy gets cheaper.'; }; i.oninput(); });
$$('.choose').forEach(t => { const b = $$('.chip', t), a = $$('.ans', t); b.forEach((c, i) => c.onclick = () => { b.forEach((x, k) => { x.setAttribute('aria-expanded', k === i); a[k].classList.toggle('show', k === i); }); snd('pop'); burst(c, 10); }); });
$$('.flip').forEach(f => { const set = on => { f.setAttribute('aria-pressed', on); $('.fr', f).setAttribute('aria-hidden', on); $('.bk', f).setAttribute('aria-hidden', !on); }; set(false); f.onclick = () => { snd('card'); set(f.getAttribute('aria-pressed') !== 'true'); }; });
hint($('.flip'), 'Turn me over', 'h-flip');
$$('.ticks').forEach(t => { const L = $$('input', t), s = $('.say2', t); t.onchange = e => { const n = L.filter(x => x.checked).length; s.textContent = n === L.length ? t.dataset.done : `${n} of ${L.length} ready`; snd(e.target.checked ? (n === L.length ? 'done' : 'stamp') : 'tap'); if (e.target.checked) burst(e.target, n === L.length ? 80 : 7); }; });

/* FAQ search and direct links */
const find = $('#q');
if (find) {
  const S = $$('.qs section'), none = $('.none');
  find.oninput = () => { const w = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let any = false; S.forEach(s => { let k = 0; $$('details', s).forEach(d => { const hit = w.every(x => d.textContent.toLowerCase().includes(x)); d.hidden = !hit; if (hit) k++; }); s.hidden = !k; if (k) any = true; }); none.hidden = any; };
}
wake();

/* ================= Rev 2 ================= */
/* About: the pencil draws the line through the years. */
const years = $('.years');
if (years && motion) {
  const li = $$('li', years), ol = $('ol', years); let y = 0;
  scenes.push(dt => { const r = near(ol); if (!r) return false; const want = r.width > 900 ? clamp((vh * .92 - r.top) / (vh * .6)) : clamp((vh * .7 - r.top) / r.height), d = (want - y) * clamp(.12 * dt); y += d; years.style.setProperty('--y', y.toFixed(4)); li.forEach((e, i) => e.classList.toggle('lit', y > i / li.length + .02)); return Math.abs(d) > .0004; });
  wake();
}
/* The sample motion poster */
const mover = $('.mover');
if (mover) { const b = $('button', mover), p = $('.mposter', mover); b.onclick = () => { const on = p.classList.toggle('play'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Stop it' : 'Play the poster'; if (on) { burst(p, 40); snd('magic'); } }; new IntersectionObserver(e => { if (!e[0].isIntersecting && p.classList.contains('play')) b.click(); }).observe(p); }

/* ================= Rev 4 ================= */
/* Hint bubbles where a tap is easy to miss. */
hint($('.penpal div'), 'Tap the pencil', 'h-in'); { const g = $('.head .guest'); if (g && $('.pal:not(.mbox)', g)) hint(g, 'Tap the pencil', 'h-pal'); }
hint($('.piles .deck'), 'Swipe me', 'h-pile'); hint($('.group .chips'), 'Tap to fill the hat', 'h-top');

/* Blog topics */
{ const B = $$('.shelf .chip'), U = $('.shelf ul'), L = $$('.shelf li'); const pick = k => { B.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === k)); U.classList.toggle('few', k !== 'all'); L.forEach(l => { l.hidden = k !== 'all' && !l.dataset.t.split(' ').includes(k); if (!l.hidden) l.classList.add('seen'); }); }; B.forEach(b => b.onclick = () => { pick(b.dataset.f); snd('card'); }); }

/* ================= Rev 7 ================= */
/* Blog: the typewriter types real titles. Tap the machine for the next one, tap the paper to read it. */
{ const t = $('.typer'); if (t) {
  const Q = JSON.parse(t.dataset.q), T = $$('.typed text', t), car = $('.carriage', t), paper = $('.paper1', t), ham = $('.ham', t), read = $('.readit', t), keys = $$('.key .cap', t), dot = hint(t.parentElement, 'Tap the keys', 'h-type', t);
  let q = 0, run = 0, loud = false, seen = false, idle = 0, done = true;
  const up = (line, end) => paper.style.transform = `translateY(${end ? 212 - 42 * line : 238 - 42 * line}px)`, side = k => car.style.transform = `translateX(${(26 - 52 * k).toFixed(1)}px)`;
  const finish = () => { done = true; const n = Q[q][0].length; up(n, true); side(.5); read.style.transform = `translateY(${42 * n}px)`; read.classList.add('on'); if (loud) snd('latch'); loud = false; clearTimeout(idle); if (seen) idle = setTimeout(next, 5200); };
  const next = () => {
    const me = ++run; clearTimeout(idle); q = (q + 1) % Q.length; done = false; const L = Q[q][0]; read.classList.remove('on'); T.forEach(e => e.textContent = ''); let l = 0, i = 0; up(0); side(0);
    if (!motion) { L.forEach((s, k) => T[k].textContent = s); return finish(); }
    const hit = () => {
      if (me !== run) return; if (!seen) { setTimeout(hit, 400); return; }
      if (i >= L[l].length) { if (++l >= L.length) return setTimeout(() => me === run && finish(), 260); i = 0; up(l); side(0); setTimeout(hit, 300); return; }
      const ch = L[l][i++]; T[l].textContent = L[l].slice(0, i); side(i / 16); const k = ch === ' ' ? keys[keys.length - 1] : keys[(ch.charCodeAt(0) * 7 + i) % (keys.length - 1)];
      k.animate([{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'none' }], 150); ham.animate([{ transform: 'translateY(34px)' }, { transform: 'none' }, { transform: 'translateY(34px)' }], 130);
      if (loud && i % 2) snd('tap', { rate: .8 + Math.random() * .3, vol: .45 }); setTimeout(hit, (loud ? 48 : 85) + Math.random() * 60);
    }; setTimeout(hit, 420);
  };
  t.addEventListener('click', e => { if (e.target.closest('.paper1') && done) { location.href = Q[q][1]; return; } loud = true; snd('step'); next(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; clearTimeout(idle); if (seen && done && motion) idle = setTimeout(next, 2600); }, { threshold: .3 }).observe(t);
} }

/* Contact: the post box eats letters. Tap it, or pick something in the form. */
{ const m = $('.mbox'); if (m) {
  const F = $$('.fly1', m), mouth = $('.mouth', m), bod = $('.bod', m), top = $('.lidtop1', m), says = ['Got it, bro!', 'On it!', 'Tell me more', 'Nice idea!', 'Send one more?'], g = m.parentElement; let n = 0, busy = false, b = null, off = 0;
  hint(g, 'Tap to post a letter', 'h-post', m);
  const talk = () => { if (!b) { b = document.createElement('span'); b.className = 'boxsay'; b.setAttribute('aria-hidden', 'true'); g.append(b); } b.textContent = says[n++ % says.length]; b.classList.remove('on'); b.getBoundingClientRect(); b.classList.add('on'); clearTimeout(off); off = setTimeout(() => b.classList.remove('on'), 2200); };
  const eat = () => {
    if (busy) return; if (!motion) { talk(); return; } busy = true; const f = F[n % F.length], u = m.getScreenCTM(), r = f.getBoundingClientRect(), x = (r.left + r.width / 2 - u.e) / u.a, y = (r.top + r.height / 2 - u.f) / u.d; f.classList.add('go'); snd('swish');
    mouth.animate([{ transform: 'none' }, { transform: 'scale(1.06,1.5)', offset: .35 }, { transform: 'scale(1.06,1.5)', offset: .8 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
    f.animate([{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${mix(x, 220, .5)}px,${Math.min(y, 343) - 90}px) scale(1.12) rotate(${x < 220 ? 14 : -14}deg)`, offset: .45 }, { transform: 'translate(220px,338px) scale(.95,.6)', offset: .85, opacity: 1 }, { transform: 'translate(220px,344px) scale(.7,.08)', opacity: 0 }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' }).onfinish = a => {
      snd('basket'); act(m, 'hi', 1500); talk(); bod.animate([{ transform: 'none' }, { transform: 'scale(1.09,.92)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      top.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-9deg)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,1.5,.5,1)' }); const q = m.getBoundingClientRect(); sparks(q.left + q.width / 2, q.top + q.height * .16, 24, { pow: 8, up: 9 });
      setTimeout(() => { a.target.cancel(); f.classList.remove('go'); f.animate([{ opacity: 0 }, { opacity: 1 }], 500); busy = false; }, 650);
    };
  };
  m.addEventListener('click', eat); addEventListener('adbro-pick', () => near(m) && eat());
} }
