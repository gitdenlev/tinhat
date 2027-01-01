<script>
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';

  let {
    remainingSeconds = null,
    totalLifetime = 3600,
    passwordProtected = false,
    password = $bindable(''),
    isDecrypting = false,
    errorMessage = '',
    onreveal
  } = $props();

  let showPassword = $state(false);
  let isFocused = $state(false);
  let inputEl = $state(null);

  let hasPassword = $derived(password.trim().length > 0);
  let dotCount = $derived(password.length);
  let canSubmit = $derived(!isDecrypting && (!passwordProtected || hasPassword));

  $effect(() => {
    if (passwordProtected && inputEl) {
      inputEl.focus();
    }
  });

  const pad = (n) => String(n).padStart(2, '0');

  let compactTime = $derived.by(() => {
    const safe = Math.max(0, remainingSeconds ?? 0);
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = safe % 60;
    if (hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  });

  const RING_R = 7.5;
  const RING_CIRC = 2 * Math.PI * RING_R;

  let ringProgress = $derived.by(() => {
    const safe = Math.max(0, remainingSeconds ?? 0);
    const total = Math.max(1, totalLifetime || 3600);
    return Math.min(1, Math.max(0, safe / total));
  });

  let ringOffset = $derived(RING_CIRC * (1 - ringProgress));

  function handleSubmit(e) {
    e.preventDefault();
    if (passwordProtected && !hasPassword) {
      inputEl?.focus();
      return;
    }
    onreveal?.();
  }
</script>

<form class="accept-state accept-card accept-card--locked" onsubmit={handleSubmit} novalidate>
  <div class="locked-top-row">
    <div class="locked-brand" aria-hidden="true">
      <img src="/tinhat.svg?v=2" alt="" class="locked-brand-icon" width="26" height="26" />
      <span class="locked-brand-text">Tinhat</span>
    </div>

    {#if remainingSeconds !== null}
      <div
        class="corner-timer"
        role="status"
        aria-label="Time remaining: {compactTime}"
        title="Time remaining before this link expires"
      >
        <svg class="corner-timer-ring" viewBox="0 0 20 20" aria-hidden="true">
          <circle class="corner-timer-track" cx="10" cy="10" r={RING_R} />
          <circle
            class="corner-timer-fill"
            cx="10"
            cy="10"
            r={RING_R}
            stroke-dasharray={RING_CIRC}
            stroke-dashoffset={ringOffset}
          />
        </svg>
        <span class="corner-timer-text">{compactTime}</span>
      </div>
    {/if}
  </div>

  <div class="card-heading">
    <h2 class="accept-title">Someone sent you a secret</h2>
    <p class="accept-sub">Opens once, then it's deleted.</p>
  </div>

  {#if passwordProtected}
    <!-- Left-aligned underline password field with large chrome-silver dots -->
    <div
      class="vault-line-field"
      class:is-focused={isFocused}
      class:has-value={dotCount > 0}
      class:is-visible={showPassword}
      role="presentation"
      onclick={() => inputEl?.focus()}
    >
      <label class="sr-only" for="accept-password">Password</label>

      {#if !showPassword}
        <div class="vault-dots-stage" aria-hidden="true">
          {#if dotCount > 0}
            <div class="vault-dots-track">
              {#each { length: dotCount } as _, i (i)}
                <span class="vault-chrome-dot"></span>
              {/each}
              {#if isFocused}
                <span class="vault-caret"></span>
              {/if}
            </div>
          {:else}
            <span class="vault-placeholder">
              {#if isFocused}
                <span class="vault-caret vault-caret--empty"></span>
              {/if}
              Enter password
            </span>
          {/if}
        </div>
      {/if}

      <input
        id="accept-password"
        bind:this={inputEl}
        type={showPassword ? 'text' : 'password'}
        class="vault-line-input"
        class:is-masked={!showPassword}
        placeholder={showPassword ? 'Enter password' : ''}
        autocomplete="off"
        spellcheck="false"
        disabled={isDecrypting}
        bind:value={password}
        onfocus={() => { isFocused = true; }}
        onblur={() => { isFocused = false; }}
      />

      <button
        type="button"
        class="vault-line-eye"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        onclick={(e) => {
          e.stopPropagation();
          showPassword = !showPassword;
          inputEl?.focus();
        }}
      >
        {#if showPassword}
          <EyeOff size={17} strokeWidth={1.8} aria-hidden="true" />
        {:else}
          <Eye size={17} strokeWidth={1.8} aria-hidden="true" />
        {/if}
      </button>

      <span class="vault-underline" aria-hidden="true"></span>
    </div>
  {/if}

  {#if errorMessage}
    <p class="reveal-error-msg" role="alert">{errorMessage}</p>
  {/if}

  <button
    type="submit"
    class="accept-reveal-btn"
    class:is-busy={isDecrypting}
    disabled={!canSubmit}
    aria-busy={isDecrypting}
  >
    {#if isDecrypting}
      <LoaderCircle size={17} strokeWidth={2.3} class="spin-icon" aria-hidden="true" />
      <span>Opening secret…</span>
    {:else}
      <span>Open secret</span>
    {/if}
  </button>
</form>
