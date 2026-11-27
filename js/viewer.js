// The full-screen viewer. It only ever shows the original file (media/<slug>/full/...), never the page thumbnail.
// Click the picture to switch between fit-to-screen and 1:1 actual pixels.
let dlg, img, cap, info, prevB, nextB, orig, list = [], at = 0, opener = null, wentFull = false;

function build() {
  dlg = document.createElement('dialog');
  dlg.className = 'viewer';
  dlg.setAttribute('aria-label', 'Image viewer');
  dlg.innerHTML = `
    <div class="viewer__stage"><img alt=""></div>
    <div class="viewer__bar">
      <p class="viewer__cap"><span data-cap></span> <span data-info></span></p>
      <div class="viewer__btns">
        <button type="button" data-prev>Previous</button>
        <button type="button" data-next>Next</button>
        <a data-orig target="_blank" rel="noopener">Open the file</a>
        <button type="button" data-close>Close</button>
      </div>
    </div>`;
  document.body.append(dlg);
  img = dlg.querySelector('img'); cap = dlg.querySelector('[data-cap]'); info = dlg.querySelector('[data-info]');
  prevB = dlg.querySelector('[data-prev]'); nextB = dlg.querySelector('[data-next]'); orig = dlg.querySelector('[data-orig]');
  prevB.onclick = () => show(at - 1);
  nextB.onclick = () => show(at + 1);
  dlg.querySelector('[data-close]').onclick = close;
  img.onclick = () => img.classList.toggle('is-actual');
  img.onload = () => {
    info.textContent = `${img.naturalWidth} by ${img.naturalHeight}, original file.`;
    // 1:1 means one image pixel per screen pixel
    img.style.setProperty('width', img.classList.contains('is-actual') ? `${img.naturalWidth / devicePixelRatio}px` : '');
  };
  new MutationObserver(() => img.onload()).observe(img, { attributes: true, attributeFilter: ['class'] });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  dlg.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    opener?.focus();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && wentFull && dlg.open) { wentFull = false; dlg.close(); }
  });
}

function show(i) {
  at = (i + list.length) % list.length;
  const it = list[at];
  img.classList.remove('is-actual');
  info.textContent = 'Loading the original…';
  img.src = it.full;
  img.alt = it.label || '';
  cap.textContent = it.label || '';
  orig.href = it.full;
  prevB.hidden = nextB.hidden = list.length < 2;
}

function close() { dlg.close(); }

export function openViewer(items, index = 0) {
  if (!dlg) build();
  list = items; opener = document.activeElement;
  show(index);
  dlg.showModal();
  dlg.querySelector('[data-close]').focus();
  wentFull = false;
  if (dlg.requestFullscreen) dlg.requestFullscreen({ navigationUI: 'hide' }).then(() => { wentFull = true; }).catch(() => {});
}
