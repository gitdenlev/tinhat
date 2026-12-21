<script>
  import { tick } from 'svelte';
  import QuotaModal from './QuotaModal.svelte';
  import { useQuota } from '../../composables/useQuota.svelte.js';
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import { createSecret } from '../../lib/api.js';
  import { encryptSecretClient } from '../../lib/crypto.js';
  import Clock from '@lucide/svelte/icons/clock';
  import Timer from '@lucide/svelte/icons/timer';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Copy from '@lucide/svelte/icons/copy';
  import Check from '@lucide/svelte/icons/check';

  let { autofocus = false } = $props();

  const MAX_LENGTH = 10000;
  const MIN_HEIGHT_DESKTOP = 160;
  const MIN_HEIGHT_MOBILE = 136;
  const MAX_HEIGHT = 380;

  const LIFETIMES = [
    { value: 300,   short: '5m',  label: '5 minutes',  icon: 'timer' },
    { value: 900,   short: '15m', label: '15 minutes', icon: 'timer' },
    { value: 3600,  short: '1h',  label: '1 hour',     icon: 'clock' },
    { value: 21600, short: '6h',  label: '6 hours',    icon: 'clock' },
    { value: 86400, short: '24h', label: '24 hours',   icon: 'clock' }
  ];

  const ENCRYPT_ANIM_MS = 1400;

  const quota = useQuota();
  const clipboard = useClipboard(2200);

  let text = $state('');
  let ttlIndex = $state(2); // default: 1 hour (3600s)
  let ttlMenuOpen = $state(false);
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
  let ttlWrapEl = $state(null);
  let runId = 0;

  let currentTtl = $derived(LIFETIMES[ttlIndex] ?? LIFETIMES[1]);
  let lifetime = $derived(currentTtl.value);

  let busy = $derived(phase === 'encrypting');
  let hasText = $derived(text.trim().length > 0);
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
    if (!textareaEl || busy) return;
    textareaEl.style.height = 'auto';
    const next = Math.min(Math.max(textareaEl.scrollHeight, minHeight()), MAX_HEIGHT);
    textareaEl.style.height = `${next}px`;
  }

  $effect(() => {
    text;
    autoResize();
  });

  $effect(() => {
    if (autofocus && textareaEl && phase === 'idle') textareaEl.focus();
  });

  // Close TTL popover on outside click or Escape
  $effect(() => {
    if (!ttlMenuOpen) return;
    const onPointerDown = (e) => {
      if (ttlWrapEl && !ttlWrapEl.contains(e.target)) {
        ttlMenuOpen = false;
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        ttlMenuOpen = false;
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  function nudge() {
    shake = true;
    setTimeout(() => { shake = false; }, 500);
  }

  function buildSkeletonLines(heightPx) {
    const innerHeight = Math.max(100, (heightPx || minHeight()) - 36);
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

    ttlMenuOpen = false;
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
    lockedHeight = textareaEl ? textareaEl.offsetHeight : minHeight();
    skeletonLines = buildSkeletonLines(lockedHeight);
    phase = 'encrypting';

    try {
      const { payload, key } = await encryptSecretClient(trimmed);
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
      url = `${window.location.origin}/accept?s=${result.id}${key ? `#${key}` : ''}`;
      text = '';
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
    <div class="cf-composer" class:is-shaking={shake} class:is-busy={busy} class:has-text={hasText}>
      <label class="sr-only" for="cf-secret">Your secret</label>

      <div class="cf-input-stage">
        <textarea
          id="cf-secret"
          bind:this={textareaEl}
          class="cf-input"
          placeholder="Wi-Fi password, API key, or private note…"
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
          <!-- Retention popover trigger -->
          <div class="cf-ttl-wrap" bind:this={ttlWrapEl}>
            <button
              type="button"
              class="cf-ttl-trigger"
              class:is-open={ttlMenuOpen}
              disabled={busy}
              aria-haspopup="dialog"
              aria-expanded={ttlMenuOpen}
              aria-controls="cf-ttl-popover"
              onclick={() => { ttlMenuOpen = !ttlMenuOpen; }}
            >
              <Clock size={14} strokeWidth={2.1} class="cf-ttl-icon" aria-hidden="true" />
              <span class="cf-ttl-prefix">Delete after</span>
              <span class="cf-ttl-val">{currentTtl.label}</span>
              <ChevronDown
                size={14}
                strokeWidth={2.2}
                class="cf-ttl-chev {ttlMenuOpen ? 'is-open' : ''}"
                aria-hidden="true"
              />
            </button>

            {#if ttlMenuOpen}
              <div
                id="cf-ttl-popover"
                class="cf-ttl-popover"
                role="listbox"
                aria-label="Delete secret after"
              >
                <span class="cf-pop-caret" aria-hidden="true"></span>

                <div class="cf-pop-list">
                  {#each LIFETIMES as opt, idx}
                    {@const isSelected = ttlIndex === idx}
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      class="cf-pop-item"
                      class:is-active={isSelected}
                      onclick={() => {
                        ttlIndex = idx;
                        ttlMenuOpen = false;
                      }}
                    >
                      <span class="cf-pop-item-left">
                        {#if opt.icon === 'timer'}
                          <Timer size={16} strokeWidth={1.85} class="cf-pop-item-icon" aria-hidden="true" />
                        {:else}
                          <Clock size={16} strokeWidth={1.85} class="cf-pop-item-icon" aria-hidden="true" />
                        {/if}
                        <span>{opt.label}</span>
                      </span>
                      {#if isSelected}
                        <Check size={15} strokeWidth={2.3} class="cf-pop-check" aria-hidden="true" />
                      {/if}
                    </button>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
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
              <span>Generate link</span>
              <span class="cf-submit-arrow" aria-hidden="true">
                <ArrowUp size={15} strokeWidth={2.4} />
              </span>
            {/if}
          </button>
        </div>
      </div>
    </div>

    {#if errorMessage}
      <p class="cf-error" role="alert">{errorMessage}</p>
    {/if}
  </form>
{:else}
  <div class="cf cf-result" role="region" aria-labelledby="cf-result-title">
    <div class="cf-result-card">
      <div class="cf-result-head">
        <div class="cf-result-titles">
          <p class="cf-result-title" id="cf-result-title">Your one-time link</p>
          <p class="cf-sub">Shown once. Expires in {currentTtl.label} or immediately after opening.</p>
        </div>
      </div>

      <div class="cf-link-row" class:is-copied={clipboard.copied}>
        <p class="cf-link">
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
          {#if clipboard.copied}
            <Check size={14} strokeWidth={2.4} aria-hidden="true" />
            <span>Copied</span>
          {:else}
            <Copy size={14} strokeWidth={2.1} aria-hidden="true" />
            <span>Copy</span>
          {/if}
        </button>
      </div>
    </div>
  </div>
{/if}

{#if showQuotaModal}
  <QuotaModal resetInSeconds={quota.value.reset_in_seconds} onclose={() => { showQuotaModal = false; }} />
{/if}
