<script>
  let {
    title,
    updatedAt = 'Updated Oct 2026',
    children
  } = $props();
</script>

<div class="docs-page">
  <div class="docs-container">
    <div class="doc-sheet-wrap">
      <!-- Subtle stacked sheets edge behind the main document -->
      <div class="doc-sheets-back" aria-hidden="true"></div>

      <article class="doc-sheet">
        <!-- Pinned sticky label + metallic paperclip on the top-left -->
        <div class="doc-pin-group" aria-hidden="true">
          <div class="doc-sticker">
            <span class="sticker-title">{title}</span>
            {#if updatedAt}
              <span class="sticker-sub">{updatedAt}</span>
            {/if}
          </div>
          <svg
            class="doc-paperclip"
            viewBox="0 0 38 78"
            width="30"
            height="62"
            fill="none"
          >
            <defs>
              <linearGradient id="clipMetal" x1="0" y1="0" x2="38" y2="78" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#f3f1ec" />
                <stop offset="30%" stop-color="#a8a39a" />
                <stop offset="55%" stop-color="#e5e1d8" />
                <stop offset="85%" stop-color="#6d6860" />
                <stop offset="100%" stop-color="#c9c4ba" />
              </linearGradient>
            </defs>
            <path
              d="M 11 26 L 11 58 C 11 66.5, 25 66.5, 25 58 L 25 14 C 25 4, 8 4, 8 14 L 8 53 C 8 60, 21 60, 21 53 L 21 21"
              stroke="rgba(0, 0, 0, 0.55)"
              stroke-width="4.2"
              stroke-linecap="round"
              transform="translate(2, 3)"
            />
            <path
              d="M 11 26 L 11 58 C 11 66.5, 25 66.5, 25 58 L 25 14 C 25 4, 8 4, 8 14 L 8 53 C 8 60, 21 60, 21 53 L 21 21"
              stroke="url(#clipMetal)"
              stroke-width="3.2"
              stroke-linecap="round"
            />
            <path
              d="M 24.4 16 L 24.4 56 M 8.6 15 L 8.6 51"
              stroke="rgba(255, 255, 255, 0.55)"
              stroke-width="0.9"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <h1 class="sr-only">{title}</h1>

        <div class="docs-body">
          {@render children()}
        </div>

        <!-- Subtle folded bottom-right corner (dog-ear) -->
        <span class="doc-dog-ear" aria-hidden="true"></span>
      </article>
    </div>
  </div>
</div>
