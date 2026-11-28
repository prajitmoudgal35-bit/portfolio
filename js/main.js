// The shell: a hash router (#/ intro, #/work index, #/work/<slug> a reel), the letterbox cut between pages,
// the lit dust behind the intro and the index, its ripple, the running timecode, and Prajit's portrait in the corner.
import { createDust } from './dust.js';
import { renderIntro } from './intro.js';
import { renderHome } from './home.js';
import { renderProject } from './project.js';
import { still, stage } from './ui.js';
import { createPortrait } from './portrait.js';

const gsap = window.gsap && window.ScrollTrigger ? window.gsap : null;
if (gsap) gsap.registerPlugin(window.ScrollTrigger);

const view = document.getElementById('view');
const grid = createDust(document.getElementById('grid'));
const box = document.querySelector('.letterbox');
const portrait = createPortrait({ dust: grid });
stage.cue = portrait.cue;
const tc = document.querySelector('.timecode');
const navLinks = [...document.querySelectorAll('.wordmark, .nav__links a[href^="#/"]')];
const back = document.querySelector('.nav__back');
let current = null, cleanup = null, first = true, visit = 0;

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  if (hash === '/work') return { page: renderHome(), key: 'work', title: 'Work' };
  const m = /^\/work\/([\w-]+)$/.exec(hash);
  if (m) { const p = renderProject(m[1]); if (p) return { page: p, key: 'work', title: p.title }; }
  return { page: renderIntro(), key: 'intro', title: null, grid: true };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function go() {
  const hash = location.hash;
  if (/^#[\w-]+$/.test(hash) && current) return; // an in-page anchor, not a route
  const next = route();
  const animate = !first && !still;
  const project = next.key === 'work' && location.hash !== '#/work';
  portrait.reset(project);                          // a project chosen: he goes down out of frame as the cut starts
  if (animate) { box.classList.remove('is-opening'); box.classList.add('is-closed'); await wait(320); }
  cleanup?.(); window.ScrollTrigger?.getAll().forEach((t) => t.kill());
  view.replaceChildren(next.page.el);
  scrollTo(0, 0);
  const onGrid = next.key === 'intro' || location.hash === '#/work';
  grid.setActive(onGrid);
  document.body.dataset.page = location.hash.startsWith('#/work/') ? 'reel' : next.key;
  back.hidden = document.body.dataset.page !== 'reel';
  document.title = next.title ? `${next.title}, Prajit Moudgal` : 'Prajit Moudgal, immersive experience designer';
  const here = next.key === 'intro' ? '#/' : '#/work';
  navLinks.forEach((a) => (a.getAttribute('href') === here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  cleanup = next.page.mount(gsap) || null;
  window.ScrollTrigger?.refresh();
  const token = ++visit;
  if (next.key === 'intro') portrait.introduce(() => token === visit);
  if (!first) view.focus({ preventScroll: true });
  if (animate) { box.classList.add('is-opening'); box.classList.remove('is-closed'); }
  current = next; first = false;
}
addEventListener('hashchange', go);
go();

// The ripple: a click on empty space (not a link, button, field or player) sends a ring of air through the dust.
document.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || document.body.dataset.page === 'reel') return;
  if (e.target.closest('a, button, input, select, textarea, label, video, iframe, dialog, [data-action]')) return;
  grid.ripple(e.clientX, e.clientY);
  portrait.look(e.clientX, e.clientY, 1200);
});

// Timecode: where you are in the page, read as a film's running time at 24 frames a second.
let tcRaf = 0;
const pad = (n) => String(n).padStart(2, '0');
function stamp() {
  tcRaf = 0;
  const f = Math.floor(scrollY / 6), s = Math.floor(f / 24);
  tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`;
}
addEventListener('scroll', () => { if (!tcRaf) tcRaf = requestAnimationFrame(stamp); }, { passive: true });
stamp();
