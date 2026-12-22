<script>
  import { tick } from 'svelte';
  import { useNavigation } from '../composables/useNavigation.js';
  import { router } from '../lib/router.svelte.js';

  const { goTo, goHome, goNew } = useNavigation();
  let currentPath = $derived(router.currentPath);
  let onHome = $derived(currentPath === '/' || currentPath === '');
  let onNew = $derived(currentPath === '/new' || currentPath === '/compose');

  let menuOpen = $state(false);
  let scrolled = $state(false);
  let burgerBtnEl = $state(null);
  let drawerEl = $state(null);
  let drawerCloseEl = $state(null);

  async function openMenu() {
    menuOpen = true;
    await tick();
    drawerCloseEl?.focus();
  }

  function closeMenu({ restoreFocus = true } = {}) {
    if (!menuOpen) return;
    menuOpen = false;
    if (restoreFocus) {
      queueMicrotask(() => burgerBtnEl?.focus());
    }
  }

  function navigateSection(e, id) {
    e?.preventDefault?.();
    closeMenu({ restoreFocus: false });

    if (onHome) {
      const target = document.getElementById(id);
      if (target) {
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        window.history.replaceState({}, '', `/#${id}`);
      }
      return;
    }

    router.navigate(`/#${id}`);
  }

  function navigatePage(e, path) {
    closeMenu({ restoreFocus: false });
    if (path === '/') {
      goHome(e);
    } else if (path === '/new') {
      goNew(e);
    } else {
      goTo(e, path);
    }
  }

  function handleWindowKeydown(e) {
    if (!menuOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      return;
    }
    if (e.key === 'Tab' && drawerEl) {
      const focusables = drawerEl.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function handleScroll() {
    scrolled = window.scrollY > 8;
  }

  $effect(() => {
    handleScroll();
  });

  $effect(() => {
    currentPath;
    menuOpen = false;
  });

  $effect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} onscroll={handleScroll} />

<header class="app-navbar" class:is-scrolled={scrolled}>
  <div class="nav-inner">
    <a href="/" class="brand" onclick={goHome} aria-label="Tinhat home">
      <img src="/tinhat.svg?v=2" alt="" class="brand-icon" width="26" height="26" aria-hidden="true" />
      <span class="brand-text">Tinhat</span>
    </a>

    <!-- Floating centered glass pill navigation (desktop) -->
    <nav class="nav-pill" aria-label="Main">
      <a href="/#features" onclick={(e) => navigateSection(e, 'features')}>Features</a>
      <a href="/#faq" onclick={(e) => navigateSection(e, 'faq')}>FAQ</a>
      <a
        href="/privacy"
        class:is-active={currentPath === '/privacy'}
        aria-current={currentPath === '/privacy' ? 'page' : undefined}
        onclick={(e) => goTo(e, '/privacy')}
      >
        Privacy
      </a>
      <a
        href="/terms"
        class:is-active={currentPath === '/terms'}
        aria-current={currentPath === '/terms' ? 'page' : undefined}
        onclick={(e) => goTo(e, '/terms')}
      >
        Terms
      </a>
    </nav>

    <div class="nav-actions">
      <button
        type="button"
        class="nav-burger"
        bind:this={burgerBtnEl}
        onclick={() => (menuOpen ? closeMenu() : openMenu())}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav-drawer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </svg>
      </button>
    </div>
  </div>
</header>

{#if menuOpen}
  <div
    class="nav-drawer-backdrop"
    aria-hidden="true"
    onclick={() => closeMenu()}
  ></div>

  <div
    id="mobile-nav-drawer"
    class="nav-drawer"
    role="dialog"
    aria-modal="true"
    aria-labelledby="mobile-nav-title"
    tabindex="-1"
    bind:this={drawerEl}
  >
    <div class="nav-drawer-head">
      <a href="/" class="brand" id="mobile-nav-title" onclick={(e) => navigatePage(e, '/')}>
        <img src="/tinhat.svg?v=2" alt="" class="brand-icon" width="26" height="26" aria-hidden="true" />
        <span class="brand-text">Tinhat</span>
      </a>

      <button
        type="button"
        class="nav-drawer-close"
        bind:this={drawerCloseEl}
        onclick={() => closeMenu()}
        aria-label="Close navigation menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>

    <a
      href={onNew ? '/' : '/new'}
      class="nav-drawer-cta"
      onclick={(e) => navigatePage(e, onNew ? '/' : '/new')}
    >
      {#if onNew}
        <span>Back to home</span>
      {:else}
        <span>Create a secret</span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      {/if}
    </a>

    <nav class="nav-drawer-links" aria-label="Mobile menu">
      <a href="/#features" class="nav-drawer-item" onclick={(e) => navigateSection(e, 'features')}>
        <span>Features</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </a>

      <a href="/#faq" class="nav-drawer-item" onclick={(e) => navigateSection(e, 'faq')}>
        <span>FAQ</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </a>

      <a
        href="/privacy"
        class="nav-drawer-item"
        class:is-active={currentPath === '/privacy'}
        aria-current={currentPath === '/privacy' ? 'page' : undefined}
        onclick={(e) => navigatePage(e, '/privacy')}
      >
        <span>Privacy</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </a>

      <a
        href="/terms"
        class="nav-drawer-item"
        class:is-active={currentPath === '/terms'}
        aria-current={currentPath === '/terms' ? 'page' : undefined}
        onclick={(e) => navigatePage(e, '/terms')}
      >
        <span>Terms</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </a>

      <a
        href="https://github.com/gitdenlev/tinhat"
        class="nav-drawer-item"
        target="_blank"
        rel="noopener noreferrer"
        onclick={() => closeMenu({ restoreFocus: false })}
      >
        <span>Source / GitHub</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </svg>
      </a>
    </nav>
  </div>
{/if}

<style>
  .app-navbar {
    position: sticky;
    top: 0;
    z-index: 60;
    width: 100%;
    padding: calc(14px + env(safe-area-inset-top, 0px)) 24px 14px;
    background: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    border-bottom: 1px solid transparent;
    box-sizing: border-box;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease,
      backdrop-filter 0.2s ease,
      -webkit-backdrop-filter 0.2s ease;
  }

  .app-navbar.is-scrolled {
    background: rgba(13, 12, 10, 0.72);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom-color: rgba(255, 255, 255, 0.06);
  }

  .nav-inner {
    max-width: 1160px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    text-decoration: none;
    color: var(--text-primary);
    flex-shrink: 0;
  }

  .brand-icon {
    display: block;
    width: 26px;
    height: 26px;
    flex-shrink: 0;
    object-fit: contain;
  }

  .brand-text {
    font-family: 'Syne', 'Geist', sans-serif;
    font-size: 24px;
    line-height: 1;
    letter-spacing: -0.03em;
    font-weight: 800;
  }

  /* Centered chrome-silver glass pill nav */
  .nav-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 6px;
    border-radius: 999px;
    background: linear-gradient(
      180deg,
      rgba(220, 226, 236, 0.06) 0%,
      rgba(16, 17, 20, 0.58) 100%
    );
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(218, 224, 236, 0.22);
    box-shadow:
      0 8px 24px rgba(0, 0, 0, 0.32),
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      inset 0 -1px 0 rgba(212, 218, 228, 0.06);
  }

  .nav-pill a {
    display: inline-flex;
    align-items: center;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 500;
    color: rgba(214, 220, 230, 0.72);
    text-decoration: none;
    transition:
      color 0.2s ease,
      background 0.2s ease,
      box-shadow 0.2s ease;
    white-space: nowrap;
  }

  .nav-pill a:hover {
    color: #f6f8fb;
    background: linear-gradient(
      180deg,
      rgba(240, 244, 250, 0.2) 0%,
      rgba(192, 200, 214, 0.1) 100%
    );
    box-shadow:
      0 0 14px rgba(218, 224, 236, 0.14),
      inset 0 0 0 1px rgba(232, 238, 248, 0.26),
      inset 0 1px 0 rgba(255, 255, 255, 0.24);
  }

  .nav-pill a.is-active {
    color: #ffffff;
    background: linear-gradient(
      180deg,
      rgba(244, 247, 252, 0.26) 0%,
      rgba(200, 208, 222, 0.14) 100%
    );
    box-shadow:
      0 2px 12px rgba(218, 224, 236, 0.16),
      inset 0 0 0 1px rgba(238, 242, 248, 0.34),
      inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }

  .nav-actions {
    display: none;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .nav-burger {
    display: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin-right: -6px;
    padding: 0;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.03);
    color: var(--text-primary);
    cursor: pointer;
    transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
  }

  .nav-burger:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .nav-burger:active {
    transform: scale(0.96);
  }

  .brand:focus-visible,
  .nav-pill a:focus-visible,
  .nav-burger:focus-visible,
  .nav-drawer-close:focus-visible,
  .nav-drawer-cta:focus-visible,
  .nav-drawer-item:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* Mobile Burger Drawer */
  .nav-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background: rgba(6, 6, 5, 0.72);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    animation: drawer-fade-in 0.18s ease-out both;
  }

  .nav-drawer {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 210;
    max-height: 100dvh;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: calc(14px + env(safe-area-inset-top, 0px)) max(20px, env(safe-area-inset-right, 0px)) calc(24px + env(safe-area-inset-bottom, 0px)) max(20px, env(safe-area-inset-left, 0px));
    background: #141311;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0 0 24px 24px;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
    animation: drawer-slide-down 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .nav-drawer:focus {
    outline: none;
  }

  .nav-drawer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .nav-drawer-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin-right: -6px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.04);
    color: var(--text-primary);
    cursor: pointer;
  }

  .nav-drawer-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 50px;
    padding: 0 20px;
    margin-bottom: 16px;
    border-radius: 999px;
    background: linear-gradient(180deg, #eceff4 0%, #cfd4dd 100%);
    border: 1px solid rgba(255, 255, 255, 0.35);
    color: var(--accent-ink);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
    font-size: 15.5px;
    font-weight: 600;
    text-decoration: none;
  }

  .nav-drawer-links {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .nav-drawer-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    padding: 0 14px;
    border-radius: 12px;
    border: 1px solid transparent;
    color: var(--text-primary);
    text-decoration: none;
    font-size: 15.5px;
    font-weight: 500;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .nav-drawer-item svg {
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .nav-drawer-item:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.08);
  }

  .nav-drawer-item.is-active {
    background: rgba(var(--accent-rgb), 0.1);
    border-color: rgba(var(--accent-rgb), 0.3);
    color: var(--accent);
  }

  @keyframes drawer-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes drawer-slide-down {
    from {
      opacity: 0;
      transform: translateY(-16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 900px) {
    .nav-pill {
      display: none;
    }

    .nav-actions {
      display: flex;
    }

    .nav-burger {
      display: inline-flex;
    }
  }

  @media (max-width: 640px) {
    .app-navbar {
      padding: calc(10px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) 10px max(16px, env(safe-area-inset-left, 0px));
    }

    .brand-icon {
      width: 24px;
      height: 24px;
    }

    .brand-text {
      font-size: 22px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .nav-drawer-backdrop,
    .nav-drawer {
      animation: none;
    }

    .app-navbar,
    .nav-pill a,
    .nav-burger,
    .nav-drawer-item {
      transition: none;
    }
  }
</style>
