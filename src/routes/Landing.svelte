<script>
  import { tick } from 'svelte';
  import ComposeForm from '../components/compose/ComposeForm.svelte';
  import { router } from '../lib/router.svelte.js';
  import { useNavigation } from '../composables/useNavigation.js';

  const { goTo } = useNavigation();

  // Deep links such as /#how or /#server
  $effect(() => {
    const hash = router.hash;
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    tick().then(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  });
</script>

<div class="landing">
  <!-- ── Hero: the product itself ───────────────────────────── -->
  <section class="lp-hero" aria-labelledby="lp-title">
    <div class="lp-col">
      <h1 class="lp-title" id="lp-title">Send a password that expires on its own.</h1>
      <p class="lp-lead">
        Write a secret, get a one-time link, send it. It disappears the moment it’s opened, or when
        the timer runs out.
      </p>

      <ComposeForm />
    </div>
  </section>

  <footer class="lp-footer">
    <div class="lp-col lp-footer-inner">
      <span>Tinhat. Paranoid by design.</span>
      <nav aria-label="Footer">
        <a href="/privacy" onclick={(e) => goTo(e, '/privacy')}>Privacy</a>
        <a href="/terms" onclick={(e) => goTo(e, '/terms')}>Terms</a>
        <a href="https://github.com/gitdenlev/tinhat" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
    </div>
  </footer>
</div>
