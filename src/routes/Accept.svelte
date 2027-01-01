<script>
  import RevealPrompt from '../components/accept/RevealPrompt.svelte';
  import DecryptedSecret from '../components/accept/DecryptedSecret.svelte';
  import { router } from '../lib/router.svelte.js';
  import { getSecret, acceptSecret } from '../lib/api.js';
  import { decryptSecretClient, hasValidDecryptionKey } from '../lib/crypto.js';
  import { useCountdown } from '../composables/useCountdown.svelte.js';

  let secretId = $derived(router.searchParams.get('s') || '');
  let secretKey = $derived((router.hash || window.location.hash || '').replace(/^#/, ''));
  let requiresKey = $state(false);
  let passwordProtected = $state(false);
  let totalLifetime = $state(3600);
  let password = $state('');
  let fetchedRaw = $state(null);
  let isReady = $state(false);
  let isExpired = $state(false);
  let isDecrypting = $state(false);
  let decryptedData = $state(null);
  let errorMessage = $state('');

  let isAccepted = $derived(decryptedData !== null);

  function redirectTo404() {
    isExpired = true;
    router.replace('/404');
  }

  const countdown = useCountdown({
    active: () => !isAccepted && !isExpired && !fetchedRaw,
    onExpire: redirectTo404
  });

  $effect(() => {
    if (secretId) {
      loadSecret(secretId);
    } else {
      redirectTo404();
    }
  });

  async function loadSecret(id) {
    try {
      const data = await getSecret(id);
      if (data && typeof data.timeout_seconds === 'number') {
        requiresKey = Boolean(data.encrypted);
        passwordProtected = Boolean(data.password_protected);
        totalLifetime = typeof data.lifetime === 'number' && data.lifetime > 0 ? data.lifetime : 3600;
        countdown.seconds = data.timeout_seconds;
        if (countdown.seconds <= 0) {
          redirectTo404();
          return;
        }
        isReady = true;
      } else {
        redirectTo404();
      }
    } catch (err) {
      redirectTo404();
    }
  }

  /**
   * Called when the recipient clicks the reveal button.
   * Accidental crawlers or link-preview bots never trigger this handler.
   */
  async function handleAccept() {
    if (isDecrypting) return;
    if (!secretId) {
      redirectTo404();
      return;
    }
    if (requiresKey && !hasValidDecryptionKey(secretKey)) {
      errorMessage = 'The unlock key is missing from this link. Please make sure you opened the full link.';
      return;
    }
    if (passwordProtected && !password.trim()) {
      errorMessage = 'Please enter the password to open this secret.';
      return;
    }
    isDecrypting = true;
    errorMessage = '';
    try {
      const raw = fetchedRaw || (await acceptSecret(secretId));
      fetchedRaw = raw;
      const plaintext = await decryptSecretClient(raw.text, secretKey, password.trim());
      decryptedData = { ...raw, text: plaintext };
      fetchedRaw = null;
      password = '';
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (err) {
      if (err?.status === 404) {
        redirectTo404();
        return;
      }
      console.error(err);
      errorMessage = err?.message || 'Failed to reveal secret. Please try again.';
    } finally {
      isDecrypting = false;
    }
  }
</script>

{#if isReady && !isExpired}
  <div class="page accept-page">
    <div class="right-panel">
      <div class="accept-container" class:is-decrypted={isAccepted}>
        {#if isAccepted}
          <DecryptedSecret text={decryptedData.text} />
        {:else}
          <RevealPrompt
            remainingSeconds={countdown.seconds}
            {totalLifetime}
            {passwordProtected}
            bind:password
            {isDecrypting}
            {errorMessage}
            onreveal={handleAccept}
          />
        {/if}
      </div>
    </div>
  </div>
{/if}
