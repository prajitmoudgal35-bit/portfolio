// The background of the intro and the index: dust hanging in a dark room, drifting on its own.
// A soft light follows the cursor and the motes inside it catch it; ripple(x, y) sends a ring of air
// through them, and gust(x, y, dx, dy) blows a cone of air through them from a point. Under reduced motion it draws once and holds still.
const DUST = { density: 5200, min: 120, max: 420, bokeh: 0.07 };
const LIGHT = { radius: 0.34, ease: 3.2, glow: 0.11 }; // radius as a share of the short side; ease per second
const RIPPLE = { push: 260, speed: 700, width: 60, decay: 0.9, life: 2.4, max: 3, flash: 0.5 };
const GUST = { push: 520, speed: 420, width: 150, spread: 0.32, decay: 1.1, life: 3, flash: 0.35 }; // spread: the cone's half-width per px travelled

export function createDust(canvas) {
  const g = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, R = 1, motes = [], rings = [], gusts = [], raf = 0, last = 0, on = true;
  let lx = 0, ly = 0, tx = 0, ty = 0, cursor = false, lit = '', sprite = null;

  // one soft dot, drawn once and stamped for every mote
  function makeSprite() {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const c = s.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, lit); gr.addColorStop(0.35, lit); gr.addColorStop(1, 'transparent');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    return s;
  }

  function size() {
    const dpr = Math.min(devicePixelRatio, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    lit = getComputedStyle(document.documentElement).getPropertyValue('--color-dust').trim();
    sprite = makeSprite();
    R = Math.min(w, h) * LIGHT.radius;
    if (!cursor) { tx = lx = w * 0.7; ty = ly = h * 0.28; }
    const n = Math.round(Math.min(DUST.max, Math.max(DUST.min, (w * h) / DUST.density)));
    if (motes.length !== n) motes = Array.from({ length: n }, () => {
      const z = 0.25 + Math.random() * 0.75, big = Math.random() < DUST.bokeh;
      return { x: Math.random() * w, y: Math.random() * h, z, r: big ? 5 + Math.random() * 7 : 0.5 + z * 1.6, big,
        p: Math.random() * 6.28, q: Math.random() * 6.28, f: 0.6 + Math.random() * 0.8, vx: 0, vy: 0, flash: 0 };
    });
    draw(); wake();
  }

  function draw() {
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    const glow = g.createRadialGradient(lx, ly, 0, lx, ly, R * 1.6);
    glow.addColorStop(0, lit); glow.addColorStop(1, 'transparent');
    g.globalAlpha = LIGHT.glow; g.fillStyle = glow; g.fillRect(0, 0, w, h);
    const r2 = R * R;
    for (const m of motes) {
      const dx = m.x - lx, dy = m.y - ly, light = Math.exp(-(dx * dx + dy * dy) / r2);
      // dim everywhere, bright where the light falls; nearer motes catch more of it
      let a = 0.06 + 0.08 * m.z + light * (0.2 + 0.8 * m.z) + m.flash;
      if (m.big) a *= 0.45;
      g.globalAlpha = Math.min(1, a);
      const s = m.r * 4;
      g.drawImage(sprite, m.x - s / 2, m.y - s / 2, s, s);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  function tick(now) {
    raf = 0; if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), t = now / 1000; last = now;
    const k = 1 - Math.exp(-LIGHT.ease * dt);
    lx += (tx - lx) * k; ly += (ty - ly) * k;
    for (let i = rings.length - 1; i >= 0; i--) if (t - rings[i].t > RIPPLE.life) rings.splice(i, 1);
    for (let i = gusts.length - 1; i >= 0; i--) if (t - gusts[i].t > GUST.life) gusts.splice(i, 1);
    const drag = Math.exp(-2.4 * dt), fade = Math.exp(-3 * dt);
    for (const m of motes) {
      for (const ring of rings) {
        const age = t - ring.t, dx = m.x - ring.x, dy = m.y - ring.y, d = Math.hypot(dx, dy) || 1;
        const u = (d - RIPPLE.speed * age) / RIPPLE.width;
        if (u > -2.5 && u < 2.5) {
          const s = Math.exp(-u * u) * Math.exp(-age / RIPPLE.decay);
          m.vx += (dx / d) * RIPPLE.push * s * m.z * dt * 4; m.vy += (dy / d) * RIPPLE.push * s * m.z * dt * 4;
          m.flash = Math.max(m.flash, RIPPLE.flash * s * m.z);
        }
      }
      for (const g of gusts) {
        // a puff of breath: a soft front travelling along the cone, pushing motes the way it blows
        const age = t - g.t, rx = m.x - g.x, ry = m.y - g.y, along = rx * g.dx + ry * g.dy;
        if (along <= 0) continue;
        const across = Math.abs(rx * g.dy - ry * g.dx), u = (along - GUST.speed * age) / GUST.width;
        if (u < -2.5 || u > 2.5) continue;
        const cone = Math.exp(-(across * across) / (2 * (20 + along * GUST.spread) ** 2));
        const s = Math.exp(-u * u) * cone * Math.exp(-age / GUST.decay);
        m.vx += g.dx * GUST.push * s * m.z * dt * 4; m.vy += g.dy * GUST.push * s * m.z * dt * 4;
        m.flash = Math.max(m.flash, GUST.flash * s * m.z);
      }
      m.vx *= drag; m.vy *= drag; m.flash *= fade;
      // a slow wander, a touch of rise, nearer motes moving more (parallax)
      m.x += ((Math.sin(t * 0.21 * m.f + m.p) * 7 + 1.5) * m.z + m.vx) * dt;
      m.y += ((Math.cos(t * 0.17 * m.f + m.q) * 6 - 2.5) * m.z + m.vy) * dt;
      const pad = m.r * 2;
      if (m.x < -pad) m.x += w + 2 * pad; else if (m.x > w + pad) m.x -= w + 2 * pad;
      if (m.y < -pad) m.y += h + 2 * pad; else if (m.y > h + pad) m.y -= h + 2 * pad;
    }
    draw();
    wake();
  }
  // shortcut: draws every frame while active (the dust never stops drifting); rAF already pauses in hidden tabs
  function wake() { if (!raf && on && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; cursor = true; tx = e.clientX; ty = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cursor = false; tx = w * 0.7; ty = h * 0.28; });
  addEventListener('resize', size);
  size();

  return {
    ripple(x, y) {
      if (still || !on) return;
      if (rings.length >= RIPPLE.max) rings.shift();
      rings.push({ x, y, t: performance.now() / 1000 });
    },
    gust(x, y, dx, dy) {
      if (still || !on) return;
      const n = Math.hypot(dx, dy) || 1;
      gusts.push({ x, y, dx: dx / n, dy: dy / n, t: performance.now() / 1000 });
      wake();
    },
    setActive(active) {
      on = active;
      canvas.classList.toggle('is-off', !active);
      if (active) size(); else { cancelAnimationFrame(raf); raf = 0; }
    },
    get busy() { return raf !== 0; },
  };
}
