<script>
  import { tick } from 'svelte';
  import QuotaModal from './QuotaModal.svelte';
  import { useQuota } from '../../composables/useQuota.svelte.js';
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import { createSecret } from '../../lib/api.js';
  import { encryptSecretClient } from '../../lib/crypto.js';

  let { autofocus = false } = $props();

  const MAX_LENGTH = 10000;
  const MIN_HEIGHT_DESKTOP = 156;
  const MIN_HEIGHT_MOBILE = 128;
  const MAX_HEIGHT = 380;

  const LIFETIMES = [
    { value: 300, short: '5m', label: '5 min' },
    { value: 3600, short: '1h', label: '1 hour' },
    { value: 21600, short: '6h', label: '6 hours' },
    { value: 86400, short: '24h', label: '24 hours' }
  ];

  // Scramble: plaintext → random noise → the real ciphertext, left to right.
  const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const SCRAMBLE_MS = 850;
  const HOLD_MS = 400;
  const MAX_SCRAMBLE_CHARS = 1500;

  const quota = useQuota();
  const clipboard = useClipboard();

  let text = $state('');
  let lifetime = $state(3600);
  /** idle → encrypting (scramble runs) → done (link shown) */
  let phase = $state('idle');
  let scrambleText = $state('');
  let errorMessage = $state('');
  let shake = $state(false);
  let showQuotaModal = $state(false);
  let url = $state('');

  let textareaEl = $state(null);
  let copyBtnEl = $state(null);
  let runId = 0;

  let busy = $derived(phase === 'encrypting');
  let shownText = $derived(busy && scrambleText ? scrambleText : text);
  let urlParts = $derived.by(() => {
    const i = url.indexOf('#');
    return i < 0 ? { base: url, key: '' } : { base: url.slice(0, i), key: url.slice(i) };
  });

  const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function minHeight() {
    return typeof window !== 'undefined' && window.innerWidth <= 640
      ? MIN_HEIGHT_MOBILE
      : MIN_HEIGHT_DESKTOP;
  }

  function autoResize() {
    if (!textareaEl) return;
    textareaEl.style.height = 'auto';
    const next = Math.min(Math.max(textareaEl.scrollHeight, minHeight()), MAX_HEIGHT);
    textareaEl.style.height = `${next}px`;
  }

  $effect(() => {
    shownText;
    autoResize();
  });

  $effect(() => {
    if (autofocus && textareaEl) textareaEl.focus();
  });

  function nudge() {
    shake = true;
    setTimeout(() => { shake = false; }, 500);
  }

  function scramble(source, cipher, id) {
    return new Promise((resolve) => {
      const chars = Array.from(source).slice(0, MAX_SCRAMBLE_CHARS);
      const n = Math.max(1, chars.length);
      const starts = chars.map((_, i) => (i / n) * 0.55 + Math.random() * 0.15);
      const ends = starts.map((s) => s + 0.15 + Math.random() * 0.15);
      let c = 0;
      const target = chars.map((ch) => (ch === '\n' ? '\n' : cipher[c++ % cipher.length]));
      const t0 = performance.now();

      const frame = (now) => {
        if (id !== runId) return resolve();
        const p = Math.min(1, (now - t0) / SCRAMBLE_MS);
        let out = '';
        for (let i = 0; i < chars.length; i++) {
          if (chars[i] === '\n') out += '\n';
          else if (p < starts[i]) out += chars[i];
          else if (p < ends[i]) out += NOISE[(Math.random() * NOISE.length) | 0];
          else out += target[i];
        }
        scrambleText = out;
        if (p < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  }

  async function handleSubmit(event) {
    event?.preventDefault();
    if (busy) return;

    const trimmed = text.trim();
    if (!trimmed) {
      nudge();
      textareaEl?.focus();
      return;
    }

    errorMessage = '';
    await quota.refresh();
    if (quota.value.remaining <= 0) {
      showQuotaModal = true;
      return;
    }

    const id = ++runId;
    phase = 'encrypting';
    scrambleText = '';

    try {
      const { payload, key } = await encryptSecretClient(trimmed);
      const cipher = payload.replace(/^e2ee:v1:/, '').replace('.', '');
      const animation = reducedMotion()
        ? Promise.resolve()
        : scramble(text, cipher, id).then(() => wait(HOLD_MS));
      const [result] = await Promise.all([createSecret({ text: payload, lifetime }), animation]);
      if (id !== runId) return;

      quota.set(
        result?.quota || {
          ...quota.value,
          used: Math.min(quota.value.used + 1, quota.value.limit),
          remaining: Math.max(0, quota.value.remaining - 1)
        }
      );
      url = `${window.location.origin}/accept?s=${result.id}${key ? `#${key}` : ''}`;
      text = '';
      phase = 'done';
      await tick();
      copyBtnEl?.focus();
    } catch (err) {
      runId++;
      phase = 'idle';
      scrambleText = '';
      if (err?.status === 429) {
        quota.exhaust(err.quota);
        showQuotaModal = true;
        return;
      }
      console.error(err);
      errorMessage = err?.message || 'Could not create the link. Please try again.';
      nudge();
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) handleSubmit(event);
  }
</script>

{#if phase !== 'done'}
  <form class="cf" onsubmit={handleSubmit} novalidate>
    <div class="cf-field" class:is-shaking={shake} class:is-busy={busy}>
      <label class="cf-label" for="cf-secret">Your secret</label>
      <textarea
        id="cf-secret"
        bind:this={textareaEl}
        class="cf-input"
        placeholder="Wi-Fi password for the guest room"
        maxlength={MAX_LENGTH}
        spellcheck="false"
        autocomplete="off"
        readonly={busy}
        aria-busy={busy}
        value={shownText}
        oninput={(e) => { text = e.currentTarget.value; }}
        onkeydown={handleKeydown}
      ></textarea>
      <span class="cf-count" aria-hidden="true">{text.length.toLocaleString('en-US')} / 10,000</span>
    </div>

    <div class="cf-controls">
      <fieldset class="cf-ttl" disabled={busy}>
        <legend class="cf-ttl-legend">Delete after</legend>
        <div class="cf-ttl-options">
          {#each LIFETIMES as opt}
            <label class="cf-ttl-option" class:is-active={lifetime === opt.value}>
              <input type="radio" name="lifetime" value={opt.value} bind:group={lifetime} />
              <span class="ttl-desktop">{opt.label}</span>
              <span class="ttl-mobile" aria-hidden="true">{opt.short}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      <button type="submit" class="cf-submit" disabled={busy}>
        {busy ? 'Encrypting…' : 'Generate link'}
      </button>
    </div>

    {#if errorMessage}
      <p class="cf-error" role="alert">{errorMessage}</p>
    {/if}
  </form>
{:else}
  <div class="cf cf-result" role="region" aria-labelledby="cf-result-title">
    <div class="cf-result-head">
      <div class="cf-result-titles">
        <p class="cf-label" id="cf-result-title">Your one-time link</p>
        <p class="cf-sub">Shown once. Copy and send it.</p>
      </div>
    </div>

    <p class="cf-link">
      <span class="cf-link-base">{urlParts.base}</span><span class="cf-link-key">{urlParts.key}</span>
    </p>

    <button
      type="button"
      class="cf-submit cf-copy-btn"
      bind:this={copyBtnEl}
      onclick={() => clipboard.copy(url)}
      aria-live="polite"
    >
      {clipboard.copied ? 'Copied' : 'Copy link'}
    </button>
  </div>
{/if}

{#if showQuotaModal}
  <QuotaModal resetInSeconds={quota.value.reset_in_seconds} onclose={() => { showQuotaModal = false; }} />
{/if}
