/* ==========================================================================
   FIND THE RIGHT MEOW — MY CAT Living Virtual Pet Scene (Neko Atsume / Pou Inspired)
   • Autonomous Living Cat: walks around room, sits, grooms paw, bats toy, naps, blinks!
   • Interactive Furniture: Bed, Cat Tree, Food Bowl, Yarn Toy, Window, Rug, Shelf
   • Bespoke Hand-Inked SVG Icons — Zero Raw Emojis!
   ========================================================================== */

window.GameRoom = (function () {
  let activeMood = 'idle';
  let moodTimeout = null;
  let roomTickInterval = null;
  let autonomyInterval = null;
  let foodTrayOpen = false;
  let speechTimeout = null;

  // Cat room coordinates (% left, % bottom) for smooth natural wandering!
  let catPos = { left: 50, bottom: 13 };
  let isWalking = false;

  const ROOM_SPOTS = [
    { name: 'rug',   left: 50, bottom: 13 },
    { name: 'left',  left: 34, bottom: 15 },
    { name: 'right', left: 66, bottom: 14 },
    { name: 'toy',   left: 72, bottom: 11 },
    { name: 'bowl',  left: 29, bottom: 12 },
    { name: 'bed',   left: 74, bottom: 19 }
  ];

  const PET_MESSAGES = [
    'Miau~ das fühlt sich so gut an!',
    'Schnurr... mehr streicheln bitte!',
    'Du bist mein Lieblingsmensch!',
    'Purrrrr~ ich hab dich lieb!'
  ];

  function getActiveCat() {
    const state = window.GameStorage.get();
    return window.GAME_DATA.cats.find(c => c.id === state.activeCat) || window.GAME_DATA.cats[0];
  }

  function enter() {
    window.GameStorage.applyTimeDecay();
    const state = window.GameStorage.get();
    activeMood = state.isSleeping ? 'sleeping' : 'idle';
    catPos = state.isSleeping ? { left: 74, bottom: 19 } : { left: 50, bottom: 13 };
    foodTrayOpen = false;
    renderRoom();
    startRoomTick();
    startAutonomyLoop();
  }

  function leave() {
    if (roomTickInterval) { clearInterval(roomTickInterval); roomTickInterval = null; }
    if (autonomyInterval) { clearInterval(autonomyInterval); autonomyInterval = null; }
    if (moodTimeout) clearTimeout(moodTimeout);
    if (speechTimeout) clearTimeout(speechTimeout);
    foodTrayOpen = false;
    isWalking = false;
  }

  /* ------------------------------------------------------------------------
     AUTONOMOUS LIVING CAT BEHAVIORS (Walk, Sit, Groom, Bat Toy, Ear Twitch!)
     ------------------------------------------------------------------------ */
  function startAutonomyLoop() {
    if (autonomyInterval) clearInterval(autonomyInterval);
    autonomyInterval = setInterval(() => {
      const state = window.GameStorage.get();
      if (state.isSleeping || activeMood !== 'idle' || isWalking) return;

      const roll = Math.random();
      if (roll < 0.42) {
        // Walk gently to a cozy spot in the room
        const spots = ROOM_SPOTS.filter(s => s.name !== 'bed');
        const spot = spots[Math.floor(Math.random() * spots.length)];
        walkCatTo(spot.left, spot.bottom, () => {
          if (spot.name === 'toy') {
            // Spontaneously bat the yarn ball!
            const toy = document.querySelector('.furn-toy');
            if (toy) {
              toy.classList.remove('toy-bounce');
              void toy.offsetWidth;
              toy.classList.add('toy-bounce');
            }
            setTempMood('happy', 1300);
          }
        });
      } else if (roll < 0.72) {
        // Autonomous paw grooming!
        setTempMood('grooming', 2100);
      } else if (roll < 0.90) {
        // Content happy squint & purr moment
        setTempMood('happy', 1500);
      } else if (state.needs.energy < 35) {
        // Sleepy hint: wander over to the bed and yawn
        walkCatTo(74, 19, () => {
          showSpeech('Gähn... mein Bett sieht so kuschelig aus...');
        });
      }
    }, 5200);
  }

  function walkCatTo(targetLeft, targetBottom, onArrive) {
    const anchor = document.getElementById('room-cat-anchor');
    if (!anchor) return;
    const facingLeft = targetLeft < catPos.left;
    isWalking = true;
    catPos = { left: targetLeft, bottom: targetBottom };

    anchor.classList.add('is-walking');
    anchor.classList.toggle('facing-left', facingLeft);
    anchor.style.left = `${catPos.left}%`;
    anchor.style.bottom = `${catPos.bottom}%`;

    setTimeout(() => {
      isWalking = false;
      const a = document.getElementById('room-cat-anchor');
      if (a) {
        a.classList.remove('is-walking');
        a.classList.remove('facing-left');
      }
      if (onArrive) onArrive();
    }, 1150);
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
          catPos = { left: 50, bottom: 13 };
          showSpeech('Ausgeschlafen! Bereit für neue Rätsel!');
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
    speechTimeout = setTimeout(() => el.classList.remove('visible'), 2600);
  }

  function spawnFloatingParticles(iconName, count = 6) {
    const layer = document.getElementById('room-fx-layer');
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'room-fx-particle';
      p.innerHTML = window.GameSprites.icon(iconName, 'fx-ico');
      p.style.left = `${Math.max(15, Math.min(82, catPos.left - 12 + Math.random() * 24))}%`;
      p.style.top = `${36 + Math.random() * 24}%`;
      p.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  }

  /* ------------------------------------------------------------------------
     RENDER WARM ILLUSTRATED STORYBOOK ROOM SCENE
     ------------------------------------------------------------------------ */
  function renderRoom() {
    const state = window.GameStorage.get();
    const cat = getActiveCat();
    const eq = state.equippedDecor;

    const nameEl = document.getElementById('room-cat-name');
    if (nameEl) nameEl.textContent = `${cat.name} · ${cat.breed}`;

    const stage = document.getElementById('room-scene');
    if (stage) {
      stage.className = `room-scene ${eq.wallpaper} ${state.isSleeping ? 'room-night-mode' : ''}`;
      stage.innerHTML = buildRoomSceneMarkup(eq, state.isSleeping);
      bindFurnitureClicks();
    }

    renderCatStage();
    updateNeedBars();
    updateSleepButton();
    renderFoodTray();
  }

  function buildRoomSceneMarkup(eq, isSleeping) {
    const O = '#3E271A';

    let rugFill = '#F0B6C6', rugStripe = '#FAE3EA';
    if (eq.rug === 'rug_lavender') { rugFill = '#C8BCE8'; rugStripe = '#EFEBF9'; }
    else if (eq.rug === 'rug_rainbow') { rugFill = '#F3D68A'; rugStripe = '#F2B8C8'; }

    let bedOuter = '#EC9EB5', bedInner = '#FAF2F5', bedTrim = '#D87C97';
    if (eq.bed === 'bed_royal') { bedOuter = '#E6B254'; bedInner = '#FBF2DC'; bedTrim = '#C48A2C'; }
    else if (eq.bed === 'bed_cloud') { bedOuter = '#A6D2EB'; bedInner = '#FAFDFE'; bedTrim = '#6FAAC9'; }

    const isSakuraTree = eq.cattree === 'tree_sakura';
    const treePost = isSakuraTree ? '#DEA2B4' : '#CFA278';
    const treePad  = isSakuraTree ? '#F5C4D4' : '#EFE0C9';
    const windowSky = isSleeping || eq.wallpaper === 'wall_starry' ? '#43417A' : '#B4DDF2';

    return `
      <!-- Soft sunlit window beam -->
      ${!isSleeping ? `<div class="room-sunbeam" aria-hidden="true"></div>` : ''}
      <!-- Wainscoting baseboard & warm wooden floorboards -->
      <div class="room-wainscot" aria-hidden="true"></div>
      <div class="room-floor" aria-hidden="true"></div>

      <!-- Fairy Lights / Hanging Botanicals -->
      <div class="room-furniture furn-decor" data-action="decor">
        <svg viewBox="0 0 360 80" class="furn-svg">
          ${(eq.decor === 'decor_lights' || eq.decor === 'decor_garden') ? `
            <path d="M10 18 Q95 52 180 24 Q265 52 350 18" fill="none" stroke="${O}" stroke-width="2.4"/>
            ${[42, 90, 140, 180, 220, 270, 318].map((x, idx) => {
              const y = idx % 2 === 0 ? 33 : 40;
              const col = ['#F8DF84', '#F4BACB', '#B8E3F2', '#F8DF84', '#D4C2F0', '#F4BACB', '#F8DF84'][idx];
              return `<circle cx="${x}" cy="${y}" r="6.5" fill="${col}" stroke="${O}" stroke-width="1.9" class="fairy-bulb"/>`;
            }).join('')}
          ` : ''}
          ${eq.decor === 'decor_garden' ? `
            <g transform="translate(20,16)">
              <path d="M0 0 Q10 24 4 46" stroke="#68A372" stroke-width="3.6" fill="none"/>
              <ellipse cx="-6" cy="22" rx="7" ry="4" fill="#8CC494" stroke="${O}" stroke-width="1.8"/>
              <ellipse cx="10" cy="34" rx="7" ry="4" fill="#8CC494" stroke="${O}" stroke-width="1.8"/>
              <circle cx="4" cy="46" r="5" fill="#F2B2C6" stroke="${O}" stroke-width="1.6"/>
            </g>
            <g transform="translate(334,16)">
              <path d="M0 0 Q-10 24 -4 46" stroke="#68A372" stroke-width="3.6" fill="none"/>
              <ellipse cx="6" cy="22" rx="7" ry="4" fill="#8CC494" stroke="${O}" stroke-width="1.8"/>
              <ellipse cx="-10" cy="34" rx="7" ry="4" fill="#8CC494" stroke="${O}" stroke-width="1.8"/>
              <circle cx="-4" cy="46" r="5" fill="#F2B2C6" stroke="${O}" stroke-width="1.6"/>
            </g>` : ''}
        </svg>
      </div>

      <!-- Storybook Window -->
      <button type="button" class="room-furniture furn-window" data-action="window" title="Aus dem Fenster schauen">
        <svg viewBox="0 0 120 110" class="furn-svg">
          <rect x="8" y="8" width="104" height="90" rx="14" fill="${windowSky}" stroke="${O}" stroke-width="3.8"/>
          ${(isSleeping || eq.wallpaper === 'wall_starry') ? `
            <circle cx="84" cy="34" r="13" fill="#F8E79A"/>
            <circle cx="34" cy="32" r="2.5" fill="#FFF"/><circle cx="52" cy="24" r="2" fill="#FFF"/>
          ` : `
            <circle cx="88" cy="30" r="12" fill="#F8DF84"/>
            <ellipse cx="38" cy="42" rx="18" ry="10" fill="#FFFDF8"/><ellipse cx="52" cy="46" rx="14" ry="8" fill="#FFFDF8"/>
          `}
          <line x1="60" y1="8" x2="60" y2="98" stroke="#FAF2E4" stroke-width="5.5"/>
          <line x1="8" y1="53" x2="112" y2="53" stroke="#FAF2E4" stroke-width="5.5"/>
          <rect x="8" y="8" width="104" height="90" rx="14" fill="none" stroke="${O}" stroke-width="3.8"/>
          <rect x="2" y="92" width="116" height="12" rx="6" fill="#DDB081" stroke="${O}" stroke-width="3.4"/>
        </svg>
      </button>

      <!-- Wall Frame & Potted Plant Shelf -->
      <div class="room-furniture furn-shelf" title="Katzenregal">
        <svg viewBox="0 0 110 95" class="furn-svg">
          <rect x="26" y="4" width="54" height="44" rx="8" fill="#FAF4E8" stroke="#BC8758" stroke-width="5"/>
          <rect x="26" y="4" width="54" height="44" rx="8" fill="none" stroke="${O}" stroke-width="2.4"/>
          <circle cx="53" cy="30" r="6.8" fill="#EC9DB3"/>
          <circle cx="44" cy="21" r="3" fill="#EC9DB3"/><circle cx="50" cy="17" r="3" fill="#EC9DB3"/>
          <circle cx="56" cy="17" r="3" fill="#EC9DB3"/><circle cx="62" cy="21" r="3" fill="#EC9DB3"/>
          <rect x="8" y="72" width="94" height="12" rx="5" fill="#D4A06E" stroke="${O}" stroke-width="3"/>
          <path d="M72 72 L76 54 H92 L96 72 Z" fill="#E89FA8" stroke="${O}" stroke-width="2.5"/>
          <ellipse cx="84" cy="48" rx="12" ry="9" fill="#82BC8B" stroke="${O}" stroke-width="2.5"/>
          <circle cx="84" cy="45" r="3.8" fill="#F8DF84"/>
        </svg>
      </div>

      <!-- Woven Cozy Rug -->
      <div class="room-furniture furn-rug" title="Katzen-Teppich">
        <svg viewBox="0 0 280 86" class="furn-svg">
          <ellipse cx="140" cy="46" rx="130" ry="34" fill="${rugFill}" stroke="${O}" stroke-width="3.8"/>
          <ellipse cx="140" cy="46" rx="104" ry="23" fill="${rugStripe}" opacity="0.78"/>
          <ellipse cx="140" cy="46" rx="74" ry="14" fill="${rugFill}" opacity="0.45"/>
        </svg>
      </div>

      <!-- Cat Tree (Clickable -> Play!) -->
      <button type="button" class="room-furniture furn-cattree" data-action="cattree" title="Kratzbaum – Spielen!">
        <svg viewBox="0 0 130 220" class="furn-svg">
          <rect x="16" y="192" width="98" height="20" rx="9" fill="${treePad}" stroke="${O}" stroke-width="3.6"/>
          <rect x="52" y="128" width="26" height="66" fill="${treePost}" stroke="${O}" stroke-width="3.4"/>
          <rect x="18" y="106" width="94" height="24" rx="10" fill="${treePad}" stroke="${O}" stroke-width="3.6"/>
          <rect x="28" y="54" width="74" height="54" rx="12" fill="${treePost}" stroke="${O}" stroke-width="3.6"/>
          <path d="M50 108 V80 Q65 68 80 80 V108 Z" fill="#543524" stroke="${O}" stroke-width="2.8"/>
          <rect x="20" y="34" width="90" height="22" rx="10" fill="${treePad}" stroke="${O}" stroke-width="3.6"/>
          ${isSakuraTree ? `<circle cx="24" cy="36" r="9" fill="#EC90B0" stroke="${O}" stroke-width="2.3"/><circle cx="106" cy="36" r="9" fill="#EC90B0" stroke="${O}" stroke-width="2.3"/>` : ''}
          <line x1="94" y1="56" x2="94" y2="82" stroke="${O}" stroke-width="2.3"/>
          <circle cx="94" cy="86" r="6.8" fill="#EC8DA8" stroke="${O}" stroke-width="2.4"/>
        </svg>
      </button>

      <!-- Cat Bed (Clickable -> Sleep!) -->
      <button type="button" class="room-furniture furn-bed" data-action="bed" title="Katzenbett – Schlafen!">
        <svg viewBox="0 0 140 84" class="furn-svg">
          <ellipse cx="70" cy="54" rx="60" ry="24" fill="${bedOuter}" stroke="${O}" stroke-width="3.8"/>
          <ellipse cx="70" cy="48" rx="46" ry="17" fill="${bedInner}" stroke="${bedTrim}" stroke-width="2.8"/>
          <path d="M18 46 Q70 72 122 46" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
          ${eq.bed === 'bed_royal' ? `<polygon points="70,18 75,28 84,24 80,35 60,35 56,24 65,28" fill="#F4C752" stroke="${O}" stroke-width="2.3"/>` : ''}
        </svg>
      </button>

      <!-- Ceramic Food Bowl (Clickable -> Feed!) -->
      <button type="button" class="room-furniture furn-bowl" data-action="bowl" title="Futternapf – Füttern!">
        <svg viewBox="0 0 96 64" class="furn-svg">
          <ellipse cx="48" cy="24" rx="34" ry="11" fill="#C48F61" stroke="${O}" stroke-width="3"/>
          <path d="M14 24 L20 50 Q48 60 76 50 L82 24 Z" fill="#EC92AE" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>
          <ellipse cx="48" cy="24" rx="28" ry="7.5" fill="#99643C"/>
          <circle cx="48" cy="40" r="5.5" fill="#FAF0C8" stroke="${O}" stroke-width="2"/>
        </svg>
      </button>

      <!-- Yarn Toy (Clickable -> Play!) -->
      <button type="button" class="room-furniture furn-toy" data-action="toy" title="Wollknäuel – Spielen!">
        <svg viewBox="0 0 76 76" class="furn-svg">
          <path d="M56 58 Q68 62 72 52" fill="none" stroke="#85C2E8" stroke-width="3.8" stroke-linecap="round"/>
          <circle cx="38" cy="40" r="24" fill="#85C2E8" stroke="${O}" stroke-width="3.4"/>
          <path d="M19 32 Q38 22 57 32 M16 43 Q38 35 60 43 M22 54 Q38 48 54 54" fill="none" stroke="#5495C2" stroke-width="2.8" stroke-linecap="round"/>
        </svg>
      </button>

      <!-- Living Active Cat (smoothly glides across room spots!) -->
      <div class="room-cat-anchor" id="room-cat-anchor" style="left:${catPos.left}%;bottom:${catPos.bottom}%" title="Tippe zum Streicheln!">
        <div class="room-speech-bubble" id="room-speech-bubble"></div>
        <div class="room-cat-sprite" id="room-cat-sprite"></div>
        <div class="room-eating-prop" id="room-eating-prop"></div>
      </div>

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
          showSpeech('Ooh, draußen fliegt ein Schmetterling!');
          setTempMood('happy', 1500);
        }
      });
    });

    const catAnchor = document.getElementById('room-cat-anchor');
    if (catAnchor) catAnchor.addEventListener('click', () => petCat());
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
    if (fill) { fill.style.width = `${v}%`; fill.classList.toggle('low', v < 30); }
    if (txt) txt.textContent = `${v}%`;
  }

  function updateSleepButton() {
    const btn = document.getElementById('btn-care-sleep');
    if (!btn) return;
    const sleeping = window.GameStorage.get().isSleeping;
    btn.innerHTML = sleeping
      ? `<span class="care-ico">${window.GameSprites.icon('sun', 'care-svg')}</span><small>Wecken</small>`
      : `<span class="care-ico">${window.GameSprites.icon('sleep', 'care-svg')}</span><small>Schlafen</small>`;
    btn.classList.toggle('active-toggle', sleeping);
  }

  /* ------------------------------------------------------------------------
     CARE ACTIONS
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
        </button>`;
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
      window.GameMain.showToast(`Kein ${food.name} mehr! Kauf Nachschub in der Boutique.`);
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

    walkCatTo(34, 13);
    window.GameAudio.playEat();
    setTempMood('eating', 1800);
    showSpeech(`Mampf mampf! ${food.name} schmeckt wunderbar!`);
    spawnFloatingParticles('star', 5);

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
      showSpeech('Ich bin etwas müde... lass mich kurz schlummern.');
      return;
    }

    state.isSleeping = false;
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 18);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy - 9);
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger - 4);
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness - 3);
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    walkCatTo(62, 13);
    window.GameAudio.playBoing();
    setTimeout(() => window.GameAudio.playMeow(1.18), 220);
    setTempMood('playing', 1900);
    showSpeech('Juhu! Fang das Wollknäuel!');
    spawnFloatingParticles('star', 5);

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
      catPos = { left: 74, bottom: 19 };
      foodTrayOpen = false;
      const tray = document.getElementById('room-food-tray');
      if (tray) tray.classList.remove('open');
      showSpeech('Gute Nacht... Zzz...');
      renderRoom();
    } else {
      window.GameAudio.playMeow(1.08);
      activeMood = 'happy';
      catPos = { left: 50, bottom: 13 };
      showSpeech('Guten Morgen! Miau!');
      renderRoom();
      setTempMood('happy', 1400);
    }
  }

  function petCat() {
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();

    if (state.isSleeping) {
      window.GameAudio.playPurr();
      showSpeech('Schnurr... schläft friedlich weiter...');
      spawnFloatingParticles('heart', 4);
      return;
    }

    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 10);
    state.needs.lastUpdated = Date.now();
    state.stats.petsGiven += 1;
    window.GameStorage.save();

    window.GameAudio.playPurr();
    window.GameAudio.vibrate(20);
    setTempMood('purr', 1700);
    showSpeech(PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)]);
    spawnFloatingParticles('heart', 6);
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
    setTempMood('grooming', 1900);
    showSpeech('Blitzblank und samtweich!');
    spawnFloatingParticles('groom', 7);
    updateNeedBars();
  }

  return {
    enter, leave, renderRoom, toggleFoodTray,
    feedCat, playWithCat, toggleSleep, petCat, groomCat
  };
})();
