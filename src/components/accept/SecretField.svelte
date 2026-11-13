<script>
  import { analyzeAndHighlight } from '../../lib/syntax.js';

  const SKELETON_WIDTHS = [68, 94, 82, 58, 88, 72, 44];

  let { text } = $props();

  let isMasked = $state(true);

  let analysis = $derived(analyzeAndHighlight(text));

  function toggleMask() {
    isMasked = !isMasked;
  }

  function handleMaskClick() {
    if (isMasked) {
      isMasked = false;
    }
  }

  function handleMaskKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMask();
    }
  }
</script>

{#if isMasked}
  <button
    type="button"
    class="secret-field is-masked"
    onclick={handleMaskClick}
    onkeydown={handleMaskKeydown}
    aria-label="Click to reveal secret"
  >
    <div class="skeleton-view">
      <div class="skeleton-code-lines" aria-hidden="true">
        {#each SKELETON_WIDTHS as width}
          <div class="skeleton-line skeleton-w-{width}"></div>
        {/each}
      </div>
    </div>
  </button>
{:else}
  <div
    class="secret-field is-revealed {analysis.isCode ? 'is-code-view' : 'is-plain-view'}"
    role="region"
    aria-label="Revealed secret"
  >
    {#if analysis.isCode}
      <div class="code-scroll-container">
        <div class="code-lines-wrapper">
          {#each analysis.lines as lineHtml, idx}
            <div class="code-line">
              <span class="code-line-num" aria-hidden="true">{idx + 1}</span>
              <span class="code-line-text">{@html lineHtml}</span>
            </div>
          {/each}
        </div>
      </div>
    {:else}
      <div class="revealed-view">
        <div class="secret-text-content">
          {text}
        </div>
      </div>
    {/if}
  </div>
{/if}
