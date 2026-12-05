/* ==========================================================================
   FIND THE RIGHT MEOW — MY CAT Living Virtual Sanctuary (Expanded!)
   • Puma & All Cats: Sit, Walk, Sleep, Play, Eat, Groom, Stretch, Meow, Purr, Cuddle, Tricks
   • Interactive Drag-to-Pet · Water Bowl · 3 Collectible Toys (Ball, Wand, Mouse)
   • Treats · Photo Camera & Polaroid Album · Daily Care Quests · Live Room Editor
   ========================================================================== */

window.GameRoom = (function () {
  let activeMood = 'idle';
  let moodTimeout = null;
  let roomTickInterval = null;
  let autonomyInterval = null;
  let activeDrawer = null; // null | 'food' | 'activities' | 'photos' | 'editor'
  let speechTimeout = null;
  let lastInteractionTime = Date.now();
  let lastRubTime = 0;

  let catPos = { left: 50, bottom: 13 };
  let isWalking = false;

  const PET_MESSAGES = [
    'Miau~ das tut so gut!',
    'Schnurr... *schmiegt sich an deine Hand*',
    'Purrrrr~ streichel mich weiter!',
    'Du bist mein Lieblingsmensch!'
  ];

  function getActiveCat() {
    const state = window.GameStorage.get();
    return window.GAME_DATA.cats.find(c => c.id === state.activeCat) || window.GAME_DATA.cats[0];
  }

  function computeMoodLabel(needs, isSleeping) {
    if (isSleeping) return 'Schläft friedlich';
    if (needs.hunger < 30) return 'Hungrig';
    if (needs.energy < 28) return 'Müde';
    if (needs.cleanliness < 35) return 'Möchte gebürstet werden';
    if (needs.happiness > 82 && needs.hunger > 65) return 'Verspielt & glücklich';
    if (needs.happiness > 55) return 'Zufrieden & neugierig';
    return 'Sucht Aufmerksamkeit';
  }

  function enter() {
    window.GameStorage.applyTimeDecay();
    const state = window.GameStorage.get();
    activeMood = state.isSleeping ? 'sleeping' : 'idle';
    const lay = state.roomLayout;
    catPos = state.isSleeping ? { left: Math.min(82, lay.bed + 10), bottom: 19 } : { left: 50, bottom: 13 };
    activeDrawer = null;
    lastInteractionTime = Date.now();
    renderRoom();
    startRoomTick();
    startAutonomyLoop();
  }

  function leave() {
    if (roomTickInterval) { clearInterval(roomTickInterval); roomTickInterval = null; }
    if (autonomyInterval) { clearInterval(autonomyInterval); autonomyInterval = null; }
    if (moodTimeout) clearTimeout(moodTimeout);
    if (speechTimeout) clearTimeout(speechTimeout);
    activeDrawer = null;
    isWalking = false;
  }

  /* ------------------------------------------------------------------------
     AUTONOMOUS LIVING CAT AI (Needs-Aware: Hungry -> Bowl, Tired -> Bed, Ignored -> Meow!)
     ------------------------------------------------------------------------ */
  function startAutonomyLoop() {
    if (autonomyInterval) clearInterval(autonomyInterval);
    autonomyInterval = setInterval(() => {
      const state = window.GameStorage.get();
      if (state.isSleeping || activeMood !== 'idle' || isWalking) return;

      const n = state.needs;
      const lay = state.roomLayout;
      const idleSec = (Date.now() - lastInteractionTime) / 1000;

      // 1. Hungry -> walk to Food Bowl!
      if (n.hunger < 38 && Math.random() < 0.65) {
        walkCatTo(Math.max(18, Math.min(82, lay.bowl + 10)), 12, () => {
          window.GameAudio.playMeow(0.95);
          setTempMood('meowing', 1700);
          showSpeech('Miau! Mein Futternapf ist so leer...');
        });
        return;
      }

      // 2. Tired -> walk to Cat Bed & nap!
      if (n.energy < 30 && Math.random() < 0.65) {
        walkCatTo(Math.max(20, Math.min(82, lay.bed + 10)), 19, () => {
          showSpeech('Ich bin müde... ich leg mich kurz hin.');
          toggleSleep();
        });
        return;
      }

      // 3. Ignored for > 18s -> walk toward center-front & seek attention!
      if (idleSec > 18 && Math.random() < 0.55) {
        walkCatTo(50, 11, () => {
          window.GameAudio.playMeow(1.12);
          setTempMood('meowing', 1600);
          showSpeech(`Miau! Spielst du mit mir?`);
          lastInteractionTime = Date.now() - 8000;
        });
        return;
      }

      // 4. Natural varied autonomous life behaviors!
      const roll = Math.random();
      if (roll < 0.34) {
        const targets = [
          { left: 50, bottom: 13 },
          { left: Math.max(20, lay.cattree + 14), bottom: 16 },
          { left: Math.min(78, lay.toy), bottom: 12 },
          { left: Math.max(22, lay.water + 6), bottom: 13 }
        ];
        const pick = targets[Math.floor(Math.random() * targets.length)];
        walkCatTo(pick.left, pick.bottom, () => {
          if (Math.abs(pick.left - lay.toy) < 10) {
            bounceToyProp();
            setTempMood('happy', 1300);
          }
        });
      } else if (roll < 0.56) {
        setTempMood('stretching', 1800);
      } else if (roll < 0.78) {
        setTempMood('grooming', 2000);
      } else {
        setTempMood('happy', 1400);
      }
    }, 4800);
  }

  function walkCatTo(targetLeft, targetBottom, onArrive) {
    const anchor = document.getElementById('room-cat-anchor');
    if (!anchor) return;
    const clampedLeft = Math.max(18, Math.min(82, targetLeft));
    const clampedBottom = Math.max(10, Math.min(22, targetBottom));
    const facingLeft = clampedLeft < catPos.left;
    isWalking = true;
    catPos = { left: clampedLeft, bottom: clampedBottom };

    anchor.classList.add('is-walking');
    anchor.classList.toggle('facing-left', facingLeft);
    anchor.style.left = `${catPos.left}%`;
    anchor.style.bottom = `${catPos.bottom}%`;

    setTimeout(() => {
      isWalking = false;
      const a = document.getElementById('room-cat-anchor');
      if (a) { a.classList.remove('is-walking'); a.classList.remove('facing-left'); }
      if (onArrive) onArrive();
    }, 1050);
  }

  function startRoomTick() {
    if (roomTickInterval) clearInterval(roomTickInterval);
    roomTickInterval = setInterval(() => {
      const state = window.GameStorage.get();
      if (state.isSleeping) {
        state.needs.energy = window.GameStorage.clampNeed(state.needs.energy + 2.4);
        state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger - 0.12);
        state.needs.lastUpdated = Date.now();
        if (state.needs.energy >= 100) {
          state.isSleeping = false;
          activeMood = 'stretching';
          catPos = { left: 50, bottom: 13 };
          showSpeech('Ausgeschlafen! *streckt sich genüsslich*');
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
      p.style.left = `${Math.max(14, Math.min(84, catPos.left - 12 + Math.random() * 24))}%`;
      p.style.top = `${34 + Math.random() * 24}%`;
      p.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 1400);
    }
  }

  function bounceToyProp() {
    const toy = document.querySelector('.furn-toy');
    if (toy) {
      toy.classList.remove('toy-bounce');
      void toy.offsetWidth;
      toy.classList.add('toy-bounce');
    }
  }

  function rewardXp(pts) {
    const res = window.GameStorage.addCatXp(pts);
    if (res.leveledUp) {
      window.GameStorage.addFish(10);
      window.GameMain.refreshFishCounters();
      window.GameAudio.playUnlock();
      window.GameMain.showToast(`Level ${res.level} erreicht! +10 Fische Bonus!`);
    }
    updateHeaderMood();
  }

  /* ------------------------------------------------------------------------
     RENDER ROOM SCENE & INTERACTIVE OBJECTS
     ------------------------------------------------------------------------ */
  function renderRoom() {
    const state = window.GameStorage.get();
    const eq = state.equippedDecor;

    updateHeaderMood();

    const stage = document.getElementById('room-scene');
    if (stage) {
      stage.className = `room-scene ${eq.wallpaper} ${state.isSleeping ? 'room-night-mode' : ''}`;
      stage.innerHTML = buildRoomSceneMarkup(eq, state.roomLayout, state.activeToy, state.isSleeping);
      bindFurnitureAndCatEvents();
    }

    renderCatStage();
    updateNeedBars();
    updateSleepButton();
    renderActiveDrawer();
  }

  function updateHeaderMood() {
    const state = window.GameStorage.get();
    const cat = getActiveCat();
    const nameEl = document.getElementById('room-cat-name');
    if (nameEl) nameEl.textContent = `${cat.name} · Lv.${state.catLevel}`;
    const moodEl = document.getElementById('room-mood-pill');
    if (moodEl) moodEl.textContent = computeMoodLabel(state.needs, state.isSleeping);
  }

  function renderToySVG(toyId) {
    const O = '#3E271A';
    if (toyId === 'wand') {
      return `<svg viewBox="0 0 76 76" class="furn-svg">
        <line x1="12" y1="64" x2="54" y2="20" stroke="#B87942" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M54 20 Q66 10 68 24 Q58 30 54 20 Z" fill="#F29CB4" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M50 24 Q64 26 60 38 Q48 34 50 24 Z" fill="#F6D578" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>`;
    }
    if (toyId === 'mouse') {
      return `<svg viewBox="0 0 76 76" class="furn-svg">
        <path d="M56 46 Q68 48 70 38" fill="none" stroke="#EC9DB0" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="38" cy="46" rx="22" ry="14" fill="#B8B4C4" stroke="${O}" stroke-width="3.2"/>
        <circle cx="24" cy="33" r="8" fill="#B8B4C4" stroke="${O}" stroke-width="3"/>
        <circle cx="24" cy="33" r="4" fill="#F2B5C4"/>
        <circle cx="22" cy="44" r="2.4" fill="${O}"/>
        <circle cx="16" cy="47" r="2.5" fill="#EC8DA6"/>
      </svg>`;
    }
    // Default yarn ball
    return `<svg viewBox="0 0 76 76" class="furn-svg">
      <path d="M56 58 Q68 62 72 52" fill="none" stroke="#85C2E8" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="38" cy="40" r="24" fill="#85C2E8" stroke="${O}" stroke-width="3.4"/>
      <path d="M19 32 Q38 22 57 32 M16 43 Q38 35 60 43 M22 54 Q38 48 54 54" fill="none" stroke="#5495C2" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;
  }

  function buildRoomSceneMarkup(eq, lay, activeToy, isSleeping) {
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
      ${!isSleeping ? `<div class="room-sunbeam" aria-hidden="true"></div>` : ''}
      <div class="room-wainscot" aria-hidden="true"></div>
      <div class="room-floor" aria-hidden="true"></div>

      <!-- Fairy Lights & Hanging Plants -->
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

      <!-- Window -->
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
      <div class="room-furniture furn-shelf" title="Katzenregal & Pflanze">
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

      <!-- Woven Rug -->
      <div class="room-furniture furn-rug" title="Katzen-Teppich">
        <svg viewBox="0 0 280 86" class="furn-svg">
          <ellipse cx="140" cy="46" rx="130" ry="34" fill="${rugFill}" stroke="${O}" stroke-width="3.8"/>
          <ellipse cx="140" cy="46" rx="104" ry="23" fill="${rugStripe}" opacity="0.78"/>
          <ellipse cx="140" cy="46" rx="74" ry="14" fill="${rugFill}" opacity="0.45"/>
        </svg>
      </div>

      <!-- Movable Cat Tree -->
      <button type="button" class="room-furniture furn-cattree" data-action="cattree" style="left:${lay.cattree}%" title="Kratzbaum – Spielen!">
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

      <!-- Movable Cat Bed -->
      <button type="button" class="room-furniture furn-bed" data-action="bed" style="left:${lay.bed}%" title="Katzenbett – Schlafen!">
        <svg viewBox="0 0 140 84" class="furn-svg">
          <ellipse cx="70" cy="54" rx="60" ry="24" fill="${bedOuter}" stroke="${O}" stroke-width="3.8"/>
          <ellipse cx="70" cy="48" rx="46" ry="17" fill="${bedInner}" stroke="${bedTrim}" stroke-width="2.8"/>
          <path d="M18 46 Q70 72 122 46" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
          ${eq.bed === 'bed_royal' ? `<polygon points="70,18 75,28 84,24 80,35 60,35 56,24 65,28" fill="#F4C752" stroke="${O}" stroke-width="2.3"/>` : ''}
        </svg>
      </button>

      <!-- Movable Ceramic Food Bowl -->
      <button type="button" class="room-furniture furn-bowl" data-action="bowl" style="left:${lay.bowl}%" title="Futternapf – Füttern!">
        <svg viewBox="0 0 96 64" class="furn-svg">
          <ellipse cx="48" cy="24" rx="34" ry="11" fill="#C48F61" stroke="${O}" stroke-width="3"/>
          <path d="M14 24 L20 50 Q48 60 76 50 L82 24 Z" fill="#EC92AE" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>
          <ellipse cx="48" cy="24" rx="28" ry="7.5" fill="#99643C"/>
          <circle cx="48" cy="40" r="5.5" fill="#FAF0C8" stroke="${O}" stroke-width="2"/>
        </svg>
      </button>

      <!-- Movable Ceramic Water Bowl (NEW!) -->
      <button type="button" class="room-furniture furn-water" data-action="water" style="left:${lay.water}%" title="Wassernapf – Frisches Wasser trinken!">
        <svg viewBox="0 0 96 64" class="furn-svg">
          <path d="M16 26 L22 50 Q48 59 74 50 L80 26 Z" fill="#8EC4E8" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>
          <ellipse cx="48" cy="26" rx="32" ry="10" fill="#BCE4FA" stroke="${O}" stroke-width="3"/>
          <ellipse cx="48" cy="26" rx="22" ry="6" fill="#77BBE6" opacity="0.72"/>
          <path d="M36 25 Q44 22 52 25" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        </svg>
      </button>

      <!-- Movable Active Toy (Ball / Feather Wand / Toy Mouse!) -->
      <button type="button" class="room-furniture furn-toy" data-action="toy" style="left:${lay.toy}%" title="Spielzeug – Spielen!">
        ${renderToySVG(activeToy)}
      </button>

      <!-- Living Active Cat (Clickable & Swipe-to-Pet!) -->
      <div class="room-cat-anchor" id="room-cat-anchor" style="left:${catPos.left}%;bottom:${catPos.bottom}%" title="Streichele über deine Katze!">
        <div class="room-speech-bubble" id="room-speech-bubble"></div>
        <div class="room-cat-sprite" id="room-cat-sprite"></div>
        <div class="room-eating-prop" id="room-eating-prop"></div>
      </div>

      <div class="room-fx-layer" id="room-fx-layer"></div>
    `;
  }

  function bindFurnitureAndCatEvents() {
    document.querySelectorAll('#room-scene [data-action]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        lastInteractionTime = Date.now();
        const act = el.dataset.action;
        window.GameAudio.unlockAudio();
        if (act === 'bed') toggleSleep();
        else if (act === 'bowl') toggleDrawer('food');
        else if (act === 'water') drinkWater();
        else if (act === 'toy' || act === 'cattree') playWithCat();
        else if (act === 'window') {
          window.GameAudio.playMeow(1.12);
          showSpeech('Ooh, draußen fliegt ein Schmetterling!');
          setTempMood('happy', 1500);
        }
      });
    });

    // Click floor to toss active toy and have Puma chase it!
    const scene = document.getElementById('room-scene');
    if (scene) {
      scene.addEventListener('click', (e) => {
        if (e.target.closest('.room-furniture') || e.target.closest('#room-cat-anchor')) return;
        const rect = scene.getBoundingClientRect();
        const pctX = ((e.clientX - rect.left) / rect.width) * 100;
        const pctY = ((rect.bottom - e.clientY) / rect.height) * 100;
        if (pctY < 42) {
          lastInteractionTime = Date.now();
          walkCatTo(pctX, Math.max(10, Math.min(20, pctY * 0.5 + 8)), () => {
            setTempMood('happy', 1100);
          });
        }
      });
    }

    // Tap OR Rub/Swipe directly on Puma to pet!
    const catAnchor = document.getElementById('room-cat-anchor');
    if (catAnchor) {
      catAnchor.addEventListener('click', (e) => { e.stopPropagation(); petCat(); });
      catAnchor.addEventListener('pointermove', (e) => {
        if (e.buttons === 1 || e.pointerType === 'touch') {
          const now = Date.now();
          if (now - lastRubTime > 650) {
            lastRubTime = now;
            petCat();
          }
        }
      });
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
    updateHeaderMood();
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
     DRAWERS (Futter · Aktivitäten/Tricks/Spielzeug/Quests · Foto-Album · Raum-Editor)
     ------------------------------------------------------------------------ */
  function toggleDrawer(name) {
    window.GameAudio.playClick();
    activeDrawer = (activeDrawer === name) ? null : name;
    renderActiveDrawer();
  }

  function renderActiveDrawer() {
    const box = document.getElementById('room-drawer-panel');
    if (!box) return;
    if (!activeDrawer) {
      box.classList.remove('open');
      box.innerHTML = '';
      return;
    }
    box.classList.add('open');

    const state = window.GameStorage.get();
    const cat = getActiveCat();

    if (activeDrawer === 'food') {
      const inv = state.foodInventory;
      box.innerHTML = `
        <div class="drawer-head">
          <strong>Futter-Korb für ${cat.name}</strong>
          <button type="button" class="btn-mini-link" id="btn-drawer-buy-food">+ In Boutique kaufen</button>
        </div>
        <div class="room-food-list">
          ${window.GAME_DATA.foods.map(f => {
            const qty = inv[f.id] || 0;
            return `<button type="button" class="food-tray-item ${qty === 0 ? 'empty' : ''}" data-feed-id="${f.id}">
              <div class="food-tray-icon">${window.GameSprites.renderFoodSVG(f.id)}</div>
              <div class="food-tray-name">${f.name}</div>
              <div class="food-tray-qty">×${qty}</div>
            </button>`;
          }).join('')}
        </div>`;
      box.querySelector('#btn-drawer-buy-food').addEventListener('click', () => {
        leave(); window.GameMain.showScreen('shop'); window.GameShop.openShop('food');
      });
      box.querySelectorAll('[data-feed-id]').forEach(b => b.addEventListener('click', () => feedCat(b.dataset.feedId)));
    } else if (activeDrawer === 'activities') {
      const dc = state.dailyCare;
      box.innerHTML = `
        <div class="drawer-head"><strong>Aktivitäten, Tricks & Spielzeug</strong></div>
        <div class="activity-btn-grid">
          <button type="button" class="act-pill" id="act-treat">${window.GameSprites.icon('treat','tool-ico')}<span>Leckerli</span></button>
          <button type="button" class="act-pill" id="act-cuddle">${window.GameSprites.icon('heart','tool-ico')}<span>Kuscheln</span></button>
          <button type="button" class="act-pill" id="act-trick-paw">${window.GameSprites.icon('paw','tool-ico')}<span>Pfote geben</span></button>
          <button type="button" class="act-pill" id="act-trick-spin">${window.GameSprites.icon('star','tool-ico')}<span>Drehen-Trick</span></button>
        </div>
        <div class="drawer-subhead">Spielzeug wählen & freischalten:</div>
        <div class="toy-selector-row">
          ${window.GAME_DATA.toys.map(t => {
            const owned = state.ownedToys.includes(t.id);
            const active = state.activeToy === t.id;
            return `<button type="button" class="toy-card-btn ${active ? 'active' : ''}" data-toy-pick="${t.id}">
              <strong>${t.name}</strong>
              <small>${owned ? (active ? 'Aktiv' : 'Wählen') : `${t.price} Fische`}</small>
            </button>`;
          }).join('')}
        </div>
        <div class="drawer-subhead">Tägliche Pflege-Aufgaben (+5 Fische):</div>
        <div class="daily-quest-list">
          ${renderQuestRow('feed', 'Füttere deine Katze', dc.feed, 1, dc.claimedFeed)}
          ${renderQuestRow('play', 'Spiele eine Runde', dc.play, 1, dc.claimedPlay)}
          ${renderQuestRow('pet',  '3× Streicheln', dc.pet, 3, dc.claimedPet)}
        </div>`;

      box.querySelector('#act-treat').addEventListener('click', giveTreat);
      box.querySelector('#act-cuddle').addEventListener('click', cuddleCat);
      box.querySelector('#act-trick-paw').addEventListener('click', () => doTrick('paw'));
      box.querySelector('#act-trick-spin').addEventListener('click', () => doTrick('spin'));
      box.querySelectorAll('[data-toy-pick]').forEach(b => b.addEventListener('click', () => pickOrBuyToy(b.dataset.toyPick)));
      box.querySelectorAll('[data-claim-quest]').forEach(b => b.addEventListener('click', () => claimDailyQuest(b.dataset.claimQuest)));
    } else if (activeDrawer === 'photos') {
      const photos = state.photoGallery || [];
      box.innerHTML = `
        <div class="drawer-head">
          <strong>Katzen-Fotoalbum (${photos.length}/12)</strong>
          <button type="button" class="btn-mini-link" id="btn-snap-now">${window.GameSprites.icon('camera','tool-ico')} Foto machen</button>
        </div>
        ${photos.length === 0
          ? `<p class="drawer-empty">Noch keine Fotos! Knipse ${cat.name} in einer süßen Pose!</p>`
          : `<div class="photo-album-grid">${photos.map(ph => `
              <div class="polaroid-card">
                <div class="polaroid-pic ${ph.wall}">${window.GameSprites.renderCatSVG(ph.catId, { mood: ph.mood, accessories: ph.acc })}</div>
                <div class="polaroid-cap">${ph.catName} · ${ph.label}</div>
              </div>`).join('')}</div>`
        }`;
      box.querySelector('#btn-snap-now').addEventListener('click', takePhoto);
    } else if (activeDrawer === 'editor') {
      const lay = state.roomLayout;
      box.innerHTML = `
        <div class="drawer-head">
          <strong>Raum-Editor (Möbel verschieben & Deko)</strong>
          <button type="button" class="btn-mini-link" id="btn-editor-shop">+ Mehr Möbel kaufen</button>
        </div>
        <div class="editor-sliders">
          <label><span>Kratzbaum</span><input type="range" min="2" max="72" value="${lay.cattree}" data-move-furn="cattree" /></label>
          <label><span>Katzenbett</span><input type="range" min="4" max="72" value="${lay.bed}" data-move-furn="bed" /></label>
          <label><span>Futternapf</span><input type="range" min="4" max="80" value="${lay.bowl}" data-move-furn="bowl" /></label>
          <label><span>Wassernapf</span><input type="range" min="4" max="80" value="${lay.water}" data-move-furn="water" /></label>
          <label><span>Spielzeug</span><input type="range" min="6" max="82" value="${lay.toy}" data-move-furn="toy" /></label>
        </div>`;
      box.querySelector('#btn-editor-shop').addEventListener('click', () => {
        leave(); window.GameMain.showScreen('shop'); window.GameShop.openShop('decor');
      });
      box.querySelectorAll('[data-move-furn]').forEach(inp => {
        inp.addEventListener('input', (e) => {
          const key = e.target.dataset.moveFurn;
          state.roomLayout[key] = parseInt(e.target.value, 10);
          window.GameStorage.save();
          const el = document.querySelector(`.furn-${key}`);
          if (el) el.style.left = `${state.roomLayout[key]}%`;
        });
      });
    }
  }

  function renderQuestRow(key, label, cur, goal, claimed) {
    const done = cur >= goal;
    return `<div class="quest-row ${claimed ? 'claimed' : ''}">
      <span>${label} (${Math.min(cur, goal)}/${goal})</span>
      ${claimed
        ? `<span class="quest-done-tag">Abgeholt</span>`
        : (done
            ? `<button type="button" class="btn-quest-claim" data-claim-quest="${key}">+5 Fische</button>`
            : `<span class="quest-pending-tag">Offen</span>`)}
    </div>`;
  }

  /* ------------------------------------------------------------------------
     CARE & NEW ACTIVITY ACTIONS
     ------------------------------------------------------------------------ */
  function feedCat(foodId) {
    lastInteractionTime = Date.now();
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
    state.dailyCare.feed += 1;
    window.GameStorage.save();

    walkCatTo(state.roomLayout.bowl + 12, 12, () => {
      window.GameAudio.playEat();
      setTempMood('eating', 1800);
      showSpeech(`Mampf mampf! ${food.name} schmeckt super!`);
      spawnFloatingParticles('star', 5);
      const prop = document.getElementById('room-eating-prop');
      if (prop) {
        prop.innerHTML = window.GameSprites.renderFoodSVG(foodId);
        prop.classList.add('active');
        setTimeout(() => prop.classList.remove('active'), 1600);
      }
    });

    rewardXp(8);
    updateNeedBars();
    renderActiveDrawer();
  }

  function drinkWater() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    state.isSleeping = false;
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger + 6);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy + 8);
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness + 4);
    window.GameStorage.save();

    walkCatTo(state.roomLayout.water + 10, 12, () => {
      window.GameAudio.playBubbles();
      setTempMood('happy', 1500);
      showSpeech('Schlürf... schön erfrischend!');
      spawnFloatingParticles('groom', 4);
    });
    updateNeedBars();
  }

  function playWithCat() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();

    if (state.needs.energy < 12) {
      window.GameAudio.playMeow(0.85);
      showSpeech('Ich bin etwas müde... lass mich kurz schlafen.');
      return;
    }

    const toy = window.GAME_DATA.toys.find(t => t.id === state.activeToy) || window.GAME_DATA.toys[0];
    state.isSleeping = false;
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + toy.happiness);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy - toy.energyCost);
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger - 4);
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness - 3);
    state.needs.lastUpdated = Date.now();
    state.dailyCare.play += 1;
    window.GameStorage.save();

    walkCatTo(Math.max(20, state.roomLayout.toy - 8), 13, () => {
      window.GameAudio.playBoing();
      setTimeout(() => window.GameAudio.playMeow(1.18), 200);
      setTempMood('playing', 1900);
      showSpeech(`Juhu! Fang ${toy.name}!`);
      spawnFloatingParticles('star', 5);
      bounceToyProp();
    });

    rewardXp(10);
    updateNeedBars();
    if (activeDrawer === 'activities') renderActiveDrawer();
  }

  function toggleSleep() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();
    state.isSleeping = !state.isSleeping;
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    if (state.isSleeping) {
      window.GameAudio.playPurr();
      activeMood = 'sleeping';
      catPos = { left: Math.min(82, state.roomLayout.bed + 10), bottom: 19 };
      activeDrawer = null;
      showSpeech('Gute Nacht... Zzz...');
      renderRoom();
    } else {
      window.GameAudio.playMeow(1.08);
      activeMood = 'stretching';
      catPos = { left: 50, bottom: 13 };
      showSpeech('Guten Morgen! *streckt sich*');
      renderRoom();
      setTempMood('stretching', 1500);
    }
  }

  function petCat() {
    lastInteractionTime = Date.now();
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
    state.dailyCare.pet += 1;
    window.GameStorage.save();

    window.GameAudio.playPurr();
    window.GameAudio.vibrate(18);
    setTempMood('purr', 1700);
    showSpeech(PET_MESSAGES[Math.floor(Math.random() * PET_MESSAGES.length)]);
    spawnFloatingParticles('heart', 6);
    rewardXp(4);
    updateNeedBars();
    if (activeDrawer === 'activities') renderActiveDrawer();
  }

  function groomCat() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    window.GameAudio.unlockAudio();
    state.isSleeping = false;
    state.needs.cleanliness = window.GameStorage.clampNeed(state.needs.cleanliness + 26);
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 8);
    state.needs.lastUpdated = Date.now();
    window.GameStorage.save();

    window.GameAudio.playBubbles();
    setTempMood('grooming', 1900);
    showSpeech('Samtweiches glänzendes Fell!');
    spawnFloatingParticles('groom', 7);
    rewardXp(7);
    updateNeedBars();
  }

  function giveTreat() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 14);
    state.needs.hunger = window.GameStorage.clampNeed(state.needs.hunger + 10);
    window.GameStorage.save();
    window.GameAudio.playEat();
    setTempMood('eating', 1600);
    showSpeech('Mmmh, ein knuspriges Leckerli!');
    spawnFloatingParticles('heart', 5);
    rewardXp(6);
    updateNeedBars();
  }

  function cuddleCat() {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 16);
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy + 6);
    window.GameStorage.save();
    window.GameAudio.playPurr();
    setTempMood('cuddle', 2000);
    showSpeech('*kuschelt sich ganz eng an dich*');
    spawnFloatingParticles('heart', 8);
    rewardXp(7);
    updateNeedBars();
  }

  function doTrick(kind) {
    lastInteractionTime = Date.now();
    const state = window.GameStorage.get();
    if (state.needs.energy < 10) {
      showSpeech('Zu müde für Tricks – erst ein Nickerchen!');
      return;
    }
    state.needs.energy = window.GameStorage.clampNeed(state.needs.energy - 6);
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 12);
    state.stats.tricksDone += 1;
    window.GameStorage.addFish(2);
    window.GameMain.refreshFishCounters();
    window.GameStorage.save();

    window.GameAudio.playFishCoin();
    window.GameAudio.playMeow(1.16);
    setTempMood(kind === 'paw' ? 'trick_paw' : 'trick_spin', 1900);
    showSpeech(kind === 'paw' ? 'Hier ist mein Pfötchen! (+2 Fische)' : 'Hui, eine perfekte Drehung! (+2 Fische)');
    spawnFloatingParticles('star', 6);
    rewardXp(12);
    updateNeedBars();
  }

  function pickOrBuyToy(toyId) {
    const state = window.GameStorage.get();
    const toy = window.GAME_DATA.toys.find(t => t.id === toyId);
    if (!toy) return;
    if (!state.ownedToys.includes(toyId)) {
      if (!window.GameStorage.spendFish(toy.price)) {
        window.GameAudio.playOops();
        window.GameMain.showToast(`Du brauchst ${toy.price} Fische für ${toy.name}.`);
        return;
      }
      state.ownedToys.push(toyId);
      window.GameMain.refreshFishCounters();
      window.GameAudio.playPurchase();
      window.GameMain.showToast(`${toy.name} freigeschaltet!`);
    } else {
      window.GameAudio.playClick();
    }
    state.activeToy = toyId;
    window.GameStorage.save();
    renderRoom();
  }

  function claimDailyQuest(key) {
    const state = window.GameStorage.get();
    const dc = state.dailyCare;
    if (key === 'feed' && dc.feed >= 1 && !dc.claimedFeed) dc.claimedFeed = true;
    else if (key === 'play' && dc.play >= 1 && !dc.claimedPlay) dc.claimedPlay = true;
    else if (key === 'pet' && dc.pet >= 3 && !dc.claimedPet) dc.claimedPet = true;
    else return;

    window.GameStorage.addFish(5);
    window.GameMain.refreshFishCounters();
    window.GameStorage.save();
    window.GameAudio.playFishCoin();
    window.GameMain.showToast('Tagesaufgabe erledigt! +5 Fische!');
    renderActiveDrawer();
  }

  function takePhoto() {
    const state = window.GameStorage.get();
    const cat = getActiveCat();
    const moodLabels = {
      idle: 'Gemütlich', happy: 'Fröhlich', purr: 'Schnurrend', sleeping: 'Schlummernd',
      playing: 'Verspielt', eating: 'Schlemmend', grooming: 'Blitzblank',
      stretching: 'Streckend', cuddle: 'Kuschelig', trick_paw: 'Pfötchen!', trick_spin: 'Drehung!'
    };
    const snap = {
      catId: cat.id,
      catName: cat.name,
      mood: activeMood === 'idle' ? 'happy' : activeMood,
      label: moodLabels[activeMood] || 'Süße Pose',
      wall: state.equippedDecor.wallpaper,
      acc: { ...state.equippedAccessories }
    };
    state.photoGallery.unshift(snap);
    if (state.photoGallery.length > 12) state.photoGallery.pop();
    window.GameStorage.save();

    window.GameAudio.playFishCoin();
    window.GameMain.showToast(`Foto von ${cat.name} im Album gespeichert!`);
    const scene = document.getElementById('room-scene');
    if (scene) {
      scene.classList.add('camera-flash');
      setTimeout(() => scene.classList.remove('camera-flash'), 320);
    }
    if (activeDrawer === 'photos') renderActiveDrawer();
  }

  return {
    enter, leave, renderRoom, toggleDrawer,
    feedCat, playWithCat, toggleSleep, petCat, groomCat, takePhoto
  };
})();
