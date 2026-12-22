<script>
  import ComposeForm from '../components/compose/ComposeForm.svelte';
</script>

<div class="compose-page">
  <div class="compose-glow" aria-hidden="true">
    <span class="compose-glow-halo"></span>
    <span class="compose-glow-core"></span>
  </div>

  <div class="compose-shell">
    <h1 class="sr-only">New secret</h1>

    <div class="compose-main">
      <ComposeForm autofocus />
    </div>
  </div>
</div>
