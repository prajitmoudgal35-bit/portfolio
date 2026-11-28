// Small DOM helpers and the media pieces every page shares. Nothing here ever starts playback on its own.
import { SIZES } from './data/media.js';
import { openViewer } from './viewer.js';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// main.js points this at the portrait: he clicks the thing first, then the work opens
export const stage = { cue: () => Promise.resolve() };

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}

// A heading whose words rise out of a mask, one after another.
export function maskHead(tag, text, cls = '') {
  const el = h(tag, { class: `${cls} will-reveal`.trim(), 'aria-label': text });
  text.split(/(?<=\s)/).forEach((w, i) => el.append(h('span', { class: 'mask', style: `display:inline-block;--i:${i}`, 'aria-hidden': 'true' }, h('span', {}, w.replace(/\s$/, ' ')))));
  return el;
}

const size = (path) => SIZES[path] || [];

// An image that opens its original file full screen. `list` is the set the viewer can step through.
export function shot(p, label, note, list, index, mark) {
  const [w, h2] = size(p.full);
  const btn = h('button', { class: 'shot-btn', type: 'button', 'aria-label': `Open ${label || 'image'} full screen, original quality`, onclick: (e) => stage.cue(e.currentTarget).then(() => openViewer(list, index)) },
    h('img', { src: p.thumb, alt: label || '', width: w, height: h2, loading: 'lazy', decoding: 'async' }));
  return h('figure', { class: 'shot' }, btn, (label || note) && h('figcaption', {},
    label && h('span', { class: 'shot__label' }, label),
    mark && h('span', { class: `mark mark--${mark}` }, mark === 'ng' ? 'dropped' : 'kept'),
    note && h('span', {}, label ? ` ${note}` : note)));
}

// Files over GitHub's 100 MB limit are published untouched as release files; run locally, the copies in media/ play instead.
const RELEASE = 'https://github.com/prajitmoudgal35-bit/portfolio/releases/download/media-v1/';
const HOSTED = new Set(['media/axiom/final-axiom-final-v2.mp4', 'media/flair/gameplay.h264.mp4']);
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const url = (p) => (!local && HOSTED.has(p) ? RELEASE + p.split('/').pop() : p);

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8z"/></svg>';

// The original file in the browser's own player: native controls, native full screen, nothing preloaded.
export function film(v, caption, label = 'film') {
  const [w, h2] = size(v.src);
  const video = h('video', { controls: true, preload: 'none', playsinline: true, poster: v.poster, width: w, height: h2 });
  if (v.h264) {
    video.append(h('source', { src: url(v.src), type: 'video/mp4; codecs="hvc1"' }), h('source', { src: url(v.h264), type: 'video/mp4' }));
  } else video.append(h('source', { src: url(v.src), type: 'video/mp4' }));
  const frame = h('div', { class: 'film__frame' }, video);
  const fig = h('figure', { class: 'film' }, frame);
  const btn = h('button', { class: 'play', type: 'button', 'aria-label': `Play ${label}`, onclick: () => stage.cue(btn).then(() => { video.play(); video.focus(); }) });
  btn.innerHTML = `<span class="play__dot">${PLAY}</span>`;
  frame.append(btn);
  video.addEventListener('play', () => fig.classList.add('is-playing'));
  if (caption) fig.append(h('figcaption', {}, caption));
  return fig;
}

// YouTube stays a still picture until someone presses play; only then does the player load.
export function youtube(id, caption, label = 'film') {
  const box = h('div', { class: 'yt' }, h('img', { src: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, alt: '', loading: 'lazy' }));
  const btn = h('button', { class: 'play', type: 'button', 'aria-label': `Play ${label} (loads YouTube)`, onclick: () => stage.cue(btn).then(() => {
    box.replaceChildren(h('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      title: label, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: true,
    }));
    box.querySelector('iframe').focus();
  }) });
  btn.innerHTML = `<span class="play__dot">${PLAY}</span>`;
  box.append(btn);
  return h('figure', { class: 'film' }, box, caption && h('figcaption', {}, caption));
}

// Adds .is-in once an element scrolls into view; CSS does the motion.
const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' }) : null;
export function reveal(root) {
  root.querySelectorAll('.will-reveal, .fade-up, [data-in]').forEach((el) => (io && !still ? io.observe(el) : el.classList.add('is-in')));
}
