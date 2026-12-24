/* The star: flat facets like cut tile, drawn on one 2D canvas. No 3D library, no images. */
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;

/* One ground per scene: middle glow, main colour, edge. The seventh is the all-projects page. */
const CLAY = ['#c0512a', '#a33a1d', '#7c2611'];
const GROUND = [CLAY, ['#1d8f8a', '#12655f', '#0a4541'], ['#3462ba', '#1f4590', '#132d64'], CLAY, ['#f3c267', '#e2a53c', '#cc8a26'], CLAY, ['#fff7e4', '#fbecd0', '#efd8ae']].map(g => g.map(rgb));
/* Tile colours per scene, so the star always stands clear of its ground: light, dark, warm, cool, line */
const ON_CLAY = ['#fbecd0', '#17110f', '#eeb44c', '#1d8f8a', '#ffd98c'];
const TILES = [ON_CLAY, ['#fbecd0', '#0c1f1d', '#eeb44c', '#c9522a', '#ffd98c'], ['#fbecd0', '#0b1631', '#eeb44c', '#c9522a', '#ffd98c'], ON_CLAY, ['#fdf1da', '#1c120d', '#a33a1d', '#12655f', '#5a1c0b'], ON_CLAY, ['#e2a53c', '#17110f', '#a33a1d', '#12655f', '#7c2611']].map(g => g.map(rgb));

/* The menu's own red: glow, main, edge */
const MENU_RED = ['#f59d8f', '#ea776b', '#d75c52'].map(rgb);

/* Unit shapes, built once */
const KEY = [[0, 1], [0, 0], [.8, 0], [.8, .72], [.32, .72], [.32, .4], [.54, .4]];
const RING = new Path2D(), WEB = new Path2D(), KHATAM = [];
{
  const P = (p, a, r, m) => p[m ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r), n = 44;
  for (let i = 0; i < n; i++) KEY.forEach(([a, b], k) => P(RING, (i + a) * TAU / n, lerp(1.075, .985, b), !k));
  for (const r of [1.11, .95]) { RING.moveTo(r, 0); RING.arc(0, 0, r, 0, TAU); }
  for (const [c, k] of [[16, 6], [8, 3]]) for (let i = 0; i < c; i++) { P(WEB, i * TAU / c, .95, true); P(WEB, (i + k) * TAU / c, .95); }
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = i % 2 ? .765 : 1; KHATAM.push([Math.sin(a) * q, -Math.cos(a) * q]); }
}
const khatam = (c, x, y, r, rot) => { const s = Math.sin(rot) * r, k = Math.cos(rot) * r; c.beginPath(); KHATAM.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * k - b * s, y + a * s + b * k)); c.closePath(); };

/* 34 threads, each ending in a spark */
const THREADS = Array.from({ length: 34 }, (_, i) => { const h = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); }; return { u: (i + .5) / 34, len: 1.45 + h(12.9) * .85, bend: h(78.2) - .5, k: .06 + h(37.7) * .055, ph: h(5.3) * TAU }; });

/* f: figure (see POSES in main.js). t: clock. grow: 0..1 opening. bare: outline only */
function drawStar(c, X, Y, U, f, col, ground, o) {
  const { t, grow, turn, kick, mx, my, bare, needle } = o, [light, dark, warm, cool, line] = col, px = o.px;
  const g = (at, dur = .5) => clamp((grow - at) / dur), grout = css(ground);
  const pen = (w, a = 1, k = line) => { c.lineWidth = w; c.strokeStyle = css(k, a); };
  const shift = d => [X + mx * U * d, Y + my * U * d];
  c.lineJoin = 'round'; c.lineCap = 'round';

  /* girih lines and the Greek key ring */
  { const [x, y] = shift(-.05), R = U * f.ring, a = g(.25, .6);
    if (a > 0) {
      c.save(); c.translate(x, y); c.scale(R, R);
      if (f.web > .01) { c.save(); c.rotate(turn * .35 + t * .02); pen(1.1 * px / R, f.web * a * (bare ? 1 : .8)); c.stroke(WEB); c.restore(); }
      c.rotate(-turn * .6 - t * .045 - (1 - a) * 1.2); c.scale(lerp(.7, 1, a), lerp(.7, 1, a)); pen((bare ? 1 : 1.7) * px / R, a * f.key); c.stroke(RING); c.restore();
      /* sparks that travel on the ring */
      if (!bare) for (let i = 0; i < 3; i++) { const q = i * TAU / 3 + t * .22 + turn; spark(x + Math.cos(q) * R * 1.11, y + Math.sin(q) * R * 1.11, U * .085 * a * f.key, t + i, .9); }
    } }

  /* threads */
  { const [x, y] = shift(.05);
    THREADS.forEach((h, i) => {
      const a = back(g(.2 + h.u * .25, .55)); if (a <= 0 || f.thread < .02) return;
      const full = (h.u - .75) * TAU + turn * .5, fan = Math.PI * lerp(-1.06, .06, h.u), ang = lerp(full, fan, f.fan) + Math.sin(t * .5 + h.ph) * .035, L = U * h.len * f.thread * a * (1 + kick * .12);
      const ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L * lerp(1, .8, f.fan) + f.fan * U * (.34 + .05 * Math.sin(t * .8 + h.ph)) * a;
      const bx = x + Math.cos(ang + h.bend * .5) * L * .62, by = y + Math.sin(ang + h.bend * .5) * L * .62 - f.fan * U * .3 * a;
      pen((bare ? 1 : 1.3) * px, .85); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(bx, by, ex, ey); c.stroke();
      spark(ex, ey, U * h.k * 1.25 * a * lerp(.7, 1, f.thread), t * .6 + h.ph, 1);
    }); }

  /* a small four-point star, half light and half warm */
  function spark(x, y, r, spin, al) {
    if (r < .4) return; const q = bare ? 0 : Math.sin(spin) * .25, k = r * .24;
    for (let i = 0; i < 4; i++) {
      const a = q + i * TAU / 4, s = Math.sin(a), d = Math.cos(a), tx = x + s * r, ty = y - d * r, w = Math.SQRT1_2 * k;
      for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.lineTo(x + (m * d + s) * w, y + (m * s - d) * w); c.closePath(); if (bare) { pen(.8 * px, .9); c.stroke(); } else { c.fillStyle = css(m < 0 ? light : warm, al); c.fill(); } }
    }
  }

  /* one ring of rays: every ray is two flat facets meeting on a ridge */
  function rays(n, len, w, r0, rot, A, B, depth, at, reach) {
    const [x, y] = shift(depth);
    for (let i = 0; i < n; i++) {
      const gi = back(g(at + (i / n) * .22, .5)); if (gi <= 0) continue;
      const a = rot + i * TAU / n, s = Math.sin(a), d = Math.cos(a);
      let L = len * (1 + .035 * Math.sin(t * 1.5 + i * 2.4) * f.breath + kick * .16) * gi; if (reach) L *= reach(s, d);
      /* the ridge leans with the light, so flat tiles seem to fold */
      const lean = .3 * Math.sin(a - o.sun), tx = x + s * L * U, ty = y - d * L * U;
      for (const m of [-1, 1]) {
        const k = w * (1 + m * lean) * U * Math.min(1, gi);
        c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.lineTo(x + s * r0 * U + m * d * k, y - d * r0 * U + m * s * k); c.closePath();
        if (bare) { pen(1.1 * px, .95); c.stroke(); }
        else { c.fillStyle = css(reach && d < -.99 ? (m < 0 ? cool : dark) : m < 0 ? A : B); c.fill(); c.lineWidth = 1.2 * px; c.strokeStyle = grout; c.stroke(); }
      }
    }
  }
  /* the vertical rays stretch: one becomes the stem */
  const pole = (s, d) => lerp(1, d < 0 ? f.stem : f.up, smooth(.985, 1, Math.abs(d)));
  const open = f.open, sway = Math.sin(t * .35) * .05 * f.breath;
  rays(16, lerp(.62, .82, open), .1, .4, turn * -1.4 + TAU / 32 + sway * 2, cool, light, .02, .22);
  rays(8, lerp(.8, .92, open), .15, .38, turn * 1.2 + TAU / 16 - sway, dark, warm, .04, .12);
  rays(8, 1, .155, .3, f.free * turn, light, dark, .065, 0, pole);
  rays(8, lerp(.42, .56, open), .1, .24, turn * -2 + TAU / 16 + sway, warm, cool, .085, .3);

  /* compass needle for the contact scene */
  if (f.needle > .01 && !bare) { const [x, y] = shift(.1), s = Math.sin(needle), d = Math.cos(needle), L = U * 1.32 * f.needle, w = U * .085; for (const e of [-1, 1]) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x, y); const q = e < 0 ? .62 : 1; c.lineTo(x + e * s * L * q, y - e * d * L * q); c.lineTo(x + m * d * w, y + m * s * w); c.closePath(); c.fillStyle = css(e > 0 ? (m < 0 ? warm : mix(warm, dark, .35)) : (m < 0 ? light : mix(light, line, .3))); c.fill(); c.lineWidth = 1.4 * px; c.strokeStyle = grout; c.stroke(); } }

  /* hub */
  { const [x, y] = shift(.1), q = back(g(.35, .4)); if (q > 0) for (const [r, k, z] of [[.2, dark, 1], [.135, warm, -1], [.075, light, 1.6]]) { khatam(c, x, y, r * U * q * (1 + kick * .25), turn * z + t * .12 * z * f.breath); if (bare) { pen(1.1 * px); c.stroke(); } else { c.fillStyle = css(k); c.fill(); } } }

  /* the outline view also shows how the figure is constructed */
  if (bare) { pen(.8 * px, .45); for (const r of [.3, .62, 1]) { c.beginPath(); c.arc(X, Y, r * U, 0, TAU); c.stroke(); } c.setLineDash([3 * px, 6 * px]); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 16; c.moveTo(X - Math.cos(a) * U * 1.5, Y - Math.sin(a) * U * 1.5); c.lineTo(X + Math.cos(a) * U * 1.5, Y + Math.sin(a) * U * 1.5); } c.stroke(); c.setLineDash([]); }
}

/* The ground, and the next ground opening through an eight-pointed star with two leading bands */
function drawGround(c, W, H, i, j, t, x, y) {
  const wash = n => { const g = c.createRadialGradient(x, y, 0, x, y, Math.hypot(W, H) * .72), [a, b, d] = GROUND[n]; g.addColorStop(0, css(a)); g.addColorStop(.42, css(b)); g.addColorStop(1, css(d)); return g; };
  c.fillStyle = wash(i); c.fillRect(0, 0, W, H);
  if (t <= 0) return;
  const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) / .7, T = TILES[j];
  [[0, css(T[i === 4 || j === 4 ? 3 : 2])], [.07, css(T[1])], [.13, null]].forEach(([lag, k]) => { const q = clamp((t - lag * .8) / .56); if (q <= 0) return; khatam(c, x, y, far * q * q * (1.6 - .6 * q), t * 1.5 + lag * 2); c.fillStyle = k || wash(j); c.fill(); });
}

/* The full-screen menu. m: 0..1 opening. pick: 0..1 once a section is chosen.
   view: { a, b, t } the section colour in the window, wiping from a to b */
function drawMenu(c, W, H, m, pick, ix, iy, x, y, R, view, px) {
  c.clearRect(0, 0, W, H);
  const reach = (a, b) => Math.hypot(Math.max(a, W - a), Math.max(b, H - b)) / .7, far = reach(ix, iy);
  const red = c.createRadialGradient(x, y, 0, x, y, Math.hypot(W, H) * .8); MENU_RED.forEach((k, i) => red.addColorStop([0, .45, 1][i], css(k)));
  [[0, '#fbecd0'], [.07, '#17110f'], [.13, red]].forEach(([lag, k]) => { const q = clamp((m - lag * .8) / .72); if (q > 0) { khatam(c, ix, iy, far * q * q * (1.6 - .6 * q), (1 - m) * 1.8 + lag * 2); c.fillStyle = k; c.fill(); } });
  const w = back(clamp((m - .5) / .48)); if (w <= 0) return;
  const tint = n => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, css(GROUND[n][0])); g.addColorStop(1, css(GROUND[n][1])); return g; };
  const rot = (1 - w) * .8;
  if (!pick) {
    c.lineWidth = 1.4 * px; c.strokeStyle = '#1c120d'; khatam(c, x, y, R * w * 1.07, rot); c.stroke();
    khatam(c, x, y, R * w, rot); c.fillStyle = tint(view.t < 1 ? view.a : view.b); c.fill();
    if (view.t < 1) { c.save(); c.clip(); const q = view.t * view.t * (3 - 2 * view.t); khatam(c, x, y, R * 1.35 * q, q * .8); c.fillStyle = tint(view.b); c.fill(); c.restore(); }
    return;
  }
  /* chosen: the window grows until the section fills the screen */
  const out = reach(x, y), size = lag => lerp(R, out, clamp((pick - lag) / .62) ** 2.2);
  khatam(c, x, y, size(0) * 1.02, pick * .9); c.fillStyle = '#fbecd0'; c.fill();
  khatam(c, x, y, size(.05), pick * .8); c.fillStyle = '#17110f'; c.fill();
  c.globalCompositeOperation = 'destination-out'; khatam(c, x, y, size(.1), pick * .7); c.fill(); c.globalCompositeOperation = 'source-over';
}
