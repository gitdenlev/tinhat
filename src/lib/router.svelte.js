import { tick } from 'svelte';

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export class Router {
  currentPath = $state(window.location.pathname || '/');
  search = $state(window.location.search || '');
  hash = $state(window.location.hash || '');
  searchParams = $derived(new URLSearchParams(this.search));

  constructor() {
    const sync = () => {
      this.currentPath = window.location.pathname;
      this.search = window.location.search;
      this.hash = window.location.hash;
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
  }

  navigate(to) {
    if (!to.startsWith('/')) {
      window.location.href = to;
      return;
    }

    const url = new URL(to, window.location.origin);
    const samePage = url.pathname === this.currentPath;

    const apply = async () => {
      window.history.pushState({}, '', to);
      this.currentPath = url.pathname;
      this.search = url.search;
      this.hash = url.hash;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      // Let Svelte render the new route before the browser snapshots it.
      await tick();
    };

    // Cross-fade between pages with the View Transitions API when available.
    if (!samePage && typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }
}

export const router = new Router();
