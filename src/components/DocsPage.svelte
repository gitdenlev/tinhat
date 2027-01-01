<script>
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';

  let {
    title,
    updatedAt = 'Updated Jan 2027',
    pages = []
  } = $props();

  let currentPage = $state(0);
  /** 'next' | 'prev' */
  let navDir = $state('next');
  let touchStartX = 0;
  let touchStartY = 0;

  let totalPages = $derived(pages.length);
  let isLastPage = $derived(currentPage >= totalPages - 1);
  let isFirstPage = $derived(currentPage === 0);
  let activePage = $derived(pages[currentPage] ?? { sections: [] });

  function nextPage() {
    if (isLastPage) return;
    navDir = 'next';
    currentPage += 1;
  }

  function prevPage() {
    if (isFirstPage) return;
    navDir = 'prev';
    currentPage -= 1;
  }

  function handleKeydown(e) {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight' && !isLastPage) {
      e.preventDefault();
      nextPage();
    } else if (e.key === 'ArrowLeft' && !isFirstPage) {
      e.preventDefault();
      prevPage();
    }
  }

  function handleTouchStart(e) {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }

  function handleTouchEnd(e) {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) nextPage();
      else prevPage();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="docs-page">
  <div class="docs-container">
    <div
      class="doc-sheet-wrap"
      role="region"
      aria-label={title}
      ontouchstart={handleTouchStart}
      ontouchend={handleTouchEnd}
    >
      <!-- Subtle stacked sheets behind the main document -->
      <div class="doc-sheets-back" aria-hidden="true"></div>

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

      <article class="doc-sheet">
        <h1 class="sr-only">{title}</h1>

        <!-- Grid-locked body stage: height always matches the tallest page -->
        <div class="docs-body-stage">
          {#each pages as page}
            <div class="docs-body docs-body--sizer" aria-hidden="true">
              {#each page.sections as section}
                <section class="docs-section">
                  <h3>{section.heading}</h3>
                  {#each section.paragraphs as paragraph}
                    <p>{paragraph}</p>
                  {/each}
                </section>
              {/each}
            </div>
          {/each}

          {#key currentPage}
            <div
              class="docs-body docs-body--active"
              class:is-from-right={navDir === 'next'}
              class:is-from-left={navDir === 'prev'}
              aria-live="polite"
            >
              {#each activePage.sections as section}
                <section class="docs-section">
                  <h3>{section.heading}</h3>
                  {#each section.paragraphs as paragraph}
                    <p>{paragraph}</p>
                  {/each}
                </section>
              {/each}
            </div>
          {/key}
        </div>

        {#if totalPages > 1}
          <div class="doc-sheet-footer">
            <button
              type="button"
              class="doc-nav-btn"
              disabled={isFirstPage}
              aria-label="Previous page"
              onclick={prevPage}
            >
              <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div
              class="doc-page-dots"
              role="status"
              aria-label="Page {currentPage + 1} of {totalPages}"
            >
              {#each pages as _, idx}
                <span
                  class="doc-page-dot"
                  class:is-active={idx === currentPage}
                  aria-hidden="true"
                ></span>
              {/each}
            </div>

            <button
              type="button"
              class="doc-nav-btn"
              disabled={isLastPage}
              aria-label="Next page"
              onclick={nextPage}
            >
              <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        {/if}

        <!-- Purely decorative folded bottom-right corner -->
        <span class="doc-dog-ear" aria-hidden="true"></span>
      </article>
    </div>
  </div>
</div>
