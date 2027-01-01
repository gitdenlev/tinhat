<script>
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Check from '@lucide/svelte/icons/check';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import X from '@lucide/svelte/icons/x';

  let {
    open = false,
    lifetimes = [],
    ttlIndex = $bindable(2),
    password = $bindable(''),
    minPasswordLength = 8,
    passwordError = false,
    disabled = false,
    onclose
  } = $props();

  let dropdownOpen = $state(false);
  let showPassword = $state(false);
  let pwFocused = $state(false);
  let pwInputEl = $state(null);

  let currentTtl = $derived(lifetimes[ttlIndex] ?? lifetimes[2]);
  let dotCount = $derived(password.length);
  let trimmedLength = $derived(password.trim().length);
  let passwordTooShort = $derived(trimmedLength > 0 && trimmedLength < minPasswordLength);
  let hasPassword = $derived(trimmedLength >= minPasswordLength);

  $effect(() => {
    if (!open) {
      dropdownOpen = false;
      pwFocused = false;
      return;
    }
    function onKeydown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (dropdownOpen) {
          dropdownOpen = false;
        } else {
          onclose?.();
        }
      }
    }
    function onClickOutside(e) {
      if (dropdownOpen && !e.target.closest('.cf-select-wrap')) {
        dropdownOpen = false;
      }
    }
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('click', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeydown);
      window.removeEventListener('click', onClickOutside);
    };
  });

  function selectLifetime(idx) {
    ttlIndex = idx;
    dropdownOpen = false;
  }

  function clearPassword(e) {
    e.stopPropagation();
    password = '';
    pwInputEl?.focus();
  }
</script>

{#if open}
  <div
    class="cf-sheet-backdrop"
    role="presentation"
    onclick={() => onclose?.()}
  ></div>
{/if}

<div
  class="cf-side-panel"
  class:is-open={open}
  role="dialog"
  aria-label="Link settings"
  aria-hidden={!open}
  inert={!open}
>
  <div class="cf-sheet-handle" aria-hidden="true"></div>

  <div class="cf-side-head">
    <span class="cf-side-title">Settings</span>
    <button
      type="button"
      class="cf-sheet-close"
      aria-label="Close settings"
      tabindex={open ? 0 : -1}
      onclick={() => onclose?.()}
    >
      <X size={18} strokeWidth={2} aria-hidden="true" />
    </button>
  </div>

  <div class="cf-side-body">
    <!-- Expires after — minimalist underline dropdown -->
    <section class="cf-drawer-section">
      <label class="cf-drawer-label" for="cf-lifetime-trigger">
        Expires after
      </label>

      <div class="cf-select-wrap">
        <button
          id="cf-lifetime-trigger"
          type="button"
          class="cf-select-line"
          class:is-open={dropdownOpen}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          tabindex={open ? 0 : -1}
          {disabled}
          onclick={(e) => {
            e.stopPropagation();
            dropdownOpen = !dropdownOpen;
          }}
        >
          <span class="cf-select-value">{currentTtl?.menuLabel || currentTtl?.label || '1 hr'}</span>
          <ChevronDown
            size={18}
            strokeWidth={1.9}
            class="cf-select-chevron {dropdownOpen ? 'is-rotated' : ''}"
            aria-hidden="true"
          />
        </button>

        {#if dropdownOpen}
          <div class="cf-select-menu" role="listbox" aria-label="Expires after">
            {#each lifetimes as opt, idx}
              <button
                type="button"
                role="option"
                class="cf-select-option"
                class:is-selected={ttlIndex === idx}
                aria-selected={ttlIndex === idx}
                onclick={() => selectLifetime(idx)}
              >
                <span>{opt.menuLabel || opt.label}</span>
                {#if ttlIndex === idx}
                  <Check size={16} strokeWidth={2.2} class="cf-select-check" aria-hidden="true" />
                {/if}
              </button>
            {/each}
          </div>
        {/if}
      </div>
    </section>

    <!-- Password — minimalist underline field with chrome dots -->
    <section class="cf-drawer-section">
      <div class="cf-drawer-label-row">
        <label class="cf-drawer-label" for="cf-password-input">
          Password
        </label>
        <span
          class="cf-optional-hint"
          class:is-active={hasPassword}
          class:is-warn={passwordTooShort}
        >
          {#if hasPassword}
            Locked
          {:else if passwordTooShort}
            {trimmedLength} / {minPasswordLength}
          {:else}
            Optional
          {/if}
        </span>
      </div>

      <div
        class="cf-pw-line-field"
        class:is-focused={pwFocused}
        class:has-value={dotCount > 0}
        class:is-invalid={passwordTooShort && (passwordError || !pwFocused)}
        role="presentation"
        onclick={() => pwInputEl?.focus()}
      >
        {#if !showPassword}
          <div class="cf-pw-dots-stage" aria-hidden="true">
            {#if dotCount > 0}
              <div class="cf-pw-dots-track">
                {#each { length: dotCount } as _, i (i)}
                  <span class="cf-pw-chrome-dot"></span>
                {/each}
                {#if pwFocused}
                  <span class="cf-pw-caret"></span>
                {/if}
              </div>
            {:else}
              <span class="cf-pw-placeholder">
                {#if pwFocused}
                  <span class="cf-pw-caret cf-pw-caret--empty"></span>
                {/if}
                Add password
              </span>
            {/if}
          </div>
        {/if}

        <input
          id="cf-password-input"
          bind:this={pwInputEl}
          type={showPassword ? 'text' : 'password'}
          class="cf-pw-line-input"
          class:is-masked={!showPassword}
          placeholder={showPassword ? 'Add password' : ''}
          autocomplete="new-password"
          spellcheck="false"
          maxlength="128"
          tabindex={open ? 0 : -1}
          {disabled}
          bind:value={password}
          onfocus={() => { pwFocused = true; }}
          onblur={() => { pwFocused = false; }}
        />

        <div class="cf-pw-actions">
          {#if dotCount > 0 && !disabled}
            <button
              type="button"
              class="cf-pw-action-btn"
              aria-label="Clear password"
              tabindex={open ? 0 : -1}
              onclick={clearPassword}
            >
              <X size={17} strokeWidth={2} aria-hidden="true" />
            </button>
          {/if}
          <button
            type="button"
            class="cf-pw-action-btn"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabindex={open ? 0 : -1}
            onclick={(e) => {
              e.stopPropagation();
              showPassword = !showPassword;
              pwInputEl?.focus();
            }}
          >
            {#if showPassword}
              <EyeOff size={18} strokeWidth={1.85} aria-hidden="true" />
            {:else}
              <Eye size={18} strokeWidth={1.85} aria-hidden="true" />
            {/if}
          </button>
        </div>

        <span class="cf-pw-underline" aria-hidden="true"></span>
      </div>

      {#if passwordTooShort}
        <p class="cf-pw-rule" class:is-error={passwordError} role="status">
          At least {minPasswordLength} characters
        </p>
      {/if}
    </section>

    <button
      type="button"
      class="cf-sheet-done"
      tabindex={open ? 0 : -1}
      onclick={() => onclose?.()}
    >
      Done
    </button>
  </div>
</div>
