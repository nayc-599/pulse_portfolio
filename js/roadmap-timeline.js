// Project page roadmap. Two jobs:
//
// 1. Draw each period's curved line from the real rendered position of its
//    dots, so it stays right however tall a row's copy turns out to be. The
//    accent run ends at the last entry that is done or in progress, and the
//    muted run carries on from there.
// 2. Show one period at a time (they come from _data/roadmap.json), sliding
//    between them with the arrows. Nothing moves on its own.

const root = document.querySelector('[data-roadmap]');

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = 'M ' + points[0].x + ' ' + points[0].y;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midY = (p0.y + p1.y) / 2;
    d += ' C ' + p0.x + ' ' + midY + ', ' + p1.x + ' ' + midY + ', ' + p1.x + ' ' + p1.y;
  }
  return d;
}

function drawLine(panel) {
  const line = panel.querySelector('.roadmap-timeline');
  const box = line.getBoundingClientRect();
  if (!box.width) return;                              // not showing
  const rows = [...line.querySelectorAll('.roadmap-timeline__row')];
  const points = rows.map((row) => {
    const r = row.querySelector('[data-node]').getBoundingClientRect();
    return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
  });
  const reached = Math.max(0, rows.findLastIndex((r) => r.dataset.status !== 'planned'));
  const svg = line.querySelector('[data-roadmap-svg]');
  svg.setAttribute('width', box.width);
  svg.setAttribute('height', box.height);
  svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
  line.querySelector('[data-path-done]').setAttribute('d', smoothPath(points.slice(0, reached + 1)));
  line.querySelector('[data-path-upcoming]').setAttribute('d', smoothPath(points.slice(reached)));
}

if (root) {
  const stage = root.querySelector('[data-roadmap-stage]');
  const panels = [...root.querySelectorAll('[data-roadmap-panel]')];
  const steps = [...root.querySelectorAll('[data-roadmap-step]')];
  const nameEl = root.querySelector('[data-roadmap-current]');
  const nowEl = root.querySelector('[data-roadmap-now]');
  const css = getComputedStyle(document.documentElement);
  const SLIDE_MS = parseFloat(css.getPropertyValue('--roadmap-slide')) || 350;
  const EASE = css.getPropertyValue('--ease').trim() || 'ease-in-out';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let at = Math.max(0, panels.findIndex((p) => p.classList.contains('is-open')));
  let endSlide = null;

  function setControls() {
    nameEl.textContent = panels[at].dataset.name;
    nowEl.hidden = !('now' in panels[at].dataset);
    for (const b of steps) {
      const to = panels[at + Number(b.dataset.roadmapStep)];
      b.hidden = !to;
      if (to) {
        b.querySelector('[data-roadmap-name]').textContent = to.dataset.name;
        b.setAttribute('aria-label', 'Show ' + to.dataset.name);
      }
    }
  }

  // A shorter period can leave too little page below for the window to stay
  // where it is, and the controls would jump down. Room is kept under the
  // roadmap for as long as the scroll position needs it.
  let spare = 0;
  const setSpare = (v) => { spare = v; stage.style.marginBottom = v ? v + 'px' : ''; };
  const spareFor = (pageHeight) => Math.max(0, Math.ceil(window.scrollY + window.innerHeight - pageHeight));
  window.addEventListener('scroll', () => {
    if (!spare || endSlide) return;
    const need = spareFor(document.documentElement.scrollHeight - spare);
    if (need < spare) setSpare(need);
  }, { passive: true });

  function go(step, button) {
    if (!panels[at + step]) return;
    if (endSlide) endSlide();
    const from = panels[at];
    const to = panels[at += step];
    const h0 = stage.offsetHeight;
    const page = document.documentElement.scrollHeight - spare;

    from.classList.remove('is-open');
    to.classList.add('is-open');
    // Held at the old height while the new one is measured, so the page
    // never gets shorter for a moment.
    stage.style.height = h0 + 'px';
    const h1 = to.offsetHeight;
    drawLine(to);
    setSpare(spareFor(page - h0 + h1));
    setControls();
    // The arrow just used may have nowhere further to go: keep the keyboard
    // on the controls.
    if (button.hidden) steps.find((b) => !b.hidden)?.focus({ preventScroll: true });

    if (calm.matches) { stage.style.height = ''; return; }
    from.classList.add('is-leaving');
    from.inert = true;
    stage.classList.add('is-sliding');
    const opts = { duration: SLIDE_MS, easing: EASE };
    const runs = [
      from.animate([{ transform: 'none' }, { transform: 'translateX(' + -100 * step + '%)' }], opts),
      to.animate([{ transform: 'translateX(' + 100 * step + '%)' }, { transform: 'none' }], opts),
      stage.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], opts),
    ];
    endSlide = () => {
      endSlide = null;
      runs.forEach((r) => { r.onfinish = null; r.cancel(); });
      from.classList.remove('is-leaving');
      from.inert = false;
      stage.classList.remove('is-sliding');
      stage.style.height = '';
    };
    runs[0].onfinish = endSlide;
  }

  for (const b of steps) b.addEventListener('click', () => go(Number(b.dataset.roadmapStep), b));
  setControls();
  const draw = () => drawLine(panels[at]);
  draw();
  window.addEventListener('resize', draw);
  document.fonts?.ready.then(draw);
}
