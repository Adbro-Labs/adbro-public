/* The playful parts. Loaded only on pages that have one. Uses the helpers in site.js. */
const toy = n => $(`[data-toy=${n}]`), one = (L, b) => L.forEach(x => x.setAttribute('aria-pressed', x === b));

/* Put your name on it: a small shop wears the visitor's name. */
{ const t = toy('name'); if (t) {
  const f = $('.nm', t).closest('svg'), box = $('#nm', t), T = $$('.nm', f), sw = $$('.sw button', t), st = $$('.chips .chip', t); let style = 'bold';
  const fit = () => { const v = box.value.trim() || 'Your Name', s = style === 'loud' ? v.toUpperCase() : v; f.dataset.f = style; T.forEach(e => { const max = +e.dataset.w, size = +e.dataset.s; e.style.fontSize = size + 'px'; e.textContent = s; const w = e.getComputedTextLength(); if (w > max) e.style.fontSize = size * max / w + 'px'; }); };
  const boing = () => { if (motion) $$('g', f).forEach((g, i) => g.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 380, delay: i * 60, easing: 'cubic-bezier(.3,1.6,.5,1)' })); };
  box.addEventListener('input', () => { fit(); snd('tap', { rate: .9 + Math.random() * .3 }); });
  sw.forEach(b => b.onclick = () => { one(sw, b); f.style.setProperty('--sc', b.dataset.c); f.style.setProperty('--si', b.dataset.i); snd('pop'); boing(); });
  st.forEach(b => b.onclick = () => { one(st, b); style = b.dataset.f; fit(); snd('stamp'); boing(); });
  $('form', t).addEventListener('submit', e => { e.preventDefault(); box.blur(); burst(f, 40); snd('magic'); });
  fit(); document.fonts.ready.then(fit);
} }

/* Rub the sketch: the finished work comes through. */
{ const t = toy('rub'); if (t) {
  const box = $('.rub', t), c = $('canvas', t), g = c.getContext('2d', { willReadFrequently: true }), pen = $('.rubpen', t), again = $('.again', t), N = 14; let cells, n = 0, last = null, open = false, tick2 = 0; const im = new Image();
  const all = JSON.parse(t.dataset.set), names = Object.keys(all), pic = $('.rub img', t); let cur = null;
  const pick = (swap = false) => { const last = cur || keep.get('adbro-sketch'), L = names.filter(k => k !== last); cur = L[Math.random() * L.length | 0]; keep.set('adbro-sketch', cur); const [what, page] = all[cur]; $('.became', t).textContent = `This one is ${what}.`; $('.acts a', t).href = page + '.html'; if (swap) setPic(); };
  const setPic = () => { const [what] = all[cur]; pic.src = `assets/img/play/${cur}-colour.webp`; pic.alt = what[0].toUpperCase() + what.slice(1) + ', designed by Adbro, Kozhikode'; };
  /* The sketch goes on first, so the answer is never seen too early. */
  const load = () => { cells = null; open = true; pic.style.visibility = 'hidden'; im.src = `assets/img/play/${cur}-sketch.webp`; }; pick();
  const cover = () => { c.style.transition = 'none'; c.width = c.height = 800; g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, 0, 800, 800); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 130; cells = new Set(); n = 0; open = false; c.classList.remove('gone'); c.offsetWidth; c.style.transition = ''; setPic(); pic.style.visibility = ''; };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); im.onload = cover; load(); } }, { rootMargin: '600px' }).observe(t);
  const rub = e => {
    if (!cells || open) return; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 800, y = (e.clientY - r.top) / r.height * 800, a = last || [x - .1, y];
    g.beginPath(); g.moveTo(...a); g.lineTo(x, y); g.stroke(); const d = Math.hypot(x - a[0], y - a[1]), k = Math.max(1, Math.ceil(d / 40)); for (let i = 0; i <= k; i++) { const cx = mix(a[0], x, i / k), cy = mix(a[1], y, i / k); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const p = Math.floor((cx + u * 45) / 800 * N), q = Math.floor((cy + v * 45) / 800 * N); if (p >= 0 && q >= 0 && p < N && q < N) cells.add(p * N + q); } }
    last = [x, y]; pen.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px) rotate(${28 + Math.sin(x / 26) * 9}deg)`; if (performance.now() - tick2 > 420) { tick2 = performance.now(); snd('scrib', { rate: .9 + Math.random() * .25 }); }
    if (cells.size > N * N * .62) { open = true; c.classList.add('gone'); pen.classList.remove('on'); burst(box, 60); snd('done'); }
  };
  box.addEventListener('pointerdown', e => { last = null; pen.classList.toggle('on', !open); rub(e); });
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) { last = null; return; } rub(e); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => box.addEventListener(k, () => { last = null; pen.classList.remove('on'); }));
  again.onclick = () => { pick(); load(); snd('card'); }; hint(box, 'Rub here', 'h-mid');
} }

/* Print it: each tap rolls one ink on or off. */
{ const t = toy('ink'); if (t) {
  const p = $('.paper', t), B = $$('.inks button', t), say = $('.say2', t), roll = $('.roller', t); let n = 0;
  B.forEach(b => b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $('.pl-' + b.dataset.k, p).classList.toggle('on', on); n += on ? 1 : -1; snd(on ? 'card' : 'swish');
    if (on && motion) { roll.style.background = getComputedStyle(b).getPropertyValue('--c'); roll.animate([{ top: '-6%' }, { top: '100%' }], { duration: 650, easing: 'cubic-bezier(.4,0,.4,1)' }); }
    say.textContent = ['Blank paper. Pick an ink.', 'One ink. Good for bill books and notices.', 'Two inks. Getting there.', 'Three inks. Nearly real.', 'All four. That’s full colour.'][n]; if (n === 4) setTimeout(() => { burst(p, 70); snd('done'); }, motion ? 620 : 0);
  }); hint($('.inks', t), 'Tap an ink', 'h-top');
} }

/* Fold the box, then turn it. */
{ const t = toy('fold'); if (t) {
  const b = $('.acts .btn', t), box = $('.table', t), turn = $('.turn', t); let a = -28, v = 0, d = null, shut = false, tip = null;
  const set = () => turn.style.setProperty('--a', a + 'deg'); set();
  b.onclick = () => { shut = !shut; t.classList.toggle('shut', shut); b.textContent = shut ? 'Open it flat' : 'Fold it'; snd('fold'); if (shut) { v = motion ? 18.4 : 0; wake(); setTimeout(() => { snd('land'); burst(box, 34); }, motion ? 1050 : 0); if (!tip) tip = hint(box, 'Swipe to turn', 'h-low'); } else { a = ((a + 180) % 360 + 360) % 360 - 180; v = 0; } };
  box.addEventListener('pointerdown', e => { d = { x: e.clientX, a, m: 0 }; box.setPointerCapture(e.pointerId); v = 0; });
  box.addEventListener('pointermove', e => { if (!d) return; const n = d.a - (e.clientX - d.x) * .6; v = mix(v, n - a, .5); a = n; d.m = Math.max(d.m, Math.abs(e.clientX - d.x)); set(); });
  const up = e => { if (!d) return; const tap = d.m < 6 && e.type === 'pointerup'; d = null; tap ? b.click() : (Math.abs(v) > 1 && snd('swish'), wake()); }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  scenes.push(dt => { if (d || Math.abs(v) < .05 || !motion) return false; v *= .95 ** dt; a += v * dt; set(); return true; });
} }

/* The badge hangs on a spring. */
{ const t = toy('badge'); if (t) {
  const h = $('.hang', t), b = $('.bdg', t), P = $$('path', h), who = $('#who', t), L = $$('.chip', t), nm = $('b', b), role = $('span', b); let x = 0, y = 0, vx = 0, vy = 0, ang = 0, va = 0, d = null, quiet = 0;
  const draw = () => { const W = h.clientWidth, top = b.offsetTop + y, cx = W / 2 + x, r = ang * Math.PI / 180; b.style.transform = `translate(${x}px,${y}px) rotate(${ang}deg)`; [-1, 1].forEach((s, i) => P[i].setAttribute('d', `M${W / 2 + s * W * .16} -10Q${mix(W / 2 + s * W * .16, cx, .5) + s * 6} ${top * .55} ${cx + s * 7 * Math.cos(r)} ${top + 12}`)); };
  who.addEventListener('input', () => { nm.textContent = who.value.trim() || 'Your name'; nm.style.fontSize = nm.textContent.length > 11 ? '1.3em' : ''; if (motion) { va += .7; wake(); } snd('tap', { rate: .9 + Math.random() * .3 }); });
  L.forEach(c => c.onclick = () => { one(L, c); role.textContent = c.textContent; b.dataset.r = L.indexOf(c); if (motion) { va += 3; vy += 6; wake(); } snd('stamp'); });
  if (motion) {
    b.addEventListener('pointerdown', e => { d = { x: e.clientX - x, y: e.clientY - y }; b.setPointerCapture(e.pointerId); wake(); });
    b.addEventListener('pointermove', e => { if (!d) return; const q = (v, m) => m * Math.tanh(v / m); x = q(e.clientX - d.x, h.clientWidth * .42); y = q(e.clientY - d.y, e.clientY > d.y ? 120 : 70); wake(); });
    const up = () => { if (!d) return; d = null; vx = vy = 0; if (Math.hypot(x, y) > 14) snd('swish'); else { va += 7; vy += 9; snd('pop'); } wake(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('touchmove', e => e.cancelable && e.preventDefault(), { passive: false });
    scenes.push(dt => { if (!near(h)) return false; const k = Math.min(dt, 2); if (!d) { vx += -x * .035 * k; vy += -y * .06 * k; vx *= .955 ** k; vy *= .93 ** k; x += vx * k; y += vy * k; } const want = -x * .16; va += (want - ang) * .05 * k; va *= .94 ** k; ang += va * k; draw(); return !!d || Math.abs(x) + Math.abs(y) + Math.abs(ang) + Math.abs(vx) + Math.abs(vy) + Math.abs(va) > .15; });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); y = -160; vx = 4; wake(); } }, { threshold: .3 }).observe(h); hint(h, 'Pull me', 'h-badge');
  }
  draw(); addEventListener('resize', draw); document.fonts.ready.then(draw);
} }

/* Drag the edge: the page rearranges for each screen. */
{ const t = toy('fit'); if (t) {
  const r = $('.rack', t), f = $('.frame', t), g = $('.grab', t), say = $('.say2', t); let p = 1, d = null;
  const set = (v, quiet) => { p = clamp(v); f.style.setProperty('--w', p); const s = p > .7 ? 'desk' : p > .3 ? 'tab' : 'phone'; if (s !== f.dataset.s) { const go = () => f.dataset.s = s; go(); say.textContent = { desk: 'Computer', tab: 'Tablet', phone: 'Phone. Where most people will see you.' }[s]; quiet || snd('card'); } g.setAttribute('aria-valuenow', Math.round(p * 100)); g.setAttribute('aria-valuetext', say.textContent); };
  const span = () => r.clientWidth - Math.max(150, r.clientWidth * .26);
  g.addEventListener('pointerdown', e => { d = { x: e.clientX, p }; g.setPointerCapture(e.pointerId); f.classList.add('held'); });
  g.addEventListener('pointermove', e => { if (d) set(d.p + (e.clientX - d.x) / span()); });
  const up = () => { d = null; f.classList.remove('held'); }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  g.addEventListener('keydown', e => { const k = { ArrowLeft: -.1, ArrowDown: -.1, ArrowRight: .1, ArrowUp: .1 }[e.key]; if (k) { e.preventDefault(); set(p + k); } });
  set(1, true); hint(g, 'Drag me', 'h-left');
} }

/* A drawing pad. The picture leaves the phone only when the visitor shares it. */
{ const t = toy('draw'); if (t) {
  const c = $('canvas', t), g = c.getContext('2d'), sw = $$('.sw button', t), say = $('.say2', t); let ink = '#101010', on = false, last = null, any = false, tick2 = 0, w0 = 0;
  const size = () => { const r = c.getBoundingClientRect(); if (!r.width || Math.abs(r.width - w0) < 2) return; const old = any && c.toDataURL(); w0 = r.width; const k = Math.min(2, devicePixelRatio || 1); c.width = r.width * k; c.height = r.height * k; g.scale(k, k); g.fillStyle = '#fff'; g.fillRect(0, 0, r.width, r.height); g.lineCap = g.lineJoin = 'round'; if (old) { const i = new Image(); i.onload = () => g.drawImage(i, 0, 0, r.width, r.height); i.src = old; } }; size(); addEventListener('resize', size);
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { on = true; last = at(e); c.setPointerCapture(e.pointerId); g.fillStyle = ink; g.beginPath(); g.arc(...last, 2.4, 0, 7); g.fill(); any = true; say.textContent = ''; });
  c.addEventListener('pointermove', e => { if (!on) return; const p = at(e), m = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2]; g.strokeStyle = ink; g.lineWidth = 4.8; g.beginPath(); g.moveTo(...(last.m || last)); g.quadraticCurveTo(...last, ...m); g.stroke(); last = p; last.m = m; if (performance.now() - tick2 > 480) { tick2 = performance.now(); snd('scrib', { rate: .9 + Math.random() * .3 }); } });
  ['pointerup', 'pointercancel'].forEach(k => c.addEventListener(k, () => on = false));
  sw.forEach(b => b.onclick = () => { one(sw, b); ink = b.dataset.c; snd('pop'); });
  $('.wipe', t).onclick = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); any = false; say.textContent = ''; snd('swish'); };
  $('.keep', t).onclick = () => { if (!any) { say.textContent = 'Draw something first.'; return; } c.toBlob(async b => { const f = new File([b], 'my-idea-for-adbro.png', { type: 'image/png' }); if (!fine && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: 'Hi Adbro, this is what I have in mind.' }); say.textContent = 'Thank you! Pick +91 99958 59916 in WhatsApp to reach us.'; return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say.textContent = 'Saved as my-idea-for-adbro.png. Attach it in WhatsApp to +91 99958 59916.'; }); };
  hint($('.pad', t), 'Draw here', 'h-mid');
} }
wake();

/* ---- toys inside blog posts (Rev 5) ---- */
/* A brochure that opens: the middle panel stays, the others swing on their folds. */
{ const t = toy('leaf'); if (t) {
  const s = $('.sheet', t), i = $('input', t), B = $$('.chip', t), say = $('.say2', t), T = { bi: 'One fold, four pages.', tri: 'Two folds, six panels.', z: 'Two folds, six panels, opens in one pull.' }; let was = 0;
  const set = () => { const v = i.value / 100, f = s.dataset.f, a = f === 'tri' ? clamp(v * 2) : v, c = f === 'tri' ? clamp(v * 2 - 1) : v; s.style.setProperty('--a', 177 * (1 - a) + 'deg'); s.style.setProperty('--c', (f === 'z' ? 1 : -1) * 174 * (1 - c) + 'deg'); const n = v > .96 ? 2 : v > .5 ? 1 : 0; if (n !== was) { was = n; snd('page'); } };
  B.forEach(b => b.onclick = () => { one(B, b); s.dataset.f = b.dataset.f; say.textContent = T[b.dataset.f]; was = 0; i.value = 18; set(); snd('page'); });
  $('.table2', t).onclick = () => { const to = +i.value > 50 ? 0 : 100, from = +i.value, t0 = performance.now(); if (!motion) { i.value = to; return set(); } const go = n => { const k = clamp((n - t0) / 900), e = k * k * (3 - 2 * k); i.value = mix(from, to, e); set(); k < 1 && requestAnimationFrame(go); }; requestAnimationFrame(go); };
  i.oninput = set; set(); hint($('.table2', t), 'Tap to open', 'h-low');
} }

/* Print finishes: the finger is the lamp. */
{ const t = toy('finish'); if (t) {
  const c = $('.vcard', t), l = $('.light', t), B = $$('.chip', t), say = $('.say2', t), T = { matte: 'Soft and calm. Light doesn’t bounce.', gloss: 'Shiny all over. Colours look brighter.', spot: 'Matte card, shiny name. Move the light to catch it.', foil: 'Real metallic shine on the name.', emboss: 'Pushed up. You can feel it.', deboss: 'Pushed in. Quiet and classy.' };
  const at = (x, y) => { c.style.setProperty('--x', x); c.style.setProperty('--y', y); }; at(.3, .4);
  B.forEach(b => b.onclick = () => { one(B, b); c.dataset.f = b.dataset.f; say.textContent = T[b.dataset.f]; snd(b.dataset.f === 'foil' ? 'magic' : 'stamp', b.dataset.f === 'foil' ? { vol: .6 } : {}); if (motion) { const t0 = performance.now(), go = n => { const k = clamp((n - t0) / 1100); at(k, .4); k < 1 && !held && requestAnimationFrame(go); }; held = false; requestAnimationFrame(go); } }); let held = false;
  l.addEventListener('pointermove', e => { held = true; const r = c.getBoundingClientRect(); at(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)); });
  hint(l, 'Move the light', 'h-low');
} }

/* A logo arriving in three moods. */
{ const t = toy('ident'); if (t) {
  const P = $$('.stage path', t), B = $$('.chip', t); let run = [];
  const play = k => { run.forEach(a => a.cancel()); run = []; if (!motion) return; P.forEach((p, i) => {
    const o = { duration: 700, delay: i * 110, fill: 'backwards', easing: 'cubic-bezier(.3,1.5,.5,1)' }; p.style.transformBox = 'fill-box'; p.style.transformOrigin = 'center';
    if (k === 'draw') { const c = p.getAttribute('fill'); p.setAttribute('pathLength', 1); run.push(p.animate([{ fill: 'transparent', stroke: c, strokeWidth: 1.2, strokeDasharray: '1 1', strokeDashoffset: 1 }, { fill: 'transparent', stroke: c, strokeWidth: 1.2, strokeDasharray: '1 1', strokeDashoffset: 0, offset: .75 }, { fill: c, stroke: c, strokeWidth: 0, strokeDasharray: '1 1', strokeDashoffset: 0 }], { ...o, duration: 1500, easing: 'ease-in-out' })); }
    else if (k === 'drop') run.push(p.animate([{ transform: 'translateY(-120px) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], o));
    else run.push(p.animate([{ transform: `translate(${(i % 2 ? 1 : -1) * 70}px,${(i % 3 - 1) * 46}px) scale(.4) rotate(${i * 50 - 120}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...o, delay: i * 60, duration: 900, easing: 'cubic-bezier(.2,.9,.2,1)' })); }); };
  B.forEach(b => b.onclick = () => { one(B, b); play(b.dataset.f); snd({ draw: 'scrib', drop: 'land', build: 'magic' }[b.dataset.f]); });
  hint($('.chips', t), 'Tap one', 'h-top');
} }

/* Tick things, see the size of the job. */
{ $$('[data-toy=meter]').forEach(t => { const L = $$('input', t), s = $('.say2', t), max = L.reduce((n, x) => n + +x.dataset.w, 0), pages = t.dataset.k === 'pages';
  t.onchange = e => { const n = L.reduce((k, x) => k + (x.checked ? +x.dataset.w : 0), 0); t.style.setProperty('--v', n / max); snd(e.target.checked ? 'stamp' : 'tap'); if (e.target.checked) burst(e.target, 7);
    s.textContent = !n ? 'Nothing ticked yet.' : pages ? `About ${n} ${n === 1 ? 'page' : 'pages'}. ${n % 4 ? `As a stapled book: ${Math.ceil(n / 4) * 4}.` : 'That fits a stapled book exactly.'}` : n <= 4 ? 'A small website. Quick to make.' : n <= 9 ? 'A medium website. Worth planning properly.' : n <= 15 ? 'A big one. Think about building it in two steps.' : 'This is a web application. Start with a proper plan.'; }; }); }

/* Nine posts: mixed or matched. */
{ const t = toy('feed'); if (t) { const B = $$('.chip', t), g = $('.grid9', t), s = $('.say2', t); const set = on => { one(B, B[+on]); g.classList.toggle('match', on); s.textContent = on ? 'Same words. Now it’s one shop.' : 'Nine posts from nine different shops?'; snd('card'); on && burst(g, 40); }; B.forEach((b, i) => b.onclick = () => set(!!i)); g.onclick = () => set(!g.classList.contains('match')); hint(g, 'Tap to match', 'h-mid'); } }

/* Repair the tired website. */
{ const t = toy('fixit'); if (t) { const B = $$('.fx', t), s = $('.say2', t); B.forEach(b => b.onclick = () => { if (b.classList.contains('ok')) return; b.classList.add('ok'); const n = B.filter(x => !x.classList.contains('ok')).length; s.textContent = n ? `${n} ${n === 1 ? 'thing' : 'things'} to fix` : 'Good as new. Now check your own.'; snd(n ? 'stamp' : 'done'); burst(b, n ? 12 : 70); }); hint($('.oldsite', t), 'Tap what’s wrong', 'h-top'); } }
