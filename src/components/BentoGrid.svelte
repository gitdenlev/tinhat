<script>
  import User from '@lucide/svelte/icons/user';
  import Cookie from '@lucide/svelte/icons/cookie';
  import ShieldCheck from '@lucide/svelte/icons/shield-check';

  const PRIVACY_ITEMS = [
    { icon: User, label: 'No accounts' },
    { icon: Cookie, label: 'No ad cookies' },
    { icon: ShieldCheck, label: 'No tracking' }
  ];

  // Static dust particles dissolving off the right side of the message bubble
  const DISSOLVE_DUST = [
    // Inner breakup band (x = 186..206)
    { x: 188, y: 24, r: 0.9, o: 0.55, b: true },
    { x: 194, y: 29, r: 1.2, o: 0.72, b: true },
    { x: 191, y: 36, r: 0.8, o: 0.58, b: false },
    { x: 197, y: 41, r: 1.3, o: 0.78, b: true },
    { x: 189, y: 48, r: 1.0, o: 0.65, b: false },
    { x: 196, y: 53, r: 1.4, o: 0.82, b: true },
    { x: 192, y: 60, r: 0.9, o: 0.64, b: true },
    { x: 199, y: 66, r: 1.1, o: 0.70, b: true },
    { x: 190, y: 73, r: 1.2, o: 0.62, b: false },
    { x: 198, y: 78, r: 0.85, o: 0.52, b: true },
    { x: 204, y: 33, r: 1.0, o: 0.66, b: true },
    { x: 202, y: 46, r: 0.75, o: 0.58, b: false },
    { x: 206, y: 51, r: 1.15, o: 0.74, b: true },
    { x: 203, y: 58, r: 0.9, o: 0.66, b: false },
    { x: 205, y: 69, r: 1.3, o: 0.76, b: true },
    { x: 201, y: 82, r: 0.8, o: 0.45, b: false },
    // Mid drifting plume (x = 208..232)
    { x: 211, y: 27, r: 0.9, o: 0.52, b: true },
    { x: 215, y: 35, r: 1.1, o: 0.64, b: true },
    { x: 210, y: 42, r: 0.8, o: 0.55, b: false },
    { x: 218, y: 48, r: 1.35, o: 0.76, b: true },
    { x: 213, y: 55, r: 0.95, o: 0.62, b: true },
    { x: 220, y: 61, r: 1.2, o: 0.72, b: true },
    { x: 214, y: 68, r: 0.85, o: 0.58, b: false },
    { x: 222, y: 74, r: 1.1, o: 0.65, b: true },
    { x: 216, y: 81, r: 0.8, o: 0.44, b: true },
    { x: 225, y: 22, r: 1.0, o: 0.48, b: false },
    { x: 227, y: 31, r: 0.85, o: 0.54, b: true },
    { x: 224, y: 41, r: 1.0, o: 0.56, b: false },
    { x: 229, y: 52, r: 0.9, o: 0.58, b: true },
    { x: 226, y: 65, r: 1.0, o: 0.55, b: true },
    { x: 230, y: 77, r: 0.85, o: 0.46, b: true },
    { x: 223, y: 87, r: 0.75, o: 0.36, b: false },
    // Outer fading wisps (x = 234..262)
    { x: 236, y: 17, r: 1.1, o: 0.44, b: true },
    { x: 241, y: 26, r: 0.85, o: 0.42, b: false },
    { x: 235, y: 37, r: 0.95, o: 0.46, b: true },
    { x: 244, y: 45, r: 0.75, o: 0.35, b: true },
    { x: 238, y: 56, r: 1.0, o: 0.42, b: true },
    { x: 246, y: 63, r: 0.8, o: 0.34, b: false },
    { x: 239, y: 72, r: 0.95, o: 0.40, b: true },
    { x: 248, y: 81, r: 0.85, o: 0.32, b: true },
    { x: 234, y: 89, r: 0.7, o: 0.28, b: false },
    { x: 252, y: 21, r: 0.75, o: 0.30, b: true },
    { x: 255, y: 36, r: 0.8, o: 0.28, b: false },
    { x: 258, y: 54, r: 0.7, o: 0.24, b: true },
    { x: 253, y: 71, r: 0.8, o: 0.26, b: true },
    { x: 244, y: 92, r: 0.7, o: 0.22, b: true }
  ];
</script>

<div class="lp-bento-grid">
  <!-- 1. Wide: Locked on your device (transparent silver vector illustration) -->
  <article class="lp-bento-card lp-bento-card--wide lp-bento-card--crypto">
    <div class="lp-bento-visual bv-stage-locked" aria-hidden="true">
      <svg class="bv-svg-locked" viewBox="0 0 286 154" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bl-glow" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stop-color="#dce4f0" stop-opacity="0.26" />
            <stop offset="50%" stop-color="#a5b0c2" stop-opacity="0.09" />
            <stop offset="100%" stop-color="#a5b0c2" stop-opacity="0" />
          </radialGradient>

          <linearGradient id="bl-bubble-fill" x1="8" y1="48" x2="128" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.075" />
            <stop offset="100%" stop-color="#d4d8e0" stop-opacity="0.025" />
          </linearGradient>

          <linearGradient id="bl-phone-stroke" x1="205" y1="8" x2="205" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#dfe4ee" stop-opacity="0.62" />
            <stop offset="72%" stop-color="#a7b0bf" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#a7b0bf" stop-opacity="0.1" />
          </linearGradient>

          <linearGradient id="bl-phone-fill" x1="205" y1="10" x2="205" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#27292e" stop-opacity="0.52" />
            <stop offset="60%" stop-color="#1b1c20" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#141416" stop-opacity="0.05" />
          </linearGradient>

          <linearGradient id="bl-shackle" x1="190" y1="54" x2="220" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f6f8fc" />
            <stop offset="55%" stop-color="#bfc7d4" />
            <stop offset="100%" stop-color="#87909f" />
          </linearGradient>

          <linearGradient id="bl-chrome" x1="184" y1="74" x2="228" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f2f5fa" />
            <stop offset="48%" stop-color="#cfd6e2" />
            <stop offset="100%" stop-color="#929baa" />
          </linearGradient>

          <linearGradient id="bl-ground" x1="126" y1="0" x2="282" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#d4d8e0" stop-opacity="0" />
            <stop offset="50%" stop-color="#d4d8e0" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#d4d8e0" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Soft ambient cool-silver glow behind phone & lock -->
        <ellipse cx="205" cy="84" rx="76" ry="68" fill="url(#bl-glow)" />

        <!-- Left message bubble -->
        <path
          d="M 22 48 H 116 C 123.7 48 130 54.3 130 62 V 88 C 130 95.7 123.7 102 116 102 H 114 V 114 L 101 102 H 22 C 14.3 102 8 95.7 8 88 V 62 C 8 54.3 14.3 48 22 48 Z"
          fill="url(#bl-bubble-fill)"
          stroke="#cfd6e2"
          stroke-opacity="0.28"
          stroke-width="1.35"
          stroke-linejoin="round"
        />
        <rect x="22" y="65" width="90" height="6.5" rx="3.25" fill="#dfe4ec" fill-opacity="0.34" />
        <rect x="22" y="79.5" width="66" height="6.5" rx="3.25" fill="#dfe4ec" fill-opacity="0.22" />

        <!-- Minimalist upright smartphone frame -->
        <path
          d="M 152 146 V 26 C 152 16.6 159.6 9 169 9 H 241 C 250.4 9 258 16.6 258 26 V 146"
          fill="url(#bl-phone-fill)"
          stroke="url(#bl-phone-stroke)"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <!-- Inner subtle screen border -->
        <path
          d="M 157.5 144 V 27.5 C 157.5 20.6 163.1 15 170 15 H 240 C 246.9 15 252.5 20.6 252.5 27.5 V 144"
          stroke="#eef2f8"
          stroke-opacity="0.11"
          stroke-width="1"
        />
        <!-- Top speaker notch -->
        <rect x="191" y="18.5" width="28" height="4.5" rx="2.25" fill="#0e0f12" stroke="#cfd6e2" stroke-opacity="0.24" stroke-width="0.8" />

        <!-- Subtle ground horizon hairline -->
        <rect x="128" y="145.5" width="154" height="1.2" rx="0.6" fill="url(#bl-ground)" />

        <!-- Padlock shackle -->
        <path
          d="M 192.5 78 V 66 C 192.5 59.1 198.1 53.5 205 53.5 C 211.9 53.5 217.5 59.1 217.5 66 V 78"
          stroke="url(#bl-shackle)"
          stroke-width="6.2"
          stroke-linecap="round"
        />
        <!-- Padlock body -->
        <rect x="183.5" y="76" width="43" height="39" rx="7.5" fill="url(#bl-chrome)" />
        <!-- Subtle top bevel highlight on lock body -->
        <rect x="184.5" y="77" width="41" height="37" rx="6.8" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1" />
        <!-- Keyhole -->
        <circle cx="205" cy="92.5" r="4.1" fill="#181a1f" />
        <path d="M 203.2 94.5 L 202.2 104.5 H 207.8 L 206.8 94.5 Z" fill="#181a1f" />
      </svg>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Locked in your browser</h3>
      <p class="lp-bento-desc">
        Your message is encrypted right on your device before anything leaves it. Only unreadable scrambled text is ever stored.
      </p>
    </div>
  </article>

  <!-- 2. Narrow: Dissolving message bubble (transparent silver vector illustration) -->
  <article class="lp-bento-card lp-bento-card--narrow lp-bento-card--burn">
    <div class="lp-bento-visual bv-stage-disappear" aria-hidden="true">
      <svg class="bv-svg-disappear" viewBox="0 0 276 112" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bd-dust-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#dce4f0" stop-opacity="0.22" />
            <stop offset="60%" stop-color="#a5b0c2" stop-opacity="0.07" />
            <stop offset="100%" stop-color="#a5b0c2" stop-opacity="0" />
          </radialGradient>

          <linearGradient id="bd-fade-grad" x1="138" y1="0" x2="212" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="white" stop-opacity="1" />
            <stop offset="52%" stop-color="white" stop-opacity="0.58" />
            <stop offset="100%" stop-color="white" stop-opacity="0" />
          </linearGradient>

          <mask id="bd-dissolve-mask">
            <rect x="0" y="0" width="276" height="112" fill="url(#bd-fade-grad)" />
          </mask>

          <linearGradient id="bd-bubble-fill" x1="20" y1="22" x2="216" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.075" />
            <stop offset="100%" stop-color="#d4d8e0" stop-opacity="0.025" />
          </linearGradient>

          <linearGradient id="bd-bar-1" x1="86" y1="0" x2="206" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#dfe4ec" stop-opacity="0.46" />
            <stop offset="72%" stop-color="#cfd6e2" stop-opacity="0.24" />
            <stop offset="100%" stop-color="#cfd6e2" stop-opacity="0" />
          </linearGradient>

          <linearGradient id="bd-bar-2" x1="86" y1="0" x2="196" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#c9d0dc" stop-opacity="0.34" />
            <stop offset="72%" stop-color="#bfc7d4" stop-opacity="0.16" />
            <stop offset="100%" stop-color="#bfc7d4" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Soft cool-silver nebula behind the dissolving dust -->
        <ellipse cx="212" cy="54" rx="54" ry="42" fill="url(#bd-dust-glow)" />

        <!-- Message bubble masked to dissolve softly on the right -->
        <g mask="url(#bd-dissolve-mask)">
          <path
            d="M 38 22 H 204 C 212.8 22 220 29.2 220 38 V 70 C 220 78.8 212.8 86 204 86 H 52 L 38 99 V 86 C 29.2 86 22 78.8 22 70 V 38 C 22 29.2 29.2 22 38 22 Z"
            fill="url(#bd-bubble-fill)"
            stroke="#cfd6e2"
            stroke-opacity="0.28"
            stroke-width="1.4"
            stroke-linejoin="round"
          />

          <!-- Clean clock icon inside bubble -->
          <circle cx="55" cy="54" r="15.5" stroke="#dce2ec" stroke-opacity="0.72" stroke-width="1.75" />
          <path
            d="M 55 45.5 V 54.5 L 61 58.2"
            stroke="#eef2f8"
            stroke-opacity="0.88"
            stroke-width="1.85"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <!-- Two fading text lines -->
          <rect x="86" y="42.5" width="118" height="7" rx="3.5" fill="url(#bd-bar-1)" />
          <rect x="86" y="58.5" width="104" height="7" rx="3.5" fill="url(#bd-bar-2)" />
        </g>

        <!-- Static dispersing silver dust particles -->
        <g>
          {#each DISSOLVE_DUST as d}
            <circle
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill={d.b ? '#eef3fa' : '#b7c1d1'}
              fill-opacity={d.o}
            />
          {/each}
        </g>
      </svg>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Deleted on first view</h3>
      <p class="lp-bento-desc">
        Once opened, or when the timer runs out, the secret is wiped permanently.
      </p>
    </div>
  </article>

  <!-- 3. Narrow: Simple privacy checklist -->
  <article class="lp-bento-card lp-bento-card--narrow lp-bento-card--zero">
    <div class="lp-bento-visual bv-stage-privacy" aria-hidden="true">
      <ul class="bv-checklist">
        {#each PRIVACY_ITEMS as item}
          {@const Icon = item.icon}
          <li class="bv-checklist-item">
            <span class="bv-checklist-icon">
              <Icon size={26} strokeWidth={1.6} />
            </span>
            <span class="bv-checklist-label">{item.label}</span>
          </li>
        {/each}
      </ul>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">Zero accounts or tracking</h3>
      <p class="lp-bento-desc">
        No sign-ups, emails, passwords, or ad cookies. Just write, lock, and share.
      </p>
    </div>
  </article>

  <!-- 4. Wide: No app required (laptop + phone transparent silver vector) -->
  <article class="lp-bento-card lp-bento-card--wide lp-bento-card--link">
    <div class="lp-bento-visual bv-stage-devices" aria-hidden="true">
      <svg class="bv-svg-devices" viewBox="0 0 320 154" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bdv-glow" cx="52%" cy="50%" r="48%">
            <stop offset="0%" stop-color="#dce4f0" stop-opacity="0.2" />
            <stop offset="55%" stop-color="#a5b0c2" stop-opacity="0.06" />
            <stop offset="100%" stop-color="#a5b0c2" stop-opacity="0" />
          </radialGradient>

          <linearGradient id="bdv-frame" x1="176" y1="8" x2="176" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#dfe4ee" stop-opacity="0.54" />
            <stop offset="100%" stop-color="#8b94a4" stop-opacity="0.26" />
          </linearGradient>

          <linearGradient id="bdv-screen" x1="176" y1="10" x2="176" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#25272c" stop-opacity="0.88" />
            <stop offset="100%" stop-color="#141518" stop-opacity="0.92" />
          </linearGradient>

          <linearGradient id="bdv-base" x1="66" y1="138" x2="294" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7c8494" stop-opacity="0.55" />
            <stop offset="22%" stop-color="#cfd6e2" stop-opacity="0.72" />
            <stop offset="50%" stop-color="#eef2f8" stop-opacity="0.82" />
            <stop offset="78%" stop-color="#cfd6e2" stop-opacity="0.72" />
            <stop offset="100%" stop-color="#7c8494" stop-opacity="0.55" />
          </linearGradient>

          <linearGradient id="bdv-phone-fill" x1="88" y1="36" x2="88" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#222429" />
            <stop offset="100%" stop-color="#131417" />
          </linearGradient>

          <linearGradient id="bdv-bubble-fill" x1="130" y1="50" x2="246" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.09" />
            <stop offset="100%" stop-color="#d4d8e0" stop-opacity="0.03" />
          </linearGradient>
        </defs>

        <!-- Soft ambient silver glow behind devices -->
        <ellipse cx="176" cy="78" rx="124" ry="64" fill="url(#bdv-glow)" />

        <!-- Laptop lid / bezel -->
        <rect
          x="84"
          y="10"
          width="192"
          height="126"
          rx="10"
          fill="url(#bdv-screen)"
          stroke="url(#bdv-frame)"
          stroke-width="1.5"
        />
        <!-- Inner display recess -->
        <rect
          x="90"
          y="16"
          width="180"
          height="112"
          rx="5"
          fill="#151619"
          stroke="#ffffff"
          stroke-opacity="0.06"
          stroke-width="0.9"
        />
        <!-- Laptop camera dot -->
        <circle cx="180" cy="13" r="1.2" fill="#8b94a4" fill-opacity="0.65" />

        <!-- Browser window inside laptop -->
        <rect
          x="104"
          y="26"
          width="152"
          height="92"
          rx="6"
          fill="#1c1e22"
          stroke="#d4d8e0"
          stroke-opacity="0.14"
          stroke-width="1"
        />
        <!-- Browser top chrome bar -->
        <path
          d="M 104 32 C 104 28.7 106.7 26 110 26 H 250 C 253.3 26 256 28.7 256 32 V 39 H 104 V 32 Z"
          fill="#ffffff"
          fill-opacity="0.045"
        />
        <line x1="104" y1="39" x2="256" y2="39" stroke="#ffffff" stroke-opacity="0.07" stroke-width="0.9" />
        <!-- Window dots (muted site tones) -->
        <circle cx="113" cy="32.5" r="2" fill="#d4d8e0" fill-opacity="0.32" />
        <circle cx="120" cy="32.5" r="2" fill="#d4d8e0" fill-opacity="0.24" />
        <circle cx="127" cy="32.5" r="2" fill="#d4d8e0" fill-opacity="0.18" />
        <!-- URL bar pill -->
        <rect x="148" y="29.5" width="64" height="6" rx="3" fill="#ffffff" fill-opacity="0.08" />

        <!-- Message bubble inside browser viewport -->
        <path
          d="M 134 52 H 230 C 234.4 52 238 55.6 238 60 V 80 C 238 84.4 234.4 88 230 88 H 142 L 134 96 V 88 C 129.6 88 126 84.4 126 80 V 60 C 126 55.6 129.6 52 134 52 Z"
          fill="url(#bdv-bubble-fill)"
          stroke="#cfd6e2"
          stroke-opacity="0.24"
          stroke-width="1.15"
          stroke-linejoin="round"
        />
        <!-- Clock icon in browser bubble -->
        <circle cx="144" cy="70" r="8.5" stroke="#dce2ec" stroke-opacity="0.68" stroke-width="1.25" />
        <path
          d="M 144 65.5 V 70.3 L 147.4 72.3"
          stroke="#eef2f8"
          stroke-opacity="0.82"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- Text bars in browser bubble -->
        <rect x="160" y="64" width="62" height="4.5" rx="2.25" fill="#dfe4ec" fill-opacity="0.38" />
        <rect x="160" y="72.5" width="48" height="4.5" rx="2.25" fill="#cfd6e2" fill-opacity="0.24" />

        <!-- Laptop metallic base lip -->
        <path
          d="M 68 136 H 292 C 292 140.4 287.5 143.5 281 143.5 H 79 C 72.5 143.5 68 140.4 68 136 Z"
          fill="url(#bdv-base)"
        />
        <!-- Center thumb notch on laptop base -->
        <path
          d="M 164 136 H 196 C 195.2 138.2 193.5 139.2 191 139.2 H 169 C 166.5 139.2 164.8 138.2 164 136 Z"
          fill="#1b1d22"
          fill-opacity="0.55"
        />

        <!-- Soft separation shadow behind foreground phone -->
        <rect x="52" y="40" width="68" height="110" rx="14" fill="#09090b" fill-opacity="0.65" />

        <!-- Foreground smartphone -->
        <rect
          x="50"
          y="36"
          width="66"
          height="110"
          rx="13"
          fill="url(#bdv-phone-fill)"
          stroke="url(#bdv-frame)"
          stroke-width="1.6"
        />
        <!-- Inner phone glass border -->
        <rect
          x="54"
          y="40"
          width="58"
          height="102"
          rx="9.5"
          stroke="#ffffff"
          stroke-opacity="0.08"
          stroke-width="0.85"
        />
        <!-- Dynamic Island pill -->
        <rect x="74" y="44.5" width="18" height="3.8" rx="1.9" fill="#0d0e11" stroke="#cfd6e2" stroke-opacity="0.2" stroke-width="0.65" />

        <!-- Message bubble inside phone screen -->
        <path
          d="M 66 76 H 100 C 102.8 76 105 78.2 105 81 V 94 C 105 96.8 102.8 99 100 99 H 72 L 66 105 V 99 C 63.2 99 61 96.8 61 94 V 81 C 61 78.2 63.2 76 66 76 Z"
          fill="url(#bdv-bubble-fill)"
          stroke="#cfd6e2"
          stroke-opacity="0.28"
          stroke-width="1.1"
          stroke-linejoin="round"
        />
        <rect x="68" y="83" width="29" height="3.6" rx="1.8" fill="#dfe4ec" fill-opacity="0.42" />
        <rect x="68" y="89.5" width="21" height="3.6" rx="1.8" fill="#cfd6e2" fill-opacity="0.26" />
      </svg>
    </div>

    <div class="lp-bento-copy">
      <h3 class="lp-bento-title">No app required</h3>
      <p class="lp-bento-desc">
        Works instantly on any phone, tablet, or computer directly in the browser. No downloads, no installs, no setup.
      </p>
    </div>
  </article>
</div>
