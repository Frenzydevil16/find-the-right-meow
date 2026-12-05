/* ==========================================================================
   FIND THE RIGHT MEOW — Playable Cat Café Management & Simulation Engine
   • Real Guest Lifecycle (Enter -> Sit -> Order -> Interactive Prep -> Serve -> Eat -> Pay -> Leave)
   • 6 Guest Personalities · 7 Drinks · 7 Foods · Separate Café-Coins Currency
   • Assigned Cats from CAT COLLECTION (including Puma!) Roaming & Delighting Guests
   • Real Upgrades (2->4->6 Tables, Kitchen, Recipes, Cat Slots, Play Area, Decor) + Day Summary
   ========================================================================== */

window.GameCafe = (function () {
  const DAY_LENGTH_SEC = 75;

  let isOpen = false;
  let daySecondsLeft = DAY_LENGTH_SEC;
  let tickInterval = null;
  let spawnCounter = 0;
  let activeSubTab = 'counter'; // 'counter' | 'cats' | 'upgrades'

  // Live day session state
  let tables = []; // [{ id, guest: null | {...} }]
  let cafeCats = []; // [{ catId, x, y, mood }]
  let tray = { drink: null, food: null };
  let brewing = null; // { drinkId, endsAt, totalMs }
  let selectedTableId = null;
  let dayStats = { served: 0, missed: 0, revenue: 0, tips: 0, expenses: 0, satisfactionSum: 0, goalTarget: 3, goalClaimed: false };
  let liveFeedMsg = 'Öffne dein Café, um Gäste willkommen zu heißen!';

  function getCafeState() {
    return window.GameStorage.get().cafe;
  }

  function enter() {
    activeSubTab = 'counter';
    initTablesAndCats();
    renderCafeScreen();
  }

  function leave() {
    stopLoop();
    isOpen = false;
  }

  function stopLoop() {
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
  }

  function initTablesAndCats() {
    const cs = getCafeState();
    const count = cs.upgrades.tables || 2;
    tables = Array.from({ length: count }, (_, idx) => ({
      id: idx,
      guest: null
    }));

    // Ensure assigned cats exist & fit slots
    const maxSlots = cs.upgrades.catSlots || 2;
    const unlocked = window.GameStorage.get().unlockedCats;
    cs.assignedCats = (cs.assignedCats || ['shadow', 'mochi'])
      .filter(id => unlocked.includes(id))
      .slice(0, maxSlots);
    if (cs.assignedCats.length === 0) cs.assignedCats = [unlocked[0]];

    cafeCats = cs.assignedCats.map((catId, i) => ({
      catId,
      x: 18 + ((i * 21) % 66),
      y: 22 + (i % 2) * 16,
      mood: 'idle'
    }));
  }

  function openDay() {
    window.GameAudio.unlockAudio();
    window.GameAudio.playPurchase();
    const cs = getCafeState();
    isOpen = true;
    daySecondsLeft = DAY_LENGTH_SEC;
    spawnCounter = 1; // First guest arrives quickly!
    tray = { drink: null, food: null };
    brewing = null;
    selectedTableId = null;
    dayStats = {
      served: 0,
      missed: 0,
      revenue: 0,
      tips: 0,
      expenses: Math.min(10, Math.floor(cs.upgrades.tables * 2)),
      satisfactionSum: 0,
      goalTarget: Math.min(8, 2 + cs.upgrades.tables),
      goalClaimed: false
    };
    initTablesAndCats();
    setFeed(`Tag ${cs.day} eröffnet! Tipp einen Gast an, bereite die Bestellung an der Theke zu und serviere sie!`);
    renderCafeScreen();

    stopLoop();
    tickInterval = setInterval(gameTick, 500);
  }

  function closeDayEarly() {
    if (!isOpen) return;
    endDay();
  }

  function setFeed(msg) {
    liveFeedMsg = msg;
    const el = document.getElementById('cafe-live-feed');
    if (el) el.textContent = msg;
  }

  /* ------------------------------------------------------------------------
     MAIN 500ms SIMULATION TICK (Guests, Patience, Eating, Roaming Café Cats!)
     ------------------------------------------------------------------------ */
  function gameTick() {
    if (!isOpen) return;
    const cs = getCafeState();

    // 1. Update brewing progress
    if (brewing) {
      const now = Date.now();
      if (now >= brewing.endsAt) {
        tray.drink = brewing.drinkId;
        brewing = null;
        window.GameAudio.playFishCoin();
        renderCounterPanel();
      } else {
        updateBrewProgressBar();
      }
    }

    // 2. Countdown day timer (0.5s steps)
    daySecondsLeft = Math.max(0, daySecondsLeft - 0.5);
    const timerEl = document.getElementById('cafe-day-timer');
    if (timerEl) timerEl.textContent = `${Math.ceil(daySecondsLeft)}s`;

    // 3. Spawn guests at free tables
    spawnCounter -= 0.5;
    if (spawnCounter <= 0 && daySecondsLeft > 8) {
      const freeTable = tables.find(t => !t.guest);
      if (freeTable) {
        spawnGuestAt(freeTable);
      }
      const baseGap = Math.max(4.5, 9.5 - cs.upgrades.tables * 0.7);
      spawnCounter = baseGap;
    }

    // 4. Update each seated guest (waiting / eating)
    let dirtyFloor = false;
    for (const t of tables) {
      const g = t.guest;
      if (!g) continue;
      if (g.state === 'waiting') {
        g.patience -= 0.5;
        if (g.patience <= 0) {
          dayStats.missed++;
          setFeed(`${g.type.label} hat zu lange gewartet und ist gegangen.`);
          window.GameAudio.playOops();
          t.guest = null;
          if (selectedTableId === t.id) selectedTableId = null;
          dirtyFloor = true;
        }
      } else if (g.state === 'eating') {
        g.eatLeft -= 0.5;
        if (g.eatLeft <= 0) {
          t.guest = null;
          dirtyFloor = true;
        }
      }
    }

    // 5. Autonomous Café Cats roaming & interacting with guests!
    if (Math.random() < 0.28 && cafeCats.length > 0) {
      const c = cafeCats[Math.floor(Math.random() * cafeCats.length)];
      const occupied = tables.filter(t => t.guest && t.guest.state === 'waiting');
      if (occupied.length > 0 && Math.random() < 0.55) {
        const targetTable = occupied[Math.floor(Math.random() * occupied.length)];
        const catObj = window.GAME_DATA.cats.find(x => x.id === c.catId);
        // Boost guest patience & bonus tip when a café cat visits!
        targetTable.guest.patience = Math.min(targetTable.guest.maxPatience, targetTable.guest.patience + 4);
        targetTable.guest.catBonus = (targetTable.guest.catBonus || 0) + 3;
        c.mood = 'happy';
        const actions = [
          `${targetTable.guest.type.label} streichelt ${catObj.name} (+3 Trinkgeld)!`,
          `${targetTable.guest.type.label} macht ein Foto von ${catObj.name}!`,
          `${catObj.name} schnurrt neben ${targetTable.guest.type.label}!`
        ];
        setFeed(actions[Math.floor(Math.random() * actions.length)]);
      } else {
        c.x = 12 + Math.floor(Math.random() * 76);
        c.y = 14 + Math.floor(Math.random() * 24);
        c.mood = Math.random() < 0.3 ? 'sleeping' : 'idle';
      }
      dirtyFloor = true;
    }

    if (dirtyFloor) {
      renderCafeFloor();
    } else {
      updateGuestPatienceBars();
    }

    if (daySecondsLeft <= 0) {
      endDay();
    }
  }

  function spawnGuestAt(table) {
    const cs = getCafeState();
    // Unlock VIP guests once tables >= 6 or popularity >= 25
    const pool = window.GAME_DATA.cafeGuestTypes.filter(gt =>
      gt.id !== 'vip' || cs.upgrades.tables >= 6 || cs.popularity >= 25
    );
    const type = pool[Math.floor(Math.random() * pool.length)];

    const drinks = cs.unlockedDrinks;
    const foods = cs.unlockedFoods;
    const drinkId = drinks[Math.floor(Math.random() * drinks.length)];
    // ~70% of guests also order a pastry!
    const foodId = Math.random() < 0.72 ? foods[Math.floor(Math.random() * foods.length)] : null;

    table.guest = {
      type,
      drinkId,
      foodId,
      orderTaken: false,
      state: 'waiting', // 'waiting' | 'eating'
      patience: type.patienceSec,
      maxPatience: type.patienceSec,
      eatLeft: 3.5,
      catBonus: 0
    };

    window.GameAudio.playClick();
    renderCafeFloor();
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE ORDER, BREW & SERVE ACTIONS
     ------------------------------------------------------------------------ */
  function clickTable(tableId) {
    if (!isOpen) {
      window.GameMain.showToast('Öffne zuerst dein Café!');
      return;
    }
    const table = tables.find(t => t.id === tableId);
    if (!table || !table.guest) return;
    const g = table.guest;

    if (g.state === 'eating') {
      setFeed(`${g.type.label} genießt gerade die Bestellung!`);
      return;
    }

    // Step 1: Take order if not yet taken
    if (!g.orderTaken) {
      g.orderTaken = true;
      selectedTableId = tableId;
      window.GameAudio.playClick();
      const dObj = window.GAME_DATA.cafeDrinks.find(d => d.id === g.drinkId);
      const fObj = g.foodId ? window.GAME_DATA.cafeFoods.find(f => f.id === g.foodId) : null;
      setFeed(`Bestellung aufgenommen: ${dObj.name}${fObj ? ` + ${fObj.name}` : ''}! Bereite sie unten an der Theke zu.`);
      activeSubTab = 'counter';
      renderCafeScreen();
      return;
    }

    // Step 2: Check if Tray matches this guest's order!
    const drinkMatches = tray.drink === g.drinkId;
    const foodMatches = (!g.foodId && !tray.food) || (g.foodId && tray.food === g.foodId);

    if (drinkMatches && foodMatches) {
      serveGuest(table);
    } else {
      selectedTableId = tableId;
      window.GameAudio.playOops();
      const dObj = window.GAME_DATA.cafeDrinks.find(d => d.id === g.drinkId);
      const fObj = g.foodId ? window.GAME_DATA.cafeFoods.find(f => f.id === g.foodId) : null;
      setFeed(`Tablett passt noch nicht! ${g.type.label} möchte: ${dObj.name}${fObj ? ` + ${fObj.name}` : ''}.`);
      renderCafeFloor();
      renderCounterPanel();
    }
  }

  function startBrewDrink(drinkId) {
    if (!isOpen) { window.GameMain.showToast('Öffne zuerst dein Café!'); return; }
    if (brewing) { window.GameMain.showToast('Die Kaffeemaschine brüht gerade!'); return; }
    const cs = getCafeState();
    const dObj = window.GAME_DATA.cafeDrinks.find(d => d.id === drinkId);
    if (!dObj) return;

    const speedMult = cs.upgrades.kitchen >= 3 ? 0.45 : (cs.upgrades.kitchen >= 2 ? 0.65 : 1.0);
    const totalMs = Math.round(dObj.brewMs * speedMult);
    brewing = { drinkId, endsAt: Date.now() + totalMs, totalMs };
    window.GameAudio.playBubbles();
    renderCounterPanel();
  }

  function pickFood(foodId) {
    if (!isOpen) { window.GameMain.showToast('Öffne zuerst dein Café!'); return; }
    tray.food = foodId;
    window.GameAudio.playClick();
    renderCounterPanel();
  }

  function clearTray() {
    tray = { drink: null, food: null };
    window.GameAudio.playClick();
    renderCounterPanel();
  }

  function serveGuest(table) {
    const cs = getCafeState();
    const g = table.guest;
    const dObj = window.GAME_DATA.cafeDrinks.find(d => d.id === g.drinkId);
    const fObj = g.foodId ? window.GAME_DATA.cafeFoods.find(f => f.id === g.foodId) : null;

    const basePrice = dObj.price + (fObj ? fObj.price : 0);
    const patienceRatio = g.patience / g.maxPatience;
    const playAreaMult = cs.upgrades.playArea ? 1.25 : 1.0;
    const catCountBonus = cafeCats.length * 1.5;
    const tip = Math.max(2, Math.round((basePrice * 0.25 * patienceRatio * g.type.tipMult + catCountBonus + (g.catBonus || 0)) * playAreaMult));

    tray = { drink: null, food: null };
    g.state = 'eating';
    g.eatLeft = 3.5;
    selectedTableId = null;

    dayStats.served += 1;
    dayStats.revenue += basePrice;
    dayStats.tips += tip;
    dayStats.satisfactionSum += Math.round(60 + patienceRatio * 40);

    window.GameStorage.addCafeCoins(basePrice + tip);
    cs.totalServed += 1;
    cs.popularity += cs.upgrades.decor ? 3 : 2;

    if (!dayStats.goalClaimed && dayStats.served >= dayStats.goalTarget) {
      dayStats.goalClaimed = true;
      window.GameStorage.addCafeCoins(15);
      window.GameMain.showToast('Tagesziel erreicht! +15 Café-Coins Bonus!');
    }

    window.GameStorage.save();
    window.GameAudio.playFishCoin();
    window.GameAudio.playMeow(1.1);

    setFeed(`Serviert! +${basePrice} Café-Coins & +${tip} Trinkgeld von ${g.type.label}!`);
    renderCafeHeader();
    renderCafeFloor();
    renderCounterPanel();
  }

  function endDay() {
    stopLoop();
    isOpen = false;
    tables.forEach(t => { t.guest = null; });
    tray = { drink: null, food: null };
    brewing = null;
    selectedTableId = null;
    const cs = getCafeState();
    const finishedDay = cs.day;
    cs.day += 1;
    window.GameStorage.save();

    const avgSat = dayStats.served > 0 ? Math.round(dayStats.satisfactionSum / dayStats.served) : 0;
    const modal = document.getElementById('modal-cafe-summary');
    if (modal) {
      document.getElementById('cafe-sum-title').textContent = `Tag ${finishedDay} abgeschlossen!`;
      document.getElementById('cafe-sum-body').innerHTML = `
        <div class="reward-row"><span>Bediente Gäste</span><strong>${dayStats.served}</strong></div>
        <div class="reward-row"><span>Umsatz (Bestellungen)</span><strong>+${dayStats.revenue} Coins</strong></div>
        <div class="reward-row bonus"><span>Trinkgeld (inkl. Katzen-Bonus)</span><strong>+${dayStats.tips} Coins</strong></div>
        <div class="reward-row"><span>Zufriedenheit</span><strong>${avgSat}%</strong></div>
        <div class="reward-row"><span>Café-Beliebtheit</span><strong>${cs.popularity} Punkte</strong></div>
        <div class="reward-row total"><span>Tagesziel (${dayStats.goalTarget} Gäste)</span><strong>${dayStats.goalClaimed ? 'Erreicht (+15)!' : 'Offen'}</strong></div>
      `;
      modal.classList.add('open');
    }
    window.GameAudio.playVictory();
    renderCafeScreen();
  }

  /* ------------------------------------------------------------------------
     ASSIGN CATS & BUY CAFÉ UPGRADES
     ------------------------------------------------------------------------ */
  function toggleAssignCat(catId) {
    const cs = getCafeState();
    const maxSlots = cs.upgrades.catSlots || 2;
    const idx = cs.assignedCats.indexOf(catId);
    if (idx >= 0) {
      if (cs.assignedCats.length <= 1) {
        window.GameMain.showToast('Mindestens 1 Katze sollte im Café bleiben!');
        return;
      }
      cs.assignedCats.splice(idx, 1);
    } else {
      if (cs.assignedCats.length >= maxSlots) {
        window.GameMain.showToast(`Maximal ${maxSlots} Katzenplätze! Erweitere unter Upgrades.`);
        window.GameAudio.playOops();
        return;
      }
      cs.assignedCats.push(catId);
    }
    window.GameStorage.save();
    window.GameAudio.playMeow(1.05);
    initTablesAndCats();
    renderCafeScreen();
  }

  function buyUpgrade(upgId) {
    const cs = getCafeState();
    const upg = window.GAME_DATA.cafeUpgrades.find(u => u.id === upgId);
    if (!upg || cs.purchasedUpgrades.includes(upgId)) return;
    if (upg.req && !cs.purchasedUpgrades.includes(upg.req)) {
      window.GameMain.showToast('Schalte zuerst die vorherige Erweiterung frei!');
      return;
    }
    if (!window.GameStorage.spendCafeCoins(upg.cost)) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Du brauchst ${upg.cost} Café-Coins!`);
      return;
    }

    cs.purchasedUpgrades.push(upgId);
    if (upg.type === 'tables') cs.upgrades.tables = upg.value;
    if (upg.type === 'catSlots') cs.upgrades.catSlots = upg.value;
    if (upg.type === 'playArea') cs.upgrades.playArea = true;
    if (upg.type === 'decor') { cs.upgrades.decor = true; cs.popularity += 15; }
    if (upg.type === 'kitchen') {
      cs.upgrades.kitchen = upg.value;
      if (upg.value >= 2) {
        addUnique(cs.unlockedDrinks, 'latte');
        addUnique(cs.unlockedDrinks, 'hotchoco');
        addUnique(cs.unlockedFoods, 'croissant');
        addUnique(cs.unlockedFoods, 'cheesecake');
      }
      if (upg.value >= 3) {
        window.GAME_DATA.cafeDrinks.forEach(d => addUnique(cs.unlockedDrinks, d.id));
        window.GAME_DATA.cafeFoods.forEach(f => addUnique(cs.unlockedFoods, f.id));
      }
    }

    window.GameStorage.save();
    window.GameAudio.playUnlock();
    window.GameMain.showToast(`${upg.name} freigeschaltet!`);
    initTablesAndCats();
    renderCafeScreen();
  }

  function addUnique(arr, val) {
    if (!arr.includes(val)) arr.push(val);
  }

  /* ------------------------------------------------------------------------
     RENDERING THE CAT CAFÉ UI
     ------------------------------------------------------------------------ */
  function renderCafeScreen() {
    renderCafeHeader();
    renderCafeFloor();
    renderSubTabs();
    renderSubTabBody();
  }

  function renderCafeHeader() {
    const cs = getCafeState();
    const coinEl = document.getElementById('cafe-coins-val');
    if (coinEl) coinEl.textContent = cs.coins;
    const dayEl = document.getElementById('cafe-day-badge');
    if (dayEl) dayEl.textContent = `Tag ${cs.day} · Beliebtheit ${cs.popularity}`;
    const timerEl = document.getElementById('cafe-day-timer');
    if (timerEl) timerEl.textContent = isOpen ? `${Math.ceil(daySecondsLeft)}s` : 'Geschlossen';

    const openBtn = document.getElementById('btn-cafe-open-toggle');
    if (openBtn) {
      openBtn.textContent = isOpen ? 'Tag beenden' : `Café öffnen (Tag ${cs.day})`;
      openBtn.classList.toggle('is-open', isOpen);
    }
    const feedEl = document.getElementById('cafe-live-feed');
    if (feedEl) feedEl.textContent = liveFeedMsg;
  }

  function renderCafeFloor() {
    const floor = document.getElementById('cafe-floor-stage');
    if (!floor) return;
    const cs = getCafeState();

    floor.className = `cafe-floor-stage ${cs.upgrades.decor ? 'has-decor' : ''} ${cs.upgrades.playArea ? 'has-playarea' : ''}`;

    const tablesHTML = tables.map(t => {
      const g = t.guest;
      const isSelected = selectedTableId === t.id;
      if (!g) {
        return `<div class="cafe-table-slot empty" data-table-id="${t.id}">
          <div class="cafe-table-wood">Tisch ${t.id + 1}</div>
          <small class="table-empty-tag">Frei</small>
        </div>`;
      }
      const dObj = window.GAME_DATA.cafeDrinks.find(d => d.id === g.drinkId);
      const fObj = g.foodId ? window.GAME_DATA.cafeFoods.find(f => f.id === g.foodId) : null;
      const patPct = Math.max(0, Math.round((g.patience / g.maxPatience) * 100));

      return `<button type="button" class="cafe-table-slot occupied ${g.state} ${isSelected ? 'selected' : ''} ${g.orderTaken ? 'order-taken' : ''}" data-table-id="${t.id}">
        <div class="guest-avatar" style="--shirt:${g.type.shirt};--hair:${g.type.hair}">
          <span class="guest-head"></span><span class="guest-body"></span>
        </div>
        <div class="guest-order-bubble">
          ${g.state === 'eating'
            ? `<span class="order-eating">Genießt...</span>`
            : `<span class="order-items">${g.orderTaken ? `${dObj.name}${fObj ? ` + ${fObj.name}` : ''}` : 'Bestellen!'}</span>
               <div class="patience-track"><div class="patience-fill ${patPct < 30 ? 'low' : ''}" data-pat-table="${t.id}" style="width:${patPct}%"></div></div>`
          }
        </div>
        <div class="cafe-table-wood">${g.type.label}</div>
      </button>`;
    }).join('');

    const catsHTML = cafeCats.map(c => {
      const catObj = window.GAME_DATA.cats.find(x => x.id === c.catId);
      return `<div class="cafe-roaming-cat" style="left:${c.x}%;bottom:${c.y}%" title="${catObj ? catObj.name : ''}">
        ${window.GameSprites.renderCatSVG(c.catId, { mood: c.mood, inTile: true })}
      </div>`;
    }).join('');

    floor.innerHTML = `
      <div class="cafe-window-wall">
        <div class="cafe-win"></div>
        <div class="cafe-sign-board">Cat Café</div>
        <div class="cafe-win"></div>
      </div>
      ${cs.upgrades.playArea ? `<div class="cafe-play-badge">Katzen-Spielpark aktiv (+25 % Trinkgeld)</div>` : ''}
      <div class="cafe-tables-grid tables-${tables.length}">${tablesHTML}</div>
      <div class="cafe-cats-layer">${catsHTML}</div>
    `;

    floor.querySelectorAll('[data-table-id]').forEach(el => {
      el.addEventListener('click', () => clickTable(parseInt(el.dataset.tableId, 10)));
    });
  }

  function updateGuestPatienceBars() {
    for (const t of tables) {
      if (!t.guest || t.guest.state !== 'waiting') continue;
      const bar = document.querySelector(`[data-pat-table="${t.id}"]`);
      if (bar) {
        const pct = Math.max(0, Math.round((t.guest.patience / t.guest.maxPatience) * 100));
        bar.style.width = `${pct}%`;
        bar.classList.toggle('low', pct < 30);
      }
    }
  }

  function updateBrewProgressBar() {
    const bar = document.getElementById('cafe-brew-fill');
    if (!bar || !brewing) return;
    const rem = Math.max(0, brewing.endsAt - Date.now());
    const pct = Math.min(100, Math.round(((brewing.totalMs - rem) / brewing.totalMs) * 100));
    bar.style.width = `${pct}%`;
  }

  function renderSubTabs() {
    document.querySelectorAll('.cafe-subtab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cafeTab === activeSubTab);
    });
  }

  function setSubTab(tab) {
    activeSubTab = tab;
    window.GameAudio.playClick();
    renderSubTabs();
    renderSubTabBody();
  }

  function renderSubTabBody() {
    if (activeSubTab === 'counter') renderCounterPanel();
    else if (activeSubTab === 'cats') renderCafeCatsPanel();
    else if (activeSubTab === 'upgrades') renderCafeUpgradesPanel();
  }

  function renderCounterPanel() {
    const box = document.getElementById('cafe-subtab-body');
    if (!box || activeSubTab !== 'counter') return;
    const cs = getCafeState();

    const dTrayObj = tray.drink ? window.GAME_DATA.cafeDrinks.find(d => d.id === tray.drink) : null;
    const fTrayObj = tray.food ? window.GAME_DATA.cafeFoods.find(f => f.id === tray.food) : null;

    box.innerHTML = `
      <div class="cafe-tray-bar">
        <div class="tray-slot"><strong>Tablett:</strong>
          <span class="tray-chip">${dTrayObj ? dTrayObj.name : 'Kein Getränk'}</span>
          <span class="tray-chip">${fTrayObj ? fTrayObj.name : 'Kein Gebäck'}</span>
        </div>
        <button type="button" class="btn-mini-link" id="btn-tray-clear">Leeren</button>
      </div>
      ${brewing ? `<div class="brew-progress-box"><span>Kaffeemaschine brüht...</span><div class="need-track"><div id="cafe-brew-fill" class="need-fill fill-energy" style="width:20%"></div></div></div>` : ''}
      <div class="counter-section">
        <div class="counter-label">${window.GameSprites.icon('cafe','tool-ico')} Kaffeemaschine (Getränke)</div>
        <div class="counter-items-grid">
          ${window.GAME_DATA.cafeDrinks.map(d => {
            const unlocked = cs.unlockedDrinks.includes(d.id);
            return `<button type="button" class="counter-item-btn ${unlocked ? '' : 'locked'}" data-brew="${d.id}" ${unlocked ? '' : 'disabled'}>
              <span class="item-dot" style="background:${d.color}"></span>
              <span>${d.name}</span>
              <small>${unlocked ? `${d.price} C` : 'Upgrade'}</small>
            </button>`;
          }).join('')}
        </div>
      </div>
      <div class="counter-section">
        <div class="counter-label">${window.GameSprites.icon('cake','tool-ico')} Kuchenvitrine (Speisen)</div>
        <div class="counter-items-grid">
          ${window.GAME_DATA.cafeFoods.map(f => {
            const unlocked = cs.unlockedFoods.includes(f.id);
            return `<button type="button" class="counter-item-btn ${unlocked ? '' : 'locked'}" data-pick-food="${f.id}" ${unlocked ? '' : 'disabled'}>
              <span class="item-dot" style="background:${f.color}"></span>
              <span>${f.name}</span>
              <small>${unlocked ? `${f.price} C` : 'Upgrade'}</small>
            </button>`;
          }).join('')}
        </div>
      </div>`;

    box.querySelector('#btn-tray-clear').addEventListener('click', clearTray);
    box.querySelectorAll('[data-brew]').forEach(b => b.addEventListener('click', () => startBrewDrink(b.dataset.brew)));
    box.querySelectorAll('[data-pick-food]').forEach(b => b.addEventListener('click', () => pickFood(b.dataset.pickFood)));
  }

  function renderCafeCatsPanel() {
    const box = document.getElementById('cafe-subtab-body');
    if (!box) return;
    const state = window.GameStorage.get();
    const cs = state.cafe;
    const maxSlots = cs.upgrades.catSlots || 2;

    box.innerHTML = `
      <p class="cafe-panel-note">Zugewiesene Café-Katzen (${cs.assignedCats.length}/${maxSlots}) – sie laufen frei herum und bringen Extratrinkgeld!</p>
      <div class="cafe-cat-assign-grid">
        ${state.unlockedCats.map(catId => {
          const cat = window.GAME_DATA.cats.find(c => c.id === catId);
          if (!cat) return '';
          const assigned = cs.assignedCats.includes(catId);
          return `<button type="button" class="cafe-cat-card ${assigned ? 'assigned' : ''}" data-assign-cat="${catId}">
            <div class="cafe-cat-mini">${window.GameSprites.renderCatSVG(catId, { mood: assigned ? 'happy' : 'idle', inTile: true })}</div>
            <strong>${cat.name}</strong>
            <small>${assigned ? 'Im Café aktiv' : 'Einsetzen'}</small>
          </button>`;
        }).join('')}
      </div>`;

    box.querySelectorAll('[data-assign-cat]').forEach(b => b.addEventListener('click', () => toggleAssignCat(b.dataset.assignCat)));
  }

  function renderCafeUpgradesPanel() {
    const box = document.getElementById('cafe-subtab-body');
    if (!box) return;
    const cs = getCafeState();

    box.innerHTML = `
      <div class="cafe-upgrades-grid">
        ${window.GAME_DATA.cafeUpgrades.map(u => {
          const owned = cs.purchasedUpgrades.includes(u.id);
          const lockedReq = u.req && !cs.purchasedUpgrades.includes(u.req);
          const canAfford = cs.coins >= u.cost;
          return `<div class="cafe-upg-card ${owned ? 'owned' : ''}">
            <div class="upg-info">
              <strong>${u.name}</strong>
              <p>${u.desc}</p>
            </div>
            ${owned
              ? `<span class="quest-done-tag">Ausgebaut</span>`
              : `<button type="button" class="btn-card btn-buy ${(!canAfford || lockedReq) ? 'cant-afford' : ''}" data-buy-upg="${u.id}" ${lockedReq ? 'disabled' : ''}>
                   ${lockedReq ? 'Gesperrt' : `${u.cost} Coins`}
                 </button>`}
          </div>`;
        }).join('')}
      </div>`;

    box.querySelectorAll('[data-buy-upg]').forEach(b => b.addEventListener('click', () => buyUpgrade(b.dataset.buyUpg)));
  }

  return {
    enter,
    leave,
    openDay,
    closeDayEarly,
    setSubTab
  };
})();
