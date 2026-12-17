// Shared, cross-page behaviour: mounting every LED pixel grid on the page,
// and the journal reading-progress bar (present only on post pages).

import { mountPixelGrids } from './pixel-grid.js';

mountPixelGrids();

const progressFill = document.querySelector('[data-reading-progress]');
if (progressFill) {
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? Math.min(1, h.scrollTop / max) : 0;
    progressFill.style.width = (p * 100).toFixed(1) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Contact address (footer and Contact page): the address is written "user [at] domain" in the HTML so
// it isn't there to scrape as a plain address. Here it becomes a mailto:
// link, styled with the class named in the attribute, or like the footer's
// other links if it is empty. Without JavaScript the
// "[at]" text stays as it is.
for (const el of document.querySelectorAll('[data-contact-email]')) {
  const addr = el.textContent.trim().replace(/\s*\[at\]\s*/, '@');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) continue;
  const a = document.createElement('a');
  a.href = 'mailto:' + addr;
  a.className = el.dataset.contactEmail || 'link-on-dark link-on-dark--underline';
  a.textContent = addr;
  el.replaceWith(a);
}
