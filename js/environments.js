/* ==========================================================================
   FIND THE RIGHT MEOW — Hand-Crafted Storybook Game Worlds & Title Parlor
   • Dedicated Cozy Sunlit Cat Veranda Title Scene (Zero AI look, Zero emojis!)
   • 5 Illustrated Switchable Puzzle Environments with Bespoke SVG Particles
   ========================================================================== */

window.GameEnvironments = (function () {
  const O = '#3E271A';

  function svgParticle(type) {
    if (type === 'butterfly') {
      return `<svg viewBox="0 0 32 32" class="env-p-svg"><path d="M16 15 C10 6, 3 8, 6 16 C3 22, 10 25, 16 17 Z" fill="#F2B5C4" stroke="${O}" stroke-width="1.8"/><path d="M16 15 C22 6, 29 8, 26 16 C29 22, 22 25, 16 17 Z" fill="#F6D582" stroke="${O}" stroke-width="1.8"/><line x1="16" y1="10" x2="16" y2="23" stroke="${O}" stroke-width="2" stroke-linecap="round"/></svg>`;
    }
    if (type === 'petal') {
      return `<svg viewBox="0 0 24 24" class="env-p-svg"><path d="M12 4 C17 7, 19 14, 12 20 C5 14, 7 7, 12 4 Z" fill="#F4BDCB" stroke="${O}" stroke-width="1.4"/></svg>`;
    }
    if (type === 'star') {
      return `<svg viewBox="0 0 24 24" class="env-p-svg"><polygon points="12,3 14.2,9.5 21,12 14.2,14.5 12,21 9.8,14.5 3,12 9.8,9.5" fill="#F8E28A" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
    }
    if (type === 'snow') {
      return `<svg viewBox="0 0 24 24" class="env-p-svg"><path d="M12 3v18M3 12h18M5.8 5.8l12.4 12.4M18.2 5.8L5.8 18.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.4" fill="#E3F2FA"/></svg>`;
    }
    // leaf / mote
    return `<svg viewBox="0 0 24 24" class="env-p-svg"><path d="M5 17 C7 8, 14 5, 19 6 C18 13, 14 18, 5 17 Z" fill="#9BC995" stroke="${O}" stroke-width="1.5"/></svg>`;
  }

  const ENV_IMAGES = {
    spring:  { src: 'assets/bg-spring.jpg',  particle: 'petal',     dark: false },
    night:   { src: 'assets/bg-night.jpg',   particle: 'star',      dark: true  },
    japan:   { src: 'assets/bg-japan.jpg',   particle: 'petal',     dark: false },
    catpark: { src: 'assets/bg-catpark.jpg', particle: 'butterfly', dark: false },
    winter:  { src: 'assets/bg-winter.jpg',  particle: 'snow',      dark: false }
  };

  function renderPhotoEnvironment(envId) {
    const cfg = ENV_IMAGES[envId] || ENV_IMAGES.spring;
    const positions = [
      { left: '8%',  delay: '0s',   dur: '11s' },
      { left: '26%', delay: '2.5s', dur: '13s' },
      { left: '54%', delay: '1.2s', dur: '10.5s' },
      { left: '78%', delay: '3.8s', dur: '12.5s' },
      { left: '91%', delay: '0.6s', dur: '14s' }
    ];
    const particles = positions.map(p =>
      `<span class="env-particle env-p-${cfg.particle}" style="left:${p.left};animation-delay:${p.delay};animation-duration:${p.dur};">${svgParticle(cfg.particle)}</span>`
    ).join('');

    return `
      <div class="env-backdrop env-photo-backdrop ${cfg.dark ? 'env-is-dark' : 'env-is-light'} env-id-${envId}" aria-hidden="true">
        <img src="${cfg.src}" alt="" class="env-photo-img" />
        <div class="env-photo-scrim"></div>
        <div class="env-particles-layer">${particles}</div>
      </div>
    `;
  }

  function renderBackdrop(envId) {
    if (envId === 'title') return renderTitleWorld();
    return renderPhotoEnvironment(envId);
  }

  /* DEDICATED COZY HAND-DRAWN TITLE WORLD: Sunlit Botanical Cat Veranda */
  function renderTitleWorld() {
    return `
      <div class="env-backdrop env-title-world" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="twWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F7EFE2"/>
              <stop offset="65%" stop-color="#EFE2CC"/>
              <stop offset="100%" stop-color="#E4D1B4"/>
            </linearGradient>
            <linearGradient id="twSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#C8E3F2"/>
              <stop offset="55%" stop-color="#EBF4EA"/>
              <stop offset="100%" stop-color="#FAF0D8"/>
            </linearGradient>
          </defs>
          <!-- Warm sunlit parchment wall -->
          <rect width="1200" height="900" fill="url(#twWall)"/>
          <!-- Subtle warm wallpaper stripe texture -->
          ${Array.from({ length: 24 }, (_, i) => `<rect x="${i * 52}" y="0" width="24" height="720" fill="#FFFDF8" opacity="0.22"/>`).join('')}

          <!-- Grand Arched Conservatory Window in Center -->
          <path d="M210 680 V260 A390 250 0 0 1 990 260 V680 Z" fill="url(#twSky)" stroke="${O}" stroke-width="6"/>
          <!-- Distant soft storybook hills outside window -->
          <path d="M210 560 Q450 470 720 545 T990 520 V680 H210 Z" fill="#BCD9AE"/>
          <path d="M210 615 Q520 555 830 610 T990 595 V680 H210 Z" fill="#9BC48E"/>
          <!-- Soft warm sun & clouds outside -->
          <circle cx="845" cy="210" r="54" fill="#F8E49A" opacity="0.88"/>
          <g fill="#FFFDF8" opacity="0.85">
            <ellipse cx="380" cy="235" rx="76" ry="26"/><ellipse cx="430" cy="222" rx="50" ry="22"/>
            <ellipse cx="720" cy="285" rx="64" ry="22"/>
          </g>
          <!-- Window Mullions -->
          <line x1="600" y1="14" x2="600" y2="680" stroke="#FAF3E6" stroke-width="14"/>
          <line x1="210" y1="430" x2="990" y2="430" stroke="#FAF3E6" stroke-width="14"/>
          <path d="M210 680 V260 A390 250 0 0 1 990 260 V680 Z" fill="none" stroke="${O}" stroke-width="6"/>

          <!-- Hanging Botanical Ivy Left & Right -->
          <g transform="translate(88, 0)">
            <line x1="0" y1="0" x2="0" y2="110" stroke="${O}" stroke-width="3"/>
            <path d="M-34 110 H34 L26 160 H-26 Z" fill="#D98B6C" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M-24 110 Q-50 185 -38 280 M20 110 Q48 175 34 260" fill="none" stroke="#5E9162" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="-42" cy="185" rx="14" ry="8" transform="rotate(-24 -42 185)" fill="#84BA86" stroke="${O}" stroke-width="2.4"/>
            <ellipse cx="-34" cy="240" rx="13" ry="7.5" transform="rotate(18 -34 240)" fill="#9BCE9A" stroke="${O}" stroke-width="2.4"/>
            <ellipse cx="38" cy="195" rx="14" ry="8" transform="rotate(24 38 195)" fill="#84BA86" stroke="${O}" stroke-width="2.4"/>
            <ellipse cx="32" cy="245" rx="12" ry="7" transform="rotate(-16 32 245)" fill="#9BCE9A" stroke="${O}" stroke-width="2.4"/>
          </g>
          <g transform="translate(1112, 0)">
            <line x1="0" y1="0" x2="0" y2="95" stroke="${O}" stroke-width="3"/>
            <path d="M-34 95 H34 L26 145 H-26 Z" fill="#E39EA8" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M-18 95 Q-44 170 -30 250 M22 95 Q46 165 36 235" fill="none" stroke="#5E9162" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="-34" cy="175" rx="14" ry="8" transform="rotate(-20 -34 175)" fill="#84BA86" stroke="${O}" stroke-width="2.4"/>
            <ellipse cx="36" cy="185" rx="13" ry="7.5" transform="rotate(20 36 185)" fill="#9BCE9A" stroke="${O}" stroke-width="2.4"/>
          </g>

          <!-- Warm Wooden Wainscoting & Sunlit Floorboards -->
          <rect x="0" y="680" width="1200" height="220" fill="#E4C198" stroke="${O}" stroke-width="5"/>
          ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 80}" y1="680" x2="${i * 80 - 30}" y2="900" stroke="#CCA376" stroke-width="3"/>`).join('')}

          <!-- Potted Floor Monstera / Ficus Left & Cozy Lamp Right -->
          <g transform="translate(46, 560)">
            <path d="M18 115 H92 L82 190 H28 Z" fill="#D98B6C" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <ellipse cx="55" cy="86" rx="46" ry="34" fill="#77B07B" stroke="${O}" stroke-width="4"/>
            <ellipse cx="28" cy="100" rx="28" ry="20" fill="#8EC490" stroke="${O}" stroke-width="3.5"/>
            <ellipse cx="82" cy="96" rx="26" ry="19" fill="#689E6C" stroke="${O}" stroke-width="3.5"/>
          </g>
          <g transform="translate(1040, 565)">
            <path d="M20 115 H90 L82 185 H28 Z" fill="#8FBAD6" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <ellipse cx="55" cy="88" rx="42" ry="30" fill="#89BF8B" stroke="${O}" stroke-width="4"/>
            <circle cx="38" cy="80" r="8" fill="#F4C0CE" stroke="${O}" stroke-width="2.2"/>
            <circle cx="72" cy="86" r="8" fill="#F8E28A" stroke="${O}" stroke-width="2.2"/>
          </g>

          <!-- Soft diagonal sunlight shafts -->
          <polygon points="240,0 560,0 380,900 40,900" fill="#FFF8DC" opacity="0.16"/>
          <polygon points="660,0 920,0 740,900 460,900" fill="#FFF8DC" opacity="0.12"/>
        </svg>
        <span class="env-float-item bf-1">${svgParticle('butterfly')}</span>
        <span class="env-float-item bf-2">${svgParticle('leaf')}</span>
      </div>`;
  }

  /* 1. FRÜHLINGSGARTEN */
  function renderSpringGarden() {
    return `
      <div class="env-backdrop env-spring" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="spSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#AAD5EE"/>
              <stop offset="60%" stop-color="#E4F2F6"/>
              <stop offset="100%" stop-color="#FAF3E6"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#spSky)"/>
          <circle cx="1030" cy="115" r="54" fill="#F8E49A" opacity="0.9"/>
          <g fill="#FFFDF8" opacity="0.9">
            <ellipse cx="180" cy="120" rx="74" ry="30"/><ellipse cx="225" cy="110" rx="52" ry="26"/>
            <ellipse cx="760" cy="100" rx="68" ry="26"/><ellipse cx="808" cy="112" rx="48" ry="22"/>
          </g>
          <path d="M0 570 Q280 470 590 555 T1200 530 L1200 800 L0 800 Z" fill="#B8D9A8"/>
          <path d="M0 640 Q340 560 720 630 T1200 610 L1200 800 L0 800 Z" fill="#95C487"/>
          <g fill="#E4B484" stroke="${O}" stroke-width="3">
            ${[40, 90, 140, 190, 980, 1030, 1080, 1130].map(x => `<rect x="${x}" y="535" width="22" height="72" rx="6"/>`).join('')}
            <rect x="25" y="560" width="205" height="12" rx="4"/><rect x="965" y="560" width="205" height="12" rx="4"/>
          </g>
          <g transform="translate(20, 290)">
            <rect x="52" y="160" width="38" height="150" rx="12" fill="#9E6A48" stroke="${O}" stroke-width="4"/>
            <circle cx="72" cy="130" r="78" fill="#F2BCCB" stroke="${O}" stroke-width="4"/>
            <circle cx="28" cy="162" r="52" fill="#F8D2DC" stroke="${O}" stroke-width="4"/>
            <circle cx="118" cy="162" r="52" fill="#E8A4B7" stroke="${O}" stroke-width="4"/>
          </g>
          <g transform="translate(1010, 310)">
            <rect x="64" y="150" width="36" height="140" rx="12" fill="#9E6A48" stroke="${O}" stroke-width="4"/>
            <circle cx="82" cy="115" r="74" fill="#8CC48A" stroke="${O}" stroke-width="4"/>
            <circle cx="40" cy="150" r="48" fill="#A4D6A0" stroke="${O}" stroke-width="4"/>
            <circle cx="124" cy="150" r="48" fill="#7AB379" stroke="${O}" stroke-width="4"/>
          </g>
          ${[[95,705,'#F2B5C4'],[165,735,'#F6DC84'],[245,710,'#FFFDF8'],[955,720,'#F2B5C4'],[1045,745,'#CBBBE8'],[1120,700,'#F6DC84']].map(([x,y,col]) => `
            <g transform="translate(${x},${y})">
              <circle cx="0" cy="-8" r="7" fill="${col}"/><circle cx="8" cy="0" r="7" fill="${col}"/>
              <circle cx="0" cy="8" r="7" fill="${col}"/><circle cx="-8" cy="0" r="7" fill="${col}"/>
              <circle cx="0" cy="0" r="5" fill="#F2C85B"/>
            </g>`).join('')}
        </svg>
        <span class="env-float-item bf-1">${svgParticle('butterfly')}</span>
        <span class="env-float-item bf-2">${svgParticle('butterfly')}</span>
        <span class="env-float-item bf-3">${svgParticle('leaf')}</span>
      </div>`;
  }

  /* 2. NACHTGARTEN */
  function renderNightGarden() {
    return `
      <div class="env-backdrop env-night" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="ngSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1E1C42"/>
              <stop offset="55%" stop-color="#38346D"/>
              <stop offset="100%" stop-color="#564C8F"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#ngSky)"/>
          <circle cx="1040" cy="125" r="58" fill="#F8E79A" opacity="0.22"/>
          <circle cx="1040" cy="125" r="42" fill="#FAF0BC"/>
          ${[[90,80,4],[190,145,3],[320,65,4.5],[480,115,3],[650,70,4],[840,130,3.5],[930,68,4],[1140,210,3]].map(([x,y,r]) =>
            `<circle cx="${x}" cy="${y}" r="${r}" fill="#FAF0C0" class="twinkle-star"/>`).join('')}
          <g fill="#2B2656" opacity="0.9">
            <rect x="1030" y="390" width="90" height="190"/>
            <polygon points="1020,390 1075,310 1130,390"/>
            <rect x="1062" y="440" width="24" height="36" rx="12" fill="#F8DC84"/>
          </g>
          <path d="M0 580 Q320 500 640 570 T1200 540 L1200 800 L0 800 Z" fill="#3B3468"/>
          <path d="M0 650 Q380 585 760 640 T1200 620 L1200 800 L0 800 Z" fill="#2A2452"/>
          ${[110, 1085].map(x => `
            <g transform="translate(${x}, 480)">
              <rect x="-26" y="75" width="52" height="150" rx="8" fill="#686092" stroke="${O}" stroke-width="3.5"/>
              <circle cx="0" cy="36" r="46" fill="#F8DF84" opacity="0.22"/>
              <rect x="-18" y="14" width="36" height="48" rx="6" fill="#FAF0A8" stroke="${O}" stroke-width="3.5"/>
              <polygon points="-26,16 0,-8 26,16" fill="#463E72" stroke="${O}" stroke-width="3.5"/>
            </g>`).join('')}
        </svg>
        <span class="env-float-item ff-1">${svgParticle('star')}</span>
        <span class="env-float-item ff-2">${svgParticle('star')}</span>
        <span class="env-float-item ff-3">${svgParticle('star')}</span>
      </div>`;
  }

  /* 3. JAPANISCHER GARTEN */
  function renderJapaneseGarden() {
    return `
      <div class="env-backdrop env-japan" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="jpSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#C8B2E0"/>
              <stop offset="50%" stop-color="#F2C2CE"/>
              <stop offset="100%" stop-color="#F8DFB8"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#jpSky)"/>
          <circle cx="930" cy="410" r="76" fill="#FAF0B2" opacity="0.9"/>
          <polygon points="360,540 600,320 840,540" fill="#AE9AC8" opacity="0.52"/>
          <polygon points="540,375 600,320 660,375 628,386 600,368 572,386" fill="#FFFDF8" opacity="0.82"/>
          <rect x="0" y="535" width="1200" height="265" fill="#88BBD8"/>
          <ellipse cx="930" cy="610" rx="180" ry="26" fill="#F8E29B" opacity="0.45"/>
          <ellipse cx="180" cy="685" rx="34" ry="14" fill="#77B882" stroke="${O}" stroke-width="2.5"/>
          <ellipse cx="1010" cy="700" rx="38" ry="15" fill="#77B882" stroke="${O}" stroke-width="2.5"/>
          <circle cx="1010" cy="694" r="9" fill="#F2B5C4"/>
          <g transform="translate(55, 365)">
            <rect x="26" y="44" width="22" height="190" fill="#D95B50" stroke="${O}" stroke-width="3.5"/>
            <rect x="136" y="44" width="22" height="190" fill="#D95B50" stroke="${O}" stroke-width="3.5"/>
            <path d="M0 30 Q92 48 184 30 L176 52 Q92 66 8 52 Z" fill="#D95B50" stroke="${O}" stroke-width="3.5"/>
            <rect x="16" y="76" width="152" height="18" rx="4" fill="#D95B50" stroke="${O}" stroke-width="3.5"/>
          </g>
          <g transform="translate(980, 410)">
            <rect x="24" y="76" width="140" height="110" fill="#8A5A44" stroke="${O}" stroke-width="3.5"/>
            <rect x="52" y="102" width="38" height="48" fill="#F8E29B" stroke="${O}" stroke-width="3"/>
            <rect x="102" y="102" width="38" height="48" fill="#F8E29B" stroke="${O}" stroke-width="3"/>
            <path d="M0 80 Q94 12 188 80 Z" fill="#5D486E" stroke="${O}" stroke-width="4"/>
          </g>
          <circle cx="40" cy="140" r="110" fill="#F2BACB" opacity="0.9"/>
          <circle cx="145" cy="85" r="85" fill="#F8D2DC" opacity="0.88"/>
          <circle cx="1160" cy="120" r="105" fill="#F2BACB" opacity="0.88"/>
        </svg>
        <span class="env-float-item sp-1">${svgParticle('petal')}</span>
        <span class="env-float-item sp-2">${svgParticle('petal')}</span>
        <span class="env-float-item sp-3">${svgParticle('petal')}</span>
      </div>`;
  }

  /* 4. SÜSSER KATZENPARK */
  function renderCatPark() {
    return `
      <div class="env-backdrop env-catpark" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="cpSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#CBE4F4"/>
              <stop offset="60%" stop-color="#FAF0F2"/>
              <stop offset="100%" stop-color="#FAF3E2"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#cpSky)"/>
          <path d="M120 560 A480 380 0 0 1 1080 560" fill="none" stroke="#F2B8C8" stroke-width="26" opacity="0.4"/>
          <path d="M150 560 A450 350 0 0 1 1050 560" fill="none" stroke="#F6E09E" stroke-width="26" opacity="0.4"/>
          <path d="M180 560 A420 320 0 0 1 1020 560" fill="none" stroke="#B6DBF2" stroke-width="26" opacity="0.4"/>
          <path d="M0 570 Q320 510 600 565 T1200 550 L1200 800 L0 800 Z" fill="#B2D9A6"/>
          <path d="M0 660 Q360 600 720 655 T1200 640 L1200 800 L0 800 Z" fill="#92C488"/>
          <g transform="translate(40, 400)">
            <polygon points="32,78 52,20 90,70" fill="#EC9DB0" stroke="${O}" stroke-width="4"/>
            <polygon points="168,78 148,20 110,70" fill="#EC9DB0" stroke="${O}" stroke-width="4"/>
            <rect x="26" y="74" width="148" height="132" rx="18" fill="#FAF3E6" stroke="${O}" stroke-width="4"/>
            <path d="M74 206 V142 Q100 120 126 142 V206 Z" fill="#8A5A44" stroke="${O}" stroke-width="3.5"/>
            <circle cx="100" cy="104" r="18" fill="#B6DBF2" stroke="${O}" stroke-width="3.5"/>
          </g>
          <g transform="translate(1000, 340)">
            <rect x="64" y="80" width="34" height="210" fill="#D4A06E" stroke="${O}" stroke-width="4"/>
            <rect x="20" y="60" width="122" height="26" rx="12" fill="#F2B8C8" stroke="${O}" stroke-width="4"/>
            <rect x="30" y="155" width="102" height="24" rx="11" fill="#D4C8EB" stroke="${O}" stroke-width="4"/>
            <rect x="16" y="265" width="130" height="26" rx="12" fill="#F6DC84" stroke="${O}" stroke-width="4"/>
          </g>
          <circle cx="165" cy="705" r="28" fill="#8BBEE0" stroke="${O}" stroke-width="3.5"/>
          <circle cx="1055" cy="715" r="30" fill="#EC9DB0" stroke="${O}" stroke-width="3.5"/>
        </svg>
        <span class="env-float-item bf-1">${svgParticle('butterfly')}</span>
        <span class="env-float-item bf-2">${svgParticle('leaf')}</span>
      </div>`;
  }

  /* 5. WINTERLANDSCHAFT */
  function renderWinterLand() {
    return `
      <div class="env-backdrop env-winter" aria-hidden="true">
        <svg class="env-svg-scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="wiSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#98BEDC"/>
              <stop offset="55%" stop-color="#CFE2F2"/>
              <stop offset="100%" stop-color="#F2F7FB"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#wiSky)"/>
          <path d="M0 560 Q300 475 620 550 T1200 525 L1200 800 L0 800 Z" fill="#E6F1FA"/>
          <path d="M0 645 Q350 580 730 640 T1200 615 L1200 800 L0 800 Z" fill="#FFFDF8"/>
          ${[[55,440],[145,470],[1105,455]].map(([x,y]) => `
            <g transform="translate(${x},${y})">
              <rect x="26" y="105" width="18" height="44" fill="#8C5A3C" stroke="${O}" stroke-width="3"/>
              <polygon points="35,0 -5,65 75,65" fill="#6AA382" stroke="${O}" stroke-width="3.5"/>
              <polygon points="35,40 -12,112 82,112" fill="#588F70" stroke="${O}" stroke-width="3.5"/>
              <polygon points="35,0 16,30 54,30" fill="#FFFDF8"/>
            </g>`).join('')}
          <g transform="translate(960, 445)">
            <rect x="115" y="10" width="22" height="48" fill="#B86B52" stroke="${O}" stroke-width="3.5"/>
            <rect x="20" y="68" width="134" height="106" rx="10" fill="#E4B484" stroke="${O}" stroke-width="4"/>
            <polygon points="4,72 87,12 170,72" fill="#FFFDF8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
            <rect x="44" y="102" width="34" height="36" rx="6" fill="#F8E28A" stroke="${O}" stroke-width="3"/>
            <rect x="98" y="102" width="34" height="36" rx="6" fill="#F8E28A" stroke="${O}" stroke-width="3"/>
          </g>
        </svg>
        <span class="env-float-item sn-1">${svgParticle('snow')}</span>
        <span class="env-float-item sn-2">${svgParticle('snow')}</span>
        <span class="env-float-item sn-3">${svgParticle('snow')}</span>
        <span class="env-float-item sn-4">${svgParticle('star')}</span>
      </div>`;
  }

  return { renderBackdrop };
})();
