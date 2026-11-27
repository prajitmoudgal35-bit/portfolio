// The intro: an opening title card, a short about, the tools as credits with their logos, and the patent file.
import { SITE } from './data/site.js';
import { PROJECTS } from './data/projects.js';
import { h, maskHead, reveal, shot, still } from './ui.js';

const credit = (c, i) => h('li', { class: 'credit fade-up', style: `--i:${i % 3}` },
  h('span', { class: 'credit__logo', style: `-webkit-mask-image:url(media/logos/${c.logo}.svg);mask-image:url(media/logos/${c.logo}.svg)`, 'aria-hidden': 'true' }),
  h('p', { class: 'credit__role' }, c.role),
  h('p', { class: 'credit__name' }, c.name),
  c.note && h('p', { class: 'credit__note' }, c.note));

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function decode(el, text, ms = 900) {
  if (still) { el.textContent = text; return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / ms);
    el.textContent = [...text].map((ch, i) => (ch === '.' || i / text.length < p ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function renderIntro() {
  const p = SITE.patent;
  const code = h('p', { class: 'file__code', 'aria-label': p.short }, p.short);
  const el = h('div', { class: 'page' },
    h('section', { class: 'container title-card', 'aria-labelledby': 'name' },
      Object.assign(maskHead('h1', SITE.name, 'display title-card__name'), { id: 'name' }),
      h('p', { class: 'title-card__role fade-up', style: '--i:3' }, h('span', { class: 'title-card__welcome' }, 'Welcome to my work'), `${SITE.role}. `, h('span', { class: 'title-card__line' }, SITE.line)),
      h('div', { class: 'title-card__act fade-up', style: '--i:5' },
        h('a', { class: 'btn', href: '#/work' }, 'Enter the work'),
        h('a', { class: 'link', href: '#credits', 'data-scroll': '' }, 'Or scroll for the credits'))),

    h('section', { class: 'container about', 'aria-labelledby': 'about-h' },
      Object.assign(maskHead('h2', 'Film language, built in real time', 'h-section'), { id: 'about-h' }),
      h('div', { class: 'about__body fade-up' }, SITE.about.map((t) => h('p', {}, t)))),

    h('section', { class: 'container credits', id: 'credits', 'aria-labelledby': 'credits-h' },
      Object.assign(maskHead('h2', 'In the credits', 'h-section'), { id: 'credits-h' }),
      h('div', { class: 'credits__group' }, h('h3', {}, 'Software Proficiency'), h('ul', { class: 'credits__grid' }, SITE.software.map(credit))),
      h('div', { class: 'credits__group' }, h('h3', {}, 'AI, as a collaborator'), h('ul', { class: 'credits__grid' }, SITE.ai.map(credit)))),

    h('section', { class: 'container patent', 'aria-labelledby': 'patent-h' },
      h('h2', { class: 'visually-hidden', id: 'patent-h' }, 'Patent'),
      h('div', { class: 'file', 'data-in': '' },
        h('div', {}, code, h('p', { class: 'file__long' }, p.long), h('p', { class: 'file__what' }, p.what),
          h('dl', { class: 'meta file__facts' }, p.facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
        h('div', { class: 'file__side' },
          h('p', { class: 'file__grant' }, p.grant),
          h('div', { class: 'file__doc' }, shot(p.certificate, 'Certificate of Registration of Design', null, [{ ...p.certificate, label: 'Certificate of Registration of Design' }], 0)),
          h('a', { class: 'link', href: p.pdf, target: '_blank', rel: 'noopener' }, 'Open the certificate as a PDF')))),

    h('section', { class: 'container closing', 'aria-labelledby': 'closing-h' },
      Object.assign(maskHead('h2', 'Roll the reels', 'h-section'), { id: 'closing-h' }),
      h('a', { class: 'btn', href: '#/work' }, 'Enter the work')),
  );

  return {
    el,
    mount() {
      reveal(el);
      // the patent code decodes the first time the file comes into view
      new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { decode(code, p.short); o.disconnect(); } }), { threshold: 0.5 }).observe(code);
      el.querySelector('[data-scroll]').addEventListener('click', (e) => { e.preventDefault(); el.querySelector('#credits').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); });
    },
  };
}
