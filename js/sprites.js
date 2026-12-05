/* ==========================================================================
   FIND THE RIGHT MEOW — Kawaii Illustrated SVG Sprite Renderer
   12 Unique Cats + Live Moods + 17 Wearable Accessories + 5 Foods + Game Icons
   Matching the exact warm cocoa-brown outline & pastel kawaii aesthetic!
   ========================================================================== */

window.GameSprites = (function () {
  const OUTLINE = '#4A2C1D';

  function getCatData(catId) {
    return window.GAME_DATA.cats.find(c => c.id === catId) || window.GAME_DATA.cats[0];
  }

  /* ------------------------------------------------------------------------
     BACK ACCESSORIES (rendered behind the cat body: wings, capes, costumes)
     ------------------------------------------------------------------------ */
  function renderBackAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'angel_wings':
        return `
          <g class="acc-layer acc-back acc-wings">
            <path d="M55 128 C22 108, 12 132, 26 146 C18 156, 34 166, 56 154 Z" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M32 132 C40 135, 46 139, 52 142" stroke="#D8E8FF" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M145 128 C178 108, 188 132, 174 146 C182 156, 166 166, 144 154 Z" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M168 132 C160 135, 154 139, 148 142" stroke="#D8E8FF" stroke-width="3" fill="none" stroke-linecap="round"/>
          </g>`;
      case 'fairy_wings':
        return `
          <g class="acc-layer acc-back acc-wings">
            <path d="M56 124 C16 92, 6 128, 34 146 C18 158, 32 174, 58 156 Z" fill="#FFD1EC" fill-opacity="0.9" stroke="${OUTLINE}" stroke-width="3.8" stroke-linejoin="round"/>
            <circle cx="34" cy="128" r="5" fill="#FFF4A3"/>
            <path d="M144 124 C184 92, 194 128, 166 146 C182 158, 168 174, 142 156 Z" fill="#C9F0FF" fill-opacity="0.9" stroke="${OUTLINE}" stroke-width="3.8" stroke-linejoin="round"/>
            <circle cx="166" cy="128" r="5" fill="#FFF4A3"/>
          </g>`;
      case 'hero_cape':
        return `
          <g class="acc-layer acc-back">
            <path d="M58 124 L30 176 Q100 186 170 176 L142 124 Z" fill="#FF6B8B" stroke="${OUTLINE}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M62 128 L44 170 Q100 178 156 170 L138 128 Z" fill="#FF8AA4"/>
            <polygon points="100,148 104,158 115,158 106,164 109,174 100,168 91,174 94,164 85,158 96,158" fill="#FFE066" stroke="${OUTLINE}" stroke-width="2"/>
          </g>`;
      case 'bee_costume':
        return `
          <g class="acc-layer acc-back acc-wings">
            <ellipse cx="44" cy="126" rx="18" ry="12" transform="rotate(-22 44 126)" fill="#E6F7FF" stroke="${OUTLINE}" stroke-width="3.5"/>
            <ellipse cx="156" cy="126" rx="18" ry="12" transform="rotate(22 156 126)" fill="#E6F7FF" stroke="${OUTLINE}" stroke-width="3.5"/>
          </g>`;
      default:
        return '';
    }
  }

  /* ------------------------------------------------------------------------
     BODY OVERLAY (for bee_costume stripes on torso)
     ------------------------------------------------------------------------ */
  function renderBodyCostumeOverlay(accId) {
    if (accId === 'bee_costume') {
      return `
        <g class="acc-layer acc-costume-body">
          <path d="M59 138 Q100 124 141 138 L146 168 Q100 180 54 168 Z" fill="#FFD94A" stroke="${OUTLINE}" stroke-width="3.5"/>
          <path d="M57 148 Q100 156 143 148" stroke="${OUTLINE}" stroke-width="7" fill="none"/>
          <path d="M55 162 Q100 170 145 162" stroke="${OUTLINE}" stroke-width="6.5" fill="none"/>
        </g>`;
    }
    return '';
  }

  /* ------------------------------------------------------------------------
     NECK ACCESSORIES (collars & scarves)
     ------------------------------------------------------------------------ */
  function renderNeckAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'bell_collar':
        return `
          <g class="acc-layer acc-neck">
            <path d="M66 124 Q100 140 134 124" fill="none" stroke="#FF6B9D" stroke-width="9" stroke-linecap="round"/>
            <path d="M66 124 Q100 140 134 124" fill="none" stroke="${OUTLINE}" stroke-width="13" stroke-linecap="round" opacity="0.25"/>
            <path d="M66 124 Q100 140 134 124" fill="none" stroke="#FF6B9D" stroke-width="7" stroke-linecap="round"/>
            <circle cx="100" cy="136" r="9.5" fill="#FFD94A" stroke="${OUTLINE}" stroke-width="3.2"/>
            <circle cx="100" cy="138" r="2.2" fill="${OUTLINE}"/>
            <line x1="94" y1="138" x2="106" y2="138" stroke="${OUTLINE}" stroke-width="2"/>
          </g>`;
      case 'pearl_collar':
        return `
          <g class="acc-layer acc-neck">
            ${[70, 80, 90, 100, 110, 120, 130].map((x, idx) => {
              const y = 125 + Math.sin((idx / 6) * Math.PI) * 11;
              return `<circle cx="${x}" cy="${y.toFixed(1)}" r="5.6" fill="#FFFDF9" stroke="${OUTLINE}" stroke-width="2.6"/>
                      <circle cx="${x - 1.5}" cy="${(y - 1.5).toFixed(1)}" r="1.5" fill="#FFD1E8"/>`;
            }).join('')}
          </g>`;
      case 'cozy_scarf':
        return `
          <g class="acc-layer acc-neck">
            <path d="M62 122 Q100 142 138 122 Q142 134 134 139 Q100 154 66 139 Q58 134 62 122 Z" fill="#FF9EC7" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M116 134 L126 164 L110 166 L104 138 Z" fill="#FF85B8" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
            <line x1="76" y1="130" x2="80" y2="141" stroke="#FFD6E8" stroke-width="3" stroke-linecap="round"/>
            <line x1="94" y1="134" x2="96" y2="145" stroke="#FFD6E8" stroke-width="3" stroke-linecap="round"/>
          </g>`;
      case 'rainbow_scarf':
        return `
          <g class="acc-layer acc-neck">
            <path d="M62 122 Q100 142 138 122 Q142 134 134 139 Q100 154 66 139 Q58 134 62 122 Z" fill="#FFE066" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M72 128 L76 142" stroke="#FF7B9C" stroke-width="6"/>
            <path d="M88 133 L90 146" stroke="#8CE99A" stroke-width="6"/>
            <path d="M104 133 L104 146" stroke="#74C0FC" stroke-width="6"/>
            <path d="M120 129 L118 142" stroke="#D0BFFF" stroke-width="6"/>
            <path d="M118 135 L128 164 L112 166 L106 139 Z" fill="#74C0FC" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M110 152 L124 150" stroke="#FF7B9C" stroke-width="4.5"/>
          </g>`;
      default:
        return '';
    }
  }

  /* ------------------------------------------------------------------------
     FACE ACCESSORIES (glasses)
     ------------------------------------------------------------------------ */
  function renderFaceAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'heart_glasses':
        return `
          <g class="acc-layer acc-face">
            <path d="M74 92 C74 84, 62 84, 62 93 C62 100, 74 106, 74 106 C74 106, 86 100, 86 93 C86 84, 74 84, 74 92 Z" fill="#FF77A9" fill-opacity="0.65" stroke="${OUTLINE}" stroke-width="3.2"/>
            <path d="M126 92 C126 84, 114 84, 114 93 C114 100, 126 106, 126 106 C126 106, 138 100, 138 93 C138 84, 126 84, 126 92 Z" fill="#FF77A9" fill-opacity="0.65" stroke="${OUTLINE}" stroke-width="3.2"/>
            <line x1="86" y1="94" x2="114" y2="94" stroke="${OUTLINE}" stroke-width="3.2"/>
          </g>`;
      case 'cool_shades':
        return `
          <g class="acc-layer acc-face">
            <rect x="57" y="84" width="36" height="22" rx="7" fill="#2A2438" stroke="${OUTLINE}" stroke-width="3.2"/>
            <rect x="107" y="84" width="36" height="22" rx="7" fill="#2A2438" stroke="${OUTLINE}" stroke-width="3.2"/>
            <line x1="93" y1="92" x2="107" y2="92" stroke="${OUTLINE}" stroke-width="3.5"/>
            <line x1="64" y1="90" x2="72" y2="100" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
            <line x1="114" y1="90" x2="122" y2="100" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
          </g>`;
      case 'round_glasses':
        return `
          <g class="acc-layer acc-face">
            <circle cx="74" cy="95" r="15" fill="#E3F6FF" fill-opacity="0.35" stroke="#B68B4C" stroke-width="3.6"/>
            <circle cx="126" cy="95" r="15" fill="#E3F6FF" fill-opacity="0.35" stroke="#B68B4C" stroke-width="3.6"/>
            <path d="M89 95 Q100 90 111 95" fill="none" stroke="#B68B4C" stroke-width="3.4"/>
          </g>`;
      default:
        return '';
    }
  }

  /* ------------------------------------------------------------------------
     HEAD ACCESSORIES (hats, bows, crowns)
     ------------------------------------------------------------------------ */
  function renderHeadAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'straw_hat':
        return `
          <g class="acc-layer acc-head">
            <ellipse cx="100" cy="52" rx="54" ry="12" fill="#F9DC8B" stroke="${OUTLINE}" stroke-width="3.8"/>
            <path d="M70 50 C70 24, 130 24, 130 50 Z" fill="#FBE6A6" stroke="${OUTLINE}" stroke-width="3.8"/>
            <path d="M71 45 Q100 53 129 45" fill="none" stroke="#FF7AA8" stroke-width="6.5"/>
            <circle cx="124" cy="45" r="5" fill="#FF7AA8" stroke="${OUTLINE}" stroke-width="2.2"/>
          </g>`;
      case 'wizard_hat':
        return `
          <g class="acc-layer acc-head">
            <ellipse cx="100" cy="54" rx="50" ry="11" fill="#7C5CE6" stroke="${OUTLINE}" stroke-width="3.8"/>
            <path d="M68 52 L98 10 L132 52 Z" fill="#9275F5" stroke="${OUTLINE}" stroke-width="3.8" stroke-linejoin="round"/>
            <path d="M74 47 Q100 54 126 47" fill="none" stroke="#FFD94A" stroke-width="5"/>
            <polygon points="98,27 101,34 108,34 102,38 104,45 98,41 92,45 94,38 88,34 95,34" fill="#FFE066"/>
          </g>`;
      case 'pink_bow':
        return `
          <g class="acc-layer acc-head">
            <path d="M100 54 L76 40 Q70 54 78 64 Z" fill="#FF85B8" stroke="${OUTLINE}" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M100 54 L124 40 Q130 54 122 64 Z" fill="#FF85B8" stroke="${OUTLINE}" stroke-width="3.4" stroke-linejoin="round"/>
            <circle cx="100" cy="54" r="7.5" fill="#FFB3D5" stroke="${OUTLINE}" stroke-width="3.2"/>
          </g>`;
      case 'star_bow':
        return `
          <g class="acc-layer acc-head">
            <path d="M100 53 L74 38 Q68 53 76 64 Z" fill="#C084FC" stroke="${OUTLINE}" stroke-width="3.4" stroke-linejoin="round"/>
            <path d="M100 53 L126 38 Q132 53 124 64 Z" fill="#C084FC" stroke="${OUTLINE}" stroke-width="3.4" stroke-linejoin="round"/>
            <polygon points="100,44 103,50 110,50 105,54 107,61 100,57 93,61 95,54 90,50 97,50" fill="#FFE066" stroke="${OUTLINE}" stroke-width="2.4"/>
          </g>`;
      case 'gold_crown':
        return `
          <g class="acc-layer acc-head">
            <path d="M72 52 L68 24 L86 38 L100 18 L114 38 L132 24 L128 52 Z" fill="#FFD94A" stroke="${OUTLINE}" stroke-width="3.6" stroke-linejoin="round"/>
            <circle cx="100" cy="40" r="4.5" fill="#FF5C9E" stroke="${OUTLINE}" stroke-width="2"/>
            <circle cx="83" cy="43" r="3.2" fill="#60C5FF" stroke="${OUTLINE}" stroke-width="1.8"/>
            <circle cx="117" cy="43" r="3.2" fill="#60C5FF" stroke="${OUTLINE}" stroke-width="1.8"/>
          </g>`;
      case 'flower_crown':
        return `
          <g class="acc-layer acc-head">
            <path d="M66 54 Q100 44 134 54" fill="none" stroke="#6AC270" stroke-width="6" stroke-linecap="round"/>
            <g transform="translate(74,50)"><circle r="8" fill="#FFB3D5" stroke="${OUTLINE}" stroke-width="2.5"/><circle r="3.2" fill="#FFE066"/></g>
            <g transform="translate(100,45)"><circle r="9.5" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="2.5"/><circle r="3.8" fill="#FFD43B"/></g>
            <g transform="translate(126,50)"><circle r="8" fill="#C7B8FF" stroke="${OUTLINE}" stroke-width="2.5"/><circle r="3.2" fill="#FFE066"/></g>
          </g>`;
      default:
        return '';
    }
  }

  /* ------------------------------------------------------------------------
     MAIN CAT SVG RENDERER
     options: { mood: 'idle'|'happy'|'purr'|'eating'|'playing'|'sleeping'|'grooming'|'victory',
                accessories: { head, face, neck, back },
                size: number|null,
                showSparkles: boolean }
     ------------------------------------------------------------------------ */
  function renderCatSVG(catId, options = {}) {
    const cat = getCatData(catId);
    const p = cat.palette;
    const mood = options.mood || 'idle';
    const acc = options.accessories || {};
    const uid = `cat_${cat.id}_${Math.random().toString(36).slice(2, 7)}`;

    // Pattern-specific fills & markings
    const isGalaxy = cat.pattern === 'galaxy';
    const isFold = cat.pattern === 'fold';
    const isMaine = cat.pattern === 'mainecoon';
    const isPersian = cat.pattern === 'persian' || cat.pattern === 'ragdoll';

    const bodyFill = isGalaxy ? `url(#${uid}_gal)` : p.body;

    // Ears
    let earsSVG = '';
    if (isFold) {
      // Adorable Scottish Fold bent ears!
      earsSVG = `
        <path d="M54 78 Q50 52 72 56 Q68 68 62 76 Z" fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linejoin="round"/>
        <path d="M146 78 Q150 52 128 56 Q132 68 138 76 Z" fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linejoin="round"/>
      `;
    } else {
      const earColorL = cat.pattern === 'siamese' || cat.pattern === 'ragdoll' ? p.secondary : (cat.pattern === 'calico' ? p.stripe : bodyFill);
      const earColorR = cat.pattern === 'siamese' || cat.pattern === 'ragdoll' ? p.secondary : (cat.pattern === 'calico' ? p.secondary : bodyFill);
      earsSVG = `
        <g class="cat-ear-l">
          <path d="M55 78 L50 38 Q68 42 84 62 Z" fill="${earColorL}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linejoin="round"/>
          <path d="M59 71 L56 48 Q67 52 76 63 Z" fill="${p.earInner}"/>
          ${isMaine ? `<path d="M50 38 L45 27 L55 34 Z" fill="${p.stripe}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
        </g>
        <g class="cat-ear-r">
          <path d="M145 78 L150 38 Q132 42 116 62 Z" fill="${earColorR}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linejoin="round"/>
          <path d="M141 71 L144 48 Q133 52 124 63 Z" fill="${p.earInner}"/>
          ${isMaine ? `<path d="M150 38 L155 27 L145 34 Z" fill="${p.stripe}" stroke="${OUTLINE}" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
        </g>
      `;
    }

    // Face & body markings per breed
    let markingsSVG = '';
    if (cat.pattern === 'tabby' || cat.pattern === 'mainecoon' || cat.pattern === 'fold') {
      markingsSVG = `
        <path d="M94 56 L92 67 M100 55 L100 68 M106 56 L108 67" stroke="${p.stripe}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M54 90 L63 92 M55 100 L64 100 M146 90 L137 92 M145 100 L136 100" stroke="${p.stripe}" stroke-width="3.8" stroke-linecap="round"/>
        <ellipse cx="100" cy="109" rx="22" ry="15" fill="${p.secondary}" opacity="0.92"/>
      `;
    } else if (cat.pattern === 'siamese') {
      markingsSVG = `
        <ellipse cx="100" cy="98" rx="34" ry="22" fill="${p.secondary}" opacity="0.9"/>
      `;
    } else if (cat.pattern === 'calico') {
      markingsSVG = `
        <path d="M52 76 Q66 56 88 64 Q80 86 58 92 Z" fill="${p.secondary}"/>
        <path d="M148 76 Q134 56 114 62 Q122 86 144 90 Z" fill="${p.stripe}"/>
      `;
    } else if (cat.pattern === 'tuxedo') {
      markingsSVG = `
        <path d="M74 114 Q100 94 126 114 Q118 128 100 128 Q82 128 74 114 Z" fill="${p.secondary}"/>
      `;
    } else if (cat.pattern === 'ragdoll') {
      markingsSVG = `
        <path d="M54 84 Q70 60 95 66 Q80 94 62 104 Z" fill="${p.secondary}" opacity="0.82"/>
        <path d="M146 84 Q130 60 105 66 Q120 94 138 104 Z" fill="${p.secondary}" opacity="0.82"/>
      `;
    } else if (cat.pattern === 'sakura') {
      markingsSVG = `
        <g transform="translate(100,66)" opacity="0.95">
          <circle cx="0" cy="-5" r="4" fill="#FFF0F7"/><circle cx="5" cy="-1" r="4" fill="#FFF0F7"/>
          <circle cx="3" cy="5" r="4" fill="#FFF0F7"/><circle cx="-3" cy="5" r="4" fill="#FFF0F7"/>
          <circle cx="-5" cy="-1" r="4" fill="#FFF0F7"/><circle cx="0" cy="1" r="2.5" fill="#FFE066"/>
        </g>
        <ellipse cx="100" cy="110" rx="20" ry="13" fill="${p.secondary}" opacity="0.8"/>
      `;
    } else if (cat.pattern === 'galaxy') {
      markingsSVG = `
        <circle cx="72" cy="68" r="2.2" fill="#FFF4A3"/>
        <circle cx="128" cy="70" r="2.6" fill="#67E8F9"/>
        <circle cx="100" cy="64" r="3" fill="#FFFFFF"/>
        <path d="M100 58 L101.5 62.5 L106 64 L101.5 65.5 L100 70 L98.5 65.5 L94 64 L98.5 62.5 Z" fill="#FFF4A3"/>
        <circle cx="82" cy="148" r="2.2" fill="#FFF4A3"/>
        <circle cx="118" cy="154" r="2.4" fill="#F9A8D4"/>
      `;
    }

    // Eyes based on mood
    let eyesSVG = '';
    if (mood === 'sleeping') {
      eyesSVG = `
        <path d="M66 96 Q75 103 84 96" fill="none" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round"/>
        <path d="M116 96 Q125 103 134 96" fill="none" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round"/>
      `;
    } else if (mood === 'happy' || mood === 'purr' || mood === 'victory' || mood === 'playing') {
      eyesSVG = `
        <path d="M66 97 Q75 87 84 97" fill="none" stroke="${OUTLINE}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M116 97 Q125 87 134 97" fill="none" stroke="${OUTLINE}" stroke-width="4.2" stroke-linecap="round"/>
      `;
    } else {
      // Cute sparkling kawaii eyes with blink class!
      eyesSVG = `
        <g class="cat-eyes-open">
          <ellipse cx="75" cy="95" rx="9.5" ry="10.5" fill="${OUTLINE}"/>
          <ellipse cx="75" cy="96" rx="7.5" ry="8.5" fill="${p.eye}"/>
          <circle cx="75" cy="96" r="4.8" fill="#23140E"/>
          <circle cx="71.5" cy="91.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="78.5" cy="99" r="1.5" fill="#FFFFFF"/>

          <ellipse cx="125" cy="95" rx="9.5" ry="10.5" fill="${OUTLINE}"/>
          <ellipse cx="125" cy="96" rx="7.5" ry="8.5" fill="${p.eye}"/>
          <circle cx="125" cy="96" r="4.8" fill="#23140E"/>
          <circle cx="121.5" cy="91.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="128.5" cy="99" r="1.5" fill="#FFFFFF"/>
        </g>
      `;
    }

    // Mouth based on mood
    let mouthSVG = '';
    if (mood === 'eating') {
      mouthSVG = `
        <ellipse cx="100" cy="111" rx="8" ry="6.5" fill="#FF7C9C" stroke="${OUTLINE}" stroke-width="3" class="cat-mouth-chomp"/>
      `;
    } else if (mood === 'sleeping') {
      mouthSVG = `
        <path d="M95 108 Q100 112 105 108" fill="none" stroke="${OUTLINE}" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (mood === 'happy' || mood === 'victory' || mood === 'playing') {
      mouthSVG = `
        <path d="M91 106 Q95.5 112 100 107 Q104.5 112 109 106" fill="none" stroke="${OUTLINE}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M95 109 Q100 118 105 109 Z" fill="#FF85A2" stroke="${OUTLINE}" stroke-width="2.2"/>
      `;
    } else {
      mouthSVG = `
        <path d="M91 106 Q95.5 112 100 107 Q104.5 112 109 106" fill="none" stroke="${OUTLINE}" stroke-width="3.2" stroke-linecap="round"/>
      `;
    }

    // Fluffy cheeks for Persian / Ragdoll / Maine Coon
    const cheekFluff = isPersian || isMaine ? `
      <circle cx="54" cy="104" r="10" fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="3.6"/>
      <circle cx="146" cy="104" r="10" fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="3.6"/>
      <circle cx="56" cy="104" r="9" fill="${bodyFill}"/>
      <circle cx="144" cy="104" r="9" fill="${bodyFill}"/>
    ` : '';

    // Tail color
    const tailFill = cat.pattern === 'siamese' ? p.secondary : bodyFill;
    const pawFill = (cat.pattern === 'tuxedo' || cat.pattern === 'ragdoll' || cat.pattern === 'tabby' || cat.pattern === 'calico') ? p.secondary : bodyFill;
    const bellyFill = (cat.pattern === 'solid') ? p.secondary : (cat.pattern === 'siamese' ? '#EFE0CA' : p.secondary);

    const moodClass = `cat-svg cat-mood-${mood} cat-anim-${cat.animStyle || 'bounce'}`;
    const viewBox = options.inTile ? '14 18 172 174' : '0 0 200 200';

    return `
      <svg class="${moodClass}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-label="${cat.name} (${cat.breed})">
        <defs>
          ${isGalaxy ? `
            <linearGradient id="${uid}_gal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#3B2475"/>
              <stop offset="50%" stop-color="#6B46C1"/>
              <stop offset="100%" stop-color="#9D5CE6"/>
            </linearGradient>` : ''}
        </defs>

        <!-- Soft ground shadow -->
        <ellipse cx="100" cy="182" rx="48" ry="10" fill="#4A2C1D" opacity="0.14"/>

        <!-- Animated Tail -->
        <g class="cat-tail">
          <path d="M138 158 C170 156, 178 128, 162 118 C153 113, 149 124, 156 130 C161 135, 156 146, 138 148"
                fill="${tailFill}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Back Accessories (Wings / Hero Cape) -->
        ${renderBackAccessory(acc.back)}

        <!-- Cat Body Group (Breathing Animation) -->
        <g class="cat-body-group">
          <!-- Torso -->
          <path d="M62 126 C54 148, 56 176, 100 176 C144 176, 146 148, 138 126 Z"
                fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="4.2" stroke-linejoin="round"/>
          <!-- Belly patch -->
          <ellipse cx="100" cy="154" rx="22" ry="18" fill="${bellyFill}" opacity="0.9"/>
          ${isMaine ? `<path d="M76 126 Q100 144 124 126 Q116 148 100 146 Q84 148 76 126 Z" fill="${p.secondary}"/>` : ''}

          <!-- Body costume overlay (Bee) -->
          ${renderBodyCostumeOverlay(acc.back)}

          <!-- Cute Front Paws -->
          <ellipse cx="78" cy="172" rx="13" ry="9" fill="${pawFill}" stroke="${OUTLINE}" stroke-width="3.8"/>
          <ellipse cx="122" cy="172" rx="13" ry="9" fill="${pawFill}" stroke="${OUTLINE}" stroke-width="3.8"/>
          <line x1="75" y1="172" x2="75" y2="178" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="81" y1="172" x2="81" y2="178" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="119" y1="172" x2="119" y2="178" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="125" y1="172" x2="125" y2="178" stroke="${OUTLINE}" stroke-width="2.2" stroke-linecap="round"/>

          <!-- Neck Accessories (Collar / Scarf) -->
          ${renderNeckAccessory(acc.neck)}

          <!-- Head Group -->
          <g class="cat-head-group">
            ${earsSVG}
            ${cheekFluff}
            <!-- Head Base -->
            <ellipse cx="100" cy="92" rx="49" ry="40" fill="${bodyFill}" stroke="${OUTLINE}" stroke-width="4.2"/>
            ${markingsSVG}

            <!-- Cute Whiskers -->
            <g stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round" opacity="0.72">
              <line x1="42" y1="98" x2="57" y2="100"/>
              <line x1="44" y1="107" x2="58" y2="106"/>
              <line x1="158" y1="98" x2="143" y2="100"/>
              <line x1="156" y1="107" x2="142" y2="106"/>
            </g>

            <!-- Kawaii Blush -->
            <ellipse cx="62" cy="106" rx="8.5" ry="5" fill="${p.blush}" opacity="0.68"/>
            <ellipse cx="138" cy="106" rx="8.5" ry="5" fill="${p.blush}" opacity="0.68"/>

            <!-- Eyes -->
            ${eyesSVG}

            <!-- Nose -->
            <polygon points="96,101 104,101 100,106" fill="${p.nose}" stroke="${OUTLINE}" stroke-width="1.8" stroke-linejoin="round"/>

            <!-- Mouth -->
            ${mouthSVG}

            <!-- Face Accessories (Glasses) -->
            ${renderFaceAccessory(acc.face)}

            <!-- Head Accessories (Hats, Bows, Crowns) -->
            ${renderHeadAccessory(acc.head)}
          </g>
        </g>

        <!-- Extra Mood FX -->
        ${mood === 'sleeping' ? `
          <g class="cat-zzz" fill="#8B78E6" font-family="Nunito, sans-serif" font-weight="900">
            <text x="148" y="64" font-size="18">Z</text>
            <text x="163" y="46" font-size="14" opacity="0.8">z</text>
            <text x="174" y="32" font-size="11" opacity="0.6">z</text>
          </g>` : ''}
        ${(options.showSparkles || cat.rarity === 'Legendary' || cat.rarity === 'Mythic') ? `
          <g class="cat-sparkles">
            <path d="M26 54 L29 61 L36 64 L29 67 L26 74 L23 67 L16 64 L23 61 Z" fill="#FFE066"/>
            <path d="M174 62 L176 67 L181 69 L176 71 L174 76 L172 71 L167 69 L172 67 Z" fill="#FF9ED2"/>
          </g>` : ''}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     FOOD SVG SPRITES (Shop + Feed Tray + Room Eating Animation)
     ------------------------------------------------------------------------ */
  function renderFoodSVG(foodId) {
    switch (foodId) {
      case 'fish':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M16 40 C26 22, 52 22, 62 40 C52 58, 26 58, 16 40 Z" fill="#7CC8FF" stroke="${OUTLINE}" stroke-width="3.6" stroke-linejoin="round"/>
          <polygon points="58,40 72,26 70,54" fill="#5AAEEB" stroke="${OUTLINE}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M36 27 Q42 36 36 53" fill="none" stroke="#BFE4FF" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="28" cy="36" r="3.6" fill="${OUTLINE}"/>
          <circle cx="27" cy="35" r="1.2" fill="#FFF"/>
          <path d="M21 44 Q25 47 29 44" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;
      case 'milk':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M31 14 H49 V24 L56 34 V64 Q56 68 51 68 H29 Q24 68 24 64 V34 L31 24 Z" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="3.6" stroke-linejoin="round"/>
          <rect x="29" y="10" width="22" height="7" rx="3" fill="#FF9EC7" stroke="${OUTLINE}" stroke-width="3"/>
          <rect x="26" y="40" width="28" height="18" fill="#BDE6FF"/>
          <circle cx="40" cy="49" r="5" fill="#FFFFFF"/>
          <text x="40" y="52" text-anchor="middle" font-size="8" font-weight="900" fill="${OUTLINE}">M</text>
        </svg>`;
      case 'cookies':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <circle cx="34" cy="46" r="20" fill="#F0B878" stroke="${OUTLINE}" stroke-width="3.5"/>
          <circle cx="52" cy="34" r="16" fill="#F7C992" stroke="${OUTLINE}" stroke-width="3.5"/>
          <circle cx="28" cy="42" r="2.8" fill="#6B3E26"/><circle cx="39" cy="52" r="2.8" fill="#6B3E26"/>
          <circle cx="30" cy="54" r="2.2" fill="#6B3E26"/><circle cx="50" cy="30" r="2.4" fill="#6B3E26"/>
          <circle cx="57" cy="38" r="2.4" fill="#6B3E26"/>
        </svg>`;
      case 'meat':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <rect x="10" y="35" width="22" height="10" rx="4" fill="#FFF7EB" stroke="${OUTLINE}" stroke-width="3.2"/>
          <circle cx="12" cy="35" r="5" fill="#FFF7EB" stroke="${OUTLINE}" stroke-width="3"/>
          <circle cx="12" cy="45" r="5" fill="#FFF7EB" stroke="${OUTLINE}" stroke-width="3"/>
          <ellipse cx="47" cy="40" rx="22" ry="18" fill="#F06B6B" stroke="${OUTLINE}" stroke-width="3.6"/>
          <ellipse cx="51" cy="40" rx="13" ry="10" fill="#FF9A9A"/>
          <circle cx="51" cy="40" r="4.5" fill="#FFF7EB" stroke="${OUTLINE}" stroke-width="2.4"/>
        </svg>`;
      case 'premium':
      default:
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M16 46 H64 L58 64 H22 Z" fill="#FF85B8" stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round"/>
          <ellipse cx="40" cy="45" rx="24" ry="8" fill="#FFD166" stroke="${OUTLINE}" stroke-width="3.2"/>
          <circle cx="32" cy="39" r="6" fill="#FF8E72" stroke="${OUTLINE}" stroke-width="2.6"/>
          <circle cx="44" cy="37" r="7" fill="#FF6B8B" stroke="${OUTLINE}" stroke-width="2.6"/>
          <circle cx="52" cy="41" r="5" fill="#82D98A" stroke="${OUTLINE}" stroke-width="2.4"/>
          <polygon points="40,16 42.5,22 49,22 44,26 46,32 40,28.5 34,32 36,26 31,22 37.5,22" fill="#FFE066" stroke="${OUTLINE}" stroke-width="2"/>
        </svg>`;
    }
  }

  /* ------------------------------------------------------------------------
     STANDALONE ACCESSORY PREVIEW SVG (for Shop cards)
     ------------------------------------------------------------------------ */
  function renderAccessoryPreviewSVG(accId) {
    const item = window.GAME_DATA.accessories.find(a => a.id === accId);
    if (!item) return '';
    let inner = '';
    let vb = '0 0 200 200';
    if (item.slot === 'head') { inner = renderHeadAccessory(accId); vb = '35 2 130 80'; }
    else if (item.slot === 'face') { inner = renderFaceAccessory(accId); vb = '45 68 110 55'; }
    else if (item.slot === 'neck') { inner = renderNeckAccessory(accId); vb = '48 108 104 70'; }
    else if (item.slot === 'back') {
      inner = renderBackAccessory(accId) + renderBodyCostumeOverlay(accId);
      vb = '6 95 188 95';
    }
    return `<svg viewBox="${vb}" class="sprite-svg">${inner}</svg>`;
  }

  /* ------------------------------------------------------------------------
     UI & BOARD GAME ICONS (Fish currency, X-Mark, Trap, Golden Fish, Paw)
     ------------------------------------------------------------------------ */
  function renderFishIconSVG(cls = 'fish-icon-svg') {
    return `<svg viewBox="0 0 40 32" class="${cls}" aria-hidden="true">
      <path d="M5 16 C11 5, 25 5, 30 16 C25 27, 11 27, 5 16 Z" fill="#63C5FF" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="28,16 37,8 36,24" fill="#3FA8F0" stroke="${OUTLINE}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="13" cy="14" r="2.2" fill="${OUTLINE}"/>
      <circle cx="12.4" cy="13.4" r="0.8" fill="#FFF"/>
      <path d="M19 10 Q22 16 19 22" fill="none" stroke="#C9EBFF" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }

  function renderGoldenFishSVG() {
    return `<svg viewBox="0 0 44 36" class="tile-icon-svg" aria-hidden="true">
      <path d="M6 18 C12 6, 27 6, 33 18 C27 30, 12 30, 6 18 Z" fill="#FFD94A" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="31,18 40,9 39,27" fill="#F5A623" stroke="${OUTLINE}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="15" cy="15" r="2.3" fill="${OUTLINE}"/>
      <circle cx="14.3" cy="14.3" r="0.9" fill="#FFF"/>
      <path d="M21 12 Q24 18 21 24" fill="none" stroke="#FFF7C2" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }

  function renderXMarkSVG() {
    return `<svg viewBox="0 0 48 48" class="tile-x-svg" aria-hidden="true">
      <line x1="12" y1="12" x2="36" y2="36" stroke="${OUTLINE}" stroke-width="9" stroke-linecap="round"/>
      <line x1="36" y1="12" x2="12" y2="36" stroke="${OUTLINE}" stroke-width="9" stroke-linecap="round"/>
      <line x1="12" y1="12" x2="36" y2="36" stroke="#FF6B8B" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="36" y1="12" x2="12" y2="36" stroke="#FF6B8B" stroke-width="5.2" stroke-linecap="round"/>
    </svg>`;
  }

  function renderTrapSVG() {
    // Mischievous grumpy spiky yarn ball trap
    return `<svg viewBox="0 0 48 48" class="tile-icon-svg" aria-hidden="true">
      <circle cx="24" cy="25" r="15" fill="#FF7C9C" stroke="${OUTLINE}" stroke-width="3"/>
      <path d="M13 20 Q24 14 35 20 M11 27 Q24 22 37 27 M15 34 Q24 30 33 34" fill="none" stroke="#D94872" stroke-width="2.4"/>
      <path d="M16 18 L21 21 M32 18 L27 21" stroke="${OUTLINE}" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="19" cy="24" r="2.1" fill="${OUTLINE}"/>
      <circle cx="29" cy="24" r="2.1" fill="${OUTLINE}"/>
      <path d="M20 31 Q24 27 28 31" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }

  function renderPawIconSVG(color = '#7B4B2A') {
    return `<svg viewBox="0 0 48 48" class="paw-icon-svg" aria-hidden="true">
      <ellipse cx="24" cy="31" rx="11" ry="9" fill="${color}"/>
      <circle cx="12" cy="20" r="4.8" fill="${color}"/>
      <circle cx="20" cy="13" r="5" fill="${color}"/>
      <circle cx="28" cy="13" r="5" fill="${color}"/>
      <circle cx="36" cy="20" r="4.8" fill="${color}"/>
    </svg>`;
  }

  return {
    renderCatSVG,
    renderFoodSVG,
    renderAccessoryPreviewSVG,
    renderFishIconSVG,
    renderGoldenFishSVG,
    renderXMarkSVG,
    renderTrapSVG,
    renderPawIconSVG
  };
})();
