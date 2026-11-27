// The chalk note on the first visit to the intro: a line about Rory, written out in chalk on the dark page,
// then an arrow drawn to him. Shown once per visit; it sits wherever it clears the hero's text.
const LINES = ['Meet Rory,', "He'll follow you wherever", "you go, he's like that"];
const KEY = 'rory-met', NS = 'http://www.w3.org/2000/svg';
let met = false;
const metBefore = () => { if (met) return true; try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
const remember = () => { met = true; try { sessionStorage.setItem(KEY, '1'); } catch { /* private window: once per load */ } };

// chalk: the strokes wobble a little and the grain lets the dark show through in specks
const FILTER = `<defs><filter id="chalk" x="-5%" y="-20%" width="110%" height="140%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
  <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" result="d" />
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.75" result="grain" />
  <feComposite in="d" in2="grain" operator="in" />
</filter></defs>`;

export function createNote() {
  let note = null, arrow = null;

  function build() {
    note = document.createElement('p');
    note.className = 'chalk';
    note.setAttribute('aria-hidden', 'true');                 // Rory himself is decoration, so is his introduction
    note.innerHTML = LINES.map((l, i) => `<span class="chalk__line" style="--i:${i}">${l}</span>`).join('');
    arrow = document.createElementNS(NS, 'svg');
    arrow.setAttribute('class', 'chalk__arrow');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = `${FILTER}<path pathLength="1" filter="url(#chalk)" />`;
    document.body.append(note, arrow);
  }

  // b is Rory's grip in page coordinates; his figure hangs about 26 by 36 px below it
  function place(b) {
    if (!note) return;
    const R = { l: b.x - 13, r: b.x + 13, t: b.y - 2, b: b.y + 33 };
    const w = note.offsetWidth, h = note.offsetHeight;
    const lo = scrollX + 16, hi = scrollX + innerWidth - 16 - w, cx = (x) => Math.max(lo, Math.min(hi, x));
    const spots = [
      { x: cx(R.l - w - 52), y: R.b + 30, side: 'left' },       // below and to his left, in the open space beside the lead
      { x: cx(R.l - w - 40), y: R.b + 70, side: 'left' },       // the same, lower, clear of a long descender
      { x: cx(R.r + 40), y: R.b + 18, side: 'right' },          // below and to his right
      { x: cx(R.l - w * 0.35), y: R.t - h - 92, side: 'above' }, // above him, beside the first name (phones)
    ];
    const text = [...document.querySelectorAll('.title-card h1 .mask > span, .title-card p, .title-card__act > *')]
      .map((e) => e.getBoundingClientRect())
      .map((r) => ({ l: r.left + scrollX - 8, r: r.right + scrollX + 8, t: r.top + scrollY - 8, b: r.bottom + scrollY + 8 }));
    const overlap = (s) => text.reduce((sum, k) => sum
      + Math.max(0, Math.min(s.x + w, k.r) - Math.max(s.x, k.l)) * Math.max(0, Math.min(s.y + h, k.b) - Math.max(s.y, k.t)), 0);
    const s = spots.find((p) => !overlap(p)) || spots.reduce((a, p) => (overlap(p) < overlap(a) ? p : a));
    note.style.left = `${s.x}px`; note.style.top = `${s.y}px`;

    // a curved stroke from the note to just beside him, bowed away from the heading, with a two-stroke head
    const S = s.side === 'left' ? { x: s.x + w + 6, y: s.y + 8 } : s.side === 'right' ? { x: s.x - 6, y: s.y + 8 } : { x: s.x + w * 0.72, y: s.y + h + 8 };
    const E = s.side === 'left' ? { x: R.l - 7, y: R.t + 26 } : s.side === 'right' ? { x: R.r + 7, y: R.t + 26 } : { x: R.r + 6, y: R.t + 14 };
    const len = Math.hypot(E.x - S.x, E.y - S.y), bow = len * 0.32, mx = (S.x + E.x) / 2, my = (S.y + E.y) / 2;
    const C = s.side === 'left' ? { x: mx + bow * 0.5, y: my + bow * 0.3 }
      : s.side === 'right' ? { x: mx - bow * 0.5, y: my + bow * 0.3 }
      : { x: mx + bow, y: my - bow * 0.15 };
    const a = Math.atan2(E.y - C.y, E.x - C.x), head = 11, spread = 0.5;
    const H1 = { x: E.x - head * Math.cos(a - spread), y: E.y - head * Math.sin(a - spread) };
    const H2 = { x: E.x - head * Math.cos(a + spread), y: E.y - head * Math.sin(a + spread) };
    const pts = [S, C, E, H1, H2], pad = 16;
    const ox = Math.min(...pts.map((p) => p.x)) - pad, oy = Math.min(...pts.map((p) => p.y)) - pad;
    const ow = Math.max(...pts.map((p) => p.x)) - ox + pad, oh = Math.max(...pts.map((p) => p.y)) - oy + pad;
    const f = (p) => `${(p.x - ox).toFixed(1)} ${(p.y - oy).toFixed(1)}`;
    Object.assign(arrow.style, { left: `${ox}px`, top: `${oy}px`, width: `${ow}px`, height: `${oh}px` });
    arrow.setAttribute('viewBox', `0 0 ${ow.toFixed(1)} ${oh.toFixed(1)}`);
    arrow.querySelector('path').setAttribute('d', `M${f(S)} Q${f(C)} ${f(E)} M${f(H1)} L${f(E)} L${f(H2)}`);
  }

  return {
    // the first time Rory lands on the intro in this visit
    async show(b, live = () => true) {
      if (metBefore() || note) return;
      await document.fonts?.load('16px Schoolbell').catch(() => {});
      if (!live() || note) return;                           // he left the page while the chalk font loaded
      remember();
      build();
      place(b);
      note.classList.add('is-writing'); arrow.classList.add('is-writing');
    },
    place,
    hide() { note?.remove(); arrow?.remove(); note = arrow = null; },
  };
}
