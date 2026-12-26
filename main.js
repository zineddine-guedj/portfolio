{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); if (text != null) e.textContent = text; for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const lines = (list, tag = 'span') => list.map(t => el(tag, t));
const SCENES = ['Introduction', 'Projects', 'Languages and tools', 'Skill demo', 'Contact', 'Selected work'];
let active = -1, kick = 0, kv = 0, nudge = 0, finger = false;
const tap = (v = 1) => { kv += 5 * v; nudge += TAU / 16 * Math.sign(v); };

/* ---------- text ---------- */
const fill = {
  name: () => [ME.first + ' ' + ME.last],
  cornerLeft: () => lines([ME.first, 'Portfolio']),
  arabicName: () => [ME.arabic],
  bio: () => [ME.bio],
  facts: () => ME.facts.map(([k, v]) => { const s = el('div'); s.append(el('dt', k), el('dd', v)); return s; }),
  projects: () => PROJECTS.map(k => { const s = el('div'); s.append(el('b', k)); return s; })
};
$$('[data-t]').forEach(n => n.replaceChildren(...fill[n.dataset.t]()));

/* The title. The big G starts on top of the small one, so both initials can open out around the star. */
{
  const w = el('span', null, { class: 'w', 'aria-hidden': 'true' }), sup = el('span', null, { class: 'sup' });
  sup.append(...[...ME.last].map(c => el('span', c)));
  w.append(...[...ME.first].map(c => el('span', c, { class: 'ch' })), sup, el('span', ME.last[0], { class: 'ini' }));
  $('#hero').append(w); $('#hero').setAttribute('aria-label', ME.first + ' ' + ME.last);
}

/* ---------- projects ---------- */
const STAR = 'M-7-7H7V7H-7ZM0-9.9L9.9 0L0 9.9L-9.9 0Z', NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
/* a project's picture, or a tile pattern with its number until there is one */
function picture(box, p, i, tallBox) {
  if (p.image) { box.append(el('img', null, { src: p.image, alt: box.ariaHidden ? '' : p.name, loading: 'lazy' })); return box; }
  const [cols, rows] = tallBox ? [6, 9] : [9, 5]; let d = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) d += `<path d="${STAR}" transform="translate(${x * 19.8} ${y * 19.8})"/>`;
  box.innerHTML = `<svg viewBox="4 2 ${cols * 19.8 - 24} ${rows * 19.8 - 24}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg>`;
  box.append(el('i', NUM(i + 1), { lang: 'ar', 'aria-hidden': 'true' })); return box;
}
const holder = (p, cls) => p.link ? el('a', null, { href: p.link, target: '_blank', rel: 'noopener', class: cls }) : el('div', null, { class: cls });
const shelf = $('#projects'); shelf.style.setProperty('--n', Math.min(3, MY_PROJECTS.length) || 1);
shelf.append(...MY_PROJECTS.slice(0, 3).map((p, i) => {
  const card = holder(p, 'project'), t = el('span', null, { class: 'txt' }); t.append(el('b', p.name)); if (p.kind) t.append(el('small', p.kind)); t.append(p.about); card.append(picture(el('span', null, { class: 'pic' }), p, i), t);
  card.addEventListener('pointerenter', () => tap(i - 1 || 1));
  return card;
}));

/* ---------- all projects ---------- */
const PANES = ['#a33a1d', '#12655f', '#1f4590', '#b57414'], archBox = $('#arch'), list = $('#list'); let shown = -1;
$('.rows').append(...MY_PROJECTS.map((p, i) => {
  const li = el('li'), row = holder(p, 'row6'), by = el('span', p.tools || '', { class: 'by' }); if (p.year) by.append(el('em', p.year));
  const pic = picture(el('span', null, { class: 'pic' }), p, i); pic.style.background = PANES[i % 4];
  row.insertAdjacentHTML('beforeend', '<svg class="mk" viewBox="-12 -12 24 24" aria-hidden="true"><use href="#star"/></svg>'); row.append(pic, el('b', p.name), el('span', p.about, { class: 'on6' }), by);
  li.append(row); row.addEventListener('pointerenter', () => peek(i)); row.addEventListener('focus', () => peek(i)); return li;
}));
const rows6 = $$('.row6');
/* the arch shows the row you point at; each new picture opens through a star */
function peek(i) {
  if (i === shown || !MY_PROJECTS[i]) return; shown = i; rows6.forEach((x, n) => x.classList.toggle('on', n === i));
  const pane = picture(el('div', null, { class: 'pane', 'aria-hidden': 'true' }), MY_PROJECTS[i], i, true); pane.style.background = PANES[i % 4]; archBox.append(pane);
  const old = [...archBox.children].slice(0, -1), cut = (r, a) => `polygon(${KHATAM.map(([x, y]) => `${(50 + (x * Math.cos(a) - y * Math.sin(a)) * r).toFixed(1)}% ${(50 + (x * Math.sin(a) + y * Math.cos(a)) * r * .75).toFixed(1)}%`).join()})`;
  if (still.matches || !old.length || !pane.animate) return old.forEach(n => n.remove());
  pane.animate({ clipPath: [cut(0, -1), cut(125, 0)] }, { duration: 750, easing: 'cubic-bezier(.3,.8,.3,1)' }).onfinish = () => old.forEach(n => n.remove()); tap(i % 2 ? .7 : -.7);
}

/* ---------- languages and tools: each one says the name in its own words ---------- */
const all = Object.values(SKILLS).flat(); let said = -1, hold = false;
for (const k in SKILLS) $('.skills.' + k).append(...SKILLS[k].map(s => { const b = el('button', s[0], { type: 'button', 'aria-label': `${s[0]} ${s[2]}` }); b.dataset.n = all.indexOf(s); return b; }));
function say(n) {
  if (n === said) return; said = n; const [name, code, what] = all[n], box = $('#say');
  $('b', box).textContent = name; $('code', box).textContent = code; $('span', box).textContent = what;
  $$('.skills button').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
  if (active === 2) tap(.8);
}
for (const box of $$('.skills')) {
  const go = e => { const b = e.target.closest('button'); if (b) { hold = true; say(+b.dataset.n); } };
  box.addEventListener('pointerover', go); box.addEventListener('focusin', go); box.addEventListener('click', go); box.addEventListener('pointerleave', () => (hold = false));
}
say(0); setInterval(() => { if (active === 2 && !open && !hold && !still.matches && !document.hidden) say((said + 1) % all.length); }, 1700);

/* ---------- contact: the star becomes a compass that points at the line you choose ---------- */
let aim = 0, aimed = false;
{
  const C = CONTACT, rows = [
    ['Email', C.email, 'mailto:' + C.email, C.email], ['WhatsApp', C.whatsapp, 'https://wa.me/' + C.whatsapp, '+' + C.whatsapp],
    ['Instagram', C.instagram, 'https://instagram.com/' + C.instagram, 'Message me on Insta'], ['GitHub', C.github, 'https://github.com/' + C.github, C.github]].filter(r => r[1]);
  $('#contact').append(...rows.map(([n, , href, text], i) => {
    const li = el('li'), a = el('a', n, { href, target: '_blank', rel: 'noopener' });
    li.append(a, el('small', text));
    li.addEventListener('pointerenter', () => { aim = i; aimed = true; tap(.5); }); li.addEventListener('pointerleave', () => (aimed = false)); li.addEventListener('focusin', () => { aim = i; });
    return li;
  }));
  setInterval(() => { if (rows.length && active === 4 && !open && !aimed && !still.matches && !document.hidden) { aim = (aim + 1) % rows.length; kv += 1.5; } }, 2200);
  /* the footer repeats email and GitHub; an empty one keeps its place but is hidden */
  const mail = $('#foot-email'), git = $('#foot-github');
  mail.textContent = C.email; mail.href = 'mailto:' + C.email; mail.hidden = !C.email;
  git.textContent = 'GitHub@' + C.github; git.href = 'https://github.com/' + C.github; git.hidden = !C.github;
}

/* ---------- skill demo: structure, style, motion ---------- */
let layer = 2, build = 1, timers = [];
function show(n, byHand) {
  if (byHand) timers.forEach(clearTimeout); layer = n; if (still.matches) build = n ? 1 : 0;
  if (n === 2) kv += 6;
  $$('#layers button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); if (byHand && still.matches) frame(true);
}
$('#layers').append(...LAYERS.map(([w, t], i) => { const b = el('button', null, { type: 'button' }); b.append(el('span', w), el('small', t)); b.onclick = () => show(i, true); return b; }));
function enter(n) {
  timers.forEach(clearTimeout); timers = [];
  if (n !== 3) { layer = 2; if (still.matches) build = 1; return; }
  if (still.matches) return show(2);
  show(0); timers = [setTimeout(() => show(1), 2600), setTimeout(() => show(2), 5400)];
}

/* ---------- the star's figure in each scene ----------
   x, y in half screens; s = ray length in screen heights; the rest shape the figure (star.js) */
const F = { up: 1, stem: 1, ring: 1.5, key: 1, web: .1, thread: 1, fan: 0, open: 0, free: 0, needle: 0, breath: 1 };
const WIDE = [
  { x: 0, y: .33, s: .215, up: 1.34, stem: 3.4, ring: 1.24, web: .16, key: .7, fan: 1 },
  { x: 0, y: .3, s: .19, ring: 1.55, web: .8, thread: .56, open: 1, free: 1 },
  { x: 0, y: .6, s: .088, up: 1.3, stem: 2.2, ring: 1.42, web: 0, thread: .78, fan: .8 },
  { x: .38, y: .14, s: .245, up: 1.34, stem: 2.2, ring: 1.4, web: .2, thread: .95, fan: .85, open: .4 },
  { x: .54, y: 0, s: .33, ring: 1.34, web: .3, thread: .72, open: .6, free: 1, needle: 1 },
  { x: 0, y: .9, s: .27, stem: 3.05, ring: 1.45, web: .25, thread: .8, open: .5 },
  { x: .62, y: .56, s: .098, ring: 1.4, web: .15, thread: .85, fan: .5, open: .3 }].map(p => ({ ...F, ...p }));
const TALL = [
  { y: .4, s: .14, stem: 3.1, ring: 1.24 }, { y: .5, s: .088, ring: 1.26, thread: .5 }, { y: .8, s: .046 },
  { x: 0, y: -.16, s: .13, stem: 1.9 }, { x: .2, y: -.42, s: .165 }, { y: .98, s: .15, stem: 2.6 }, { x: 0, y: .62, s: .07 }].map((p, i) => ({ ...WIDE[i], ...p }));

/* ---------- layout, measured once per resize ---------- */
const cv = $('#scene'), c = cv.getContext('2d'), stage = $('#stage'), hero = $('#hero'), word = hero.firstChild, secs = $$('.s');
const ch = $$('.ch', word), sup = $('.sup', word), ini = $('.ini', word), small = [...sup.children], ends = $$('.tl,.tr,.bl,.br');
const items = [[], '.project,.more', '.skills button,.midname,.say', '.layers button,.note', '.talk,.contact li', '.work>*,.art>*,footer>*', '.back,.listhead,.rows li,.arch'].map((q, i) => i ? $$(q, secs[i]) : []);
items.flat().forEach(n => n.classList.add('item'));
let W = 0, H = 0, D = 1, tall = false, span = 1, M = {}, marks = [];
function size() {
  W = innerWidth; H = innerHeight; tall = W / H < .9; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
  hero.style.fontSize = '100px'; const px = Math.min(100 * Math.min(W * (tall ? .86 : .7), H * 1.12) / word.offsetWidth, H * .3); hero.style.fontSize = px + 'px';
  span = Math.max(1, $('#track').offsetHeight - H);
  M = { w: word.offsetWidth, k: .42, x: sup.offsetLeft + small[0].offsetLeft, y: sup.offsetTop + sup.offsetHeight * .5 - ini.offsetHeight * .5, i: ini.offsetWidth };
  marks = $$('#contact li').map(li => { const a = li.firstChild; return [$('#contact').offsetLeft + li.offsetLeft + a.offsetWidth, $('#contact').offsetTop + li.offsetTop + a.offsetHeight / 2 - (tall ? 0 : $('#contact').offsetHeight * .46)]; });
  mc.width = cv.width; mc.height = cv.height;
  if (finger && active >= 0) scrollTo({ top: (away ? 1 : jump ? jump.b : active) / 5 * span, behavior: 'instant' });
  frame(true);
}
/* only touch the page when a value really changes */
const put = (n, o, tf) => { const k = o.toFixed(3) + tf; if (n._k !== k) { n._k = k; n.style.opacity = o.toFixed(3); n.style.transform = tf; } };

/* ---------- menu ---------- */
const menu = $('#menu'), burger = $('#burger'), mc = $('canvas', menu), mx2 = mc.getContext('2d'); let jump = null;
let open = false, m = 0, pick = null, view = { a: 0, b: 0, t: 1 }, figure = null, arrive = -1e9;
$('.list', menu).append(...MENU.map((n, i) => {
  const b = el('button', null, { type: 'button' }); b.innerHTML = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><use href="#star"/></svg>'; b.append(el('span', n));
  b.onclick = () => choose(i); b.addEventListener('pointerenter', () => look(i)); b.addEventListener('focus', () => look(i)); return b;
}));
const links = $$('.list button', menu);
/* pointing at a word shows that section's colour in the window */
function look(n) {
  if (pick) return; links.forEach((b, i) => b.classList.toggle('on', i === n));
  if (n !== view.b) { view = { a: view.t > .5 ? view.b : view.a, b: n, t: still.matches ? 1 : 0 }; if (open) tap(n % 2 ? 1 : -1); if (still.matches) frame(true); }
}
function fold(on, back) {
  if (pick || jump || on === open) return; open = on;
  if (on) { timers.forEach(clearTimeout); layer = 2; const at = away ? 1 : active; view = { a: at, b: at, t: 1 }; look(at); stage.dataset.menu = ''; }
  else { arrive = performance.now() + 100; delete stage.dataset.menu; if (active === 3) enter(3); if (back) burger.focus(); }
  shell(); if (on) { menu._v = true; menu.style.visibility = 'visible'; } if (on) links[away ? 1 : active].focus({ preventScroll: true, focusVisible: false });
  if (still.matches) frame(true);
}
function shell() { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu'); links.forEach((b, i) => b.setAttribute('aria-current', i === active)); $('#ticks').inert = open; }
function choose(n) {
  if (pick || !open) return; look(n); open = false; view = { a: n, b: n, t: 1 }; const calm = still.matches; if (away) { away = false; note('section-' + n); }
  if (!calm) pick = { n, t: 0 }; else delete stage.dataset.menu;
  scrollTo({ top: n / 5 * span, behavior: 'instant' }); cur = n; arrive = performance.now() + 560; if (!n) t0 = performance.now() + 420; if (active === n) enter(n);
  shell(); burger.focus({ preventScroll: true, focusVisible: false }); if (calm) frame(true);
}
burger.onclick = () => { if (jump) jump.menu = true; else fold(!open); };
for (const n of ['wheel', 'touchmove']) menu.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('keydown', e => {
  if (!open) return; const i = links.indexOf(document.activeElement), k = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') { e.preventDefault(); fold(false, true); } else if (k) { e.preventDefault(); links[(i + k + 6) % 6].focus(); } else if (e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'Home' || e.key === 'End') e.preventDefault();
  else if (e.key === 'Tab') { const end = e.shiftKey ? burger : links[5], first = e.shiftKey ? links[5] : burger; if (document.activeElement === end) { e.preventDefault(); first.focus(); } }
});
/* the all-projects page is a seventh scene, reached only by its link */
let away = false;
const note = h => { try { history.replaceState(null, '', '#' + h); } catch (e) { /* the page still works without the address */ } };
function openList(first) {
  if (away || open || pick || jump) return; away = true; list.scrollTop = 0; peek(0); arrive = -1e9;
  if (!first && !still.matches) { jump = { a: active, b: 6, t: 0, time: 1.5 }; tap(); }
  if (first !== true) { frame(true); setTimeout(() => { if (away) $('.listhead').focus({ preventScroll: true }); }, still.matches ? 0 : 1200); }
}
function closeList() {
  if (!away || open || pick || jump) return; away = false; note('section-projects'); scrollTo({ top: span / 5, behavior: 'instant' }); cur = 1;
  if (!still.matches) { jump = { a: 6, b: 1, t: 0, time: 1.5 }; tap(-1); } frame(true); setTimeout(() => $('#more').focus({ preventScroll: true, focusVisible: false }), still.matches ? 0 : 1200);
}
$('#more').addEventListener('click', e => { e.preventDefault(); if (away || open || pick || jump) return; try { history.pushState(null, '', '#all-projects'); } catch (x) { /* as above */ } openList(); });
$('#back').onclick = closeList;
for (const n of ['popstate', 'hashchange']) addEventListener(n, () => { if (location.hash === '#all-projects') openList(); else if (away) closeList(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && away && !open && !e.defaultPrevented) closeList(); });

function go(n) {
  if (open || pick || away) return; if (jump) { jump.next = n; return; }
  const top = n / 5 * span, far = Math.abs(n - active) > 1, timed = far || finger;
  if (timed && n !== active && !still.matches) { jump = { a: active, b: n, t: 0, time: far ? 1.5 : 1.2 }; tap(finger && n < active ? -1 : 1); }
  scrollTo({ top, behavior: still.matches || timed ? 'instant' : 'smooth' });
}

/* ---------- every frame ---------- */
let cur = -1, last = 0, sim = 0, grow = 0, pace = 1, mx = 0, my = 0, tx = 0, ty = 0, spin = 0, sv = 0, drag = null, turned = 0, needle = 0, t0 = 0;
const expo = v => v >= 1 ? 1 : 1 - 2 ** (-10 * v);
function frame(now) {
  if (!W) return;
  const calm = still.matches, clock = performance.now(), dt = Math.min(.05, (clock - last) / 1000), ease = 1 - Math.exp(-dt * 7); last = clock; t0 = t0 || clock;
  const goal = clamp(scrollY / span) * 5; cur = calm ? Math.round(goal) : cur < 0 || now === true ? goal : cur + (goal - cur) * ease; if (Math.abs(goal - cur) < .0004) cur = goal;
  /* scrolling moves between neighbours; the menu can open any section directly */
  let i = Math.min(4, Math.floor(cur)), k = i + 1, t = smooth(.2, .8, cur - i), eh = i + t;
  if (jump) {
    jump.t = Math.min(1, jump.t + dt / jump.time); t = smooth(0, 1, jump.t); i = jump.a; k = jump.b; cur = k;
    eh = i === 0 ? t : k === 0 ? 1 - t : i === 1 ? 1 + t : k === 1 ? 2 - t : 3;
    if (jump.t >= 1) { const { next, menu } = jump; jump = null; if (menu) setTimeout(() => fold(true)); else if (next != null) setTimeout(() => go(next)); }
  }
  if (away && !jump) { i = 1; k = 6; t = 1; eh = 3; }
  const leap = Math.abs(k - i) > 1, veil = leap && (i === 0 || k === 0) ? 1 - smooth(.3, .75, eh) : 1, e = lerp(i, k, t), age = calm ? 9 : (clock - t0) / 1000;

  /* scenes: items arrive one after another, and leave together */
  secs.forEach((s, n) => {
    const d = n ? (n === i ? t : n === k ? t - 1 : 9) : eh, a = Math.abs(d), on = a < .5 && !open, seen = n ? a < .47 : d < 1.6;
    if (s._v !== seen) { s._v = seen; s.style.visibility = seen ? 'visible' : 'hidden'; }
    if (s._on !== on) { s._on = on; s.inert = !on; s.toggleAttribute('data-on', on); }
    if (!n) { const o = 1 - smooth(.04, .26, d); ends.forEach((x, k) => { const q = expo(clamp((age - .9 - k * .1) / 1.1)); put(x, o * q, `translate3d(0,${((1 - q) * 24 - d * 40).toFixed(1)}px,0)`); }); return; }
    if (!seen) return; const N = items[n].length, v = clamp((.47 - a) / .33);
    items[n].forEach((x, k) => { const q = d < 0 ? clamp(v * 1.7 - .7 * k / Math.max(1, N - 1)) : v, z = q * q * (3 - 2 * q) * (calm ? 1 : expo(clamp((clock - arrive) / 1000 / .9 - k * .045))); put(x, z, `translate3d(0,${((1 - z) * (d <= 0 ? 54 : -38)).toFixed(1)}px,0)`); });
  });

  /* title: letters rise in, then the initials open out while the rest falls away */
  {
    const q = clamp(eh), out = veil * (1 - smooth(1.1, 1.42, eh)), up = -H * (tall ? .2 : .27) * q, reach = Math.min(W * (tall ? .44 : .42), H * .72);
    if (eh < 1.6) {
      ch.forEach((x, n) => { const r = expo(clamp((age - .35 - n * .055) / 1.1)), g = smooth(.02 + n * .02, .28 + n * .03, q);
        n ? put(x, r * (1 - g), `translate3d(0,${((1 - r) * M.w * .16 + g * H * .1).toFixed(1)}px,0) rotate(${((1 - r) * 9 + g * (n % 2 ? 14 : -14)).toFixed(2)}deg)`) : put(x, r * out, `translate3d(${((M.w / 2 - reach) * q).toFixed(1)}px,${(up + (1 - r) * M.w * .16).toFixed(1)}px,0)`); });
      const r = expo(clamp((age - .85) / 1.1)); small.forEach((x, n) => n && put(x, r * (1 - smooth(.02, .24, q)), `translate3d(0,${((1 - r) * 40 - q * 50).toFixed(1)}px,0)`));
      put(ini, r * out, `translate3d(${lerp(M.x, M.w / 2 + reach - M.i, q).toFixed(1)}px,${(lerp(M.y, up, q) + (1 - r) * 40).toFixed(1)}px,0) scale(${lerp(M.k, 1, q).toFixed(3)})`);
    }
  }
  const near = t < .5 ? i : k; if (near !== active) { active = near; stage.dataset.near = near; enter(near); $$('#ticks button').forEach((b, n) => b.setAttribute('aria-current', n === near)); }

  /* figure, colours and physics */
  const set = tall ? TALL : WIDE, A = set[i], B = set[k], f = {}; for (const z in A) f[z] = lerp(A[z], B[z], t);
  const col = TILES[i].map((v, z) => mix(v, TILES[k][z], t)), X = W / 2 * (1 + f.x), Y0 = H / 2 * (1 - f.y), U = f.s * H, slide = tall ? list.scrollTop * (k === 6 ? t : i === 6 ? 1 - t : 0) : 0;
  const Y = Y0 - slide, [px, py] = marks[aim] || [0, 0], want = Math.atan2(px - X, Y - py);
  if (!calm) {
    const aimB = layer ? 1 : 0; build = clamp(build + Math.sign(aimB - build) * dt / (aimB ? 1.7 : .7)); if (Math.abs(aimB - build) < .001) build = aimB;
    pace += ((active === 3 && layer < 2 ? 0 : 1) - pace) * ease; sim += dt * pace; grow = Math.max(grow, clamp((age - .1) / 1.9));
    kv += (-kick * 90 - kv * 9) * dt; kick += kv * dt; turned += (nudge - turned) * (1 - Math.exp(-dt * 5));
    if (!drag) { spin += sv * dt; sv += ((active === 3 && layer === 2 ? .5 : 0) - sv) * (1 - Math.exp(-dt * 1.6)); }
    needle += Math.atan2(Math.sin(want - needle), Math.cos(want - needle)) * (1 - Math.exp(-dt * 5)); tx += (mx - tx) * ease * .7; ty += (my - ty) * ease * .7;
  } else { sim = 1; grow = 1; needle = want; }
  c.setTransform(D, 0, 0, D, 0, 0); drawGround(c, W, H, i, k, t, X, Y);
  /* what lies under the star, so the joints between tiles match it */
  const under = mix(GROUND[i][1], GROUND[k][1], smooth(.1, .3, t));
  const o = { t: sim, grow, turn: spin + turned + e * TAU / 8, kick, mx: tx, my: ty, sun: -.7 + tx * .9 + Math.sin(sim * .4) * .5, px: tall ? .9 : 1.15, needle, bare: false };
  if ((active !== 3 || open) && build < 1) build = Math.min(1, build + dt * 2);
  if (calm) { m = open ? 1 : 0; view.t = 1; } else {
    m = open ? Math.min(1, m + dt / 1.15) : pick ? Math.min(1, m + dt / .25) : Math.max(0, m - dt / .85); view.t = Math.min(1, view.t + dt / .6);
    if (pick) { pick.t += dt / 1.15; if (pick.t > .5) delete stage.dataset.menu; if (pick.t >= 1) { pick = null; m = 0; } }
  }
  const up = m > 0; if (menu._v !== up) { menu._v = up; menu.style.visibility = up ? 'visible' : 'hidden'; }
  if (!up) { figure = null; paint(c, X, Y, U, f, col, under, o); }
  else {
    /* the same star leaves the page, rests in the menu, and lands in the chosen section */
    const P = tall ? { x: .34, y: -.6, s: .09 } : { x: .42, y: 0, s: .205 }, MX = W / 2 * (1 + P.x), MY = H / 2 * (1 - P.y), MU = P.s * H, n = view.b;
    const rest = { ...F, ring: 1.34, web: [.2, .8, .1, .3, .4, .25][n], open: [0, 1, .3, .5, .7, .4][n], thread: [.72, .56, .66, .6, .7, .62][n], free: 1 };
    figure = figure || { ...rest }; for (const z in rest) figure[z] += (rest[z] - figure[z]) * (calm ? 1 : ease * .8);
    const g = pick ? 1 - smooth(.04, .86, pick.t) : smooth(.06, .92, m), q = view.t, mixT = TILES[view.a].map((v, z) => mix(v, TILES[n][z], q)), ff = {}; for (const z in f) ff[z] = lerp(f[z], figure[z], g);
    mx2.setTransform(D, 0, 0, D, 0, 0); drawMenu(mx2, W, H, m, pick ? pick.t : 0, burger.offsetLeft + 31, burger.offsetTop + 28, MX, MY, MU * 1.98, view, o.px);
    paint(mx2, lerp(X, MX, g), lerp(Y, MY, g), lerp(U, MU, g), ff, col.map((v, z) => mix(v, mixT[z], g)), mix(under, mix(GROUND[view.a][1], GROUND[n][1], q), g), o);
    links.forEach((b, k) => { const z = pick ? 1 - smooth(0, .22, pick.t) : expo(clamp((m - .46 - k * .045) / .36)); put(b, z, `translate3d(0,${((1 - z) * (pick ? -30 : 70)).toFixed(1)}px,0)`); });
  }
  const mid = build > 0 && build < 1 && active === 3 && !up; put($('#scan'), mid ? 1 : 0, `translateY(${(build * H).toFixed(1)}px)`);
}

/* painted above the build line, bare outline below it */
function paint(k, X, Y, U, f, col, under, o) {
  if (build >= 1) return drawStar(k, X, Y, U, f, col, under, o);
  const y = build * H; for (const [bare, a, b] of [[false, 0, y], [true, y, H]]) { k.save(); k.beginPath(); k.rect(0, a, W, b - a); k.clip(); drawStar(k, X, Y, U, f, col, under, { ...o, bare }); k.restore(); }
}

/* ---------- input ---------- */
$('#ticks').append(...SCENES.map((n, i) => { const b = el('button', null, { type: 'button', 'aria-label': n }); b.onclick = () => go(i); return b; }));
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; }
  if (drag) { const v = (e.clientX - drag.x) * .009; spin += v; sv = lerp(sv, v / Math.max(.008, (e.timeStamp - drag.t) / 1000), .4); drag = { x: e.clientX, t: e.timeStamp }; if (still.matches) frame(true); }
}, { passive: true });
stage.addEventListener('pointerdown', e => { if (open || pick || e.target.closest('button,a')) return; if (active === 3) { drag = { x: e.clientX, t: e.timeStamp }; stage.classList.add('grab'); } else if (!still.matches) tap(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; sv = clamp(sv, -9, 9); stage.classList.remove('grab'); });
/* touch: one swipe moves one section, and the change then plays at its own pace. A sideways drag still spins the star. */
let swipe = null;
function step(d) {
  if (away) return;
  const n = (jump ? jump.b : active) + d;
  if (n < 0 || n > 5 || (jump && jump.t < .6)) return;
  drag = null; stage.classList.remove('grab'); go(n);
}
stage.addEventListener('touchstart', e => { finger = true; const p = e.touches[0]; swipe = e.touches.length > 1 || open || pick || away ? null : { x: p.clientX, y: p.clientY, axis: '', done: false }; }, { passive: true });
stage.addEventListener('touchmove', e => {
  if (!swipe) return; const p = e.touches[0], dx = p.clientX - swipe.x, dy = p.clientY - swipe.y;
  if (!swipe.axis && Math.hypot(dx, dy) > 8) swipe.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
  if (e.cancelable) e.preventDefault(); if (swipe.done) return;
  if (swipe.axis === 'y' && Math.abs(dy) > 32) { swipe.done = true; step(dy < 0 ? 1 : -1); }
}, { passive: false });
addEventListener('wheel', () => (finger = false), { passive: true });
let wide = 0; addEventListener('resize', () => { /* phones resize while the address bar hides: keep the layout steady */ if (innerWidth !== wide || Math.abs(innerHeight - H) > 120 || matchMedia('(hover:hover)').matches) { wide = innerWidth; size(); } });
if (location.hash === '#all-projects') openList(true);
size(); document.fonts?.ready.then(size);
if (still.matches) addEventListener('scroll', () => frame(true), { passive: true });
(function loop() { if (!document.hidden && !still.matches) frame(); requestAnimationFrame(loop); })();
}
