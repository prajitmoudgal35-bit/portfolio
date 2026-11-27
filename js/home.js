// The work index, grouped by discipline, with filter chips. A row opens up to show a short description on hover or focus.
import { GROUPS, PROJECTS } from './data/projects.js';
import { h, maskHead, reveal } from './ui.js';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

export function renderHome() {
  const groups = GROUPS.map((g) => h('section', { class: 'reel-group container', 'data-group': g.id, 'aria-labelledby': `g-${g.id}` },
    h('h2', { id: `g-${g.id}` }, g.label),
    h('ol', { class: 'rows' }, PROJECTS.filter((p) => p.group === g.id).map((p) => {
      const n = String(PROJECTS.indexOf(p) + 1).padStart(2, '0');
      return h('li', { class: 'fade-up' }, h('a', { class: 'row', href: `#/work/${p.slug}` },
        h('span', { class: 'row__n' }, n),
        h('span', { class: 'row__title' }, p.title),
        h('span', { class: 'row__log' }, p.logline),
        p.blurb && h('span', { class: 'row__more', 'data-blurb': p.blurb }, h('span', {}))));
    }))));

  const chips = [{ id: 'all', label: 'All' }, ...GROUPS].map((g) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(g.id === 'all'), 'data-filter': g.id }, g.label));
  const el = h('div', { class: 'page' },
    h('header', { class: 'container index-head' },
      maskHead('h1', `${WORDS[PROJECTS.length] || PROJECTS.length} reels, ${(WORDS[GROUPS.length] || GROUPS.length).toLowerCase()} disciplines`, 'display'),
      h('p', { class: 'lead fade-up', style: '--i:3' }, 'Films, real-time builds, a creature and two shaders.'),
      h('div', { class: 'chips fade-up', role: 'group', 'aria-label': 'Filter by discipline', style: '--i:4' }, chips)),
    groups);

  return {
    el,
    mount() {
      reveal(el);
      // a row's description is written in when the row is first hovered or focused; touch screens show them all
      const fill = (more) => { if (more && !more.firstChild.textContent) more.firstChild.textContent = more.dataset.blurb; };
      if (matchMedia('(hover: none)').matches) el.querySelectorAll('.row__more').forEach(fill);
      const open = (e) => fill(e.target.closest?.('.row')?.querySelector('.row__more'));
      el.addEventListener('pointerover', open);
      el.addEventListener('focusin', open);
      el.querySelector('.chips').addEventListener('click', (e) => {
        const b = e.target.closest('[data-filter]'); if (!b) return;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        groups.forEach((g) => { g.hidden = b.dataset.filter !== 'all' && g.dataset.group !== b.dataset.filter; });
      });
    },
  };
}
