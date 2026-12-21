<script>
  let {
    code = '404',
    title = 'Page not found',
    subtitle = 'This page does not exist or has been moved.'
  } = $props();
</script>

<div class="nf-page">
  <div class="nf-main">
    <div class="nf-container">
      <div class="number-wrapper">
        <span class="huge-number">{code}</span>
      </div>

      <h1 class="headline">{title}</h1>
      <p class="description">{subtitle}</p>
    </div>
  </div>
</div>

<style>
  .number-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;
  }

  .huge-number {
    font-family: 'Geist', 'Inter', sans-serif;
    font-size: clamp(88px, 22vw, 170px);
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 0.9;
    background: linear-gradient(180deg, var(--text-primary) 15%, rgba(var(--fg-rgb), 0.15) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    user-select: none;
  }
</style>
