// Small, dependency-free Svelte actions used by the landing page.
// Everything is applied via classList / style.setProperty, which keeps it
// compatible with the strict CSP (style-src 'self', no inline style attributes).

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Fades/slides an element in the first time it scrolls into view.
 * Usage: <div class="reveal" use:reveal={{ delay: 120 }}>
 */
export function reveal(node, options = {}) {
  const { delay = 0, threshold = 0.15 } = options;

  if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
    node.classList.add('is-visible');
    return {};
  }

  node.classList.add('reveal');
  node.style.setProperty('--reveal-delay', `${delay}ms`);
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.classList.add('is-visible');
        observer.disconnect();
      }
    },
    { threshold, rootMargin: '0px 0px -8% 0px' }
  );
  observer.observe(node);

  return { destroy: () => observer.disconnect() };
}

/**
 * Marks an element as "current" while it crosses the vertical centre band of
 * the viewport and reports it via `onenter`. Used for the scroll-driven
 * "how it works" presentation.
 * Usage: <div use:focusBand={{ onenter: () => (step = 1) }}>
 */
export function focusBand(node, options = {}) {
  let { onenter } = options;

  if (typeof IntersectionObserver === 'undefined') {
    return {};
  }

  // On narrow screens the sticky card covers the top of the viewport, so the
  // "current step" band moves lower; on desktop it is the vertical centre.
  const narrow = window.innerWidth <= 1024;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        node.classList.toggle('is-current', entry.isIntersecting);
        if (entry.isIntersecting) onenter?.();
      }
    },
    { rootMargin: narrow ? '-69% 0px -29% 0px' : '-49% 0px -49% 0px', threshold: 0 }
  );
  observer.observe(node);

  return {
    update(next = {}) {
      onenter = next.onenter;
    },
    destroy: () => observer.disconnect()
  };
}

/**
 * Writes how far the viewport "reading line" has travelled along an element's
 * progress track (0 → 1) to `--progress`, so CSS can fill a line from it. The
 * track is the element's ::before pseudo-element (its top/bottom insets are
 * read from computed style), so layout changes in CSS need no JS changes.
 */
export function scrollProgress(node) {
  if (prefersReducedMotion()) {
    node.style.setProperty('--progress', '1');
    return {};
  }

  let frame = 0;

  const update = () => {
    frame = 0;
    const rect = node.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const pseudo = getComputedStyle(node, '::before');
    const insetTop = parseFloat(pseudo.top) || 0;
    const insetBottom = parseFloat(pseudo.bottom) || 0;
    const trackTop = rect.top + insetTop;
    const trackHeight = Math.max(1, rect.height - insetTop - insetBottom);
    const focus = viewport * (window.innerWidth <= 1024 ? 0.7 : 0.5);
    const progress = Math.min(1, Math.max(0, (focus - trackTop) / trackHeight));
    node.style.setProperty('--progress', progress.toFixed(3));
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  return {
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  };
}

/**
 * Tracks the pointer inside an element and exposes it as --mx / --my so a
 * radial "spotlight" can follow the cursor.
 */
export function pointerGlow(node) {
  if (prefersReducedMotion()) return {};

  const onMove = (event) => {
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    node.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  node.addEventListener('pointermove', onMove);
  return { destroy: () => node.removeEventListener('pointermove', onMove) };
}
