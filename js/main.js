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
      if (cur) window.GamePuzzle.startLevel(cur.diffId, cur.envId);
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
  }

  function renderModesStats() {
    const state = window.GameStorage.get();
    const mdEl = document.getElementById('mode-stat-meowdoku');
    const wsEl = document.getElementById('mode-stat-watersort');
    if (mdEl) {
      mdEl.textContent = `Gelöste Level: ${state.stats.puzzlesSolved || 0} · Leicht Lv.${state.levels.easy || 1}`;
    }
    if (wsEl) {
      const ws = state.waterSort || { completed: 0, levels: { easy: 1 } };
      wsEl.textContent = `Gelöste Level: ${ws.completed || 0} · Leicht Lv.${(ws.levels && ws.levels.easy) || 1}`;
    }
    // Render cute Puma cat icon inside the Meowdoku mini preview cells
    document.querySelectorAll('.mode-preview-meowdoku .mp-cat').forEach(cell => {
      cell.innerHTML = window.GameSprites.renderCatSVG(state.activeCat || 'shadow', { mood: 'happy', inTile: true });
    });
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
      renderMenuProgress();
    }
  }

  function renderMenuBackdrop() {
    const el = document.getElementById('menu-env-backdrop');
    if (el) el.innerHTML = window.GameEnvironments.renderBackdrop('title');
  }

  function renderMenuCatCast() {
    const el = document.getElementById('menu-cat-cast');
    if (!el) return;
    const state = window.GameStorage.get();
    // Show 5 diverse cute cats with the player's active cat proudly in the center wearing accessories!
    const castIds = ['shadow', 'snowball', state.activeCat, 'patches', 'sakura']
      .filter((v, i, arr) => arr.indexOf(v) === i);
    while (castIds.length < 5) {
      const next = window.GAME_DATA.cats.find(c => !castIds.includes(c.id));
      if (!next) break;
      castIds.push(next.id);
    }
    // Keep active cat centered at index 2
    const activeIdx = castIds.indexOf(state.activeCat);
    if (activeIdx !== 2 && activeIdx >= 0) {
      [castIds[2], castIds[activeIdx]] = [castIds[activeIdx], castIds[2]];
    }

    el.innerHTML = castIds.map((id, idx) => {
      const isCenter = idx === 2;
      const cat = window.GAME_DATA.cats.find(c => c.id === id);
      return `
        <button type="button" class="cast-cat-btn ${isCenter ? 'is-active-cat' : ''}" data-cast-cat="${id}" title="${cat.name} (${cat.breed})">
          <div class="cast-cat-art">
            ${window.GameSprites.renderCatSVG(id, {
              mood: isCenter ? 'happy' : 'idle',
              accessories: isCenter ? state.equippedAccessories : {}
            })}
          </div>
          ${isCenter ? `<span class="cast-cat-badge">${cat.name}</span>` : ''}
        </button>
      `;
    }).join('');

    el.querySelectorAll('.cast-cat-btn').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        window.GameAudio.unlockAudio();
        window.GameAudio.playMeow(0.92 + i * 0.08);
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
      window.GAME_DATA.difficulties.easy,
      window.GAME_DATA.difficulties.medium,
      window.GAME_DATA.difficulties.hard
    ];

    el.innerHTML = diffs.map(d => {
      const active = selectedDiffId === d.id;
      const lvl = state.levels[d.id] || 1;
      const best = state.stats.bestTime[d.id];
      const bestStr = best !== null ? ` · ${window.GamePuzzle.formatTime(best)}` : '';
      return `
        <button type="button"
                class="menu-diff-pill diff-ribbon-${d.id} ${active ? 'selected' : ''}"
                data-select-diff="${d.id}"
                role="radio"
                aria-checked="${active}">
          <span class="diff-pill-paw">${window.GameSprites.icon('paw', 'ribbon-paw-ico')}</span>
          <span class="diff-pill-text">
            <strong>${d.name} <small>${d.gridSize} × ${d.gridSize}</small></strong>
            <span class="diff-pill-sub">Level ${lvl} · +${d.baseReward} ${window.GameSprites.renderFishIconSVG('inline-fish-ico')}${bestStr}</span>
          </span>
          <span class="diff-pill-cat">
            ${window.GameSprites.renderCatSVG(d.iconCat, { mood: active ? 'happy' : 'idle', inTile: true })}
          </span>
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
    if (playLabel && curDiff) {
      playLabel.textContent = `PLAY · ${curDiff.name} (${curDiff.gridSize}×${curDiff.gridSize})`;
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
