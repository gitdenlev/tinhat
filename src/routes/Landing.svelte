<script>
  import { tick } from 'svelte';
  import { router } from '../lib/router.svelte.js';
  import { useNavigation } from '../composables/useNavigation.js';

  const { goTo, goNew } = useNavigation();

  let openFaq = $state(0);
  let animatingIcons = $state([false, false, false, false]);

  function playIconAnim(idx) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!animatingIcons[idx]) {
      animatingIcons[idx] = true;
    }
  }

  function stopIconAnim(idx) {
    animatingIcons[idx] = false;
  }

  const FEATURES = [
    {
      title: 'Locked in your browser',
      desc: 'Your message is scrambled right on your device before anything is sent over the internet.',
      icon: 'lock'
    },
    {
      title: 'Key never leaves your link',
      desc: 'The unlock key stays after the "#" symbol in your link—browsers never send that part to servers.',
      icon: 'key'
    },
    {
      title: 'Deleted on first view',
      desc: 'As soon as someone opens the secret—or when its 5-minute to 24-hour timer runs out—it is gone for good.',
      icon: 'flame'
    },
    {
      title: 'Zero accounts or tracking',
      desc: 'No sign-ups, emails, passwords, or tracking cookies. Just write, lock, and share.',
      icon: 'user-x'
    }
  ];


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
      q: 'Do chat link previews (Slack, Telegram, Discord) open the secret?',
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

      <div class="lp-feature-grid">
        {#each FEATURES as feat, idx}
          <article
            class="lp-feature-card lp-feature-card--{feat.icon === 'user-x' ? 'user' : feat.icon}"
            class:is-animating={animatingIcons[idx]}
            onmouseenter={() => playIconAnim(idx)}
          >
            <span class="lp-feature-bg-icon" aria-hidden="true">
              {#if feat.icon === 'lock'}
                <svg class="lp-ico-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
                  <rect class="lp-ico-lock-body" width="16" height="11" x="4" y="10" rx="2.5" fill="currentColor" fill-opacity="0.14" />
                  <path
                    class="lp-ico-lock-shackle"
                    d="M8 10V7a4 4 0 0 1 8 0v3"
                    onanimationend={() => stopIconAnim(idx)}
                  />
                  <circle class="lp-ico-lock-body" cx="12" cy="15.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              {:else if feat.icon === 'key'}
                <svg
                  class="lp-ico-key"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  onanimationend={() => stopIconAnim(idx)}
                >
                  <path
                    d="M9.9 12.2 L19.1 3.0 A1.35 1.35 0 0 1 21.0 4.9 L19.7 6.2 L21.7 8.2 L20.0 9.9 L18.0 7.9 L16.7 9.2 L18.2 10.7 L16.6 12.3 L15.1 10.8 L11.8 14.1 A5.2 5.2 0 1 1 9.9 12.2 Z"
                    fill="currentColor"
                    fill-opacity="0.16"
                  />
                  <circle cx="7.3" cy="16.7" r="1.75" />
                </svg>
              {:else if feat.icon === 'flame'}
                <svg
                  class="lp-ico-flame"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  onanimationend={() => stopIconAnim(idx)}
                >
                  <path
                    d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
                    fill="currentColor"
                    fill-opacity="0.14"
                  />
                </svg>
              {:else}
                <svg class="lp-ico-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
                  <circle
                    class="lp-ico-user-head"
                    cx="12"
                    cy="7.5"
                    r="4"
                    fill="currentColor"
                    fill-opacity="0.14"
                    onanimationend={() => stopIconAnim(idx)}
                  />
                  <path
                    class="lp-ico-user-body"
                    d="M5 20.4C5 16.3 8.1 13.5 12 13.5C15.9 13.5 19 16.3 19 20.4C19 20.75 18.75 21 18.4 21H5.6C5.25 21 5 20.75 5 20.4Z"
                    fill="currentColor"
                    fill-opacity="0.14"
                  />
                </svg>
              {/if}
            </span>
            <div class="lp-feature-content">
              <h3 class="lp-feature-title">{feat.title}</h3>
              <p class="lp-feature-desc">{feat.desc}</p>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </section>

  <!-- ── FAQ Accordion ──────────────────────────────────────────── -->
  <section class="lp-band" id="faq" aria-labelledby="faq-title">
    <div class="lp-container lp-faq-wrap">
      <div class="lp-section-head">
        <span class="lp-eyebrow">FAQ</span>
        <h2 class="lp-section-title" id="faq-title">Common security questions</h2>
      </div>

      <div class="lp-faq-list">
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14" />
                  <path class="lp-faq-v" d="M12 5v14" />
                </svg>
              </span>
            </button>
            {#if isOpen}
              <div
                id={`faq-panel-${idx}`}
                class="lp-faq-a"
                role="region"
                aria-labelledby={`faq-btn-${idx}`}
              >
                <p>{item.a}</p>
              </div>
            {/if}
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
