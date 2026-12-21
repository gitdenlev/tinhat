<script>
  import { analyzeAndHighlight } from '../../lib/syntax.js';

  let { text } = $props();

  let analysis = $derived(analyzeAndHighlight(text));
</script>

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
      <div class="secret-text-content">{text}</div>
    </div>
  {/if}
</div>
