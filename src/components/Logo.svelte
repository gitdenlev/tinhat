<script>
  // Foil-hat mark: a cone with a bent tip and a crimped brim. Three strokes,
  // drawn in currentColor so it follows the surrounding text colour.
  let { size = 26, strokeWidth = 1.8, class: className = '' } = $props();
</script>

<svg
  class={className}
  viewBox="0 0 24 24"
  width={size}
  height={size}
  fill="none"
  stroke="currentColor"
  stroke-width={strokeWidth}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  <path d="M7 17.6C8.8 12.6 10.2 8.4 11.3 5.6C11.9 4 13.5 3.4 14.8 4.5" />
  <path d="M12.4 4.7C14 8.8 15.6 13 17 17.6" />
  <path d="M3.5 17.2L6.2 18.9L9 19.6L12 19.2L15 19.6L17.8 18.9L20.5 17.2" />
</svg>
