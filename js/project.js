// One project, as a reel: title, credits, the hero film or picture, then its blocks top to bottom.
// The work always sits on the plain page colour, at its true aspect, untouched.
import { PROJECTS } from './data/projects.js';
import { SIZES } from './data/media.js';
import { h, maskHead, reveal, shot, film, youtube, still, stage } from './ui.js';
import { openViewer } from './viewer.js';

const head = (title, note) => h('div', { class: 'block__head' }, maskHead('h2', title, 'h-section'), note && h('p', { class: 'small fade-up' }, note));

const BLOCKS = {
  text: (b) => h('section', { class: 'block text-block' }, maskHead('h2', b.head, 'h-section'), h('div', { class: 'prose fade-up' }, b.body.map((t) => h('p', {}, t)))),

  video: (b, p) => h('section', { class: 'block' }, film(b.video, b.caption, `${p.title}, ${b.caption || 'film'}`)),

  youtube: (b, p) => h('section', { class: 'block' }, youtube(b.id, b.caption, p.title)),

  gallery: (b) => h('section', { class: 'block' }, head(b.head, b.note),
    h('div', { class: 'gallery', style: `--cols:${b.items.length === 4 ? 4 : b.items.length % 3 === 1 ? 2 : 3}` }, b.items.map((it, i) => h('div', { class: `fade-up${i === 0 && b.items.length % 3 === 2 && b.items.length !== 2 ? ' gallery__lead' : ''}`, style: `--i:${i % 3}` }, shot(it, it.label, it.note, b.items, i))))),

  shots: (b) => h('section', { class: 'block', 'data-strip': '' }, h('div', { class: 'container' }, head(b.head, b.note)),
    h('div', { class: `strip${b.phone ? ' phone' : ''}` }, h('div', { class: 'strip__track' }, b.items.map((it, i) => it.video
      ? h('figure', { class: 'shot' }, film(it.video, null, it.label), h('figcaption', {}, h('span', { class: 'shot__label' }, it.label), it.mark && h('span', { class: `mark mark--${it.mark}` }, it.mark === 'ng' ? 'dropped' : 'kept'), it.note && ` ${it.note}`))
      : shot(it, it.label, it.note, b.items.filter((x) => !x.video), b.items.filter((x) => !x.video).indexOf(it), it.mark))))),

  steps: (b) => h('section', { class: 'block' }, head(b.head),
    h('i', { class: 'steps__line', 'data-steps': '', 'aria-hidden': 'true' }),
    h('ol', { class: 'steps' }, b.items.map(([t, d], i) => h('li', { class: 'fade-up', style: `--i:${i}` }, h('b', {}, t), h('span', {}, d))))),

  list: (b) => h('section', { class: 'block' }, head(b.head),
    h('dl', { class: 'list' }, b.items.map(([t, d], i) => h('div', { class: 'fade-up', style: `--i:${i % 4}` }, h('dt', {}, t), h('dd', {}, d))))),

  table: (b) => h('section', { class: 'block' }, head(b.head, b.note),
    h('div', { class: 'table-wrap fade-up' }, h('table', {},
      h('thead', {}, h('tr', {}, b.cols.map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((c, i) => (i ? h('td', { 'data-label': b.cols[i] }, c) : h('th', { scope: 'row' }, c)))))))),
    b.sources && h('ul', { class: 'sources' }, b.sources.map(([t, u]) => h('li', {}, u ? h('a', { class: 'link', href: u, target: '_blank', rel: 'noopener' }, t) : t)))),

  figures: (b) => h('section', { class: 'block' }, head(b.head, b.note),
    h('div', { class: 'figures' }, b.items.map(([n, t], i) => h('p', { class: 'fade-up', style: `--i:${i}` }, h('b', {}, n), h('span', {}, t))))),

  link: (b) => h('section', { class: 'block text-block' }, maskHead('h2', b.head, 'h-section'),
    h('div', { class: 'prose fade-up' }, h('p', {}, b.note), h('p', {}, h('a', { class: 'btn', href: b.href, target: '_blank', rel: 'noopener' }, b.label)))),

  compare: (b) => {
    const both = [b.before, b.after];
    const [w, h2] = SIZES[b.after.full] || [];
    const wrap = h('div', { class: `compare fade-up${b.phone ? ' phone' : ''}` },
      h('div', { class: 'compare__pane' },
        h('img', { src: b.after.thumb, alt: b.after.label, width: w, height: h2, loading: 'lazy' }),
        h('div', { class: 'compare__top' }, h('img', { src: b.before.thumb, alt: b.before.label, loading: 'lazy' })),
        h('div', { class: 'compare__bar' }),
        h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': `Compare: ${b.before.label} against ${b.after.label}`, oninput: (e) => wrap.style.setProperty('--x', `${e.target.value}%`) })),
      h('div', { class: 'compare__labels' }, h('span', {}, `Left: ${b.before.label}`), h('span', {}, `Right: ${b.after.label}`)),
      h('div', { class: 'compare__open' }, both.map((it, i) => h('button', { class: 'btn btn--ghost', type: 'button', onclick: (e) => stage.cue(e.currentTarget).then(() => openViewer(both, i)) }, `View ${i ? 'right' : 'left'} full screen`))));
    return h('section', { class: 'block' }, head(b.head, b.note), wrap);
  },

  scrub: (b) => {
    const fronts = Array.from({ length: b.count }, (_, i) => ({ ...b.front(i + 1), label: `Stage ${i + 1}, front` }));
    const backs = Array.from({ length: b.count }, (_, i) => ({ ...b.back(i + 1), label: `Stage ${i + 1}, back` }));
    const [w, h2] = SIZES[fronts[0].full] || [];
    const img = h('img', { class: 'scrub__img', src: fronts[0].thumb, alt: 'Stage 1, front', width: w, height: h2 });
    const num = h('p', { class: 'scrub__n', 'aria-hidden': 'true' }, '01');
    const cap = h('p', { class: 'scrub__cap', 'aria-live': 'polite' });
    const range = h('input', { type: 'range', min: 1, max: b.count, value: 1, 'aria-label': 'Stage' });
    const side = h('button', { class: 'btn btn--ghost', type: 'button', 'aria-pressed': 'false' }, 'Show the back');
    let at = 1, back = false, lastCap = b.captions[1];
    const set = (i) => {
      at = Math.max(1, Math.min(b.count, i));
      const it = (back ? backs : fronts)[at - 1];
      img.src = it.thumb; img.alt = it.label;
      num.textContent = String(at).padStart(2, '0');
      range.value = at;
      for (let k = at; k >= 1; k--) if (b.captions[k]) { lastCap = b.captions[k]; break; }
      cap.textContent = `Stage ${at}. ${lastCap}`;
    };
    range.addEventListener('input', () => set(+range.value));
    side.addEventListener('click', () => { back = !back; side.setAttribute('aria-pressed', String(back)); side.textContent = back ? 'Show the front' : 'Show the back'; set(at); });
    const full = h('button', { class: 'btn', type: 'button', onclick: (e) => stage.cue(e.currentTarget).then(() => openViewer(back ? backs : fronts, at - 1)) }, 'View this stage full screen');
    // warm the cache so scrubbing never waits on a thumbnail
    const warm = () => [...fronts, ...backs].forEach((it) => { const im = new Image(); im.src = it.thumb; });
    const sec = h('section', { class: 'block scrub', 'data-scrub': '' },
      h('div', { class: 'container' }, head(b.head, b.note)),
      h('div', { class: 'container scrub__stage' }, h('div', {}, img),
        h('div', {}, num, cap, h('div', { class: 'scrub__ctl' }, range, h('div', { class: 'scrub__btns' }, side, full)))));
    sec._scrub = { set, count: b.count, warm, get at() { return at; } };
    set(1);
    return sec;
  },
};

export function renderProject(slug) {
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) return null;
  const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
  const heroEl = p.hero.video ? film(p.hero.video, p.hero.caption, p.title)
    : p.hero.youtube ? youtube(p.hero.youtube, p.hero.caption, p.title)
    : h('div', { class: 'phone-frame' }, shot(p.hero.image, p.hero.caption, null, [{ ...p.hero.image, label: p.hero.caption }], 0));

  const el = h('article', { class: 'reel' },
    h('section', { class: 'container reel__top', 'aria-labelledby': 'reel-title' },
      h('div', { class: 'reel__head' },
        h('div', {}, Object.assign(maskHead('h1', p.title, `display reel__title${p.title.length > 22 ? ' reel__title--long' : ''}`), { id: 'reel-title' }),
          h('p', { class: 'lead reel__log fade-up', style: '--i:2' }, p.logline),
          p.live && h('p', { class: 'reel__live fade-up', style: '--i:3' }, h('a', { class: 'btn', href: p.live.href, target: '_blank', rel: 'noopener' }, p.live.label))),
        // an app capture is tall, so it stands in the title's empty column; a film gets its own screen below
        p.hero.phone && h('div', { class: 'reel__hero reel__hero--phone fade-up', style: '--i:3' }, heroEl))),
    !p.hero.phone && h('div', { class: 'container reel__hero fade-up', style: '--i:3' }, heroEl),
    h('div', { class: 'container reel__meta fade-up' }, h('dl', { class: 'meta' },
      [['Reel', `${String(i + 1).padStart(2, '0')} of ${String(PROJECTS.length).padStart(2, '0')}`], ...p.meta].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
    p.blocks.map((b) => {
      const s = BLOCKS[b.type](b, p);
      if (!s.hasAttribute('data-strip') && !s.hasAttribute('data-scrub')) s.classList.add('container');
      return s;
    }),
    h('div', { class: 'container' }, h('a', { class: 'next', href: `#/work/${next.slug}` }, h('span', {}, 'Next reel'), h('b', {}, next.title))));

  return {
    el, title: p.title,
    mount(gsap) {
      reveal(el);
      el.querySelectorAll('[data-scrub]').forEach((s) => s._scrub.warm());
      // takes wholly outside the strip's frame are hidden; the moment any edge enters, they show
      const ios = [...el.querySelectorAll('.strip')].map((strip) => {
        const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)), { root: strip });
        strip.querySelectorAll('.strip__track > .shot').forEach((f) => io.observe(f));
        return io;
      });
      const stopIO = () => ios.forEach((io) => io.disconnect());
      if (!gsap) return stopIO;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // pipeline lines draw across as you scroll past them
        el.querySelectorAll('[data-steps]').forEach((line) => gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: line.nextElementSibling, start: 'top 85%', end: 'bottom 55%', scrub: 0.5 } }));
      });
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 48rem)', () => {
        const undo = [];
        // takes slide sideways while the section holds still
        el.querySelectorAll('[data-strip]').forEach((sec) => {
          const strip = sec.querySelector('.strip'), track = sec.querySelector('.strip__track');
          strip.classList.add('is-pinned');
          const dist = () => Math.max(0, track.scrollWidth - innerWidth);
          if (dist() < 40) { strip.classList.remove('is-pinned'); return; }
          undo.push(() => strip.classList.remove('is-pinned'));
          gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
        });
        // BatBoy: scrolling sculpts, one stage at a time
        el.querySelectorAll('[data-scrub]').forEach((sec) => {
          const s = sec._scrub;
          window.ScrollTrigger.create({ trigger: sec.querySelector('.scrub__stage'), start: 'top top', end: () => `+=${s.count * 90}`, pin: true,
            onUpdate: (st) => { const k = 1 + Math.round(st.progress * (s.count - 1)); if (k !== s.at) s.set(k); } });
        });
        return () => undo.forEach((f) => f());
      });
      return () => { mm.revert(); stopIO(); };
    },
  };
}
