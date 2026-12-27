<script>
  import Lock from '@lucide/svelte/icons/lock';
  import Flame from '@lucide/svelte/icons/flame';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import ShieldCheck from '@lucide/svelte/icons/shield-check';

  const TTL_PILLS = ['5m', '15m', '1h', '6h', '24h'];
  const PRIVACY_TOGGLES = ['Accounts', 'Ad cookies', 'Tracking'];
</script>

<div class="lp-bento-grid">
  <!-- 1. Wide: Client-side encryption pipeline -->
  <article class="lp-bento-card lp-bento-card--wide lp-bento-card--crypto">
    <div class="lp-bento-visual" aria-hidden="true">
      <div class="bv-crypto-flow">
        <div class="bv-crypto-node bv-crypto-node--plain">
          <span class="bv-node-label">Your device</span>
          <span class="bv-plain-dots">
            <span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span><span class="bv-dot"></span>
          </span>
        </div>

        <div class="bv-crypto-bridge">
          <span class="bv-bridge-line"></span>
          <span class="bv-bridge-chip">
            <Lock size={13} strokeWidth={2.2} />
            <span>AES-256</span>
          </span>
          <span class="bv-bridge-line"></span>
        </div>

        <div class="bv-crypto-node bv-crypto-node--cipher">
          <span class="bv-node-label">Stored remotely</span>
          <span class="bv-cipher-text">e2ee:v1:9fK2xR…</span>
        </div>
      </div>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Locked in your browser</h3>
      <p class="lp-bento-desc">
        Your message is encrypted right on your device before anything leaves it—only unreadable ciphertext is ever stored.
      </p>
    </div>
  </article>

  <!-- 2. Narrow: Burn-on-read & TTL -->
  <article class="lp-bento-card lp-bento-card--narrow lp-bento-card--burn">
    <div class="lp-bento-visual" aria-hidden="true">
      <div class="bv-burn-stage">
        <div class="bv-ttl-strip">
          {#each TTL_PILLS as pill}
            <span class="bv-ttl-pill" class:is-active={pill === '1h'}>{pill}</span>
          {/each}
        </div>

        <div class="bv-burn-status">
          <Flame size={13} strokeWidth={2} />
          <span>Burns after first read</span>
        </div>
      </div>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Deleted on first view</h3>
      <p class="lp-bento-desc">
        Once opened—or when its 5-minute to 24-hour timer ends—the secret is wiped permanently.
      </p>
    </div>
  </article>

  <!-- 3. Narrow: Minimal privacy switches (all off) -->
  <article class="lp-bento-card lp-bento-card--narrow lp-bento-card--zero">
    <div class="lp-bento-visual" aria-hidden="true">
      <div class="bv-privacy-panel">
        {#each PRIVACY_TOGGLES as label}
          <div class="bv-privacy-row">
            <span class="bv-privacy-label">{label}</span>
            <span class="bv-switch">
              <span class="bv-switch-knob"></span>
            </span>
          </div>
        {/each}
      </div>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Zero accounts or tracking</h3>
      <p class="lp-bento-desc">
        No sign-ups, emails, passwords, or ad cookies. Just write, lock, and share.
      </p>
    </div>
  </article>

  <!-- 4. Wide: URL #fragment key anatomy -->
  <article class="lp-bento-card lp-bento-card--wide lp-bento-card--link">
    <div class="lp-bento-visual" aria-hidden="true">
      <div class="bv-url-stage">
        <div class="bv-url-bar">
          <span class="bv-url-seg bv-url-seg--server">
            <span>tinhat/accept?s=x9K2mP</span>
          </span>
          <span class="bv-url-hash">#</span>
          <span class="bv-url-seg bv-url-seg--key">
            <span>a7F3q9Lr2V</span>
          </span>
        </div>

        <div class="bv-url-captions">
          <span class="bv-url-cap bv-url-cap--server">
            <ArrowUp size={12} strokeWidth={2.2} />
            <span>Server sees only ID</span>
          </span>
          <span class="bv-url-cap bv-url-cap--key">
            <ShieldCheck size={13} strokeWidth={2.1} />
            <span>Key stays in your link</span>
          </span>
        </div>
      </div>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Key never leaves your link</h3>
      <p class="lp-bento-desc">
        The unlock key lives after the <code>#</code> symbol—browsers never send URL fragments to servers.
      </p>
    </div>
  </article>
</div>
