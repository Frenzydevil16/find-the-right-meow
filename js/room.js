/* ==========================================================================
   FIND THE RIGHT MEOW — MY CAT Virtual Pet Room (Pou-Style Interactive Room)
   Interactive furniture (Bed, Cat Tree, Food Bowl, Toy, Window, Rug, Decor, Shelf)
   Full Care System: Hunger, Energie, Glück, Sauberkeit + Live Animations
   ========================================================================== */

window.GameRoom = (function () {
  let activeMood = 'idle';
  let moodTimeout = null;
  let roomTickInterval = null;
  let foodTrayOpen = false;
  let speechTimeout = null;

  const PET_MESSAGES = [
    'Miau~ das fühlt sich so gut an! 💖',
    'Schnurr... mehr streicheln bitte! ✨',
    'Du bist mein Lieblingsmensch! 🐾',
    'Purrrrr~ ich hab dich lieb! 💕'
  ];

  function getActiveCat() {
    const state = window.GameStorage.get();
    return window.GAME_DATA.cats.find(c => c.id === state.activeCat) || window.GAME_DATA.cats[0];
  }

  function enter() {
    window.GameStorage.applyTimeDecay();
    const state = window.GameStorage.get();
    activeMood = state.isSleeping ? 'sleeping' : 'idle';
    foodTrayOpen = false;
    renderRoom();
    startRoomTick();
  }

  function leave() {
    if (roomTickInterval) {
      clearInterval(roomTickInterval);
      roomTickInterval = null;
    }
    if (moodTimeout) clearTimeout(moodTimeout);
    if (speechTimeout) clearTimeout(speechTimeout);
    foodTrayOpen = false;
  }

  function startRoomTick() {
    if (roomTickInterval) clearInterval(roomTickInterval);
    roomTickInterval = setInterval(() => {
      const state = window.GameStorage.get();
      if (state.isSleeping) {
        state.needs.energy = window.GameStorage.clampNeed(state.needs.energy + 2.2);
        state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger - 0.12);
        state.needs.lastUpdated = Date.now();
        if (state.needs.energy >= 100) {
          state.isSleeping = false;
          activeMood = 'happy';
          showSpeech('Ausgeschlafen! Bereit zum Spielen! ✨');
          window.GameAudio.playMeow(1.1);
          renderRoom();
        } else {
          updateNeedBars();
        }
        window.GameStorage.save();
      } else {
        window.GameStorage.applyTimeDecay();
        updateNeedBars();
      }
    }, 3000);
  }

  function setTempMood(mood, durationMs = 1900) {
    const state = window.GameStorage.get();
    if (state.isSleeping && mood !== 'sleeping') {
      state.isSleeping = false;
      window.GameStorage.save();
    }
    activeMood = mood;
    if (moodTimeout) clearTimeout(moodTimeout);
    renderCatStage();
    updateSleepButton();
    if (durationMs > 0) {
      moodTimeout = setTimeout(() => {
        activeMood = state.isSleeping ? 'sleeping' : 'idle';
        renderCatStage();
      }, durationMs);
    }
  }

  function showSpeech(text) {
    const el = document.getElementById('room-speech-bubble');
    if (!el) return;
    el.textContent = text;
    el.classList.add('visible');
    if (speechTimeout) clearTimeout(speechTimeout);
    speechTimeout = setTimeout(() => {
      el.classList.remove('visible');
    }, 2600);
  }

  function spawnFloatingParticles(symbol, count = 6) {
    const layer = document.getElementById('room-fx-layer');
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'room-fx-particle';
      p.textContent = symbol;
      p.style.left = `${34 + Math.random() * 32}%`;
      p.style.top = `${42 + Math.random() * 24}%`;
      p.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  }

  /* ------------------------------------------------------------------------
     RENDER ROOM SCENE WITH INDIVIDUAL CLICKABLE FURNITURE ELEMENTS
     ------------------------------------------------------------------------ */
  function renderRoom() {
    const state = window.GameStorage.get();
    const cat = getActiveCat();
    const eq = state.equippedDecor;

    // Header cat identity
    const nameEl = document.getElementById('room-cat-name');
    if (nameEl) nameEl.textContent = `${cat.name} · ${cat.breed}`;

    // Scene styling classes based on equipped decor & sleep state
    const stage = document.getElementById('room-scene');
    if (stage) {
      stage.className = `room-scene ${eq.wallpaper} ${state.isSleeping ? 'room-night-mode' : ''}`;
      stage.innerHTML = buildRoomSceneSVG(eq, state.isSleeping);
      bindFurnitureClicks();
    }

    renderCatStage();
    updateNeedBars();
    updateSleepButton();
    renderFoodTray();
  }

  function buildRoomSceneSVG(eq, isSleeping) {
    const O = '#4A2C1D';

    // Rug colors
    let rugFill = '#FFB7D5', rugStripe = '#FFE0EE';
    if (eq.rug === 'rug_lavender') { rugFill = '#CBB6FF'; rugStripe = '#EFE6FF'; }
    else if (eq.rug === 'rug_rainbow') { rugFill = '#FFE08A'; rugStripe = '#FFB7D5'; }

    // Bed colors
    let bedOuter = '#FF9EC7', bedInner = '#FFF2F7', bedTrim = '#FF76AE';
    if (eq.bed === 'bed_royal') { bedOuter = '#F5B841'; bedInner = '#FFF1C7'; bedTrim = '#D98916'; }
    else if (eq.bed === 'bed_cloud') { bedOuter = '#A6DEFF'; bedInner = '#FFFFFF'; bedTrim = '#6BC2F5'; }

    // Cat tree colors
    const isSakuraTree = eq.cattree === 'tree_sakura';
    const treePost = isSakuraTree ? '#E5A0B8' : '#D9A77A';
    const treePad = isSakuraTree ? '#FFB7D5' : '#F4D8B4';

    // Window sky
    const windowSky = isSleeping || eq.wallpaper === 'wall_starry' ? '#4C4A8A' : '#A9E2FF';

    return `
      <!-- Room Wall & Floor Base -->
      <div class="room-wall-pattern"></div>
      <div class="room-floor"></div>

      <!-- Fairy Lights / Wall Decor (Clickable) -->
      <div class="room-furniture furn-decor" data-action="decor" title="Dekoration">
        <svg viewBox="0 0 360 80" class="furn-svg">
          ${(eq.decor === 'decor_lights' || eq.decor === 'decor_garden') ? `
            <path d="M10 18 Q95 55 180 26 Q265 55 350 18" fill="none" stroke="${O}" stroke-width="2.6"/>
            ${[42, 90, 140, 180, 220, 270, 318].map((x, idx) => {
              const y = idx % 2 === 0 ? 35 : 42;
              const col = ['#FFE066', '#FFB3D5', '#A5F3FC', '#FFE066', '#D8B4FE', '#FFB3D5', '#FFE066'][idx];
              return `<circle cx="${x}" cy="${y}" r="7" fill="${col}" stroke="${O}" stroke-width="2" class="fairy-bulb"/>`;
            }).join('')}
          ` : ''}
          ${eq.decor === 'decor_garden' ? `
            <g transform="translate(20,16)">
              <path d="M0 0 Q10 24 4 46" stroke="#5CB86E" stroke-width="4" fill="none"/>
              <ellipse cx="-6" cy="22" rx="7" ry="4" fill="#77D488" stroke="${O}" stroke-width="2"/>
              <ellipse cx="10" cy="34" rx="7" ry="4" fill="#77D488" stroke="${O}" stroke-width="2"/>
              <circle cx="4" cy="46" r="5" fill="#FFB3D5" stroke="${O}" stroke-width="1.8"/>
            </g>
            <g transform="translate(334,16)">
              <path d="M0 0 Q-10 24 -4 46" stroke="#5CB86E" stroke-width="4" fill="none"/>
              <ellipse cx="6" cy="22" rx="7" ry="4" fill="#77D488" stroke="${O}" stroke-width="2"/>
              <ellipse cx="-10" cy="34" rx="7" ry="4" fill="#77D488" stroke="${O}" stroke-width="2"/>
              <circle cx="-4" cy="46" r="5" fill="#FFB3D5" stroke="${O}" stroke-width="1.8"/>
            </g>
          ` : ''}
        </svg>
      </div>

      <!-- Window (Clickable) -->
      <button type="button" class="room-furniture furn-window" data-action="window" title="Fenster ansehen">
        <svg viewBox="0 0 120 110" class="furn-svg">
          <rect x="8" y="8" width="104" height="90" rx="14" fill="${windowSky}" stroke="${O}" stroke-width="4"/>
          ${(isSleeping || eq.wallpaper === 'wall_starry') ? `
            <circle cx="84" cy="34" r="13" fill="#FFF3A3"/>
            <circle cx="34" cy="32" r="2.6" fill="#FFF"/>
            <circle cx="52" cy="24" r="2" fill="#FFF"/>
            <circle cx="42" cy="54" r="2.2" fill="#FFF"/>
          ` : `
            <circle cx="88" cy="30" r="12" fill="#FFE066"/>
            <ellipse cx="38" cy="42" rx="18" ry="10" fill="#FFFFFF"/>
            <ellipse cx="52" cy="46" rx="14" ry="8" fill="#FFFFFF"/>
          `}
          <line x1="60" y1="8" x2="60" y2="98" stroke="#FFF6E9" stroke-width="6"/>
          <line x1="8" y1="53" x2="112" y2="53" stroke="#FFF6E9" stroke-width="6"/>
          <rect x="8" y="8" width="104" height="90" rx="14" fill="none" stroke="${O}" stroke-width="4"/>
          <rect x="2" y="92" width="116" height="12" rx="6" fill="#E8B986" stroke="${O}" stroke-width="3.5"/>
        </svg>
      </button>

      <!-- Wall Cat Shelf & Cute Frame (Cat Furniture) -->
      <div class="room-furniture furn-shelf" title="Katzenregal">
        <svg viewBox="0 0 110 95" class="furn-svg">
          <!-- Cute framed paw picture -->
          <rect x="26" y="4" width="54" height="44" rx="8" fill="#FFF8EE" stroke="#C58B58" stroke-width="5"/>
          <rect x="26" y="4" width="54" height="44" rx="8" fill="none" stroke="${O}" stroke-width="2.5"/>
          <circle cx="53" cy="30" r="7" fill="#FF9EC7"/>
          <circle cx="44" cy="21" r="3.2" fill="#FF9EC7"/><circle cx="50" cy="17" r="3.2" fill="#FF9EC7"/>
          <circle cx="56" cy="17" r="3.2" fill="#FF9EC7"/><circle cx="62" cy="21" r="3.2" fill="#FF9EC7"/>
          <!-- Wooden wall shelf with little potted plant -->
          <rect x="8" y="72" width="94" height="12" rx="5" fill="#DFAA74" stroke="${O}" stroke-width="3.2"/>
          <path d="M72 72 L76 54 H92 L96 72 Z" fill="#FFB3C6" stroke="${O}" stroke-width="2.6"/>
          <ellipse cx="84" cy="48" rx="12" ry="9" fill="#7AD48B" stroke="${O}" stroke-width="2.6"/>
          <circle cx="84" cy="45" r="4" fill="#FFE066"/>
        </svg>
      </div>

      <!-- Rug (Teppich) -->
      <div class="room-furniture furn-rug" title="Katzen-Teppich">
        <svg viewBox="0 0 280 86" class="furn-svg">
          <ellipse cx="140" cy="46" rx="130" ry="34" fill="${rugFill}" stroke="${O}" stroke-width="4"/>
          <ellipse cx="140" cy="46" rx="104" ry="23" fill="${rugStripe}" opacity="0.72"/>
          <ellipse cx="140" cy="46" rx="74" ry="14" fill="${rugFill}" opacity="0.5"/>
        </svg>
      </div>

      <!-- Cat Tree / Kratzbaum (Clickable -> Play!) -->
      <button type="button" class="room-furniture furn-cattree" data-action="cattree" title="Kratzbaum – Anklicken zum Spielen!">
        <svg viewBox="0 0 130 220" class="furn-svg">
          <rect x="16" y="192" width="98" height="20" rx="9" fill="${treePad}" stroke="${O}" stroke-width="3.8"/>
          <rect x="52" y="128" width="26" height="66" fill="${treePost}" stroke="${O}" stroke-width="3.6"/>
          <rect x="18" y="106" width="94" height="24" rx="10" fill="${treePad}" stroke="${O}" stroke-width="3.8"/>
          <!-- Cozy Cat Condo -->
          <rect x="28" y="54" width="74" height="54" rx="12" fill="${treePost}" stroke="${O}" stroke-width="3.8"/>
          <path d="M50 108 V80 Q65 68 80 80 V108 Z" fill="#5A3927" stroke="${O}" stroke-width="3"/>
          <!-- Top Perch -->
          <rect x="20" y="34" width="90" height="22" rx="10" fill="${treePad}" stroke="${O}" stroke-width="3.8"/>
          ${isSakuraTree ? `
            <circle cx="24" cy="36" r="9" fill="#FF85B8" stroke="${O}" stroke-width="2.4"/>
            <circle cx="106" cy="36" r="9" fill="#FF85B8" stroke="${O}" stroke-width="2.4"/>
            <circle cx="65" cy="28" r="7" fill="#FFE066" stroke="${O}" stroke-width="2.2"/>
          ` : ''}
          <!-- Hanging pom-pom toy -->
          <line x1="94" y1="56" x2="94" y2="82" stroke="${O}" stroke-width="2.4"/>
          <circle cx="94" cy="86" r="7" fill="#FF85B8" stroke="${O}" stroke-width="2.5"/>
        </svg>
      </button>

      <!-- Cat Bed / Bett (Clickable -> Sleep!) -->
      <button type="button" class="room-furniture furn-bed" data-action="bed" title="Katzenbett – Anklicken zum Schlafen!">
        <svg viewBox="0 0 140 84" class="furn-svg">
          <ellipse cx="70" cy="54" rx="60" ry="24" fill="${bedOuter}" stroke="${O}" stroke-width="4"/>
          <ellipse cx="70" cy="48" rx="46" ry="17" fill="${bedInner}" stroke="${bedTrim}" stroke-width="3"/>
          <path d="M18 46 Q70 72 122 46" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>
          ${eq.bed === 'bed_royal' ? `<polygon points="70,18 75,28 84,24 80,35 60,35 56,24 65,28" fill="#FFD94A" stroke="${O}" stroke-width="2.4"/>` : ''}
        </svg>
      </button>

      <!-- Food Bowl / Futternapf (Clickable -> Open Feed Tray!) -->
      <button type="button" class="room-furniture furn-bowl" data-action="bowl" title="Futternapf – Anklicken zum Füttern!">
        <svg viewBox="0 0 96 64" class="furn-svg">
          <ellipse cx="48" cy="24" rx="34" ry="11" fill="#C99363" stroke="${O}" stroke-width="3.2"/>
          <path d="M14 24 L20 50 Q48 60 76 50 L82 24 Z" fill="#FF8BB8" stroke="${O}" stroke-width="3.6" stroke-linejoin="round"/>
          <ellipse cx="48" cy="24" rx="28" ry="7.5" fill="#9E653A"/>
          <circle cx="48" cy="40" r="6" fill="#FFF3A3" stroke="${O}" stroke-width="2"/>
        </svg>
      </button>

      <!-- Toy Yarn Ball / Spielzeug (Clickable -> Play!) -->
      <button type="button" class="room-furniture furn-toy" data-action="toy" title="Spielzeug – Anklicken zum Spielen!">
        <svg viewBox="0 0 76 76" class="furn-svg">
          <path d="M56 58 Q68 62 72 52" fill="none" stroke="#85D4FF" stroke-width="4" stroke-linecap="round"/>
          <circle cx="38" cy="40" r="24" fill="#85D4FF" stroke="${O}" stroke-width="3.6"/>
          <path d="M19 32 Q38 22 57 32 M16 43 Q38 35 60 43 M22 54 Q38 48 54 54" fill="none" stroke="#4BA6E0" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </button>

      <!-- Interactive Active Cat Center Stage -->
      <div class="room-cat-anchor" id="room-cat-anchor" title="Tippe zum Streicheln!">
        <div class="room-speech-bubble" id="room-speech-bubble"></div>
        <div class="room-cat-sprite" id="room-cat-sprite"></div>
        <div class="room-eating-prop" id="room-eating-prop"></div>
      </div>

      <!-- Particle FX Layer -->
      <div class="room-fx-layer" id="room-fx-layer"></div>
    `;
  }

  function bindFurnitureClicks() {
    document.querySelectorAll('#room-scene [data-action]').forEach(el => {
      el.addEventListener('click', () => {
        const act = el.dataset.action;
        window.GameAudio.unlockAudio();
        if (act === 'bed') toggleSleep();
        else if (act === 'bowl') toggleFoodTray();
        else if (act === 'toy' || act === 'cattree') playWithCat();
        else if (act === 'window') {
          window.GameAudio.playMeow(1.12);
          showSpeech('Ooh, ein Vögelchen draußen am Fenster! 🐦✨');
          setTempMood('happy', 1500);
        }
      });
    });

    const catAnchor = document.getElementById('room-cat-anchor');
    if (catAnchor) {
      catAnchor.addEventListener('click', () => petCat());
    }
  }

  function renderCatStage() {
    const spriteEl = document.getElementById('room-cat-sprite');
    if (!spriteEl) return;
    const state = window.GameStorage.get();
    spriteEl.innerHTML = window.GameSprites.renderCatSVG(state.activeCat, {
      mood: activeMood,
      accessories: state.equippedAccessories
    });
    spriteEl.className = `room-cat-sprite mood-stage-${activeMood}`;
  }

  function updateNeedBars() {
    const n = window.GameStorage.get().needs;
    setBar('need-hunger', n.hunger);
    setBar('need-energy', n.energy);
    setBar('need-happiness', n.happiness);
    setBar('need-cleanliness', n.cleanliness);
  }

  function setBar(id, val) {
    const fill = document.getElementById(`${id}-fill`);
    const txt = document.getElementById(`${id}-val`);
    const v = Math.round(val);
    if (fill) {
      fill.style.width = `${v}%`;
      fill.classList.toggle('low', v < 30);
    }
    if (txt) txt.textContent = `${v}%`;
  }

  function updateSleepButton() {
    const btn = document.getElementById('btn-care-sleep');
    if (!btn) return;
    const sleeping = window.GameStorage.get().isSleeping;
    btn.innerHTML = sleeping ? '<span>☀️</span><small>Wecken</small>' : '<span>😴</span><small>Schlafen</small>';
    btn.classList.toggle('active-toggle', sleeping);
  }

  /* ------------------------------------------------------------------------
     CARE ACTIONS: FEED, PLAY, SLEEP, PET, GROOM
     ------------------------------------------------------------------------ */
  function toggleFoodTray(forceState) {
    window.GameAudio.playClick();
    foodTrayOpen = typeof forceState === 'boolean' ? forceState : !foodTrayOpen;
    const tray = document.getElementById('room-food-tray');
    if (tray) tray.classList.toggle('open', foodTrayOpen);
    renderFoodTray();
  }

  function renderFoodTray() {
    const list = document.getElementById('room-food-list');
    if (!list) return;
    const inv = window.GameStorage.get().foodInventory;
    list.innerHTML = window.GAME_DATA.foods.map(f => {
      const qty = inv[f.id] || 0;
      return `
        <button type="button" class="food-tray-item ${qty === 0 ? 'empty' : ''}" data-food="${f.id}">
          <div class="food-tray-icon">${window.GameSprites.renderFoodSVG(f.id)}</div>
          <div class="food-tray-name">${f.name}</div>
          <div class="food-tray-qty">×${qty}</div>
        </button>
      `;
    }).join('');

    list.querySelectorAll('.food-tray-item').forEach(btn => {
      btn.addEventListener('click', () => feedCat(btn.dataset.food));
    });
  }

  function feedCat(foodId) {
    const state = window.GameStorage.get();
    const food = window.GAME_DATA.foods.find(f => f.id === foodId);
    if (!food) return;

    if ((state.foodInventory[foodId] || 0) <= 0) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Kein ${food.name} mehr! Kauf Nachschub im Shop 🐟`);
      return;
    }

    state.foodInventory[foodId] -= 1;
    state.isSleeping = false;
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger + food.effects.hunger);
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + food.effects.happiness);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy + food.effects.energy);
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness + food.effects.cleanliness);
    state.needs.lastUpdated = Date.now();
    state.stats.mealsFed += 1;
    window.GameStorage.save();

    window.GameAudio.playEat();
    setTempMood('eating', 1800);
    showSpeech(`Mampf mampf! ${food.name} ist sooo lecker! 🐟💕`);
    spawnFloatingParticles('✨', 5);

    // Show eating prop beside cat mouth
    const prop = document.getElementById('room-eating-prop');
    if (prop) {
      prop.innerHTML = window.GameSprites.renderFoodSVG(foodId);
      prop.classList.add('active');
      setTimeout(() => prop.classList.remove('active'), 1600);
    }

    updateNeedBars();
    renderFoodTray();
  }

  function playWithCat() {
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();

    if (state.needs.energy < 12) {
      window.GameAudio.playMeow(0.85);
      showSpeech('Ich bin etwas müde... lass mich kurz schlafen 😴');
      return;
    }

    state.isSleeping = false;
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 18);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy - 9);
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger - 4);
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness - 3);
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    window.GameAudio.playBoing();
    setTimeout(() => window.GameAudio.playMeow(1.18), 220);
    setTempMood('playing', 1900);
    showSpeech('Juhu! Fang das Wollknäuel! 🧶✨');
    spawnFloatingParticles('🧶', 4);
    spawnFloatingParticles('⭐', 4);

    // Bounce toy prop in room
    const toy = document.querySelector('.furn-toy');
    if (toy) {
      toy.classList.remove('toy-bounce');
      void toy.offsetWidth;
      toy.classList.add('toy-bounce');
    }

    updateNeedBars();
  }

  function toggleSleep() {
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();
    state.isSleeping = !state.isSleeping;
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    if (state.isSleeping) {
      window.GameAudio.playPurr();
      activeMood = 'sleeping';
      foodTrayOpen = false;
      const tray = document.getElementById('room-food-tray');
      if (tray) tray.classList.remove('open');
      showSpeech('Gute Nacht... Zzz... 🌙');
      renderRoom();
    } else {
      window.GameAudio.playMeow(1.08);
      activeMood = 'happy';
      showSpeech('Guten Morgen! Miau! ☀️');
      renderRoom();
      setTempMood('happy', 1400);
    }
  }

  function petCat() {
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();

    if (state.isSleeping) {
      window.GameAudio.playPurr();
      showSpeech('Schnurr... *schläft selig weiter* 💤💖');
      spawnFloatingParticles('💖', 4);
      return;
    }

    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 10);
    state.needs.lastUpdated = Date.now();
    state.stats.petsGiven += 1;
    window.GameStorage.save();

    window.GameAudio.playPurr();
    window.GameAudio.vibrate(20);
    setTempMood('purr', 1700);
    const msg = PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)];
    showSpeech(msg);
    spawnFloatingParticles('💖', 7);
    updateNeedBars();
  }

  function groomCat() {
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();
    state.isSleeping = false;
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness + 26);
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 8);
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    window.GameAudio.playBubbles();
    setTempMood('happy', 1800);
    showSpeech('Blitzblank und samtweich! ✨🫧');
    spawnFloatingParticles('🫧', 8);
    spawnFloatingParticles('✨', 4);
    updateNeedBars();
  }

  return {
    enter,
    leave,
    renderRoom,
    toggleFoodTray,
    feedCat,
    playWithCat,
    toggleSleep,
    petCat,
    groomCat
  };
})();
