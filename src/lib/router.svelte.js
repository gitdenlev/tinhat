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
    window.history.pushState({}, '', to);
    this.currentPath = url.pathname;
    this.search = url.search;
    this.hash = url.hash;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  replace(to) {
    if (!to.startsWith('/')) {
      window.location.replace(to);
      return;
    }

    const url = new URL(to, window.location.origin);
    window.history.replaceState({}, '', to);
    this.currentPath = url.pathname;
    this.search = url.search;
    this.hash = url.hash;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
}

export const router = new Router();
