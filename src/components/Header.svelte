<script>
  import { useNavigation } from '../composables/useNavigation.js';
  import { router } from '../lib/router.svelte.js';
  import Logo from './Logo.svelte';

  const { goTo, goHome } = useNavigation();
  let currentPath = $derived(router.currentPath);
  let onHome = $derived(currentPath === '/' || currentPath === '');
</script>

<header class="app-navbar">
  <a href="/" class="brand" onclick={goHome} aria-label="Tinhat home">
    <Logo size={26} class="brand-logo" />
    <span class="brand-text">Tinhat</span>
  </a>

  <!-- Quiet text links only: the single accented action lives in the form. -->
  <nav class="nav-links" aria-label="Main">
    {#if !onHome}
      <a href="/" onclick={goHome}>New secret</a>
    {/if}
    <a href="https://github.com/gitdenlev/tinhat" target="_blank" rel="noopener noreferrer">Source</a>
  </nav>
</header>

<style>
  .app-navbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 40px;
    border-bottom: 1px solid var(--border-header);
    background: var(--bg-header);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    position: sticky;
    top: 0;
    z-index: 60;
    width: 100%;
    box-sizing: border-box;
    view-transition-name: app-header;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: var(--text-primary);
  }

  .brand :global(.brand-logo) {
    display: block;
    flex-shrink: 0;
  }

  .brand-text {
    font-family: 'Bricolage Grotesque', 'Instrument Sans', sans-serif;
    font-size: 22px;
    line-height: 1;
    letter-spacing: -0.4px;
    font-weight: 700;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 22px;
  }

  .nav-links a {
    font-size: 14.5px;
    font-weight: 500;
    color: var(--text-nav);
    text-decoration: none;
    transition: color 0.15s ease;
  }

  .nav-links a:hover {
    color: var(--text-primary);
  }

  .brand:focus-visible,
  .nav-links a:focus-visible {
    outline: 2px solid var(--text-primary);
    outline-offset: 3px;
    border-radius: 2px;
  }

  @media (max-width: 1024px) {
    .app-navbar {
      padding: 14px 24px;
    }
  }

  @media (max-width: 480px) {
    .app-navbar {
      padding: 12px 18px;
    }

    .brand-text {
      font-size: 20px;
    }

    .nav-links {
      gap: 16px;
    }

    .nav-links a {
      font-size: 14px;
    }
  }
</style>
