// The chalk note on the first visit to the intro: "That's me" written out in chalk on the dark page, then an arrow
// drawn to Prajit's portrait in the corner. Shown once per visit, fixed beside him; it rubs out when the page scrolls.
const LINES = ["That's me"];
const KEY = 'portrait-met', NS = 'http://www.w3.org/2000/svg';
const WRITE = 620, START = 200, DRAW = 520;      // ms per line, before the first line, for the arrow (match site.css)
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
  let note = null, arrow = null, off = null;

  function build() {
    note = document.createElement('p');
    note.className = 'chalk';
    note.setAttribute('aria-hidden', 'true');                 // the portrait is decoration, so is its caption
    note.innerHTML = LINES.map((l, i) => `<span class="chalk__line" style="--i:${i}">${l}</span>`).join('');
    arrow = document.createElementNS(NS, 'svg');
    arrow.setAttribute('class', 'chalk__arrow');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.style.setProperty('--draw-at', `${START + LINES.length * WRITE}ms`);
    arrow.innerHTML = `${FILTER}<path pathLength="1" filter="url(#chalk)" />`;
    document.body.append(note, arrow);
  }

  // E is the point on his face the arrow ends at, in viewport coordinates; the note sits up and to his left
  function place(E) {
    const w = note.offsetWidth, h = note.offsetHeight, cx = (x) => Math.max(16, Math.min(innerWidth - 16 - w, x));
    const spots = [{ x: cx(E.x - w - 110), y: E.y - h - 70 }, { x: cx(E.x - w - 130), y: E.y - h - 130 }, { x: cx(E.x - w - 150), y: E.y - h * 0.5 }];
    const text = [...document.querySelectorAll('.title-card h1 .mask > span, .title-card p, .title-card__act > *')]
      .map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left - 8, r: r.right + 8, t: r.top - 8, b: r.bottom + 8 }));
    const overlap = (s) => text.reduce((sum, k) => sum
      + Math.max(0, Math.min(s.x + w, k.r) - Math.max(s.x, k.l)) * Math.max(0, Math.min(s.y + h, k.b) - Math.max(s.y, k.t)), 0);
    const s = spots.find((p) => !overlap(p)) || spots.reduce((a, p) => (overlap(p) < overlap(a) ? p : a));
    note.style.left = `${s.x}px`; note.style.top = `${s.y}px`;

    // a stroke from under the note's last letter, bowed downward, ending just short of his cheek, with a two-stroke head
    const S = { x: s.x + w * 0.8, y: s.y + h + 6 }, T = { x: E.x - 14, y: E.y };
    const len = Math.hypot(T.x - S.x, T.y - S.y), C = { x: (S.x + T.x) / 2 - len * 0.12, y: (S.y + T.y) / 2 + len * 0.3 };
    const a = Math.atan2(T.y - C.y, T.x - C.x), head = 11, spread = 0.5;
    const H1 = { x: T.x - head * Math.cos(a - spread), y: T.y - head * Math.sin(a - spread) };
    const H2 = { x: T.x - head * Math.cos(a + spread), y: T.y - head * Math.sin(a + spread) };
    const pts = [S, C, T, H1, H2], pad = 16;
    const ox = Math.min(...pts.map((p) => p.x)) - pad, oy = Math.min(...pts.map((p) => p.y)) - pad;
    const ow = Math.max(...pts.map((p) => p.x)) - ox + pad, oh = Math.max(...pts.map((p) => p.y)) - oy + pad;
    const f = (p) => `${(p.x - ox).toFixed(1)} ${(p.y - oy).toFixed(1)}`;
    Object.assign(arrow.style, { left: `${ox}px`, top: `${oy}px`, width: `${ow}px`, height: `${oh}px` });
    arrow.setAttribute('viewBox', `0 0 ${ow.toFixed(1)} ${oh.toFixed(1)}`);
    arrow.querySelector('path').setAttribute('d', `M${f(S)} Q${f(C)} ${f(T)} M${f(H1)} L${f(T)} L${f(H2)}`);
  }

  function hide() {
    note?.remove(); arrow?.remove(); note = arrow = null;
    if (off) { removeEventListener('scroll', off); off = null; }
  }

  return {
    // the first time on the intro in this visit; resolves with the ms until the arrow is drawn, or null if not shown
    async show(E, live = () => true) {
      if (metBefore() || note) return null;
      await document.fonts?.load('16px Schoolbell').catch(() => {});
      if (!live() || note) return null;                     // the page changed while the chalk font loaded
      remember();
      build();
      place(E);
      note.classList.add('is-writing'); arrow.classList.add('is-writing');
      // the page moves on, the note rubs out
      off = () => { if (scrollY < 80) return; note?.classList.add('is-gone'); arrow?.classList.add('is-gone'); };
      addEventListener('scroll', off, { passive: true });
      return START + LINES.length * WRITE + DRAW;
    },
    hide,
  };
}
