/* ==========================================================================
   FIND THE RIGHT MEOW — Unified Persistent Save System
   Cleanly extends existing save (`findTheRightMeow_save_v1`) with ZERO data loss:
   • Puma + Mochi unlocked · Cat XP/Level · Toys · Photo Gallery · Daily Care Quests
   • Custom Room Furniture Positions · Complete Cat Café Simulation State & Coins
   ========================================================================== */

window.GameStorage = (function () {
  const SAVE_KEY = 'findTheRightMeow_save_v1';

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function createDefaultState() {
    return {
      fish: 30,
      totalFishEarned: 30,
      unlockedCats: ['mochi', 'shadow'], // Mochi & Puma both immediately playable!
      activeCat: 'shadow', // Puma front & center!
      catLevel: 1,
      catXp: 0,
      foodInventory: {
        fish: 2,
        milk: 2,
        cookies: 3,
        meat: 0,
        premium: 0
      },
      ownedToys: ['ball'],
      activeToy: 'ball',
      ownedAccessories: [],
      equippedAccessories: {
        head: null,
        face: null,
        neck: null,
        back: null
      },
      ownedDecor: ['wall_pastel', 'rug_pink', 'bed_classic', 'tree_wood', 'decor_basic'],
      equippedDecor: {
        wallpaper: 'wall_pastel',
        rug: 'rug_pink',
        bed: 'bed_classic',
        cattree: 'tree_wood',
        decor: 'decor_basic'
      },
      // Custom movable room furniture X% positions
      roomLayout: {
        cattree: 4,
        bed: 69,
        bowl: 8,
        water: 24,
        toy: 74
      },
      needs: {
        hunger: 82,
        energy: 86,
        happiness: 85,
        cleanliness: 90,
        lastUpdated: Date.now()
      },
      isSleeping: false,
      // Photo album (saved Polaroid snapshots of Puma & friends!)
      photoGallery: [],
      // Daily Care Tasks (reset automatically each calendar day)
      dailyCare: {
        date: todayStr(),
        feed: 0,
        play: 0,
        pet: 0,
        claimedFeed: false,
        claimedPlay: false,
        claimedPet: false
      },
      // Cat Café Management State (separate Café-Coins currency!)
      cafe: {
        coins: 25,
        totalCoinsEarned: 25,
        day: 1,
        popularity: 10,
        totalServed: 0,
        assignedCats: ['shadow', 'mochi'],
        unlockedDrinks: ['coffee', 'cappuccino', 'tea'],
        unlockedFoods: ['muffin', 'cookie', 'donut'],
        upgrades: {
          tables: 2,
          kitchen: 1,
          catSlots: 2,
          playArea: false,
          decor: false
        },
        purchasedUpgrades: []
      },
      levels: {
        easy: 1,
        medium: 1,
        hard: 1
      },
      // Water Sort Minigame Progress (unified save!)
      waterSort: {
        levels: { easy: 1, medium: 1, hard: 1 },
        completed: 0,
        highestLevel: 1,
        bestMoves: { easy: null, medium: null, hard: null },
        achievements: []
      },
      // Daily Challenge Meow-Doku Progress
      dailyChallenge: {
        lastDate: null,
        streak: 0,
        totalCompleted: 0,
        bestTime: null
      },
      stats: {
        totalWins: 0,
        totalPlayed: 0,
        perfectWins: 0,
        catsFound: 0,
        bestTime: { easy: null, medium: null, hard: null },
        bestMoves: { easy: null, medium: null, hard: null },
        petsGiven: 0,
        mealsFed: 0,
        tricksDone: 0
      },
      settings: {
        sfxEnabled: true,
        sfxVolume: 0.75,
        musicEnabled: true,
        musicVolume: 0.35,
        hapticsEnabled: true
      }
    };
  }

  let state = null;

  function deepMergeDefaults(saved, defaults) {
    const out = Array.isArray(defaults) ? [...defaults] : { ...defaults };
    if (!saved || typeof saved !== 'object') return out;
    for (const key of Object.keys(defaults)) {
      if (saved[key] === undefined || saved[key] === null) continue;
      if (
        typeof defaults[key] === 'object' &&
        !Array.isArray(defaults[key]) &&
        defaults[key] !== null
      ) {
        out[key] = deepMergeDefaults(saved[key], defaults[key]);
      } else {
        out[key] = saved[key];
      }
    }
    return out;
  }

  function load() {
    const defaults = createDefaultState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = deepMergeDefaults(parsed, defaults);
      } else {
        state = defaults;
      }
    } catch (e) {
      console.warn('Could not load save, using defaults:', e);
      state = defaults;
    }

    // Ensure Mochi & Puma ('shadow') are always unlocked!
    if (!state.unlockedCats.includes('mochi')) state.unlockedCats.unshift('mochi');
    if (!state.unlockedCats.includes('shadow')) state.unlockedCats.push('shadow');
    if (!state.unlockedCats.includes(state.activeCat)) state.activeCat = 'shadow';

    // Reset daily care quests if it's a new calendar day
    if (!state.dailyCare || state.dailyCare.date !== todayStr()) {
      state.dailyCare = {
        date: todayStr(),
        feed: 0, play: 0, pet: 0,
        claimedFeed: false, claimedPlay: false, claimedPet: false
      };
    }

    // Ensure cafe assigned cats are valid unlocked cats
    if (!Array.isArray(state.cafe.assignedCats) || state.cafe.assignedCats.length === 0) {
      state.cafe.assignedCats = ['shadow', 'mochi'].slice(0, state.cafe.upgrades.catSlots || 2);
    }

    applyTimeDecay();
    save();
    return state;
  }

  function save() {
    if (!state) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save state:', e);
    }
  }

  function get() {
    if (!state) load();
    return state;
  }

  function clampNeed(v) {
    return Math.max(0, Math.min(100, Math.round(v * 10) / 10));
  }

  function applyTimeDecay() {
    if (!state) return;
    const now = Date.now();
    const last = state.needs.lastUpdated || now;
    const elapsedMin = Math.max(0, (now - last) / 60000);
    if (elapsedMin < 0.05) return;

    const cappedMin = Math.min(elapsedMin, 180);
    if (state.isSleeping) {
      state.needs.energy = clampNeed(state.needs.energy + cappedMin * 4.5);
      state.needs.hunger = clampNeed(state.needs.hunger - cappedMin * 0.25);
      state.needs.happiness = clampNeed(state.needs.happiness + cappedMin * 0.2);
      state.needs.cleanliness = clampNeed(state.needs.cleanliness - cappedMin * 0.12);
      if (state.needs.energy >= 100) state.isSleeping = false;
    } else {
      state.needs.hunger = clampNeed(state.needs.hunger - cappedMin * 0.45);
      state.needs.energy = clampNeed(state.needs.energy - cappedMin * 0.35);
      state.needs.happiness = clampNeed(state.needs.happiness - cappedMin * 0.30);
      state.needs.cleanliness = clampNeed(state.needs.cleanliness - cappedMin * 0.20);
    }
    state.needs.lastUpdated = now;
  }

  function addFish(amount) {
    const s = get();
    s.fish = Math.max(0, s.fish + amount);
    if (amount > 0) s.totalFishEarned += amount;
    save();
    return s.fish;
  }

  function spendFish(amount) {
    const s = get();
    if (s.fish < amount) return false;
    s.fish -= amount;
    save();
    return true;
  }

  function addCafeCoins(amount) {
    const s = get();
    s.cafe.coins = Math.max(0, s.cafe.coins + amount);
    if (amount > 0) s.cafe.totalCoinsEarned += amount;
    save();
    return s.cafe.coins;
  }

  function spendCafeCoins(amount) {
    const s = get();
    if (s.cafe.coins < amount) return false;
    s.cafe.coins -= amount;
    save();
    return true;
  }

  function addCatXp(amount) {
    const s = get();
    s.catXp += amount;
    const needed = s.catLevel * 50;
    let leveledUp = false;
    while (s.catXp >= s.catLevel * 50) {
      s.catXp -= s.catLevel * 50;
      s.catLevel += 1;
      leveledUp = true;
    }
    save();
    return { level: s.catLevel, xp: s.catXp, needed, leveledUp };
  }

  function resetAll() {
    state = createDefaultState();
    save();
    return state;
  }

  return {
    load,
    save,
    get,
    applyTimeDecay,
    clampNeed,
    addFish,
    spendFish,
    addCafeCoins,
    spendCafeCoins,
    addCatXp,
    resetAll
  };
})();
