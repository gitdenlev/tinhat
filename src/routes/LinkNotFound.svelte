<script>
  import { useNavigation } from '../composables/useNavigation.js';

  const { goHome } = useNavigation();

  let {
    title = 'This secret is gone'
  } = $props();
</script>

<div class="lnf-page">
  <div class="lp-col">
    <div class="lnf-card">
      <h1 class="lnf-title">{title}</h1>

      <p class="lnf-lead">
        This link was already opened, expired by timer, or never existed. Secrets are permanently
        deleted and cannot be recovered.
      </p>

      <p class="lnf-note">
        If someone sent you this link, ask them to generate a new one.
      </p>

      <div class="lnf-actions">
        <a href="/" class="btn-create-new" onclick={goHome}>Create a secret</a>
      </div>
    </div>
  </div>
</div>
