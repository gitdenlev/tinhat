<script>
  import RevealWarning from './RevealWarning.svelte';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Eye from '@lucide/svelte/icons/eye';

  let {
    remainingSeconds = null,
    isDecrypting = false,
    errorMessage = '',
    onreveal
  } = $props();
</script>

<div class="accept-state accept-card">
  <div class="reveal-head">
    <div class="card-heading">
      <h2 class="accept-title">Reveal this secret?</h2>
      <p class="accept-sub">Shown once, then deleted forever.</p>
    </div>

    <RevealWarning {remainingSeconds} />
  </div>

  {#if errorMessage}
    <p class="reveal-error-msg" role="alert">{errorMessage}</p>
  {/if}

  <button
    type="button"
    class="accept-reveal-btn"
    disabled={isDecrypting}
    aria-busy={isDecrypting}
    onclick={() => onreveal?.()}
  >
    {#if isDecrypting}
      <LoaderCircle size={17} strokeWidth={2.3} class="spin-icon" aria-hidden="true" />
      <span>Opening secret…</span>
    {:else}
      <Eye size={17} strokeWidth={2.1} aria-hidden="true" />
      <span>Reveal secret</span>
    {/if}
  </button>
</div>
