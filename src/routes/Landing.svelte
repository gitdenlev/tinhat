<script>
  import { tick } from 'svelte';
  import { router } from '../lib/router.svelte.js';
  import { useNavigation } from '../composables/useNavigation.js';
  import BentoGrid from '../components/BentoGrid.svelte';

  const { goTo, goNew } = useNavigation();

  let openFaq = $state(0);


  const FAQS = [
    {
      q: 'Can you read what I send?',
      a: 'No. Your message is encrypted right on your device before it leaves, so we never see what you wrote. Only the person with your link can open it.'
    },
    {
      q: 'What happens after someone opens my link?',
      a: 'The message is shown once and deleted right away. If anyone tries to open the same link again, they will just see a “not found” page.'
    },
    {
      q: 'What if nobody opens the link?',
      a: 'You choose how long the link lasts—from 5 minutes up to 24 hours. Once the timer runs out, your secret is deleted automatically.'
    },
    {
      q: 'Can I add a password to a secret?',
      a: 'Yes. Open Settings before creating your link to set an optional password (at least 8 characters). Send the password separately so only the right person can open it.'
    },
    {
      q: 'Will messengers accidentally open my link?',
      a: 'No. Automatic chat previews never reveal your secret—a real person has to open the page and tap the button to read it.'
    },
    {
      q: 'Do I need an account or an app?',
      a: 'No. Tinhat works right in any browser on your phone or computer with no sign-ups, emails, or downloads.'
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
        Encrypted right on your device—we never see what you write.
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
          So your private notes never sit in chat history—and never stay readable with us.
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
        <h2 class="lp-section-title" id="faq-title">Common questions</h2>
        <p class="lp-section-sub">
          Simple answers on how links work, how long they last, and how your privacy is protected.
        </p>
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
