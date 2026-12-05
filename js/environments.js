/* ==========================================================================
   FIND THE RIGHT MEOW — 5 Lovingly Illustrated Kawaii Game Environments
   1. Frühlingsgarten   2. Nachtgarten   3. Japanischer Garten
   4. Süßer Katzenpark  5. Winterlandschaft
   Pure crisp vector/CSS scenery — zero broken URLs, never obscures the board!
   ========================================================================== */

window.GameEnvironments = (function () {
  const O = '#4A2C1D';

  function renderBackdrop(envId) {
    switch (envId) {
      case 'night':   return renderNightGarden();
      case 'japan':   return renderJapaneseGarden();
      case 'catpark': return renderCatPark();
      case 'winter':  return renderWinterLand();
      case 'spring':
      default:        return renderSpringGarden();
    }
  }

  /* 1. FRÜHLINGSGARTEN: Blumen, Bäume & animierte Schmetterlinge */
  function renderSpringGarden() {
    return `
      <div class="env-backdrop env-spring" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="spSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#9CD9FF"/>
              <stop offset="60%" stop-color="#DFF5FF"/>
              <stop offset="100%" stop-color="#FFF5E8"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#spSky)"/>
          <!-- Soft sun & fluffy clouds -->
          <circle cx="1030" cy="115" r="56" fill="#FFF199" opacity="0.9"/>
          <g fill="#FFFFFF" opacity="0.92">
            <ellipse cx="180" cy="120" rx="74" ry="30"/><ellipse cx="225" cy="110" rx="52" ry="26"/>
            <ellipse cx="760" cy="100" rx="68" ry="26"/><ellipse cx="808" cy="112" rx="48" ry="22"/>
          </g>
          <!-- Rolling pastel hills -->
          <path d="M0 570 Q280 470 590 555 T1200 530 L1200 800 L0 800 Z" fill="#B5EBA3"/>
          <path d="M0 640 Q340 560 720 630 T1200 610 L1200 800 L0 800 Z" fill="#8CD97A"/>
          <!-- Wooden garden fence -->
          <g fill="#F0B982" stroke="${O}" stroke-width="3">
            ${[40, 90, 140, 190, 980, 1030, 1080, 1130].map(x => `<rect x="${x}" y="535" width="22" height="72" rx="6"/>`).join('')}
            <rect x="25" y="560" width="205" height="12" rx="4"/>
            <rect x="965" y="560" width="205" height="12" rx="4"/>
          </g>
          <!-- Left blooming blossom tree -->
          <g transform="translate(20, 290)">
            <rect x="52" y="160" width="38" height="150" rx="12" fill="#A96E48" stroke="${O}" stroke-width="4"/>
            <circle cx="72" cy="130" r="78" fill="#FFB7D5" stroke="${O}" stroke-width="4"/>
            <circle cx="28" cy="162" r="52" fill="#FFC9E0" stroke="${O}" stroke-width="4"/>
            <circle cx="118" cy="162" r="52" fill="#FFA6CC" stroke="${O}" stroke-width="4"/>
          </g>
          <!-- Right lush green apple tree -->
          <g transform="translate(1010, 310)">
            <rect x="64" y="150" width="36" height="140" rx="12" fill="#A96E48" stroke="${O}" stroke-width="4"/>
            <circle cx="82" cy="115" r="74" fill="#86D97B" stroke="${O}" stroke-width="4"/>
            <circle cx="40" cy="150" r="48" fill="#9EE693" stroke="${O}" stroke-width="4"/>
            <circle cx="124" cy="150" r="48" fill="#76CC6B" stroke="${O}" stroke-width="4"/>
            <circle cx="62" cy="108" r="10" fill="#FF7B9C"/><circle cx="104" cy="134" r="10" fill="#FF7B9C"/>
          </g>
          <!-- Flowers on grass -->
          ${[[95,705,'#FF9EC7'],[165,735,'#FFE066'],[245,710,'#FFFFFF'],[955,720,'#FF9EC7'],[1045,745,'#C7B8FF'],[1120,700,'#FFE066']].map(([x,y,col]) => `
            <g transform="translate(${x},${y})">
              <circle cx="0" cy="-8" r="7" fill="${col}"/><circle cx="8" cy="0" r="7" fill="${col}"/>
              <circle cx="0" cy="8" r="7" fill="${col}"/><circle cx="-8" cy="0" r="7" fill="${col}"/>
              <circle cx="0" cy="0" r="5" fill="#FFCE45"/>
            </g>`).join('')}
        </svg>
        <!-- Animated butterflies -->
        <span class="env-float-item bf-1">🦋</span>
        <span class="env-float-item bf-2">🦋</span>
        <span class="env-float-item bf-3">🌼</span>
      </div>`;
  }

  /* 2. NACHTGARTEN: Sterne, Mond & leuchtende Laternen */
  function renderNightGarden() {
    return `
      <div class="env-backdrop env-night" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="ngSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1E1B4B"/>
              <stop offset="55%" stop-color="#3B357A"/>
              <stop offset="100%" stop-color="#5B4D9C"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#ngSky)"/>
          <!-- Glowing full moon -->
          <circle cx="1040" cy="125" r="58" fill="#FFF3A3" opacity="0.25"/>
          <circle cx="1040" cy="125" r="42" fill="#FFF6BA"/>
          <!-- Twinkling stars -->
          ${[[90,80,4],[190,145,3],[320,65,4.5],[480,115,3],[650,70,4],[840,130,3.5],[930,68,4],[1140,210,3],[125,240,3.5],[1090,280,4]].map(([x,y,r]) =>
            `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF7C2" class="twinkle-star"/>`).join('')}
          <!-- Silhouette castle on right -->
          <g fill="#2C265E" opacity="0.9">
            <rect x="1030" y="390" width="90" height="190"/>
            <polygon points="1020,390 1075,310 1130,390"/>
            <rect x="1062" y="440" width="24" height="36" rx="12" fill="#FFE082"/>
          </g>
          <!-- Night hills -->
          <path d="M0 580 Q320 500 640 570 T1200 540 L1200 800 L0 800 Z" fill="#3B3370"/>
          <path d="M0 650 Q380 585 760 640 T1200 620 L1200 800 L0 800 Z" fill="#2B2559"/>
          <!-- Glowing garden lanterns left & right -->
          ${[110, 1085].map(x => `
            <g transform="translate(${x}, 480)">
              <rect x="-26" y="75" width="52" height="150" rx="8" fill="#6F669E" stroke="${O}" stroke-width="3.5"/>
              <circle cx="0" cy="36" r="46" fill="#FFE066" opacity="0.22"/>
              <rect x="-18" y="14" width="36" height="48" rx="6" fill="#FFF099" stroke="${O}" stroke-width="3.5"/>
              <polygon points="-26,16 0,-8 26,16" fill="#463E75" stroke="${O}" stroke-width="3.5"/>
            </g>`).join('')}
          <!-- Purple night flowers -->
          ${[[70,715],[155,740],[210,705],[990,730],[1070,715],[1140,745]].map(([x,y]) =>
            `<circle cx="${x}" cy="${y}" r="11" fill="#C79EF7"/><circle cx="${x}" cy="${y}" r="4.5" fill="#FFF3A3"/>`).join('')}
        </svg>
        <span class="env-float-item ff-1">✨</span>
        <span class="env-float-item ff-2">✨</span>
        <span class="env-float-item ff-3">⭐</span>
      </div>`;
  }

  /* 3. JAPANISCHER GARTEN: Kirschblüten, Torii-Tor & Teich */
  function renderJapaneseGarden() {
    return `
      <div class="env-backdrop env-japan" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="jpSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#C9A8F5"/>
              <stop offset="50%" stop-color="#FFC2D9"/>
              <stop offset="100%" stop-color="#FFE2B3"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#jpSky)"/>
          <!-- Golden sunset sun -->
          <circle cx="930" cy="410" r="76" fill="#FFF3A8" opacity="0.9"/>
          <!-- Distant Fuji silhouette -->
          <polygon points="360,540 600,320 840,540" fill="#B59AD8" opacity="0.55"/>
          <polygon points="540,375 600,320 660,375 628,386 600,368 572,386" fill="#FFFFFF" opacity="0.8"/>
          <!-- Serene Koi Pond -->
          <rect x="0" y="535" width="1200" height="265" fill="#82BCEB"/>
          <ellipse cx="930" cy="610" rx="180" ry="26" fill="#FFE99E" opacity="0.45"/>
          <!-- Koi fish & lily pads -->
          <ellipse cx="180" cy="685" rx="34" ry="14" fill="#6EC97E" stroke="${O}" stroke-width="2.5"/>
          <ellipse cx="1010" cy="700" rx="38" ry="15" fill="#6EC97E" stroke="${O}" stroke-width="2.5"/>
          <circle cx="1010" cy="694" r="9" fill="#FFB3D5"/>
          <ellipse cx="265" cy="725" rx="22" ry="9" fill="#FF8C5A"/>
          <!-- Red Torii Gate on left -->
          <g transform="translate(55, 365)">
            <rect x="26" y="44" width="22" height="190" fill="#E85A50" stroke="${O}" stroke-width="3.5"/>
            <rect x="136" y="44" width="22" height="190" fill="#E85A50" stroke="${O}" stroke-width="3.5"/>
            <path d="M0 30 Q92 48 184 30 L176 52 Q92 66 8 52 Z" fill="#E85A50" stroke="${O}" stroke-width="3.5"/>
            <rect x="16" y="76" width="152" height="18" rx="4" fill="#E85A50" stroke="${O}" stroke-width="3.5"/>
          </g>
          <!-- Traditional Tea House silhouette on right -->
          <g transform="translate(980, 410)">
            <rect x="24" y="76" width="140" height="110" fill="#8A5A44" stroke="${O}" stroke-width="3.5"/>
            <rect x="52" y="102" width="38" height="48" fill="#FFE699" stroke="${O}" stroke-width="3"/>
            <rect x="102" y="102" width="38" height="48" fill="#FFE699" stroke="${O}" stroke-width="3"/>
            <path d="M0 80 Q94 12 188 80 Z" fill="#5D486E" stroke="${O}" stroke-width="4"/>
          </g>
          <!-- Sakura canopy corners -->
          <circle cx="40" cy="140" r="110" fill="#FFB3D5" opacity="0.92"/>
          <circle cx="145" cy="85" r="85" fill="#FFCBE3" opacity="0.9"/>
          <circle cx="1160" cy="120" r="105" fill="#FFB3D5" opacity="0.9"/>
        </svg>
        <span class="env-float-item sp-1">🌸</span>
        <span class="env-float-item sp-2">🌸</span>
        <span class="env-float-item sp-3">🌸</span>
      </div>`;
  }

  /* 4. SÜSSER KATZENPARK: Katzenhäuser, Kratz-Türme & Spielzeug */
  function renderCatPark() {
    return `
      <div class="env-backdrop env-catpark" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="cpSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#C8ECFF"/>
              <stop offset="60%" stop-color="#FFF0F7"/>
              <stop offset="100%" stop-color="#FFF8E2"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#cpSky)"/>
          <!-- Soft pastel rainbow -->
          <path d="M120 560 A480 380 0 0 1 1080 560" fill="none" stroke="#FFB8D2" stroke-width="26" opacity="0.45"/>
          <path d="M150 560 A450 350 0 0 1 1050 560" fill="none" stroke="#FFEE9E" stroke-width="26" opacity="0.45"/>
          <path d="M180 560 A420 320 0 0 1 1020 560" fill="none" stroke="#B3E0FF" stroke-width="26" opacity="0.45"/>
          <!-- Park meadow -->
          <path d="M0 570 Q320 510 600 565 T1200 550 L1200 800 L0 800 Z" fill="#A6E69D"/>
          <path d="M0 660 Q360 600 720 655 T1200 640 L1200 800 L0 800 Z" fill="#89D67F"/>
          <!-- Cute Cat-Ear House on Left -->
          <g transform="translate(40, 400)">
            <polygon points="32,78 52,20 90,70" fill="#FF9EC7" stroke="${O}" stroke-width="4"/>
            <polygon points="168,78 148,20 110,70" fill="#FF9EC7" stroke="${O}" stroke-width="4"/>
            <rect x="26" y="74" width="148" height="132" rx="18" fill="#FFF4E6" stroke="${O}" stroke-width="4"/>
            <path d="M74 206 V142 Q100 120 126 142 V206 Z" fill="#8A5A44" stroke="${O}" stroke-width="3.5"/>
            <circle cx="100" cy="104" r="18" fill="#BDE6FF" stroke="${O}" stroke-width="3.5"/>
          </g>
          <!-- Giant Cat Tree Tower on Right -->
          <g transform="translate(1000, 340)">
            <rect x="64" y="80" width="34" height="210" fill="#DFAA74" stroke="${O}" stroke-width="4"/>
            <rect x="20" y="60" width="122" height="26" rx="12" fill="#FFB7D5" stroke="${O}" stroke-width="4"/>
            <rect x="30" y="155" width="102" height="24" rx="11" fill="#DCC8FF" stroke="${O}" stroke-width="4"/>
            <rect x="16" y="265" width="130" height="26" rx="12" fill="#FFE08A" stroke="${O}" stroke-width="4"/>
          </g>
          <!-- Park toys (giant yarn balls) -->
          <circle cx="165" cy="705" r="28" fill="#85D4FF" stroke="${O}" stroke-width="3.5"/>
          <circle cx="1055" cy="715" r="30" fill="#FF9EC7" stroke="${O}" stroke-width="3.5"/>
        </svg>
        <span class="env-float-item bf-1">🧶</span>
        <span class="env-float-item bf-2">🐾</span>
        <span class="env-float-item bf-3">🎀</span>
      </div>`;
  }

  /* 5. WINTERLANDSCHAFT: Schnee, gemütliche Häuser & Schneeflocken */
  function renderWinterLand() {
    return `
      <div class="env-backdrop env-winter" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="wiSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8EBCE8"/>
              <stop offset="55%" stop-color="#CDE6FA"/>
              <stop offset="100%" stop-color="#F2F8FF"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#wiSky)"/>
          <!-- Snow hills -->
          <path d="M0 560 Q300 475 620 550 T1200 525 L1200 800 L0 800 Z" fill="#E8F4FF"/>
          <path d="M0 645 Q350 580 730 640 T1200 615 L1200 800 L0 800 Z" fill="#FFFFFF"/>
          <!-- Snowy Pine Trees Left -->
          ${[[55,440],[145,470],[1105,455]].map(([x,y]) => `
            <g transform="translate(${x},${y})">
              <rect x="26" y="105" width="18" height="44" fill="#8C5A3C" stroke="${O}" stroke-width="3"/>
              <polygon points="35,0 -5,65 75,65" fill="#63A882" stroke="${O}" stroke-width="3.5"/>
              <polygon points="35,40 -12,112 82,112" fill="#529470" stroke="${O}" stroke-width="3.5"/>
              <polygon points="35,0 16,30 54,30" fill="#FFFFFF"/>
            </g>`).join('')}
          <!-- Cozy glowing winter cottage right -->
          <g transform="translate(960, 445)">
            <rect x="115" y="10" width="22" height="48" fill="#B86B52" stroke="${O}" stroke-width="3.5"/>
            <rect x="20" y="68" width="134" height="106" rx="10" fill="#E8B88A" stroke="${O}" stroke-width="4"/>
            <polygon points="4,72 87,12 170,72" fill="#FFFFFF" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <rect x="44" y="102" width="34" height="36" rx="6" fill="#FFE680" stroke="${O}" stroke-width="3"/>
            <rect x="98" y="102" width="34" height="36" rx="6" fill="#FFE680" stroke="${O}" stroke-width="3"/>
          </g>
        </svg>
        <span class="env-float-item sn-1">❄️</span>
        <span class="env-float-item sn-2">❄️</span>
        <span class="env-float-item sn-3">❄️</span>
        <span class="env-float-item sn-4">✨</span>
      </div>`;
  }

  return { renderBackdrop };
})();
