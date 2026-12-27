<script>
  import { tick } from 'svelte';
  import { router } from '../lib/router.svelte.js';
  import { useNavigation } from '../composables/useNavigation.js';
  import BentoGrid from '../components/BentoGrid.svelte';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';

  const { goTo, goNew } = useNavigation();

  let openFaq = $state(0);


  const FAQS = [
    {
      q: 'Can Tinhat read my secret?',
      a: 'No. Your message is locked inside your browser before it reaches us, and the unlock key stays after the "#" symbol in your link—browsers never share that part with servers.'
    },
    {
      q: 'What happens if someone opens the link first?',
      a: 'Because each link works only once, if your recipient sees a 404 page instead of the message, you know right away that the link was already opened or expired.'
    },
    {
      q: 'How long are secrets kept if nobody opens them?',
      a: 'You pick how long a link lasts when creating it: 5 minutes, 15 minutes, 1 hour, 6 hours, or 24 hours. Once time runs out, it is deleted automatically.'
    },
    {
      q: 'Do chat link previews open the secret?',
      a: 'No. Opening a link loads a protective seal first—the secret is only unlocked and deleted when a real person peels it open in their browser.'
    },
    {
      q: 'Can I check how the privacy works?',
      a: 'Yes. Tinhat is open source on GitHub, so anyone can inspect how messages are locked in the browser and deleted after opening.'
    }
  ];

  function scrollToSection(e, id) {
    e?.preventDefault?.();
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState({}, '', `/#${id}`);
  }

  function toggleFaq(index) {
    openFaq = openFaq === index ? -1 : index;
  }

  // Deep links such as /#features, /#security, or /#faq
  $effect(() => {
    const hash = router.hash;
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    tick().then(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  });
</script>

<div class="landing">
  <!-- ── Hero Showcase ──────────────────────────────────────────── -->
  <section class="lp-hero" aria-labelledby="lp-title">
    <div class="lp-container lp-hero-inner">
      <div class="lp-badge">
        <span>Private Secret Sharing</span>
      </div>

      <h1 class="lp-hero-title" id="lp-title">
        <span class="lp-hero-line1">Share Secrets with</span>
        <span class="lp-hero-gradient">One-Time Encrypted Links</span>
      </h1>

      <p class="lp-hero-sub">
        Send passwords, Wi-Fi codes, and private notes that disappear after the first read.
        Locked right on your device—we never see your message or unlock key.
      </p>

      <div class="lp-hero-ctas">
        <a
          href="/#features"
          class="lp-btn lp-btn-ghost"
          onclick={(e) => scrollToSection(e, 'features')}
        >
          Explore features
        </a>
        <a href="/new" class="lp-btn lp-btn-primary" onclick={goNew}>
          Create a secret
        </a>
      </div>
    </div>
  </section>

  <!-- ── Benefits / Architecture Cards ──────────────────────────── -->
  <section class="lp-band" id="features" aria-labelledby="features-title">
    <div class="lp-container">
      <div class="lp-section-head">
        <span class="lp-eyebrow">How it works</span>
        <h2 class="lp-section-title" id="features-title">Privacy that doesn’t rely on trust</h2>
        <p class="lp-section-sub">
          So your messages never linger in chat history or stay readable on our servers.
        </p>
      </div>

      <BentoGrid />
    </div>
  </section>

  <!-- ── FAQ Accordion ──────────────────────────────────────────── -->
  <section class="lp-band" id="faq" aria-labelledby="faq-title">
    <div class="lp-container lp-faq-layout">
      <div class="lp-faq-aside">
        <span class="lp-eyebrow">FAQ</span>
        <h2 class="lp-section-title" id="faq-title">Common security questions</h2>
        <p class="lp-section-sub">
          Straight answers on how secrets are locked, opened, and permanently erased.
        </p>
        <a href="/privacy" class="lp-faq-more" onclick={(e) => goTo(e, '/privacy')}>
          <span>Read Privacy Policy</span>
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </a>
      </div>

      <div class="lp-faq-card">
        {#each FAQS as item, idx}
          {@const isOpen = openFaq === idx}
          <div class="lp-faq-item" class:is-open={isOpen}>
            <button
              type="button"
              class="lp-faq-q"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              id={`faq-btn-${idx}`}
              onclick={() => toggleFaq(idx)}
            >
              <span>{item.q}</span>
              <span class="lp-faq-plus" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14" />
                  <path class="lp-faq-v" d="M12 5v14" />
                </svg>
              </span>
            </button>
            <div
              id={`faq-panel-${idx}`}
              class="lp-faq-panel"
              role="region"
              aria-labelledby={`faq-btn-${idx}`}
              aria-hidden={!isOpen}
            >
              <div class="lp-faq-a">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- ── Structured Footer ──────────────────────────────────────── -->
  <footer class="lp-footer">
    <div class="lp-container lp-footer-grid">
      <div class="lp-footer-brand">
        <div class="lp-footer-logo">
          <img src="/tinhat.svg?v=2" alt="" class="lp-footer-icon" width="22" height="22" aria-hidden="true" />
          <span>Tinhat</span>
        </div>
        <p class="lp-footer-tagline">
          Private by design. Simple one-time secret sharing.
        </p>
      </div>

      <div class="lp-footer-cols">
        <div class="lp-footer-col">
          <p class="lp-footer-heading">Product</p>
          <nav aria-label="Product">
            <a href="/new" onclick={goNew}>Create a secret</a>
            <a href="/#features" onclick={(e) => scrollToSection(e, 'features')}>Features</a>
            <a href="/#faq" onclick={(e) => scrollToSection(e, 'faq')}>FAQ</a>
          </nav>
        </div>

        <div class="lp-footer-col">
          <p class="lp-footer-heading">Legal &amp; Source</p>
          <nav aria-label="Legal and source">
            <a href="/privacy" onclick={(e) => goTo(e, '/privacy')}>Privacy Policy</a>
            <a href="/terms" onclick={(e) => goTo(e, '/terms')}>Terms of Service</a>
            <a href="https://github.com/gitdenlev/tinhat" target="_blank" rel="noopener noreferrer">GitHub</a>
          </nav>
        </div>
      </div>
    </div>
  </footer>
</div>
