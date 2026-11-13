<script>
  import { useClipboard } from '../../composables/useClipboard.svelte.js';
  import CopyButton from '../CopyButton.svelte';

  let { url } = $props();

  const clipboard = useClipboard();

  function selectOnClick(e) {
    e.currentTarget.select();
  }
</script>

<div class="success-card" role="region" aria-label="Generated secret link">
  <div class="success-card-header">
    <div class="success-header-text">
      <h3 class="success-card-title">Secret link ready</h3>
      <p class="success-card-sub">
        Shown once. Copy it now.
      </p>
    </div>
  </div>

  <div class="link-field-box view-swap">
    <input
      type="text"
      class="link-url-text"
      readonly
      value={url}
      onclick={selectOnClick}
      aria-label="Secret link URL"
    />
  </div>

  <CopyButton label="Copy link" ariaLabel="Copy secret link" copied={clipboard.copied} onclick={() => clipboard.copy(url)} />
</div>
