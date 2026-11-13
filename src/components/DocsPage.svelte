<script>
  let { title, meta = 'Effective date: October 2026', children } = $props();
</script>

<div class="docs-page">
  <div class="docs-container">
    <header class="docs-header">
      <h1 class="docs-title">{title}</h1>
      {#if meta}
        <p class="docs-meta">{meta}</p>
      {/if}
    </header>

    <div class="docs-card">
      {@render children()}
    </div>
  </div>
</div>
