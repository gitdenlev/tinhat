<script>
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import SecretField from './SecretField.svelte';
  import Copy from '@lucide/svelte/icons/copy';
  import Check from '@lucide/svelte/icons/check';

  let { text } = $props();

  const clipboard = useClipboard(2200);
</script>

<div class="accept-state accept-card decrypted-state">
  <div class="decrypted-head">
    <div class="card-heading">
      <h2 class="accept-title">Your secret</h2>
      <p class="accept-sub">Shown once. Copy it before leaving.</p>
    </div>

    <button
      type="button"
      class="decrypted-copy-btn"
      class:is-copied={clipboard.copied}
      onclick={() => text && clipboard.copy(text)}
      aria-live="polite"
      aria-label={clipboard.copied ? 'Copied to clipboard' : 'Copy secret'}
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

  {#if text}
    <SecretField {text} />
  {/if}
</div>
