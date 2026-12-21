import { untrack } from 'svelte';

/**
 * Client-side ticking countdown based on the server's initial remaining duration.
 * Runs purely in the browser (no extra server requests) and calls `onExpire` at zero.
 */
export function useCountdown({ active, onExpire }) {
  let seconds = $state(null);
  let startToken = $state(0);

  $effect(() => {
    const token = startToken;
    if (!token || !active()) return;

    const initial = untrack(() => seconds);
    if (initial === null) return;

    if (initial <= 0) {
      onExpire();
      return;
    }

    const deadline = Date.now() + initial * 1000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      seconds = left;
      if (left <= 0) {
        clearInterval(interval);
        onExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  });

  return {
    get seconds() {
      return seconds;
    },
    set seconds(value) {
      seconds = value;
      if (value !== null) {
        startToken += 1;
      }
    }
  };
}
