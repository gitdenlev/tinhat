<script>
  import { formatTimeRemaining } from '../../lib/format.js';

  let { remainingSeconds = null } = $props();

  let timeLeft = $derived(formatTimeRemaining(remainingSeconds));
</script>

{#if remainingSeconds !== null}
  <div
    class="reveal-timer-pill"
    role="status"
    aria-label="Time remaining to open secret: {timeLeft}"
    title="Time remaining before this link expires"
  >
    <svg
      class="pill-clock-icon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 12 L15.5 14" opacity="0.65" />
      <line class="pill-clock-hand" x1="12" y1="12" x2="12" y2="5.5" />
    </svg>
    <span class="reveal-timer-value">{timeLeft}</span>
  </div>
{/if}
