<script>
  import { formatTimeRemaining } from '../../lib/format.js';

  let { remainingSeconds = null } = $props();

  const pad = (n) => String(n).padStart(2, '0');

  let parts = $derived.by(() => {
    const safe = Math.max(0, remainingSeconds ?? 0);
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = safe % 60;
    return {
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds)
    };
  });

  let timeLeft = $derived(formatTimeRemaining(remainingSeconds));
</script>

{#if remainingSeconds !== null}
  <div
    class="reveal-timer"
    role="status"
    aria-label="Time remaining to open secret: {timeLeft}"
    title="Time remaining before this link expires"
  >
    <div class="rt-unit">
      <span class="rt-value">{parts.hours}</span>
      <span class="rt-label">Hours</span>
    </div>

    <span class="rt-sep" aria-hidden="true">:</span>

    <div class="rt-unit">
      <span class="rt-value">{parts.minutes}</span>
      <span class="rt-label">Minutes</span>
    </div>

    <span class="rt-sep" aria-hidden="true">:</span>

    <div class="rt-unit">
      <span class="rt-value">{parts.seconds}</span>
      <span class="rt-label">Seconds</span>
    </div>
  </div>
{/if}
