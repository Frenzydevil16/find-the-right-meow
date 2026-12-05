/* ==========================================================================
   FIND THE RIGHT MEOW — Persistent Save System & Cat Need Simulation
   ========================================================================== */

window.GameStorage = (function () {
  const SAVE_KEY = 'findTheRightMeow_save_v1';

  function createDefaultState() {
    return {
      fish: 30, // Starter fish so players can immediately explore Shop & feed their cat!
      totalFishEarned: 30,
      unlockedCats: ['mochi'],
      activeCat: 'mochi',
      // Stackable food inventory (starter snacks included!)
      foodInventory: {
        fish: 2,
        milk: 2,
        cookies: 2,
        meat: 0,
        premium: 0
      },
      // Owned accessories (IDs)
      ownedAccessories: [],
      // Currently equipped accessories per slot (global active look)
      equippedAccessories: {
        head: null,
        face: null,
        neck: null,
        back: null
      },
      // Owned room decor items
      ownedDecor: ['wall_pastel', 'rug_pink', 'bed_classic', 'tree_wood', 'decor_basic'],
      equippedDecor: {
        wallpaper: 'wall_pastel',
        rug: 'rug_pink',
        bed: 'bed_classic',
        cattree: 'tree_wood',
        decor: 'decor_basic'
      },
      // Virtual Pet Needs (0..100)
      needs: {
        hunger: 82,
        energy: 86,
        happiness: 85,
        cleanliness: 90,
        lastUpdated: Date.now()
      },
      isSleeping: false,
      // Unlimited level progression per difficulty + records
      levels: {
        easy: 1,
        medium: 1,
        hard: 1
      },
      stats: {
        totalWins: 0,
        totalPlayed: 0,
        perfectWins: 0,
        catsFound: 0,
        bestTime: { easy: null, medium: null, hard: null },
        bestMoves: { easy: null, medium: null, hard: null },
        petsGiven: 0,
        mealsFed: 0
      },
      // Audio & Haptics settings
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
    // Ensure starter cat & starter decor always owned
    if (!state.unlockedCats.includes('mochi')) state.unlockedCats.unshift('mochi');
    if (!state.unlockedCats.includes(state.activeCat)) state.activeCat = state.unlockedCats[0];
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

  // Gently updates cat needs based on real elapsed time (and sleep regeneration!)
  function applyTimeDecay() {
    if (!state) return;
    const now = Date.now();
    const last = state.needs.lastUpdated || now;
    const elapsedMin = Math.max(0, (now - last) / 60000);
    if (elapsedMin < 0.05) return; // < 3 seconds, skip noise

    // Cap offline decay so returning after days feels welcoming, never punishing
    const cappedMin = Math.min(elapsedMin, 180);

    if (state.isSleeping) {
      state.needs.energy = clampNeed(state.needs.energy + cappedMin * 4.5);
      state.needs.hunger = clampNeed(state.needs.hunger - cappedMin * 0.25);
      state.needs.happiness = clampNeed(state.needs.happiness + cappedMin * 0.2);
      state.needs.cleanliness = clampNeed(state.needs.cleanliness - cappedMin * 0.12);
      if (state.needs.energy >= 100) {
        state.isSleeping = false;
      }
    } else {
      // Very gentle real-time tick (approx -0.45 hunger/min, -0.35 energy/min, -0.3 happiness/min, -0.2 cleanliness/min)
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
    resetAll
  };
})();
