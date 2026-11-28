// Prajit, in ink, leaning in from the bottom-right corner. His head turns toward the cursor and his curls trail it,
// his eyes follow, he blinks, shakes his head now and then, and every so often blows a breath through the dust. On the
// first visit he gives the camera a two-finger salute beside a chalk "That's me". When someone opens a picture or plays
// a film he reaches in and clicks it, then ducks out of frame so the work has the screen, and comes back when it closes.
// On a project's own page he stays down out of frame; he comes back up on the intro and the index.
// The drawing is media/portrait/prajit.svg, in layers: .p-head (.p-face, .p-feat, .p-hair), .p-body, .p-arm.
import { createNote } from './note.js';

const SRC = 'media/portrait/prajit.svg';
const PIVOT = '330 476';                        // the base of his neck, in the drawing's units: the head turns about it
const ELBOW = '-150 780';                       // below the frame: the forearm tips out about it as the arm drops
const SEAM = '214 720';                         // the saluting arm and its shoulder turn about the foot of the collar, where they join the body
const FACE = [300, 300], CHEEK = [196, 320], MOUTH = [262, 364];
const HOVER = '.row, .shot-btn, .film, .yt, .credit, .compare, .stages';
const TURN = { rot: 7, tx: 16, ty: 9, feat: 0.7 };   // at full turn: degrees, drawing units, and how much further the face moves
const WAVE = 3000;                              // ms: the arm rises to the brow, flicks the salute out, holds, drops
const HAND = `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M9 14 V4.2 a2 2 0 0 1 4 0 V12 M13 11.6 a2 2 0 0 1 4 0 v1.6 M17 12.6 a2 2 0 0 1 4 0 v6.4 c0 5.6-3.2 9-8.4 9 h-1 c-3 0-5-1.6-6.6-4.4 L2.6 18.2 a2 2 0 0 1 3.4-2.1 L9 19.6" /></svg>`;
const TIP = [11, 2.4];                          // the fingertip, in the hand's viewBox
const clamp = (v) => Math.max(-1, Math.min(1, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t * t;

export function createPortrait({ dust }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('div');
  box.className = 'portrait'; box.setAttribute('aria-hidden', 'true');
  const hand = document.createElement('div');
  hand.className = 'portrait__hand'; hand.innerHTML = `${HAND}<span class="portrait__ring"></span>`;
  document.body.append(box, hand);
  const note = createNote();

  let svg = null, head, hair, feat, arm, pupils = [], raf = 0, last = 0, waveAt = -1e9;
  let cursor = null, hoverEl = null, lock = null, ducked = false, away = false, pressing = false, wideT = 0, idleT = 0, idleN = 0;
  // springs: the head eases to its pose; the curls follow the head on a looser spring, so they overshoot and settle
  const spring = (k, c) => ({ x: 0, v: 0, k, c });
  const pose = { rot: spring(40, 12), tx: spring(40, 12), ty: spring(40, 12) };
  const curls = { rot: spring(60, 4.5), tx: spring(60, 4.5) };
  const step = (s, goal, dt) => { if (still) { s.x = goal; s.v = 0; return; } s.v += (goal - s.x) * s.k * dt; s.v *= Math.exp(-s.c * dt); s.x += s.v * dt; };

  const ready = fetch(SRC).then((r) => r.text()).then((t) => {
    box.innerHTML = t;
    svg = box.querySelector('svg');
    svg.classList.add('portrait__art');
    [head, hair, feat, arm] = ['.p-head', '.p-hair', '.p-feat', '.p-arm'].map((s) => svg.querySelector(s));
    pupils = [...svg.querySelectorAll('.portrait__pupil')].map((g) => {
      const c = g.querySelector('circle');
      return { g, x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), rx: +g.dataset.rx || 4, ry: +g.dataset.ry || 2, ox: 0, oy: 0 };
    });
    wake(); blink(); bored(); if (!still) breathe();
  }).catch(() => box.remove());

  const shown = () => svg && !ducked && !document.hidden && getComputedStyle(box).display !== 'none';
  const centre = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
  // a point in the drawing, on screen, through the layer's current transforms
  const screen = (el, [x, y]) => { const m = el.getScreenCTM(); return m ? new DOMPoint(x, y).matrixTransform(m) : { x: 0, y: 0 }; };

  function target(now) {
    if (lock && now < lock.until) return lock.el ? centre(lock.el) : lock;
    lock = null;
    if (hoverEl?.isConnected) return centre(hoverEl);
    return cursor || { x: innerWidth * 0.4, y: innerHeight * 0.45 };
  }

  function tick(now) {
    raf = 0;
    if (!shown()) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    // every read first (the eyes use last frame's head pose, a frame behind), then every write
    const t = target(now), f = screen(svg, FACE), eyes = pupils.map((p) => screen(feat, [p.x, p.y]));
    const w = (now - waveAt) / WAVE, facing = w >= 0 && w < 1;
    const nx = facing ? 0 : clamp((t.x - f.x) / (innerWidth * 0.45)), ny = facing ? 0 : clamp((t.y - f.y) / (innerHeight * 0.45));
    const sway = still ? 0 : Math.sin(now / 1300) * 0.6;           // a slow breathing sway, so he is never quite still
    step(pose.rot, nx * TURN.rot + sway, dt); step(pose.tx, nx * TURN.tx, dt); step(pose.ty, ny * TURN.ty, dt);
    step(curls.rot, pose.rot.x, dt); step(curls.tx, pose.tx.x, dt);
    const flick = still ? 0 : Math.sin(now / 820) * 0.35;           // the curls move a little on their own
    head.setAttribute('transform', `translate(${pose.tx.x.toFixed(2)} ${pose.ty.x.toFixed(2)}) rotate(${pose.rot.x.toFixed(2)} ${PIVOT})`);
    hair.setAttribute('transform', `translate(${(curls.tx.x - pose.tx.x).toFixed(2)} 0) rotate(${(curls.rot.x - pose.rot.x + flick).toFixed(2)} ${PIVOT})`);
    feat.setAttribute('transform', `translate(${(pose.tx.x * TURN.feat).toFixed(2)} ${(pose.ty.x * TURN.feat).toFixed(2)})`);
    pupils.forEach((p, i) => {
      const dx = t.x - eyes[i].x, dy = t.y - eyes[i].y, d = Math.hypot(dx, dy) || 1, k = facing ? 0 : Math.min(1, d / 260);
      const a = still ? 1 : 1 - Math.exp(-14 * dt);
      p.ox += ((dx / d) * p.rx * k - p.ox) * a; p.oy += ((dy / d) * p.ry * k - p.oy) * a;
      p.g.setAttribute('transform', `translate(${p.ox.toFixed(2)} ${p.oy.toFixed(2)})`);
    });
    // the salute: up from below the frame to the brow, a beat, the two fingers flick out toward the camera, a beat, down
    if (facing) {
      const up = w < 0.18 ? easeOut(w / 0.18) : 1;
      const flick = w < 0.42 ? 0 : w < 0.56 ? easeOut((w - 0.42) / 0.14) : 1;
      const drop = w > 0.74 ? easeIn((w - 0.74) / 0.26) : 0;
      // in: the arm swings up from his side about the collar, so the shoulder stays where the body is;
      // out: it falls away under its own weight, the forearm tipping outward, down past the bottom of the frame
      arm.setAttribute('transform', `translate(0 ${(drop * 620).toFixed(1)}) rotate(${(-16 * drop).toFixed(2)} ${ELBOW}) rotate(${(-28 * (1 - up) - 4 * flick).toFixed(2)} ${SEAM})`);
      arm.style.opacity = Math.min(1, up * 1.6).toFixed(3);
    } else if (arm.hasAttribute('transform')) arm.removeAttribute('transform');
    // the loop runs while he is on screen and stops when he is ducked, hidden, or the tab is in the background
    if (!still || facing) wake();
  }
  function wake() { if (!raf && shown()) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function look(x, y, ms) { lock = { x, y, until: performance.now() + ms }; wake(); }
  function lookEl(el, ms) { lock = { el, until: performance.now() + ms }; wake(); }

  function blink() {
    if (still) return;
    setTimeout(() => {
      if (shown()) { box.classList.add('is-blinking'); setTimeout(() => box.classList.remove('is-blinking'), 140); }
      blink();
    }, 2800 + Math.random() * 3200);
  }
  function nod() {
    if (still) return;
    box.classList.remove('is-nodding'); void box.offsetWidth; box.classList.add('is-nodding');
    setTimeout(() => box.classList.remove('is-nodding'), 600);
  }
  // a quick shake of the head: three kicks to the spring, and the curls swing after it
  function shake() {
    if (still || !shown()) return;
    [0, 160, 320].forEach((ms, i) => setTimeout(() => { pose.rot.v += (i % 2 ? -1 : 1) * (75 - i * 20); }, ms));
  }
  // he turns toward the page and blows; on the intro and the index the breath carries through the dust
  function blow() {
    if (still || !shown() || box.classList.contains('is-blowing')) return;
    look(innerWidth * 0.2, innerHeight * 0.5, 1400);
    box.classList.add('is-blowing');
    setTimeout(() => { const m = screen(feat, MOUTH); dust?.gust(m.x - 20, m.y, -1, -0.1); }, 320);
    setTimeout(() => box.classList.remove('is-blowing'), 1300);
  }
  // now and then, at random, a breath through the dust; only where there is dust (the intro and the index)
  function breathe() {
    setTimeout(() => {
      if (!pressing && performance.now() > waveAt + WAVE && document.body.dataset.page !== 'reel') blow();
      breathe();
    }, 9000 + Math.random() * 14000);
  }
  // after a quiet spell, in turn: a head shake or a glance at the running time
  function bored() {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (shown() && performance.now() > waveAt + WAVE) {
        const tc = document.querySelector('.timecode');
        const acts = [shake, () => tc?.offsetParent && lookEl(tc, 1600)];
        acts[idleN++ % acts.length]();
      }
      bored();
    }, idleN ? 8000 : 6000);
  }

  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; cursor = { x: e.clientX, y: e.clientY }; wake(); idleN = 0; bored(); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    hoverEl = e.target.closest?.(HOVER) || null;
    if (e.target.closest?.('a[href^="mailto:"]')) nod();
  });
  document.documentElement.addEventListener('pointerleave', () => { cursor = null; hoverEl = null; });
  document.addEventListener('visibilitychange', wake);
  // a fast scroll makes his eyes go wide
  let sy = scrollY, st = performance.now();
  addEventListener('scroll', () => {
    const now = performance.now(), v = Math.abs(scrollY - sy) / Math.max(1, now - st); sy = scrollY; st = now;
    if (v > 3 && !still) { box.classList.add('is-wide'); clearTimeout(wideT); wideT = setTimeout(() => box.classList.remove('is-wide'), 450); }
    bored();
  }, { passive: true });

  function duck() { ducked = true; box.classList.add('is-ducked'); }
  function rise() {
    if (!ducked || away || document.fullscreenElement || document.querySelector('dialog[open]') || [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended)) return;
    ducked = false; box.classList.remove('is-ducked');
    setTimeout(() => { nod(); wake(); }, still ? 0 : 420);
  }
  document.addEventListener('close', rise, true);             // the viewer <dialog> closing; close does not bubble
  document.addEventListener('pause', rise, true);
  document.addEventListener('ended', rise, true);
  document.addEventListener('play', duck, true);
  document.addEventListener('fullscreenchange', () => (document.fullscreenElement ? duck() : rise()));

  return {
    look,
    // he reaches in and clicks el, then ducks; resolves once the click lands so the caller can open the work
    cue(el) {
      if (pressing) return new Promise(() => {});              // a second click mid-press is ignored, so nothing opens twice
      if (!shown()) return Promise.resolve();
      lookEl(el, 1200);
      if (still) { duck(); return Promise.resolve(); }
      const b = el.getBoundingClientRect(), w = 34, s = w / 24;
      Object.assign(hand.style, { left: `${b.left + b.width / 2 - TIP[0] * s}px`, top: `${b.top + b.height / 2 - TIP[1] * s}px`, width: `${w}px` });
      hand.classList.remove('is-pressing'); void hand.offsetWidth; hand.classList.add('is-pressing');
      pressing = true;
      return new Promise((done) => setTimeout(() => {
        pressing = false; done(); duck();
        setTimeout(() => hand.classList.remove('is-pressing'), 260);
      }, 340));
    },
    // the first visit to the intro: "That's me" in chalk with an arrow to his face, then he faces the camera and waves
    async introduce(live) {
      await ready;
      await new Promise((r) => setTimeout(r, still ? 0 : 700));   // let the title card settle first
      if (!live() || !shown()) return;
      const drawn = await note.show(screen(svg, CHEEK), live);
      if (drawn == null || still) return;
      setTimeout(() => { if (live() && shown()) { waveAt = performance.now(); wake(); } }, drawn);
    },
    // a new page: the note gone, eyes reset; on a project's page he goes down out of frame, elsewhere he is back up
    reset(project) {
      lock = null; hoverEl = null; note.hide();
      away = project;
      if (project) duck();
      else if (ducked) { ducked = false; box.classList.remove('is-ducked'); setTimeout(wake, still ? 0 : 420); }
      wake();
    },
  };
}
