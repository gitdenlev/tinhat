<script>
  import { tick } from 'svelte';
  import QuotaModal from './QuotaModal.svelte';
  import SettingsDrawer from './SettingsDrawer.svelte';
  import { useQuota } from '../../composables/useQuota.svelte.js';
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import { createSecret } from '../../lib/api.js';
  import { encryptSecretClient } from '../../lib/crypto.js';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Copy from '@lucide/svelte/icons/copy';
  import Check from '@lucide/svelte/icons/check';
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
  import X from '@lucide/svelte/icons/x';
  import Lock from '@lucide/svelte/icons/lock';

  let { autofocus = false } = $props();

  const MAX_LENGTH = 10000;
  const MIN_PASSWORD_LENGTH = 8;
  const MIN_HEIGHT_DESKTOP = 340;
  const MIN_HEIGHT_MOBILE = 260;
  const MAX_HEIGHT = 600;

  const LIFETIMES = [
    { value: 300, short: '5m', menuLabel: '5 min', label: '5 minutes' },
    { value: 900, short: '15m', menuLabel: '15 min', label: '15 minutes' },
    { value: 3600, short: '1h', menuLabel: '1 hr', label: '1 hour' },
    { value: 21600, short: '6h', menuLabel: '6 hrs', label: '6 hours' },
    { value: 86400, short: '24h', menuLabel: '24 hrs', label: '24 hours' }
  ];

  const ENCRYPT_ANIM_MS = 1400;

  const quota = useQuota();
  const clipboard = useClipboard(2200);

  let text = $state('');
  let ttlIndex = $state(2); // default: 1 hour (3600s)
  let password = $state('');
  let settingsOpen = $state(false);
  let createdWithPassword = $state(false);
  /** idle → encrypting (brief skeleton sweep) → done (link shown) */
  let phase = $state('idle');
  let skeletonLines = $state([]);
  let lockedHeight = $state(null);
  let errorMessage = $state('');
  let shake = $state(false);
  let showQuotaModal = $state(false);
  let url = $state('');

  let textareaEl = $state(null);
  let copyBtnEl = $state(null);
  let runId = 0;

  let currentTtl = $derived(LIFETIMES[ttlIndex] ?? LIFETIMES[2]);
  let lifetime = $derived(currentTtl.value);
  let activePassword = $derived(password.trim());
  let passwordTooShort = $derived(
    activePassword.length > 0 && activePassword.length < MIN_PASSWORD_LENGTH
  );
  let hasPassword = $derived(activePassword.length >= MIN_PASSWORD_LENGTH);
  let passwordError = $state(false);

  let busy = $derived(phase === 'encrypting');
  let hasText = $derived(text.trim().length > 0);
  let urlParts = $derived.by(() => {
    const i = url.indexOf('#');
    return i < 0 ? { base: url, key: '' } : { base: url.slice(0, i), key: url.slice(i) };
  });

  const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function isMobileViewport() {
    return typeof window !== 'undefined' && window.innerWidth <= 640;
  }

  function autoResize() {
    if (!textareaEl || busy) return;
    if (isMobileViewport()) {
      textareaEl.style.height = '';
      return;
    }
    textareaEl.style.height = 'auto';
    const next = Math.min(Math.max(textareaEl.scrollHeight, MIN_HEIGHT_DESKTOP), MAX_HEIGHT);
    textareaEl.style.height = `${next}px`;
  }

  $effect(() => {
    text;
    autoResize();
  });

  $effect(() => {
    if (autofocus && textareaEl && phase === 'idle') textareaEl.focus();
  });

  $effect(() => {
    if (!passwordTooShort && passwordError) {
      passwordError = false;
      if (errorMessage.includes('characters')) errorMessage = '';
    }
  });

  function nudge() {
    shake = true;
    setTimeout(() => { shake = false; }, 500);
  }

  function buildSkeletonLines(heightPx) {
    const innerHeight = Math.max(100, (heightPx || MIN_HEIGHT_DESKTOP) - 36);
    const count = Math.max(5, Math.min(14, Math.round(innerHeight / 23)));
    const pattern = [86, 94, 72, 90, 78, 64, 92, 82, 70, 88];
    const maxStagger = 280;

    return Array.from({ length: count }, (_, idx) => {
      const isLast = idx === count - 1;
      const width = isLast ? 52 : pattern[idx % pattern.length];
      const delay = count > 1 ? Math.round((idx / (count - 1)) * maxStagger) : 0;
      return { width, delay };
    });
  }

  async function handleSubmit(event) {
    event?.preventDefault();
    if (busy) return;

    const trimmed = text.trim();
    if (!trimmed) {
      settingsOpen = false;
      nudge();
      textareaEl?.focus();
      return;
    }

    if (passwordTooShort) {
      passwordError = true;
      settingsOpen = true;
      errorMessage = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
      nudge();
      return;
    }

    settingsOpen = false;
    passwordError = false;
    errorMessage = '';
    await quota.refresh();
    if (quota.value.remaining <= 0) {
      showQuotaModal = true;
      return;
    }

    const id = ++runId;
    const secretPassword = activePassword;
    lockedHeight = textareaEl ? textareaEl.offsetHeight : MIN_HEIGHT_DESKTOP;
    skeletonLines = buildSkeletonLines(lockedHeight);
    phase = 'encrypting';

    try {
      const { payload, key } = await encryptSecretClient(trimmed, secretPassword);
      const animation = reducedMotion() ? Promise.resolve() : wait(ENCRYPT_ANIM_MS);
      const [result] = await Promise.all([createSecret({ text: payload, lifetime }), animation]);
      if (id !== runId) return;

      quota.set(
        result?.quota || {
          ...quota.value,
          used: Math.min(quota.value.used + 1, quota.value.limit),
          remaining: Math.max(0, quota.value.remaining - 1)
        }
      );
      createdWithPassword = secretPassword.length > 0;
      url = `${window.location.origin}/accept?s=${result.id}${key ? `#${key}` : ''}`;
      text = '';
      password = '';
      skeletonLines = [];
      lockedHeight = null;
      phase = 'done';
      await tick();
      copyBtnEl?.focus();
    } catch (err) {
      runId++;
      phase = 'idle';
      skeletonLines = [];
      lockedHeight = null;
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
    <div
      class="cf-composer"
      class:is-shaking={shake}
      class:is-busy={busy}
      class:has-text={hasText}
      class:is-settings-open={settingsOpen}
    >
      <label class="sr-only" for="cf-secret">Your secret</label>

      <!-- Top-right corner settings toggle -->
      <button
        type="button"
        class="cf-corner-toggle"
        class:is-open={settingsOpen}
        class:has-password={hasPassword}
        disabled={busy}
        aria-expanded={settingsOpen}
        aria-label={settingsOpen ? 'Close link settings' : 'Open link settings'}
        title={settingsOpen ? 'Close settings' : 'Link settings'}
        onclick={() => { settingsOpen = !settingsOpen; }}
      >
        {#if settingsOpen}
          <X size={18} strokeWidth={2} aria-hidden="true" />
        {:else}
          <SlidersHorizontal size={18} strokeWidth={1.85} aria-hidden="true" />
          {#if hasPassword}
            <span class="cf-corner-dot" aria-hidden="true"></span>
          {/if}
        {/if}
      </button>

      <div class="cf-input-stage">
        <textarea
          id="cf-secret"
          bind:this={textareaEl}
          class="cf-input"
          placeholder="Drop a secret you don't want living in chat history…"
          maxlength={MAX_LENGTH}
          spellcheck="false"
          autocomplete="off"
          readonly={busy}
          aria-busy={busy}
          value={text}
          oninput={(e) => {
            text = e.currentTarget.value;
            if (errorMessage) errorMessage = '';
          }}
          onkeydown={handleKeydown}
        ></textarea>

        {#if busy}
          <div
            class="cf-encrypt-skeleton"
            style={lockedHeight ? `height: ${lockedHeight}px;` : undefined}
            aria-hidden="true"
          >
            {#each skeletonLines as line}
              <span
                class="cf-skeleton-line"
                style={`width: ${line.width}%; --delay: ${line.delay}ms;`}
              ></span>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Inside-textarea bottom toolbar -->
      <div class="cf-toolbar">
        <div class="cf-toolbar-left">
          <button
            type="button"
            class="cf-status-chip"
            class:has-password={hasPassword}
            disabled={busy}
            aria-label="Open link settings"
            onclick={() => { settingsOpen = !settingsOpen; }}
          >
            <SlidersHorizontal size={13} strokeWidth={2} class="cf-chip-icon" aria-hidden="true" />
            <span>{currentTtl.short}</span>
            {#if hasPassword}
              <span class="cf-trigger-sep" aria-hidden="true"></span>
              <Lock size={11} strokeWidth={2.3} aria-hidden="true" />
            {/if}
          </button>
        </div>

        <div class="cf-toolbar-right">
          <button
            type="submit"
            class="cf-submit"
            class:is-ready={hasText && !busy}
            class:is-busy={busy}
            disabled={!hasText || busy}
          >
            {#if busy}
              <LoaderCircle size={15} strokeWidth={2.4} class="spin-icon" aria-hidden="true" />
              <span>Encrypting…</span>
            {:else}
              <span>Secure link</span>
            {/if}
          </button>
        </div>
      </div>

      <SettingsDrawer
        open={settingsOpen}
        lifetimes={LIFETIMES}
        bind:ttlIndex
        bind:password
        minPasswordLength={MIN_PASSWORD_LENGTH}
        {passwordError}
        disabled={busy}
        onclose={() => { settingsOpen = false; }}
      />
    </div>

    {#if errorMessage}
      <p class="cf-error" role="alert">{errorMessage}</p>
    {/if}
  </form>
{:else}
  <div class="cf cf-result" role="region" aria-labelledby="cf-result-title">
    <div class="cf-result-card">
      <div class="cf-result-head">
        <h2 class="cf-result-title" id="cf-result-title">
          One <span class="cf-title-chrome">link</span>, one view — gone in {currentTtl.label}.
        </h2>
        {#if createdWithPassword}
          <p class="cf-result-note">
            <Lock size={13} strokeWidth={2.1} aria-hidden="true" />
            <span>Locked with your password — share it separately.</span>
          </p>
        {/if}
      </div>

      <div class="cf-link-row" class:is-copied={clipboard.copied}>
        <p class="cf-link" title={url}>
          <span class="cf-link-base">{urlParts.base}</span><span class="cf-link-key">{urlParts.key}</span>
        </p>

        <button
          type="button"
          class="cf-copy-inline"
          class:is-copied={clipboard.copied}
          bind:this={copyBtnEl}
          onclick={() => clipboard.copy(url)}
          aria-live="polite"
          aria-label={clipboard.copied ? 'Copied to clipboard' : 'Copy link'}
        >
          <span class="cf-copy-state cf-copy-state--default" aria-hidden={clipboard.copied}>
            <Copy size={14} strokeWidth={2.1} aria-hidden="true" />
            <span>Copy link</span>
          </span>
          <span class="cf-copy-state cf-copy-state--copied" aria-hidden={!clipboard.copied}>
            <Check size={14} strokeWidth={2.4} aria-hidden="true" />
            <span>Copied</span>
          </span>
        </button>
      </div>
    </div>
  </div>
{/if}

{#if showQuotaModal}
  <QuotaModal resetInSeconds={quota.value.reset_in_seconds} onclose={() => { showQuotaModal = false; }} />
{/if}
