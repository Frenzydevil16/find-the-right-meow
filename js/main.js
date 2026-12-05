/* ==========================================================================
   FIND THE RIGHT MEOW — Main Navigation, Cohesive Start Screen, Settings, Confetti
   ========================================================================== */

window.GameMain = (function () {
  let currentScreen = 'menu';
  let selectedDiffId = 'easy';
  let toastTimeout = null;
  let confettiAnim = null;

  function init() {
    window.GameStorage.load();
    hydrateStaticIcons();
    renderMenuBackdrop();
    renderMenuCatCast();
    renderMenuDifficultySelector();
    refreshFishCounters();
    renderMenuProgress();
    bindGlobalEvents();
    syncSettingsUI();
    syncFullscreenUI();
    showScreen('menu');

    const unlockOnce = () => {
      window.GameAudio.unlockAudio();
      window.removeEventListener('pointerdown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
  }

  // Hydrate all [data-icon] slots in index.html with our bespoke hand-inked SVG game icons!
  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach(el => {
      const name = el.dataset.icon;
      const cls = el.dataset.iconClass || 'ui-ico';
      el.innerHTML = window.GameSprites.icon(name, cls);
    });
  }

  function bindGlobalEvents() {
    // Big PLAY button launches selected difficulty directly!
    document.getElementById('btn-menu-play').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      showScreen('game');
      window.GamePuzzle.startLevel(selectedDiffId);
    });

    // Daily Challenge button launches today's seeded Meow-Doku puzzle!
    document.getElementById('btn-menu-daily').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      showScreen('game');
      window.GamePuzzle.startDailyChallenge();
    });

    // Game Modes / Minigame Menu button
    document.getElementById('btn-menu-modes').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      renderModesStats();
      showScreen('modes');
    });

    document.getElementById('btn-mode-launch-meowdoku').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      showScreen('game');
      window.GamePuzzle.startLevel(selectedDiffId);
    });

    document.getElementById('btn-mode-launch-watersort').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      showScreen('watersort');
      window.GameWaterSort.start();
    });

    document.getElementById('btn-mode-launch-flappy').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
      showScreen('flappy');
      window.GameFlappyMeow.enter();
    });

    document.getElementById('btn-flappy-back-modes').addEventListener('click', () => {
      window.GameAudio.playClick();
      leaveActiveScreen();
      renderModesStats();
      showScreen('modes');
    });

    // Water Sort screen controls
    document.getElementById('btn-ws-back-modes').addEventListener('click', () => {
      window.GameAudio.playClick();
      leaveActiveScreen();
      renderModesStats();
      showScreen('modes');
    });
    document.querySelectorAll('.ws-diff-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.GameWaterSort.setDifficulty(btn.dataset.wsDiff);
      });
    });
    document.getElementById('btn-ws-undo').addEventListener('click', () => {
      window.GameWaterSort.undo();
    });
    document.getElementById('btn-ws-reset').addEventListener('click', () => {
      window.GameWaterSort.resetLevel();
    });
    document.getElementById('btn-ws-hint').addEventListener('click', () => {
      window.GameWaterSort.useHint();
    });
    document.getElementById('btn-ws-new').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GameWaterSort.start();
    });
    document.getElementById('btn-ws-victory-next').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GameWaterSort.nextLevel();
    });
    document.getElementById('btn-ws-victory-modes').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-ws-victory').classList.remove('open');
      leaveActiveScreen();
      renderModesStats();
      showScreen('modes');
    });

    document.getElementById('btn-menu-mycat').addEventListener('click', () => {
      window.GameAudio.playClick();
      showScreen('room');
      window.GameRoom.enter();
    });

    document.getElementById('btn-menu-cafe').addEventListener('click', () => {
      window.GameAudio.playClick();
      showScreen('cafe');
      window.GameCafe.enter();
    });

    document.getElementById('btn-menu-collection').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GameShop.renderCollection();
      showScreen('collection');
    });

    document.getElementById('btn-menu-shop').addEventListener('click', () => {
      window.GameAudio.playClick();
      showScreen('shop');
      window.GameShop.openShop('cats');
    });

    document.getElementById('btn-menu-settings').addEventListener('click', () => {
      window.GameAudio.playClick();
      syncSettingsUI();
      document.getElementById('modal-settings').classList.add('open');
    });

    // Back buttons across all screens
    document.querySelectorAll('[data-back-menu]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.GameAudio.playClick();
        leaveActiveScreen();
        showScreen('menu');
      });
    });

    // Puzzle HUD & Toolbar controls
    document.getElementById('btn-pulse-target').addEventListener('click', () => {
      window.GamePuzzle.pulseTargetRegion();
    });
    document.getElementById('btn-puzzle-hint').addEventListener('click', () => {
      window.GamePuzzle.useHint();
    });
    document.getElementById('btn-puzzle-help').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-help').classList.add('open');
    });
    document.getElementById('btn-puzzle-restart').addEventListener('click', () => {
      window.GameAudio.playClick();
      const cur = window.GamePuzzle.getCurrent();
      if (cur && cur.isDaily) window.GamePuzzle.startDailyChallenge();
      else if (cur) window.GamePuzzle.startLevel(cur.diffId, cur.envId);
    });
    document.getElementById('btn-input-mode').addEventListener('click', () => {
      const btn = document.getElementById('btn-input-mode');
      const nextMode = btn.classList.contains('mode-direct') ? 'meowdoku' : 'direct';
      window.GamePuzzle.setInputMode(nextMode);
    });
    document.getElementById('btn-pan-mode').addEventListener('click', () => {
      window.GamePuzzle.togglePanMode();
    });
    document.getElementById('btn-auto-x').addEventListener('click', () => {
      window.GamePuzzle.toggleAutoX();
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      window.GamePuzzle.adjustZoom(-0.3);
    });
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      window.GamePuzzle.adjustZoom(0.3);
    });
    document.getElementById('btn-zoom-reset').addEventListener('click', () => {
      window.GamePuzzle.resetZoom();
    });

    // True Fullscreen API + iOS/Safari Standalone Immersive Mode Fallback
    document.querySelectorAll('.btn-fullscreen-toggle').forEach(btn => {
      btn.addEventListener('click', () => toggleFullscreen());
    });
    document.addEventListener('fullscreenchange', syncFullscreenUI);
    document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

    // Victory / Defeat modals
    document.getElementById('btn-victory-next').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GamePuzzle.nextLevel();
    });
    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-victory').classList.remove('open');
      leaveActiveScreen();
      showScreen('menu');
    });
    document.getElementById('btn-defeat-retry').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GamePuzzle.retryLevel();
    });
    document.getElementById('btn-defeat-menu').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-defeat').classList.remove('open');
      leaveActiveScreen();
      showScreen('menu');
    });

    document.getElementById('btn-unlock-ok').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-unlock').classList.remove('open');
    });

    document.getElementById('btn-help-close').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-help').classList.remove('open');
    });

    // MY CAT Room controls
    document.getElementById('btn-care-feed').addEventListener('click', () => window.GameRoom.toggleDrawer('food'));
    document.getElementById('btn-care-play').addEventListener('click', () => window.GameRoom.playWithCat());
    document.getElementById('btn-care-sleep').addEventListener('click', () => window.GameRoom.toggleSleep());
    document.getElementById('btn-care-pet').addEventListener('click', () => window.GameRoom.petCat());
    document.getElementById('btn-care-groom').addEventListener('click', () => window.GameRoom.groomCat());
    document.getElementById('btn-room-activities').addEventListener('click', () => window.GameRoom.toggleDrawer('activities'));
    document.getElementById('btn-room-photos').addEventListener('click', () => window.GameRoom.toggleDrawer('photos'));
    document.getElementById('btn-room-editor').addEventListener('click', () => window.GameRoom.toggleDrawer('editor'));
    document.getElementById('btn-room-wardrobe').addEventListener('click', () => {
      window.GameAudio.playClick();
      window.GameRoom.leave();
      showScreen('shop');
      window.GameShop.openShop('accessories');
    });

    // Cat Café controls
    document.getElementById('btn-cafe-open-toggle').addEventListener('click', () => {
      const btn = document.getElementById('btn-cafe-open-toggle');
      if (btn.classList.contains('is-open')) window.GameCafe.closeDayEarly();
      else window.GameCafe.openDay();
    });
    document.querySelectorAll('.cafe-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => window.GameCafe.setSubTab(btn.dataset.cafeTab));
    });
    document.getElementById('btn-cafe-sum-ok').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-cafe-summary').classList.remove('open');
    });

    // Shop tabs
    document.querySelectorAll('.shop-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.GameAudio.playClick();
        window.GameShop.openShop(btn.dataset.tab);
      });
    });

    // Settings controls
    document.getElementById('btn-settings-close').addEventListener('click', () => {
      window.GameAudio.playClick();
      document.getElementById('modal-settings').classList.remove('open');
    });
    document.getElementById('set-sfx-toggle').addEventListener('change', (e) => {
      const s = window.GameStorage.get().settings;
      s.sfxEnabled = e.target.checked;
      window.GameStorage.save();
      if (s.sfxEnabled) window.GameAudio.playClick();
    });
    document.getElementById('set-sfx-vol').addEventListener('input', (e) => {
      const s = window.GameStorage.get().settings;
      s.sfxVolume = parseFloat(e.target.value);
      window.GameStorage.save();
    });
    document.getElementById('set-music-toggle').addEventListener('change', (e) => {
      const s = window.GameStorage.get().settings;
      s.musicEnabled = e.target.checked;
      window.GameStorage.save();
      if (s.musicEnabled) {
        window.GameAudio.unlockAudio();
        window.GameAudio.startMusic();
      } else {
        window.GameAudio.stopMusic();
      }
    });
    document.getElementById('set-music-vol').addEventListener('input', (e) => {
      const s = window.GameStorage.get().settings;
      s.musicVolume = parseFloat(e.target.value);
      window.GameStorage.save();
    });
    document.getElementById('set-haptics-toggle').addEventListener('change', (e) => {
      const s = window.GameStorage.get().settings;
      s.hapticsEnabled = e.target.checked;
      window.GameStorage.save();
      if (s.hapticsEnabled) window.GameAudio.vibrate(25);
    });
    document.getElementById('btn-test-meow').addEventListener('click', () => {
      window.GameAudio.unlockAudio();
      window.GameAudio.playMeow(1.0);
    });

    let resetArmed = false;
    const resetBtn = document.getElementById('btn-reset-save');
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = 'Wirklich alles zurücksetzen? Nochmal klicken!';
        resetBtn.classList.add('danger-armed');
        setTimeout(() => {
          resetArmed = false;
          resetBtn.textContent = 'Spielstand zurücksetzen';
          resetBtn.classList.remove('danger-armed');
        }, 4500);
        return;
      }
      resetArmed = false;
      resetBtn.textContent = 'Spielstand zurücksetzen';
      resetBtn.classList.remove('danger-armed');
      window.GameStorage.resetAll();
      refreshFishCounters();
      renderMenuCatCast();
      renderMenuDifficultySelector();
      renderMenuProgress();
      syncSettingsUI();
      document.getElementById('modal-settings').classList.remove('open');
      showToast('🔄 Spielstand wurde zurückgesetzt.');
    });

    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal && modal.id !== 'modal-victory' && modal.id !== 'modal-defeat') {
          modal.classList.remove('open');
        }
      });
    });
  }

  function leaveActiveScreen() {
    if (currentScreen === 'game') window.GamePuzzle.cleanup();
    if (currentScreen === 'room') window.GameRoom.leave();
    if (currentScreen === 'cafe') window.GameCafe.leave();
    if (currentScreen === 'watersort' && window.GameWaterSort) window.GameWaterSort.cleanup();
    if (currentScreen === 'flappy' && window.GameFlappyMeow) window.GameFlappyMeow.leave();
  }

  function renderModesStats() {
    const state = window.GameStorage.get();
    const mdEl = document.getElementById('mode-stat-meowdoku');
    const wsEl = document.getElementById('mode-stat-watersort');
    const flEl = document.getElementById('mode-stat-flappy');
    if (mdEl) {
      mdEl.textContent = `Gelöste Level: ${state.stats.totalWins || 0} · Easy Lv.${state.levels.easy || 1}`;
    }
    if (wsEl) {
      const ws = state.waterSort || { completed: 0, levels: { easy: 1 } };
      wsEl.textContent = `Gelöste Level: ${ws.completed || 0} · Leicht Lv.${(ws.levels && ws.levels.easy) || 1}`;
    }
    if (flEl) {
      let best = 0;
      try { best = parseInt(localStorage.getItem('flappyMeow_best_v1'), 10) || 0; } catch (_) {}
      flEl.textContent = `Bestwert: ${best} Punkt${best === 1 ? '' : 'e'}`;
    }
    // Render cute Puma cat icon inside the Meowdoku & Flappy Meow mini preview slots
    document.querySelectorAll('.mode-preview-meowdoku .mp-cat').forEach(cell => {
      cell.innerHTML = window.GameSprites.renderCatSVG(state.activeCat || 'shadow', { mood: 'happy', inTile: true });
    });
    const flappyCatSlot = document.getElementById('mode-preview-flappy-cat');
    if (flappyCatSlot) {
      flappyCatSlot.innerHTML = window.GameSprites.renderCatSVG('shadow', { mood: 'happy', inTile: true });
    }
  }

  function showScreen(name) {
    currentScreen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`screen-${name}`);
    if (target) target.classList.add('active');

    refreshFishCounters();
    if (name === 'menu') {
      renderMenuCatCast();
      renderMenuDifficultySelector();
      renderDailyChallengeCard();
      renderMenuProgress();
    }
  }

  function renderDailyChallengeCard() {
    const state = window.GameStorage.get();
    const doneToday = window.GamePuzzle && window.GamePuzzle.isDailyCompletedToday();
    const subEl = document.getElementById('home-daily-sub');
    const chipEl = document.getElementById('home-daily-chip');
    const btnEl = document.getElementById('btn-menu-daily');
    const streak = (state.dailyChallenge && state.dailyChallenge.streak) || 0;

    if (btnEl) btnEl.classList.toggle('is-completed', doneToday);
    if (doneToday) {
      if (subEl) subEl.textContent = `Heute gemeistert · Serie: ${streak} Tag${streak === 1 ? '' : 'e'}`;
      if (chipEl) chipEl.textContent = '✓ FERTIG';
    } else {
      if (subEl) subEl.textContent = streak > 0
        ? `8×8 Rätsel · Serie: ${streak} · +40 Fische`
        : '8×8 Tages-Rätsel · +40 Fische';
      if (chipEl) chipEl.textContent = 'NEU';
    }
  }

  function renderMenuBackdrop() {
    // New home screen renders its own animated pastel sky & meadow directly in CSS/SVG
  }

  function renderMenuCatCast() {
    const el = document.getElementById('menu-cat-cast');
    if (!el) return;
    const state = window.GameStorage.get();
    // 3 charming animated cats on the sunlit meadow: Left friend · Center Hero Cat · Right friend
    const heroId = state.activeCat || 'shadow';
    const friends = ['mochi', 'sakura', 'snowball', 'patches', 'shadow'].filter(id => id !== heroId);
    const castIds = [friends[0], heroId, friends[1]];

    el.innerHTML = castIds.map((id, idx) => {
      const isCenter = idx === 1;
      const cat = window.GAME_DATA.cats.find(c => c.id === id) || window.GAME_DATA.cats[0];
      return `
        <button type="button" class="home-cat-actor ${isCenter ? 'is-hero-cat' : 'is-side-cat'}" data-cast-cat="${id}" title="${cat.name} (${cat.breed})">
          <span class="home-cat-heart" aria-hidden="true">♥</span>
          <div class="home-cat-art">
            ${window.GameSprites.renderCatSVG(id, {
              mood: isCenter ? 'happy' : 'idle',
              accessories: isCenter ? state.equippedAccessories : {}
            })}
          </div>
          ${isCenter ? `<span class="home-cat-nametag">${cat.name}</span>` : ''}
        </button>
      `;
    }).join('');

    el.querySelectorAll('.home-cat-actor').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        window.GameAudio.unlockAudio();
        window.GameAudio.playMeow(0.94 + i * 0.09);
        window.GameAudio.haptic('click');
        btn.classList.remove('cat-jump-once');
        void btn.offsetWidth;
        btn.classList.add('cat-jump-once');
      });
    });
  }

  function renderMenuDifficultySelector() {
    const el = document.getElementById('menu-difficulty-selector');
    if (!el) return;
    const state = window.GameStorage.get();
    const diffs = [
      { obj: window.GAME_DATA.difficulties.easy,   en: 'Easy' },
      { obj: window.GAME_DATA.difficulties.medium, en: 'Medium' },
      { obj: window.GAME_DATA.difficulties.hard,   en: 'Hard' }
    ];

    el.innerHTML = diffs.map(({ obj: d, en }) => {
      const active = selectedDiffId === d.id;
      return `
        <button type="button"
                class="home-diff-pill diff-seg-${d.id} ${active ? 'selected' : ''}"
                data-select-diff="${d.id}"
                role="radio"
                aria-checked="${active}">
          <span class="diff-seg-name">${en}</span>
          <span class="diff-seg-grid">${d.gridSize}×${d.gridSize}</span>
        </button>
      `;
    }).join('');

    el.querySelectorAll('[data-select-diff]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.GameAudio.unlockAudio();
        window.GameAudio.playClick();
        selectedDiffId = btn.dataset.selectDiff;
        renderMenuDifficultySelector();
      });
    });

    const curDiff = window.GAME_DATA.difficulties[selectedDiffId];
    const playLabel = document.getElementById('btn-menu-play-label');
    const playSub = document.getElementById('btn-menu-play-sub');
    const enNames = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
    if (curDiff) {
      const lvl = state.levels[curDiff.id] || 1;
      if (playLabel) playLabel.textContent = 'PLAY';
      if (playSub) playSub.textContent = `${enNames[curDiff.id] || curDiff.shortName} · ${curDiff.gridSize}×${curDiff.gridSize} · Level ${lvl}`;
    }
  }

  function refreshFishCounters() {
    const fish = window.GameStorage.get().fish;
    document.querySelectorAll('.fish-count-value').forEach(el => { el.textContent = fish; });
    document.querySelectorAll('.fish-badge-icon').forEach(el => {
      if (!el.innerHTML.trim()) el.innerHTML = window.GameSprites.renderFishIconSVG('header-fish-svg');
    });
  }

  function renderMenuProgress() {
    const state = window.GameStorage.get();
    const el = document.getElementById('menu-stats-strip');
    if (!el) return;
    el.innerHTML = `
      <span class="stat-badge-inline">${window.GameSprites.icon('trophy', 'stat-ico')} ${state.stats.totalWins}</span>
      <span class="stat-badge-inline">${window.GameSprites.icon('catFace', 'stat-ico')} ${state.unlockedCats.length}/${window.GAME_DATA.cats.length}</span>
    `;
  }

  function isNativeFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function isFullscreenActive() {
    return isNativeFullscreen() || document.body.classList.contains('is-fullscreen-mode');
  }

  function syncFullscreenUI() {
    const nativeOn = isNativeFullscreen();
    if (!nativeOn && document.body.dataset.nativeFs === '1') {
      document.body.classList.remove('is-fullscreen-mode');
      document.body.dataset.nativeFs = '0';
    }
    const active = isFullscreenActive();
    document.querySelectorAll('.btn-fullscreen-toggle').forEach(btn => {
      btn.innerHTML = window.GameSprites.icon(active ? 'exitFullscreen' : 'fullscreen', 'fs-ico');
      btn.title = active ? 'Vollbild verlassen' : 'Vollbild aktivieren';
      btn.classList.toggle('is-fs-active', active);
    });
    setTimeout(() => {
      if (window.GamePuzzle && window.GamePuzzle.getCurrent()) {
        window.GamePuzzle.setZoom(1.0, true);
      }
    }, 120);
  }

  function toggleFullscreen() {
    window.GameAudio.unlockAudio();
    window.GameAudio.playClick();

    const docEl = document.documentElement;
    const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
    const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;

    if (isFullscreenActive()) {
      document.body.classList.remove('is-fullscreen-mode');
      document.body.dataset.nativeFs = '0';
      if (isNativeFullscreen() && exitFs) {
        Promise.resolve(exitFs.call(document)).catch(() => {});
      }
      syncFullscreenUI();
      showToast('Vollbild beendet');
      return;
    }

    // Activate immersive layout & update button icon (✕) immediately!
    document.body.classList.add('is-fullscreen-mode');
    syncFullscreenUI();
    window.scrollTo(0, 1);

    if (reqFs) {
      try {
        const p = reqFs.call(docEl, { navigationUI: 'hide' });
        if (p && typeof p.then === 'function') {
          p.then(() => {
            document.body.dataset.nativeFs = '1';
            syncFullscreenUI();
          }).catch(() => {
            // iOS / restricted iframe fallback: keep standalone immersive fullscreen active!
            document.body.dataset.nativeFs = '0';
            syncFullscreenUI();
            showToast('📱 Vollbild-Modus aktiv! (Für Safari: Teilen → Zum Home-Bildschirm)');
          });
        } else {
          document.body.dataset.nativeFs = '1';
          syncFullscreenUI();
        }
      } catch (_) {
        document.body.dataset.nativeFs = '0';
        syncFullscreenUI();
      }
    } else {
      // iOS Safari fallback (standalone immersive mode)
      document.body.dataset.nativeFs = '0';
      syncFullscreenUI();
      showToast('📱 Vollbild-Modus aktiv! (iOS Tipp: Teilen → Zum Home-Bildschirm)');
    }
  }

  function syncSettingsUI() {
    const s = window.GameStorage.get().settings;
    document.getElementById('set-sfx-toggle').checked = s.sfxEnabled;
    document.getElementById('set-sfx-vol').value = s.sfxVolume;
    document.getElementById('set-music-toggle').checked = s.musicEnabled;
    document.getElementById('set-music-vol').value = s.musicVolume;
    document.getElementById('set-haptics-toggle').checked = s.hapticsEnabled;
  }

  function showToast(message) {
    const el = document.getElementById('toast-notification');
    if (!el) return;
    el.textContent = message;
    el.classList.add('visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('visible'), 2500);
  }

  function launchConfetti(count = 95) {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.add('active');

    const colors = ['#FF85B8', '#FFE066', '#85D4FF', '#C79EF7', '#8CE99A', '#FFA8A8'];
    const pieces = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 8 + Math.random() * 7,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3.2 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    let frames = 0;

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vrot;
        if (p.y < canvas.height + 30) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      frames++;
      if (alive && frames < 210) {
        confettiAnim = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.remove('active');
      }
    }
    tick();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    showScreen,
    refreshFishCounters,
    showToast,
    launchConfetti
  };
})();
