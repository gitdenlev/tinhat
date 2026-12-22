<script>
  import { tick } from 'svelte';
  import QuotaModal from './QuotaModal.svelte';
  import { useQuota } from '../../composables/useQuota.svelte.js';
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import { createSecret } from '../../lib/api.js';
  import { encryptSecretClient } from '../../lib/crypto.js';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Copy from '@lucide/svelte/icons/copy';
  import Check from '@lucide/svelte/icons/check';

  let { autofocus = false } = $props();

  const MAX_LENGTH = 10000;
  const MIN_HEIGHT_DESKTOP = 260;
  const MIN_HEIGHT_MOBILE = 200;
  const MAX_HEIGHT = 520;

  const LIFETIMES = [
    {
      value: 300, short: '5m', label: '5 minutes', hint: 'Quickest burn',
      trackBg: 'rgba(212, 218, 228, 0.025)',
      trackBorder: 'rgba(212, 218, 228, 0.12)',
      thumbBg: 'rgba(212, 218, 228, 0.08)',
      thumbBorder: 'rgba(220, 226, 236, 0.24)',
      thumbGlow: 'rgba(212, 218, 228, 0.08)',
      textColor: '#aeb5c2',
      hintColor: '#7c828f'
    },
    {
      value: 900, short: '15m', label: '15 minutes', hint: 'Short window',
      trackBg: 'rgba(216, 222, 232, 0.032)',
      trackBorder: 'rgba(220, 226, 236, 0.16)',
      thumbBg: 'rgba(220, 226, 236, 0.13)',
      thumbBorder: 'rgba(228, 233, 242, 0.34)',
      thumbGlow: 'rgba(224, 230, 240, 0.15)',
      textColor: '#cbd1dc',
      hintColor: '#9198a6'
    },
    {
      value: 3600, short: '1h', label: '1 hour', hint: 'Balanced',
      trackBg: 'rgba(222, 227, 236, 0.04)',
      trackBorder: 'rgba(226, 231, 240, 0.22)',
      thumbBg: 'rgba(228, 233, 242, 0.19)',
      thumbBorder: 'rgba(236, 240, 248, 0.46)',
      thumbGlow: 'rgba(232, 237, 246, 0.24)',
      textColor: '#e2e6ee',
      hintColor: '#a8afbd'
    },
    {
      value: 21600, short: '6h', label: '6 hours', hint: 'Extended access',
      trackBg: 'rgba(230, 235, 244, 0.05)',
      trackBorder: 'rgba(236, 240, 248, 0.3)',
      thumbBg: 'linear-gradient(180deg, rgba(242, 245, 250, 0.34) 0%, rgba(196, 203, 216, 0.2) 100%)',
      thumbBorder: 'rgba(244, 247, 252, 0.64)',
      thumbGlow: 'rgba(238, 242, 250, 0.34)',
      textColor: '#f3f5f9',
      hintColor: '#c2c8d4'
    },
    {
      value: 86400, short: '24h', label: '24 hours', hint: 'Max duration',
      trackBg: 'rgba(240, 244, 250, 0.065)',
      trackBorder: 'rgba(246, 248, 252, 0.42)',
      thumbBg: 'linear-gradient(180deg, rgba(252, 253, 255, 0.92) 0%, rgba(206, 213, 226, 0.85) 55%, rgba(164, 172, 188, 0.88) 100%)',
      thumbBorder: 'rgba(255, 255, 255, 0.92)',
      thumbGlow: 'rgba(244, 247, 252, 0.5)',
      textColor: '#0e1013',
      hintColor: '#dde2ec'
    }
  ];

  const ENCRYPT_ANIM_MS = 1400;

  const quota = useQuota();
  const clipboard = useClipboard(2200);

  let text = $state('');
  let ttlIndex = $state(2); // default: 1 hour (3600s)
  let ttlDragging = $state(false);
  let ttlDragPos = $state(2); // continuous index (0..4) while dragging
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
  let segTrackEl = $state(null);
  let runId = 0;

  let currentTtl = $derived(LIFETIMES[ttlIndex] ?? LIFETIMES[2]);
  let lifetime = $derived(currentTtl.value);
  let activeSegPos = $derived(ttlDragging ? ttlDragPos : ttlIndex);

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

  // Draggable segmented pill handlers
  function getSegMetrics(clientX) {
    if (!segTrackEl) return { pos: ttlIndex, snapped: ttlIndex };
    const rect = segTrackEl.getBoundingClientRect();
    const pad = 4;
    const innerWidth = Math.max(1, rect.width - pad * 2);
    const count = LIFETIMES.length;
    const segW = innerWidth / count;
    const relX = clientX - rect.left - pad;
    const clamped = Math.max(0, Math.min(innerWidth - segW, relX - segW / 2));
    const pos = clamped / segW;
    const snapped = Math.max(0, Math.min(count - 1, Math.round(pos)));
    return { pos, snapped };
  }

  function handleSegPointerDown(e) {
    if (busy || !segTrackEl) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    segTrackEl.setPointerCapture?.(e.pointerId);
    ttlDragging = true;
    const { pos, snapped } = getSegMetrics(e.clientX);
    ttlDragPos = pos;
    ttlIndex = snapped;
  }

  function handleSegPointerMove(e) {
    if (!ttlDragging) return;
    const { pos, snapped } = getSegMetrics(e.clientX);
    ttlDragPos = pos;
    if (snapped !== ttlIndex) {
      ttlIndex = snapped;
    }
  }

  function handleSegPointerUp(e) {
    if (!ttlDragging) return;
    try {
      segTrackEl?.releasePointerCapture?.(e.pointerId);
    } catch (_) {}
    ttlDragging = false;
    ttlDragPos = ttlIndex;
  }

  function handleSegKeydown(e) {
    if (busy) return;
    const max = LIFETIMES.length - 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      ttlIndex = Math.min(max, ttlIndex + 1);
      ttlDragPos = ttlIndex;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      ttlIndex = Math.max(0, ttlIndex - 1);
      ttlDragPos = ttlIndex;
    } else if (e.key === 'Home') {
      e.preventDefault();
      ttlIndex = 0;
      ttlDragPos = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      ttlIndex = max;
      ttlDragPos = max;
    }
  }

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

    ttlDragging = false;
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
          <!-- Draggable segmented pill lifetime selector (silver -> chrome progression) -->
          <div
            class="cf-seg-picker"
            class:is-dragging={ttlDragging}
            class:is-disabled={busy}
            style={`--seg-pos: ${activeSegPos}; --seg-count: ${LIFETIMES.length}; --ttl-track-bg: ${currentTtl.trackBg}; --ttl-track-border: ${currentTtl.trackBorder}; --ttl-thumb-bg: ${currentTtl.thumbBg}; --ttl-thumb-border: ${currentTtl.thumbBorder}; --ttl-thumb-glow: ${currentTtl.thumbGlow}; --ttl-text: ${currentTtl.textColor}; --ttl-hint: ${currentTtl.hintColor};`}
          >
            <div
              class="cf-seg-track"
              bind:this={segTrackEl}
              role="slider"
              tabindex={busy ? -1 : 0}
              aria-label="Link lifetime"
              aria-valuemin={0}
              aria-valuemax={LIFETIMES.length - 1}
              aria-valuenow={ttlIndex}
              aria-valuetext={`${currentTtl.label}, ${currentTtl.hint}`}
              aria-disabled={busy}
              onpointerdown={handleSegPointerDown}
              onpointermove={handleSegPointerMove}
              onpointerup={handleSegPointerUp}
              onpointercancel={handleSegPointerUp}
              onkeydown={handleSegKeydown}
            >
              <span class="cf-seg-thumb" aria-hidden="true"></span>

              {#each LIFETIMES as opt, idx}
                <span
                  class="cf-seg-item"
                  class:is-active={ttlIndex === idx}
                  aria-hidden="true"
                >
                  {opt.short}
                </span>
              {/each}
            </div>

            <div class="cf-seg-meta" aria-live="polite">
              {#key ttlIndex}
                <span class="cf-seg-hint">{currentTtl.hint}</span>
              {/key}
            </div>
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
              <span>Secure link</span>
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
      <h2 class="cf-result-title" id="cf-result-title">
        One <span class="cf-title-chrome">link</span>, one view — gone in {currentTtl.label}.
      </h2>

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
