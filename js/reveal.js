// Scroll reveals, site-wide. Elements marked data-reveal fade in and rise
// into place once, the first time about 15% of them is in view; items that
// come into view together follow each other by --reveal-stagger, and from
// the fifth on they arrive together, so a grid never fills slowly.
// data-reveal="banner" (the page-top banner photo) instead fades and settles
// once its photos have loaded. Timing lives in css/tokens.css (--reveal-*,
// --banner-*), the states in css/components.css.
//
// Nothing is hidden unless this runs: the hidden state needs html.reveal-on,
// added below only after everything already on screen has been marked as
// shown, so the top of a page never starts empty. Loaded after every other
// page script, so tabs and filters set from the URL have already applied.
// Reduced motion: this does nothing and everything shows at once.

const STAGGER_CAP = 4;           // the fifth item onwards shares the fifth's delay
const THRESHOLD = 0.15;
const BANNER_WAIT_MS = 2500;     // settle anyway if the photos take longer than this

const root = document.documentElement;
const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

if (!reduce && 'IntersectionObserver' in window) {
  const css = getComputedStyle(root);
  const ms = (name, fallback) => parseFloat(css.getPropertyValue(name)) || fallback;
  const stagger = ms('--reveal-stagger', 70);
  const dur = ms('--reveal-dur', 500);

  const show = (el, delay) => {
    el.style.setProperty('--reveal-delay', delay + 'ms');
    el.classList.add('is-revealing', 'is-shown');
    // Drop the transition afterwards, so the element's own transitions
    // (hover and the like) are back in charge.
    setTimeout(() => {
      el.classList.remove('is-revealing');
      el.style.removeProperty('--reveal-delay');
    }, delay + dur + 100);
  };

  // Enough of it is in view. Very tall elements can't reach 15% of their own
  // height, so a 15%-of-the-viewport slice of them counts too.
  const enough = (e) => e.isIntersecting
    && (e.intersectionRatio >= THRESHOLD || e.intersectionRect.height >= THRESHOLD * window.innerHeight);

  const io = new IntersectionObserver((entries) => {
    const ready = entries.filter(enough).map((e) => e.target);
    ready.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    ready.forEach((el, i) => {
      io.unobserve(el);
      show(el, Math.min(i, STAGGER_CAP) * stagger);
    });
  }, { threshold: [0, 0.05, 0.1, THRESHOLD] });

  // Anything on screen now, or above it (a reload part-way down), is simply
  // shown. Elements with no box yet (a hidden tab, a collapsed gallery row)
  // are watched, and come in when they are first shown and in view.
  const vh = window.innerHeight;
  for (const el of document.querySelectorAll('[data-reveal]:not([data-reveal="banner"])')) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.top < vh) el.classList.add('is-shown');
    else io.observe(el);
  }

  // Banner photos. If the photos are already loaded and the page has
  // already painted, they are on screen: leave them be rather than blink
  // them out to fade back in. Otherwise nothing of them has been drawn yet,
  // so hold them hidden until they load, then settle.
  const painted = !!(performance.getEntriesByType && performance.getEntriesByType('paint').length);
  for (const b of document.querySelectorAll('[data-reveal="banner"]')) {
    const imgs = [...(b.tagName === 'IMG' ? [b] : b.querySelectorAll('img'))]
      .filter((img) => img.getClientRects().length);          // only the ones displayed at this width
    if (painted && imgs.every((img) => img.complete)) continue;
    b.classList.add('is-waiting');
    const loaded = imgs.map((img) => (img.complete ? null : new Promise((res) => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    })));
    const settle = () => {
      if (!b.classList.contains('is-waiting')) return;
      b.classList.remove('is-waiting');
      b.classList.add('is-settling');
      b.addEventListener('animationend', () => b.classList.remove('is-settling'), { once: true });
    };
    Promise.all(loaded).then(settle);
    setTimeout(settle, BANNER_WAIT_MS);
  }

  root.classList.add('reveal-on');
}
