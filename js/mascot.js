// A small mote with arms, hanging by one hand from the bottom of a letter in each page's main heading:
// the last "l" of Moudgal on the intro, the last "s" of disciplines on the index, the end of a word on a reel.
// Each page has its own entrance:
//   hop    (intro)  falls onto a nearby letter, swings up with the momentum, lets go, flips onto the last letter and waves
//   drop   (index)  falls from the top, catches the letter and panics until he settles
//   abseil          lowers himself on a thread from the top, twirling, then the thread reels away
//   leap            leaps in from the nearer edge of the screen, swoops up and grabs the letter
// Reels take leap, abseil, hop and drop in turn, in the order of the index, so neighbours never match. When nothing has moved for a while he waves.
// Under reduced motion he simply appears in place.
import { PROJECTS } from './data/projects.js';
import { createNote } from './note.js';

const W = 26, VB = 32, HAND = [16, 3];                       // rendered width, viewBox width, hand in viewBox units
const S = W / VB, H = Math.round(44 * S), IDLE_MS = 8000, CATCH_MS = 1900;
const MOODS = ['is-falling', 'is-caught', 'is-flying', 'is-landed', 'is-abseiling', 'is-waving', 'is-from-left'];
const REELS = ['leap', 'abseil', 'hop', 'drop'];
const FALL = 'cubic-bezier(0.55, 0, 1, 0.45)';
const fallMs = (d) => Math.min(900, 380 + Math.abs(d) * 0.6);

const SVG = `<svg viewBox="0 0 32 44" width="${W}" height="${H}" aria-hidden="true">
  <path class="mascot__thread" d="M16 3 V3" />
  <g class="mascot__swing">
    <path d="M16 3 L16 14" />
    <circle class="mascot__fill" cx="16" cy="22" r="8" />
    <circle class="mascot__dot mascot__eye" cx="13.6" cy="21" r="1.15" />
    <circle class="mascot__dot mascot__eye" cx="18.6" cy="21" r="1.15" />
    <path class="mascot__smile" d="M14.4 24.6 q1.7 1.3 3.4 0" />
    <ellipse class="mascot__oh" cx="16.1" cy="25.4" rx="1.3" ry="1.6" />
    <path class="mascot__leg mascot__leg--l" d="M13 29.5 L12.2 36" />
    <path class="mascot__leg mascot__leg--r" d="M19 29.5 L19.8 36" />
    <path class="mascot__arm" d="M23.4 20.5 L26.6 28" />
    <circle class="mascot__dot" cx="16" cy="3" r="1.7" />
  </g>
</svg>`;

export function createMascot() {
  const el = document.createElement('div');
  el.className = 'mascot'; el.innerHTML = SVG; el.hidden = true;
  el.style.transformOrigin = `${16 * S}px ${22 * S}px`;       // flips turn around his middle
  document.body.append(el);
  const swing = el.querySelector('.mascot__swing'), thread = el.querySelector('.mascot__thread');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = document.createElement('canvas').getContext('2d'), note = createNote();
  let target = null, ends = [], timer = 0, idle = 0, calm = 0, gen = 0, running = false, anims = [];

  // the letter's rightmost foot: draw the glyph once, read its lowest row of ink, take the last stroke there.
  // An "l" gives its stem, an "R" its leg, an "m" its right stem, a "g" its tail.
  const feet = new Map();
  function foot(ch, font, fs, m) {
    const key = `${ch}|${font}`;
    if (feet.has(key)) return feet.get(key);
    const ox = Math.ceil(m.actualBoundingBoxLeft) + 2, oy = Math.ceil(m.actualBoundingBoxAscent) + 2;
    const w = ox + Math.ceil(m.actualBoundingBoxRight) + 2, h = oy + Math.ceil(Math.max(0, m.actualBoundingBoxDescent)) + 2;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.font = font; g.fillText(ch, ox, oy);
    const px = g.getImageData(0, 0, w, h).data, ink = (x, y) => px[(y * w + x) * 4 + 3] > 128;
    let bottom = h - 1;
    while (bottom > 0 && ![...Array(w).keys()].some((x) => ink(x, bottom))) bottom--;
    const band = Math.max(2, Math.round(fs * 0.035)), spans = [];
    let run = -1;
    for (let x = 0; x <= w; x++) {
      let hit = false; for (let y = bottom; y > bottom - band && y >= 0 && x < w; y--) if (ink(x, y)) { hit = true; break; }
      if (hit && run < 0) run = x; else if (!hit && run >= 0) { if (x - run >= 2) spans.push([run, x]); run = -1; }
    }
    const [a, b] = spans.at(-1) || [ox, ox + 1];
    const f = { dx: (a + b) / 2 - ox, dy: bottom - oy };
    feet.set(key, f);
    return f;
  }

  // where the hand grips a letter: under its foot, in page coordinates
  function at(t) {
    if (!t || !t.node.isConnected) return null;
    const { node, i, ch } = t;
    const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1);
    const box = r.getBoundingClientRect();
    if (!box.width) return null;
    const cs = getComputedStyle(node.parentElement), fs = parseFloat(cs.fontSize);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    ctx.font = font;
    const m = ctx.measureText(ch), f = foot(ch, font, fs, m);
    const lift = cs.transform === 'none' ? 0 : new DOMMatrix(cs.transform).m42; // ignore the word's reveal, mid-rise
    const baseline = box.bottom - lift - m.fontBoundingBoxDescent;
    return { x: box.left + f.dx + scrollX, y: baseline + f.dy - 1.5 + scrollY }; // the hand overlaps the ink a touch, so it reads as holding on
  }
  const grip = () => at(target);
  const place = (p) => { el.style.left = `${p.x - HAND[0] * S}px`; el.style.top = `${p.y - HAND[1] * S}px`; };

  // the letter for this page: the end of the heading on the intro and the index, the end of a word on a reel
  const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  function pick(h1, key) {
    const words = [...h1.querySelectorAll('.mask > span')].map((s) => s.firstChild).filter((n) => n && n.nodeType === 3);
    ends = words.map((node) => {
      const m = /[A-Za-z0-9](?=[^A-Za-z0-9]*$)/.exec(node.data);
      return m && { node, i: m.index, ch: m[0] };
    }).filter(Boolean);
    if (!ends.length) return null;
    if (key === 'intro' || key === '#/work') return ends[ends.length - 1];
    return ends[hash(key) % ends.length];
  }
  // a letter a few back in the same word, or the end of the word before
  function near(t) {
    for (const back of [3, 4, 2]) {
      const i = t.i - back, ch = t.node.data[i];
      if (i >= 0 && /[A-Za-z0-9]/.test(ch)) return { node: t.node, i, ch };
    }
    const k = ends.indexOf(t);
    return k > 0 ? ends[k - 1] : null;
  }
  const entranceFor = (key) => {
    if (key === 'intro') return 'hop';
    const i = PROJECTS.findIndex((p) => key === `#/work/${p.slug}`);
    return i < 0 ? 'drop' : REELS[i % REELS.length];
  };

  // --- the sequencer: every entrance runs under one generation number; lift() or a resize bumps it and cancels
  const ok = (g) => g === gen;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function play(node, kf, opt) {
    const a = node.animate(kf, { fill: 'forwards', ...opt });
    anims.push(a);
    return a.finished.then(() => true, () => false);
  }
  function mood(...on) { el.classList.remove(...MOODS); void el.offsetWidth; if (on.length) el.classList.add(...on); }
  function clear() { anims.forEach((a) => a.cancel()); anims = []; }
  function stop() { gen++; clearTimeout(calm); clear(); el.classList.remove(...MOODS); running = false; }
  // hands the pose back to CSS: the scripted moves all end at rest, so cancelling them is seamless
  function settle(g, ...cls) {
    clear(); mood(...cls);
    clearTimeout(calm);
    if (cls.length) calm = setTimeout(() => { if (ok(g)) el.classList.remove(...cls); }, CATCH_MS);
  }
  const above = (y) => -(y - scrollY) - H - 40;               // offset from a page y to just above the screen

  const entrances = {
    async drop(b, g) {
      const from = above(b.y);
      mood('is-falling');
      if (!await play(el, [{ transform: `translate(0px, ${from}px)` }, { transform: 'translate(0px, 0px)' }],
        { duration: fallMs(from), easing: FALL })) return;
      settle(g, 'is-caught');
    },

    async hop(b, g, waveAfter) {
      const n = near(target), a = n && at(n);
      if (!a || Math.hypot(a.x - b.x, a.y - b.y) < 24) return entrances.drop(b, g);
      const dx = a.x - b.x, dy = a.y - b.y, from = above(a.y), dir = dx < 0 ? 1 : -1; // 1: the last letter is to the right
      mood('is-falling');
      if (!await play(el, [{ transform: `translate(${dx}px, ${dy + from}px)` }, { transform: `translate(${dx}px, ${dy}px)` }],
        { duration: fallMs(from), easing: FALL })) return;
      // caught on the nearby letter: the fall swings him back, then up and forward, and at the top he lets go
      mood('is-caught');
      if (!await play(swing, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${dir * 26}deg)`, offset: 0.4 }, { transform: `rotate(${-dir * 64}deg)` }],
        { duration: 950, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' })) return;
      mood('is-flying');
      const dist = Math.hypot(dx, dy), h = Math.min(130, Math.max(40, dist * 0.45)), kf = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        kf.push({ transform: `translate(${dx * (1 - t)}px, ${dy * (1 - t) - 4 * h * t * (1 - t)}px) rotate(${dir * 360 * t}deg)` });
      }
      const ms = Math.min(900, 520 + dist * 0.35);
      play(swing, [{ transform: `rotate(${-dir * 64}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms * 0.6, easing: 'ease-out' });
      if (!await play(el, kf, { duration: ms, easing: 'cubic-bezier(0.33, 0.1, 0.5, 1)' })) return;
      settle(g, 'is-landed', ...(dir > 0 ? ['is-from-left'] : []));
      if (!waveAfter) return;
      note.show(b, () => ok(g));                              // first landing on the intro: the chalk introduction
      await wait(650);
      if (!ok(g)) return;
      el.classList.add('is-waving');
      await wait(1500);
      if (ok(g)) el.classList.remove('is-waving');
    },

    async abseil(b, g) {
      const from = above(b.y), len = (60 - from) / S;          // the thread reaches past the top edge, in viewBox units
      thread.setAttribute('d', `M16 3 V${3 - len}`);
      mood('is-abseiling');
      if (!await play(el, [
        { transform: `translate(0px, ${from}px)`, easing: 'cubic-bezier(0.25, 0.1, 0.3, 1)' },
        { transform: 'translate(0px, 10px)', offset: 0.78, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
        { transform: 'translate(0px, -4px)', offset: 0.9, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
        { transform: 'translate(0px, 0px)' },
      ], { duration: 1700 })) return;
      // he has the letter now: the thread is reeled back up out of sight
      if (!await play(thread, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-len}px)` }],
        { duration: 650, delay: 120, easing: 'cubic-bezier(0.4, 0, 1, 1)' })) return;
      settle(g);
    },

    async leap(b, g) {
      const vx = b.x - scrollX, right = vx > innerWidth / 2;
      const x0 = right ? innerWidth - vx + 40 : -vx - 40, y0 = -90, cx = x0 * 0.4, cy = 150; // swoops under the letter, then up
      const kf = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * cx, y = u * u * y0 + 2 * u * t * cy;
        kf.push({ transform: `translate(${x}px, ${y}px) rotate(${(right ? -1 : 1) * 24 * u}deg)` });
      }
      mood('is-flying');
      if (!await play(el, kf, { duration: 1050, easing: 'cubic-bezier(0.3, 0, 0.35, 1)' })) return;
      settle(g, 'is-landed', ...(right ? [] : ['is-from-left']));
    },
  };

  const busy = () => running || el.classList.contains('is-caught') || el.classList.contains('is-landed');
  function wave() {
    clearTimeout(idle);
    idle = setTimeout(() => {
      const b = el.getBoundingClientRect();
      if (!busy() && !el.hidden && b.bottom > 0 && b.top < innerHeight) {
        el.classList.add('is-waving');
        setTimeout(() => el.classList.remove('is-waving'), 1500);
      }
      wave();
    }, IDLE_MS);
  }
  if (!still) for (const ev of ['scroll', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, wave, { passive: true });

  async function enter(key) {
    stop();
    const b = grip();
    if (!b) return;
    place(b);
    el.hidden = false;
    if (still) { if (key === 'intro') note.show(b); return; }
    const g = gen, how = entranceFor(key);
    el.dataset.entrance = how;
    running = true;
    await entrances[how](b, g, key === 'intro');
    if (ok(g)) running = false;
  }

  // a phone's address bar sliding away resizes only the height: the letters stay put, so the entrance plays on
  let wide = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === wide) return;
    wide = innerWidth;
    const p = grip(); if (!p) return;
    if (running) stop();
    place(p); note.place(p);
  });

  return {
    // called before a page swap: he lets go and leaves with the old page
    lift() {
      clearTimeout(timer); stop();
      el.hidden = true; note.hide();
    },
    // called after the new page mounts: wait for its heading to finish rising, then make his entrance
    land(h1, key) {
      clearTimeout(timer);
      target = h1 && pick(h1, key);
      if (!target) return;
      const words = h1.querySelectorAll('.mask').length;
      timer = setTimeout(() => { enter(key); wave(); }, still ? 0 : 900 + words * 40 + 120);
      const settleAt = () => { if (!running && !el.hidden) { const p = grip(); if (p) place(p); } };
      document.fonts?.ready.then(settleAt);
      target.node.parentElement.addEventListener('transitionend', settleAt, { once: true });
    },
  };
}
