/* ==========================================================================
   FIND THE RIGHT MEOW — Shop (Cats, Food, Accessories, Room Decor) & Collection
   ========================================================================== */

window.GameShop = (function () {
  let currentShopTab = 'cats';

  /* ------------------------------------------------------------------------
     SHOP RENDERER (4 Functional Tabs)
     ------------------------------------------------------------------------ */
  function openShop(tab = 'cats') {
    currentShopTab = tab;
    document.querySelectorAll('.shop-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === currentShopTab);
    });
    renderShopContent();
  }

  function renderShopContent() {
    const container = document.getElementById('shop-grid');
    if (!container) return;
    const state = window.GameStorage.get();

    if (currentShopTab === 'cats') {
      renderCatsTab(container, state);
    } else if (currentShopTab === 'food') {
      renderFoodTab(container, state);
    } else if (currentShopTab === 'accessories') {
      renderAccessoriesTab(container, state);
    } else if (currentShopTab === 'decor') {
      renderDecorTab(container, state);
    }
  }

  function renderCatsTab(container, state) {
    container.innerHTML = window.GAME_DATA.cats.map(cat => {
      const owned = state.unlockedCats.includes(cat.id);
      const isActive = state.activeCat === cat.id;
      const rar = window.GAME_DATA.rarities[cat.rarity];
      const canAfford = state.fish >= cat.price;

      return `
        <div class="shop-card ${owned ? 'owned' : ''} ${isActive ? 'active-card' : ''}">
          <span class="rarity-badge" style="color:${rar.color};background:${rar.bg};border-color:${rar.border}">${rar.label}</span>
          <div class="shop-card-art">
            ${window.GameSprites.renderCatSVG(cat.id, { mood: owned ? 'happy' : 'idle', showSparkles: owned })}
          </div>
          <h3 class="shop-card-title">${cat.name}</h3>
          <p class="shop-card-sub">${cat.breed}</p>
          <div class="shop-card-actions">
            ${owned
              ? (isActive
                  ? `<button type="button" class="btn-card btn-equipped" disabled>✓ Aktiv</button>`
                  : `<button type="button" class="btn-card btn-equip" data-select-cat="${cat.id}">Auswählen</button>`)
              : `<button type="button" class="btn-card btn-buy ${canAfford ? '' : 'cant-afford'}" data-buy-cat="${cat.id}">
                   ${window.GameSprites.renderFishIconSVG('btn-fish-svg')} ${cat.price}
                 </button>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-buy-cat]').forEach(btn => {
      btn.addEventListener('click', () => buyCat(btn.dataset.buyCat));
    });
    container.querySelectorAll('[data-select-cat]').forEach(btn => {
      btn.addEventListener('click', () => selectActiveCat(btn.dataset.selectCat, true));
    });
  }

  function renderFoodTab(container, state) {
    container.innerHTML = window.GAME_DATA.foods.map(food => {
      const qty = state.foodInventory[food.id] || 0;
      const canAfford = state.fish >= food.price;
      const stats = [];
      if (food.effects.hunger > 0) stats.push(`🍗 +${food.effects.hunger}`);
      if (food.effects.happiness > 0) stats.push(`💖 +${food.effects.happiness}`);
      if (food.effects.energy > 0) stats.push(`⚡ +${food.effects.energy}`);
      if (food.effects.cleanliness > 0) stats.push(`✨ +${food.effects.cleanliness}`);

      return `
        <div class="shop-card">
          <span class="inv-badge">Vorrat: ×${qty}</span>
          <div class="shop-card-art food-art">
            ${window.GameSprites.renderFoodSVG(food.id)}
          </div>
          <h3 class="shop-card-title">${food.name}</h3>
          <p class="shop-card-sub">${food.desc}</p>
          <div class="food-effects-row">${stats.map(s => `<span>${s}</span>`).join('')}</div>
          <div class="shop-card-actions">
            <button type="button" class="btn-card btn-buy ${canAfford ? '' : 'cant-afford'}" data-buy-food="${food.id}">
              Kaufen · ${window.GameSprites.renderFishIconSVG('btn-fish-svg')} ${food.price}
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-buy-food]').forEach(btn => {
      btn.addEventListener('click', () => buyFood(btn.dataset.buyFood));
    });
  }

  function renderAccessoriesTab(container, state) {
    // Live preview banner showing the active cat wearing current accessories!
    const previewHTML = `
      <div class="shop-preview-banner">
        <div class="shop-preview-cat">
          ${window.GameSprites.renderCatSVG(state.activeCat, {
            mood: 'happy',
            accessories: state.equippedAccessories
          })}
        </div>
        <div class="shop-preview-info">
          <h3>Anprobe für ${getActiveCatName()}</h3>
          <p>Alle gekauften Accessoires werden direkt auf deiner Katze angezeigt! Kombiniere Kopf, Brille, Hals & Rücken frei.</p>
        </div>
      </div>
    `;

    const cardsHTML = window.GAME_DATA.accessories.map(acc => {
      const owned = state.ownedAccessories.includes(acc.id);
      const equipped = state.equippedAccessories[acc.slot] === acc.id;
      const canAfford = state.fish >= acc.price;

      return `
        <div class="shop-card ${owned ? 'owned' : ''} ${equipped ? 'active-card' : ''}">
          <span class="cat-tag">${acc.category}</span>
          <div class="shop-card-art acc-art">
            ${window.GameSprites.renderAccessoryPreviewSVG(acc.id)}
          </div>
          <h3 class="shop-card-title">${acc.name}</h3>
          <p class="shop-card-sub">${acc.desc}</p>
          <div class="shop-card-actions">
            ${owned
              ? (equipped
                  ? `<button type="button" class="btn-card btn-unequip" data-toggle-acc="${acc.id}">Abnehmen</button>`
                  : `<button type="button" class="btn-card btn-equip" data-toggle-acc="${acc.id}">Anziehen</button>`)
              : `<button type="button" class="btn-card btn-buy ${canAfford ? '' : 'cant-afford'}" data-buy-acc="${acc.id}">
                   ${window.GameSprites.renderFishIconSVG('btn-fish-svg')} ${acc.price}
                 </button>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = previewHTML + cardsHTML;

    container.querySelectorAll('[data-buy-acc]').forEach(btn => {
      btn.addEventListener('click', () => buyAccessory(btn.dataset.buyAcc));
    });
    container.querySelectorAll('[data-toggle-acc]').forEach(btn => {
      btn.addEventListener('click', () => toggleAccessory(btn.dataset.toggleAcc));
    });
  }

  function renderDecorTab(container, state) {
    const slotLabels = {
      wallpaper: 'Tapete',
      rug: 'Teppich',
      bed: 'Katzenbett',
      cattree: 'Kratzbaum',
      decor: 'Wand-Deko'
    };

    container.innerHTML = window.GAME_DATA.roomDecor.map(item => {
      const owned = state.ownedDecor.includes(item.id);
      const equipped = state.equippedDecor[item.slot] === item.id;
      const canAfford = state.fish >= item.price;

      return `
        <div class="shop-card ${owned ? 'owned' : ''} ${equipped ? 'active-card' : ''}">
          <span class="cat-tag">${slotLabels[item.slot] || item.slot}</span>
          <div class="shop-card-art decor-art">
            <div class="decor-swatch" style="background:${item.previewColor}">
              <span>${slotEmoji(item.slot)}</span>
            </div>
          </div>
          <h3 class="shop-card-title">${item.name}</h3>
          <p class="shop-card-sub">${item.desc}</p>
          <div class="shop-card-actions">
            ${owned
              ? (equipped
                  ? `<button type="button" class="btn-card btn-equipped" disabled>✓ Aktiv im Raum</button>`
                  : `<button type="button" class="btn-card btn-equip" data-equip-decor="${item.id}">Einrichten</button>`)
              : `<button type="button" class="btn-card btn-buy ${canAfford ? '' : 'cant-afford'}" data-buy-decor="${item.id}">
                   ${window.GameSprites.renderFishIconSVG('btn-fish-svg')} ${item.price}
                 </button>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-buy-decor]').forEach(btn => {
      btn.addEventListener('click', () => buyDecor(btn.dataset.buyDecor));
    });
    container.querySelectorAll('[data-equip-decor]').forEach(btn => {
      btn.addEventListener('click', () => equipDecor(btn.dataset.equipDecor));
    });
  }

  function slotEmoji(slot) {
    return { wallpaper: '🖼️', rug: '🧶', bed: '🛏️', cattree: '🌳', decor: '✨' }[slot] || '🏠';
  }

  function getActiveCatName() {
    const id = window.GameStorage.get().activeCat;
    const cat = window.GAME_DATA.cats.find(c => c.id === id);
    return cat ? cat.name : 'deine Katze';
  }

  /* ------------------------------------------------------------------------
     PURCHASE & EQUIP ACTIONS
     ------------------------------------------------------------------------ */
  function buyCat(catId) {
    const state = window.GameStorage.get();
    const cat = window.GAME_DATA.cats.find(c => c.id === catId);
    if (!cat) return;
    if (state.unlockedCats.includes(catId)) return; // Already owned, never buy twice!

    if (!window.GameStorage.spendFish(cat.price)) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Nicht genug Fische! Du brauchst ${cat.price} 🐟.`);
      return;
    }

    state.unlockedCats.push(catId);
    state.activeCat = catId;
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();

    window.GameAudio.playUnlock();
    window.GameMain.launchConfetti(90);
    showCatUnlockModal(cat);
    renderShopContent();
  }

  function showCatUnlockModal(cat) {
    const modal = document.getElementById('modal-unlock');
    const rar = window.GAME_DATA.rarities[cat.rarity];
    document.getElementById('unlock-rarity').textContent = rar.label;
    document.getElementById('unlock-rarity').style.color = rar.color;
    document.getElementById('unlock-rarity').style.background = rar.bg;
    document.getElementById('unlock-cat-name').textContent = `${cat.name} – ${cat.breed}`;
    document.getElementById('unlock-cat-quote').textContent = `"${cat.quote}"`;
    document.getElementById('unlock-cat-stage').innerHTML = window.GameSprites.renderCatSVG(cat.id, {
      mood: 'victory',
      accessories: window.GameStorage.get().equippedAccessories,
      showSparkles: true
    });
    modal.classList.add('open');
  }

  function selectActiveCat(catId, fromShop = false) {
    const state = window.GameStorage.get();
    if (!state.unlockedCats.includes(catId)) return;
    state.activeCat = catId;
    window.GameStorage.save();
    window.GameAudio.playMeow(1.06);
    const cat = window.GAME_DATA.cats.find(c => c.id === catId);
    window.GameMain.showToast(`🐾 ${cat ? cat.name : 'Katze'} ist jetzt deine aktive Katze!`);
    if (fromShop) renderShopContent();
    renderCollection();
  }

  function buyFood(foodId) {
    const state = window.GameStorage.get();
    const food = window.GAME_DATA.foods.find(f => f.id === foodId);
    if (!food) return;

    if (!window.GameStorage.spendFish(food.price)) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Du brauchst ${food.price} 🐟 für ${food.name}.`);
      return;
    }

    state.foodInventory[foodId] = (state.foodInventory[foodId] || 0) + 1;
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();
    window.GameAudio.playPurchase();
    window.GameMain.showToast(`🍽️ +1 ${food.name} gekauft!`);
    renderShopContent();
  }

  function buyAccessory(accId) {
    const state = window.GameStorage.get();
    const acc = window.GAME_DATA.accessories.find(a => a.id === accId);
    if (!acc || state.ownedAccessories.includes(accId)) return;

    if (!window.GameStorage.spendFish(acc.price)) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Du brauchst ${acc.price} 🐟 für ${acc.name}.`);
      return;
    }

    state.ownedAccessories.push(accId);
    state.equippedAccessories[acc.slot] = accId; // Immediately wear it!
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();
    window.GameAudio.playPurchase();
    window.GameAudio.playMeow(1.15);
    window.GameMain.showToast(`🎀 ${acc.name} gekauft & angezogen!`);
    renderShopContent();
  }

  function toggleAccessory(accId) {
    const state = window.GameStorage.get();
    const acc = window.GAME_DATA.accessories.find(a => a.id === accId);
    if (!acc || !state.ownedAccessories.includes(accId)) return;

    if (state.equippedAccessories[acc.slot] === accId) {
      state.equippedAccessories[acc.slot] = null;
      window.GameMain.showToast(`${acc.name} abgenommen.`);
    } else {
      state.equippedAccessories[acc.slot] = accId;
      window.GameMain.showToast(`✨ ${acc.name} angezogen!`);
    }
    window.GameStorage.save();
    window.GameAudio.playClick();
    renderShopContent();
  }

  function buyDecor(decorId) {
    const state = window.GameStorage.get();
    const item = window.GAME_DATA.roomDecor.find(d => d.id === decorId);
    if (!item || state.ownedDecor.includes(decorId)) return;

    if (!window.GameStorage.spendFish(item.price)) {
      window.GameAudio.playOops();
      window.GameMain.showToast(`Du brauchst ${item.price} 🐟 für ${item.name}.`);
      return;
    }

    state.ownedDecor.push(decorId);
    state.equippedDecor[item.slot] = decorId;
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();
    window.GameAudio.playPurchase();
    window.GameMain.showToast(`🏠 ${item.name} im Katzenzimmer eingerichtet!`);
    renderShopContent();
  }

  function equipDecor(decorId) {
    const state = window.GameStorage.get();
    const item = window.GAME_DATA.roomDecor.find(d => d.id === decorId);
    if (!item || !state.ownedDecor.includes(decorId)) return;

    state.equippedDecor[item.slot] = decorId;
    window.GameStorage.save();
    window.GameAudio.playClick();
    window.GameMain.showToast(`🏠 ${item.name} aktiviert!`);
    renderShopContent();
  }

  /* ------------------------------------------------------------------------
     CAT COLLECTION SCREEN
     ------------------------------------------------------------------------ */
  function renderCollection() {
    const container = document.getElementById('collection-grid');
    const summaryEl = document.getElementById('collection-summary');
    if (!container) return;

    const state = window.GameStorage.get();
    const total = window.GAME_DATA.cats.length;
    const unlockedCount = state.unlockedCats.length;
    if (summaryEl) {
      summaryEl.textContent = `${unlockedCount} / ${total} Katzen freigeschaltet`;
    }

    container.innerHTML = window.GAME_DATA.cats.map(cat => {
      const owned = state.unlockedCats.includes(cat.id);
      const isActive = state.activeCat === cat.id;
      const rar = window.GAME_DATA.rarities[cat.rarity];

      return `
        <div class="collection-card ${owned ? 'unlocked' : 'locked'} ${isActive ? 'active-cat-card' : ''}">
          <span class="rarity-badge" style="color:${rar.color};background:${rar.bg};border-color:${rar.border}">${rar.label}</span>
          <div class="collection-art">
            ${window.GameSprites.renderCatSVG(cat.id, {
              mood: isActive ? 'happy' : 'idle',
              accessories: isActive ? state.equippedAccessories : {},
              showSparkles: owned
            })}
            ${!owned ? '<div class="lock-overlay">🔒</div>' : ''}
          </div>
          <h3 class="shop-card-title">${cat.name}</h3>
          <p class="shop-card-sub">${cat.breed}</p>
          <p class="cat-quote">${owned ? `"${cat.quote}"` : `Freischaltbar für ${cat.price} 🐟 im Shop`}</p>
          <div class="shop-card-actions">
            ${owned
              ? (isActive
                  ? `<button type="button" class="btn-card btn-equipped" disabled>★ Aktive Katze</button>`
                  : `<button type="button" class="btn-card btn-equip" data-col-select="${cat.id}">Als aktiv wählen</button>`)
              : `<button type="button" class="btn-card btn-buy" data-col-buy="${cat.id}">
                   Freischalten · ${window.GameSprites.renderFishIconSVG('btn-fish-svg')} ${cat.price}
                 </button>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-col-select]').forEach(btn => {
      btn.addEventListener('click', () => selectActiveCat(btn.dataset.colSelect, false));
    });
    container.querySelectorAll('[data-col-buy]').forEach(btn => {
      btn.addEventListener('click', () => {
        buyCat(btn.dataset.colBuy);
        renderCollection();
      });
    });
  }

  return {
    openShop,
    renderShopContent,
    renderCollection,
    showCatUnlockModal
  };
})();
