/* ==========================================================================
   FIND THE RIGHT MEOW — Pure Logical Nonogram Cat-Deduction Engine
   • Zero-Guessing Guarantee: Every puzzle is verified 100% logically solvable
     line-by-line by our deductive solver before the player ever sees it!
   • Exact Row & Column Number Clues with live solved-line feedback
   • Difficulty scales by true logical depth (6×6 Easy, 11×11 Medium, 13×13 Hard)
   • Preserves Swipe-Add/Remove X (Bresenham), Double-Tap, Pinch-Zoom, Pan & Hints
   ========================================================================== */

window.GamePuzzle = (function () {
  const DOUBLE_TAP_MS = 265;
  const DRAG_MOVE_PX = 10;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 3.2;

  let current = null;
  let timerInterval = null;
  let pendingTap = null;
  let gridBound = false;

  let inputMode = 'meowdoku'; // 'meowdoku' | 'direct' | 'pan'
  let prevNonPanMode = 'meowdoku';
  let autoXEnabled = true;

  let zoom = 1.0;
  let panX = 0;
  let panY = 0;

  const activePointers = new Map();
  let primaryPointerId = null;
  let downInfo = null;
  let isDraggingX = false;
  let dragMode = 'add'; // 'add' | 'remove'
  let isPanning = false;
  let panStart = null;
  let isPinching = false;
  let pinchStart = null;
  let lastDragCell = null;
  let dragVisited = new Set();

  /* ========================================================================
     1. PURE DEDUCTIVE NONOGRAM SOLVER (ZERO GUESSING / ZERO BACKTRACKING!)
     ======================================================================== */

  function computeLineClues(arr) {
    const clues = [];
    let run = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === 1) {
        run++;
      } else if (run > 0) {
        clues.push(run);
        run = 0;
      }
    }
    if (run > 0) clues.push(run);
    return clues.length > 0 ? clues : [0];
  }

  // Exact single-line overlap deduction:
  // `known`: Int8Array of length N (0 = unknown, 1 = cat, -1 = empty)
  // Returns { valid: boolean, alwaysCat: number, alwaysEmpty: number } (bitmasks)
  function deduceLine(N, clues, known) {
    const fullMask = (1 << N) - 1;
    // Empty row/col (clue [0])
    if (clues.length === 1 && clues[0] === 0) {
      for (let i = 0; i < N; i++) {
        if (known[i] === 1) return { valid: false, alwaysCat: 0, alwaysEmpty: 0 };
      }
      return { valid: true, alwaysCat: 0, alwaysEmpty: fullMask };
    }

    const k = clues.length;
    // Precompute minimum space required for clues[idx..k-1]
    const minTail = new Int32Array(k + 1);
    for (let i = k - 1; i >= 0; i--) {
      minTail[i] = clues[i] + (i < k - 1 ? 1 + minTail[i + 1] : 0);
    }

    let alwaysCat = fullMask;
    let alwaysEmpty = fullMask;
    let validCount = 0;

    function placeBlock(blockIdx, startPos, mask) {
      if (blockIdx === k) {
        // Remaining cells [startPos..N-1] must not contain a known cat (1)
        for (let i = startPos; i < N; i++) {
          if (known[i] === 1) return;
        }
        validCount++;
        alwaysCat &= mask;
        alwaysEmpty &= (~mask & fullMask);
        return;
      }

      const len = clues[blockIdx];
      const maxStart = N - minTail[blockIdx];

      for (let pos = startPos; pos <= maxStart; pos++) {
        // Any skipped cell before `pos` cannot be a known cat (1)
        if (pos > startPos && known[pos - 1] === 1) break;

        // Block [pos .. pos+len-1] cannot cover any known empty (-1)
        let ok = true;
        for (let j = pos; j < pos + len; j++) {
          if (known[j] === -1) { ok = false; break; }
        }
        if (!ok) continue;

        // Separator cell right after block (if not last block) cannot be a known cat (1)
        const afterPos = pos + len;
        if (blockIdx < k - 1 && afterPos < N && known[afterPos] === 1) continue;

        const blockMask = ((1 << len) - 1) << pos;
        const nextStart = blockIdx < k - 1 ? afterPos + 1 : afterPos;
        placeBlock(blockIdx + 1, nextStart, mask | blockMask);
      }
    }

    placeBlock(0, 0, 0);
    return { valid: validCount > 0, alwaysCat, alwaysEmpty };
  }

  // Simulates a pure human-like deductive Nonogram solver (NO guessing!).
  // Returns { solved: boolean, passes: number, deducedGrid: Int8Array, nextHintCell: number }
  function solveNonogramLogically(N, rowClues, colClues, initialKnown = null) {
    const grid = initialKnown ? Int8Array.from(initialKnown) : new Int8Array(N * N);
    const lineBuf = new Int8Array(N);
    let passes = 0;
    let changed = true;
    let firstDeducedCat = -1;

    while (changed && passes < 60) {
      changed = false;
      passes++;

      // Deduce all rows
      for (let r = 0; r < N; r++) {
        const base = r * N;
        let hasUnknown = false;
        for (let c = 0; c < N; c++) {
          const v = grid[base + c];
          lineBuf[c] = v;
          if (v === 0) hasUnknown = true;
        }
        if (!hasUnknown) continue;

        const res = deduceLine(N, rowClues[r], lineBuf);
        if (!res.valid) return { solved: false, passes, deducedGrid: grid, nextHintCell: -1 };

        for (let c = 0; c < N; c++) {
          if (grid[base + c] !== 0) continue;
          const bit = 1 << c;
          if (res.alwaysCat & bit) {
            grid[base + c] = 1;
            if (firstDeducedCat === -1) firstDeducedCat = base + c;
            changed = true;
          } else if (res.alwaysEmpty & bit) {
            grid[base + c] = -1;
            changed = true;
          }
        }
      }

      // Deduce all columns
      for (let c = 0; c < N; c++) {
        let hasUnknown = false;
        for (let r = 0; r < N; r++) {
          const v = grid[r * N + c];
          lineBuf[r] = v;
          if (v === 0) hasUnknown = true;
        }
        if (!hasUnknown) continue;

        const res = deduceLine(N, colClues[c], lineBuf);
        if (!res.valid) return { solved: false, passes, deducedGrid: grid, nextHintCell: -1 };

        for (let r = 0; r < N; r++) {
          if (grid[r * N + c] !== 0) continue;
          const bit = 1 << r;
          if (res.alwaysCat & bit) {
            grid[r * N + c] = 1;
            if (firstDeducedCat === -1) firstDeducedCat = r * N + c;
            changed = true;
          } else if (res.alwaysEmpty & bit) {
            grid[r * N + c] = -1;
            changed = true;
          }
        }
      }
    }

    let solved = true;
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === 0) { solved = false; break; }
    }
    return { solved, passes, deducedGrid: grid, nextHintCell: firstDeducedCat };
  }

  /* ========================================================================
     2. STRUCTURED NONOGRAM PATTERN GENERATOR (SCALES BY LOGICAL COMPLEXITY!)
     ======================================================================== */

  function generateCandidatePattern(N, diffId) {
    const sol = new Uint8Array(N * N);

    // Build structured, pleasing organic shapes (rectangles, L-shapes, crosses, cat silhouettes)
    // which naturally yield rich, logically solvable Nonogram puzzles without 2x2 ambiguities!
    const shapeCount = diffId === 'easy' ? 4 : (diffId === 'medium' ? 7 : 9);
    const useSymmetry = Math.random() < (diffId === 'easy' ? 0.45 : 0.35);

    for (let s = 0; s < shapeCount; s++) {
      const w = diffId === 'easy'
        ? 2 + Math.floor(Math.random() * 3)
        : 2 + Math.floor(Math.random() * Math.max(3, Math.floor(N * 0.48)));
      const h = diffId === 'easy'
        ? 2 + Math.floor(Math.random() * 3)
        : 2 + Math.floor(Math.random() * Math.max(3, Math.floor(N * 0.48)));
      const r0 = Math.floor(Math.random() * Math.max(1, N - h + 1));
      const c0 = Math.floor(Math.random() * Math.max(1, N - w + 1));
      const fillVal = (s >= shapeCount - 2 && Math.random() < 0.32) ? 0 : 1;

      for (let r = r0; r < Math.min(N, r0 + h); r++) {
        for (let c = c0; c < Math.min(N, c0 + w); c++) {
          sol[r * N + c] = fillVal;
          if (useSymmetry) sol[r * N + (N - 1 - c)] = fillVal;
        }
      }
    }

    // Add a few crisp single-cell accents for Medium/Hard multi-group clues
    const accents = diffId === 'easy' ? 2 : (diffId === 'medium' ? 6 : 10);
    for (let a = 0; a < accents; a++) {
      const idx = Math.floor(Math.random() * (N * N));
      sol[idx] = Math.random() < 0.65 ? 1 : 0;
    }

    return sol;
  }

  function extractClues(N, sol) {
    const rowClues = [];
    const colClues = [];
    const buf = new Uint8Array(N);

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) buf[c] = sol[r * N + c];
      rowClues.push(computeLineClues(buf));
    }
    for (let c = 0; c < N; c++) {
      for (let r = 0; r < N; r++) buf[r] = sol[r * N + c];
      colClues.push(computeLineClues(buf));
    }
    return { rowClues, colClues };
  }

  function verifyExactMatch(sol, deducedGrid) {
    for (let i = 0; i < sol.length; i++) {
      const expected = sol[i] === 1 ? 1 : -1;
      if (deducedGrid[i] !== expected) return false;
    }
    return true;
  }

  function generateVerifiedLogicalPuzzle(diffId) {
    const diff = window.GAME_DATA.difficulties[diffId];
    const N = diff.gridSize;
    const minCats = diffId === 'easy' ? 12 : (diffId === 'medium' ? 48 : 68);
    const maxCats = diffId === 'easy' ? 24 : (diffId === 'medium' ? 84 : 118);
    const desiredMinPasses = diffId === 'easy' ? 1 : (diffId === 'medium' ? 3 : 4);

    let bestValid = null;

    for (let attempt = 0; attempt < 180; attempt++) {
      const sol = generateCandidatePattern(N, diffId);
      let catCount = 0;
      for (let i = 0; i < sol.length; i++) if (sol[i] === 1) catCount++;
      if (catCount < minCats || catCount > maxCats) continue;

      const { rowClues, colClues } = extractClues(N, sol);
      const res = solveNonogramLogically(N, rowClues, colClues);

      if (res.solved && verifyExactMatch(sol, res.deducedGrid)) {
        const candidate = { sol, rowClues, colClues, catCount, passes: res.passes };
        if (res.passes >= desiredMinPasses) {
          return candidate;
        }
        if (!bestValid || res.passes > bestValid.passes) {
          bestValid = candidate;
        }
      }
    }

    if (bestValid) return bestValid;

    // Guaranteed-solvable crisp fallback (cross + frame — always 100% logically solvable!)
    const sol = new Uint8Array(N * N);
    const mid = Math.floor(N / 2);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (r === mid || c === mid || r === 0 || c === 0 || (r === N - 1 && c < mid)) {
          sol[r * N + c] = 1;
        }
      }
    }
    const { rowClues, colClues } = extractClues(N, sol);
    let catCount = 0;
    for (let i = 0; i < sol.length; i++) if (sol[i] === 1) catCount++;
    return { sol, rowClues, colClues, catCount, passes: 2 };
  }

  /* ========================================================================
     3. LEVEL STATE & ZOOM / PAN ENGINE
     ======================================================================== */

  function createLevel(diffId, forcedEnvId = null) {
    const diff = window.GAME_DATA.difficulties[diffId];
    const state = window.GameStorage.get();
    const levelNum = state.levels[diffId] || 1;
    const N = diff.gridSize;

    const gen = generateVerifiedLogicalPuzzle(diffId);

    const envs = window.GAME_DATA.environments;
    const defaultStartIdx = envs.findIndex(e => e.id === diff.defaultEnv);
    const envObj = forcedEnvId
      ? (envs.find(e => e.id === forcedEnvId) || envs[0])
      : envs[((defaultStartIdx >= 0 ? defaultStartIdx : 0) + (levelNum - 1)) % envs.length];

    const activeCatObj = window.GAME_DATA.cats.find(c => c.id === state.activeCat) || window.GAME_DATA.cats[0];

    const cells = Array.from({ length: N * N }, (_, idx) => ({
      idx,
      r: Math.floor(idx / N),
      c: idx % N,
      isCat: gen.sol[idx] === 1,
      foundCat: false,
      markedX: false,
      autoX: false,
      hintGlow: false
    }));

    return {
      diffId,
      diff,
      levelNum,
      envId: envObj.id,
      N,
      sol: gen.sol,
      rowClues: gen.rowClues,
      colClues: gen.colClues,
      totalCats: gen.catCount,
      logicPasses: gen.passes,
      displayCat: activeCatObj,
      cells,
      rowSolved: new Uint8Array(N),
      colSolved: new Uint8Array(N),
      foundCount: 0,
      lives: diff.maxLives,
      maxLives: diff.maxLives,
      score: 0,
      streak: 0,
      mistakes: 0,
      moves: 0,
      freeHintsLeft: 1,
      hoverR: -1,
      hoverC: -1,
      startTime: Date.now(),
      elapsedSec: 0,
      status: 'playing'
    };
  }

  function checkAndUpdateSolvedLines(puzzle) {
    const N = puzzle.N;
    let newlySolved = false;

    for (let r = 0; r < N; r++) {
      let allFound = true;
      for (let c = 0; c < N; c++) {
        const cell = puzzle.cells[r * N + c];
        if (cell.isCat && !cell.foundCat) { allFound = false; break; }
      }
      if (allFound && !puzzle.rowSolved[r]) {
        puzzle.rowSolved[r] = 1;
        newlySolved = true;
        if (autoXEnabled) {
          for (let c = 0; c < N; c++) {
            const cell = puzzle.cells[r * N + c];
            if (!cell.foundCat && !cell.markedX) {
              cell.markedX = true;
              cell.autoX = true;
            }
          }
        }
      }
    }

    for (let c = 0; c < N; c++) {
      let allFound = true;
      for (let r = 0; r < N; r++) {
        const cell = puzzle.cells[r * N + c];
        if (cell.isCat && !cell.foundCat) { allFound = false; break; }
      }
      if (allFound && !puzzle.colSolved[c]) {
        puzzle.colSolved[c] = 1;
        newlySolved = true;
        if (autoXEnabled) {
          for (let r = 0; r < N; r++) {
            const cell = puzzle.cells[r * N + c];
            if (!cell.foundCat && !cell.markedX) {
              cell.markedX = true;
              cell.autoX = true;
            }
          }
        }
      }
    }

    return newlySolved;
  }

  function startLevel(diffId, forcedEnvId = null) {
    stopTimer();
    clearPendingTap();
    resetGestureState();
    zoom = 1.0; panX = 0; panY = 0;
    if (inputMode === 'pan') inputMode = prevNonPanMode;

    const state = window.GameStorage.get();
    state.stats.totalPlayed += 1;
    window.GameStorage.save();

    current = createLevel(diffId, forcedEnvId);
    // Mark any 0-clue rows/cols as solved automatically!
    checkAndUpdateSolvedLines(current);
    renderGameScreen();
    applyZoomTransform();
    updateZoomUI();
    startTimer();
  }

  function resetZoom(silent = false) {
    zoom = 1.0; panX = 0; panY = 0;
    if (inputMode === 'pan') inputMode = prevNonPanMode;
    applyZoomTransform(); updateZoomUI(); updateModeToggleUI();
    if (!silent) window.GameAudio.playClick();
  }

  function clampPan() {
    const well = document.getElementById('puzzle-grid-well');
    if (!well || zoom <= 1.01) { panX = 0; panY = 0; return; }
    const maxX = ((zoom - 1) * well.clientWidth) / 2;
    const maxY = ((zoom - 1) * well.clientHeight) / 2;
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  }

  function applyZoomTransform() {
    const stage = document.getElementById('puzzle-zoom-stage');
    if (!stage) return;
    clampPan();
    stage.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`;
    stage.classList.toggle('is-zoomed', zoom > 1.02);
  }

  function setZoom(newZoom, silent = false) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(newZoom * 20) / 20));
    if (zoom <= 1.01) {
      zoom = 1.0; panX = 0; panY = 0;
      if (inputMode === 'pan') inputMode = prevNonPanMode;
    }
    applyZoomTransform(); updateZoomUI(); updateModeToggleUI();
    if (!silent) window.GameAudio.playClick();
  }

  function adjustZoom(delta) { setZoom(zoom + delta); }

  function updateZoomUI() {
    const lbl = document.getElementById('zoom-level-label');
    if (lbl) lbl.textContent = `${Math.round(zoom * 100)}%`;
    const panBtn = document.getElementById('btn-pan-mode');
    if (panBtn) {
      panBtn.disabled = zoom <= 1.02;
      panBtn.classList.toggle('active-pan', inputMode === 'pan');
    }
  }

  function switchEnvironment(envId) {
    if (!current) return;
    current.envId = envId;
    renderEnvironmentBackdrop();
    updateEnvButtons();
    window.GameAudio.playClick();
  }

  function setInputMode(mode) {
    if (mode === 'pan') {
      if (zoom <= 1.02) setZoom(1.6, true);
      if (inputMode !== 'pan') prevNonPanMode = inputMode;
      inputMode = 'pan';
    } else {
      inputMode = mode;
      prevNonPanMode = mode;
    }
    updateModeToggleUI(); updateZoomUI();
    window.GameAudio.playClick();
  }

  function togglePanMode() {
    setInputMode(inputMode === 'pan' ? prevNonPanMode : 'pan');
  }

  function toggleAutoX() {
    autoXEnabled = !autoXEnabled;
    if (autoXEnabled && current) {
      // Fill remaining empty cells of already-solved lines
      const N = current.N;
      for (let r = 0; r < N; r++) {
        if (!current.rowSolved[r]) continue;
        for (let c = 0; c < N; c++) {
          const cell = current.cells[r * N + c];
          if (!cell.foundCat && !cell.markedX) { cell.markedX = true; cell.autoX = true; }
        }
      }
      for (let c = 0; c < N; c++) {
        if (!current.colSolved[c]) continue;
        for (let r = 0; r < N; r++) {
          const cell = current.cells[r * N + c];
          if (!cell.foundCat && !cell.markedX) { cell.markedX = true; cell.autoX = true; }
        }
      }
      refreshAllTiles();
    }
    updateModeToggleUI();
    window.GameAudio.playClick();
  }

  function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }
  function clearPendingTap() { if (pendingTap) { clearTimeout(pendingTap.timerId); pendingTap = null; } }
  function resetGestureState() {
    activePointers.clear(); primaryPointerId = null; downInfo = null;
    isDraggingX = false; isPanning = false; panStart = null;
    isPinching = false; pinchStart = null; lastDragCell = null; dragVisited.clear();
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (!current || current.status !== 'playing') return;
      current.elapsedSec = Math.floor((Date.now() - current.startTime) / 1000);
      const el = document.getElementById('hud-timer');
      if (el) el.textContent = formatTime(current.elapsedSec);
    }, 500);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  /* ========================================================================
     4. RENDERING THE CALM NONOGRAM BOARD WITH ROW & COLUMN NUMBER CLUES
     ======================================================================== */

  function renderGameScreen() {
    if (!current) return;
    renderEnvironmentBackdrop();
    updateEnvButtons();

    document.getElementById('hud-level-badge').textContent = `${current.diff.name} · Level ${current.levelNum}`;
    document.getElementById('hud-timer').textContent = formatTime(current.elapsedSec);
    document.getElementById('hud-score').textContent = current.score;
    document.getElementById('board-size-plaque').textContent = `${current.N} × ${current.N}`;

    const peekLeft = document.getElementById('board-peek-left');
    const peekRight = document.getElementById('board-peek-right');
    if (peekLeft) peekLeft.innerHTML = window.GameSprites.renderCatSVG(current.displayCat.id, { mood: 'happy' });
    if (peekRight) peekRight.innerHTML = window.GameSprites.renderCatSVG('mochi', { mood: 'idle' });

    updateLivesHUD();
    updateTargetBar();
    updateHintButton();
    updateModeToggleUI();
    updateZoomUI();
    updateStatusBanner(`Nutze die Reihen- & Spaltenzahlen zum Kombinieren · 100 % logisch lösbar!`);

    // Build integrated Nonogram Clue + Grid Layout inside #puzzle-zoom-stage
    const zoomStage = document.getElementById('puzzle-zoom-stage');
    const N = current.N;
    const blockStep = N <= 6 ? 3 : 5;

    zoomStage.innerHTML = `
      <div class="nonogram-layout ng-size-${N}">
        <div class="ng-corner" aria-hidden="true">${N}×${N}</div>
        <div id="nonogram-col-clues" class="ng-col-clues" style="grid-template-columns:repeat(${N}, minmax(0, 1fr))"></div>
        <div id="nonogram-row-clues" class="ng-row-clues" style="grid-template-rows:repeat(${N}, minmax(0, 1fr))"></div>
        <div id="puzzle-grid" class="meowdoku-grid nonogram-grid grid-size-${N}" role="grid" aria-label="Find the Right Meow Logik-Spielfeld"
             style="grid-template-columns:repeat(${N}, minmax(0, 1fr));grid-template-rows:repeat(${N}, minmax(0, 1fr))"></div>
      </div>
    `;

    renderClueHeaders();

    const grid = document.getElementById('puzzle-grid');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < current.cells.length; i++) {
      const cell = current.cells[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.idx = i;
      btn.setAttribute('aria-label', `Reihe ${cell.r + 1}, Spalte ${cell.c + 1}`);

      // Calm subtle block separator lines (every 3 on 6x6, every 5 on 11x11 & 13x13)
      btn.dataset.sepr = ((cell.c + 1) % blockStep === 0 && cell.c < N - 1) ? '1' : '0';
      btn.dataset.sepb = ((cell.r + 1) % blockStep === 0 && cell.r < N - 1) ? '1' : '0';
      btn.dataset.tint = ((Math.floor(cell.r / blockStep) + Math.floor(cell.c / blockStep)) % 2 === 1) ? '1' : '0';

      applyTileVisual(btn, cell, false);
      frag.appendChild(btn);
    }
    grid.appendChild(frag);
    bindDelegatedGridEvents();
  }

  function renderClueHeaders() {
    if (!current) return;
    const N = current.N;
    const colBox = document.getElementById('nonogram-col-clues');
    const rowBox = document.getElementById('nonogram-row-clues');
    if (!colBox || !rowBox) return;

    colBox.innerHTML = current.colClues.map((nums, c) => `
      <div class="ng-clue-cell ng-col-cell ${current.colSolved[c] ? 'clue-solved' : ''} ${current.hoverC === c ? 'clue-active' : ''}" data-clue-col="${c}">
        ${nums.map(n => `<span>${n}</span>`).join('')}
      </div>
    `).join('');

    rowBox.innerHTML = current.rowClues.map((nums, r) => `
      <div class="ng-clue-cell ng-row-cell ${current.rowSolved[r] ? 'clue-solved' : ''} ${current.hoverR === r ? 'clue-active' : ''}" data-clue-row="${r}">
        ${nums.map(n => `<span>${n}</span>`).join('')}
      </div>
    `).join('');
  }

  function updateClueSolvedStates() {
    if (!current) return;
    for (let r = 0; r < current.N; r++) {
      const el = document.querySelector(`[data-clue-row="${r}"]`);
      if (el) el.classList.toggle('clue-solved', current.rowSolved[r] === 1);
    }
    for (let c = 0; c < current.N; c++) {
      const el = document.querySelector(`[data-clue-col="${c}"]`);
      if (el) el.classList.toggle('clue-solved', current.colSolved[c] === 1);
    }
  }

  function setHoverLine(r, c) {
    if (!current || (current.hoverR === r && current.hoverC === c)) return;
    const prevR = document.querySelector(`[data-clue-row="${current.hoverR}"]`);
    const prevC = document.querySelector(`[data-clue-col="${current.hoverC}"]`);
    if (prevR) prevR.classList.remove('clue-active');
    if (prevC) prevC.classList.remove('clue-active');
    current.hoverR = r;
    current.hoverC = c;
    const nextR = document.querySelector(`[data-clue-row="${r}"]`);
    const nextC = document.querySelector(`[data-clue-col="${c}"]`);
    if (nextR) nextR.classList.add('clue-active');
    if (nextC) nextC.classList.add('clue-active');
  }

  function renderEnvironmentBackdrop() {
    const slot = document.getElementById('game-env-backdrop');
    if (slot && current) slot.innerHTML = window.GameEnvironments.renderBackdrop(current.envId);
  }

  function updateEnvButtons() {
    const bar = document.getElementById('env-switcher-bar');
    if (!bar || !current) return;
    const envIcons = { spring: 'envSpring', night: 'envNight', japan: 'envJapan', catpark: 'envPark', winter: 'envWinter' };
    if (!bar.dataset.built) {
      bar.innerHTML = window.GAME_DATA.environments.map(e => `
        <button type="button" class="env-chip" data-env-id="${e.id}" title="${e.name}: ${e.desc}">
          ${window.GameSprites.icon(envIcons[e.id] || 'envSpring', 'env-ico')}<span class="env-chip-label">${e.name.split(' ')[0]}</span>
        </button>
      `).join('');
      bar.querySelectorAll('.env-chip').forEach(btn => {
        btn.addEventListener('click', () => switchEnvironment(btn.dataset.envId));
      });
      bar.dataset.built = '1';
    }
    bar.querySelectorAll('.env-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.envId === current.envId);
    });
  }

  function updateLivesHUD() {
    const el = document.getElementById('hud-lives');
    if (!el || !current) return;
    let html = '';
    for (let i = 0; i < current.maxLives; i++) {
      html += `<span class="heart-pip ${i < current.lives ? 'alive' : 'lost'}">${window.GameSprites.icon(i < current.lives ? 'heart' : 'heartEmpty', 'heart-svg')}</span>`;
    }
    el.innerHTML = html;
  }

  function updateTargetBar() {
    if (!current) return;
    const progressTxt = document.getElementById('hud-cat-progress');
    const progressFill = document.getElementById('hud-progress-fill');
    if (progressTxt) progressTxt.textContent = `${current.foundCount} / ${current.totalCats}`;
    if (progressFill) progressFill.style.width = `${Math.round((current.foundCount / Math.max(1, current.totalCats)) * 100)}%`;

    const targetMini = document.getElementById('hud-target-cat');
    const targetName = document.getElementById('hud-target-name');
    const targetColorPill = document.getElementById('hud-target-color');

    if (targetMini) targetMini.innerHTML = window.GameSprites.renderCatSVG(current.displayCat.id, { mood: 'happy', inTile: true });
    if (targetName) targetName.textContent = `Finde alle ${current.totalCats} Katzen`;
    if (targetColorPill) {
      const rem = current.totalCats - current.foundCount;
      targetColorPill.textContent = rem > 0 ? `Noch ${rem} versteckt` : 'Alle gefunden!';
      targetColorPill.style.background = '#EFE8D8';
      targetColorPill.style.borderColor = '#9A846B';
      targetColorPill.style.color = '#3E271A';
    }
  }

  function pulseTargetRegion() {
    if (!current) return;
    window.GameAudio.playClick();
    updateStatusBanner(`Zahlen links & oben zeigen die zusammenhängenden Katzen-Gruppen jeder Reihe & Spalte!`);
  }

  function updateHintButton() {
    const btn = document.getElementById('btn-puzzle-hint');
    if (!btn || !current) return;
    const ico = window.GameSprites.icon('hint', 'tool-ico');
    btn.innerHTML = current.freeHintsLeft > 0
      ? `${ico}<span>Hinweis</span><span class="hint-cost">Gratis</span>`
      : `${ico}<span>Hinweis</span><span class="hint-cost">5</span>`;
  }

  function updateModeToggleUI() {
    const modeBtn = document.getElementById('btn-input-mode');
    const autoBtn = document.getElementById('btn-auto-x');
    const grid = document.getElementById('puzzle-grid');
    if (modeBtn) {
      const isDirect = (inputMode === 'direct' || (inputMode === 'pan' && prevNonPanMode === 'direct'));
      modeBtn.innerHTML = isDirect
        ? `${window.GameSprites.icon('paw', 'tool-ico')}<span>1× = Katze</span>`
        : `${window.GameSprites.icon('swipe', 'tool-ico')}<span>Ziehen = X · 2× = Katze</span>`;
      modeBtn.classList.toggle('mode-direct', inputMode === 'direct');
    }
    if (autoBtn) {
      autoBtn.innerHTML = `<span>Auto-X: ${autoXEnabled ? 'AN' : 'AUS'}</span>`;
      autoBtn.classList.toggle('active-pill', autoXEnabled);
    }
    if (grid) grid.classList.toggle('cursor-pan', inputMode === 'pan');
  }

  function updateStatusBanner(msg, type = 'normal') {
    const el = document.getElementById('puzzle-radar-status');
    if (!el) return;
    el.textContent = msg;
    el.className = `puzzle-radar-status status-${type}`;
  }

  function applyTileVisual(btn, cell, animate = false) {
    const classes = ['md-tile', 'ng-tile'];
    if (btn.dataset.sepr === '1') classes.push('sep-r');
    if (btn.dataset.sepb === '1') classes.push('sep-b');
    if (btn.dataset.tint === '1') classes.push('ng-tint');
    if (cell.hintGlow) classes.push('tile-hint-glow');

    if (cell.foundCat) {
      classes.push('revealed', 'has-cat');
      if (animate) classes.push('tile-cat-reveal');
      btn.className = classes.join(' ');
      btn.disabled = true;
      btn.innerHTML = `<div class="md-cat-sprite">${window.GameSprites.renderCatSVG(current.displayCat.id, { mood: 'happy', inTile: true })}</div>`;
    } else if (cell.markedX) {
      classes.push('marked-x');
      if (cell.autoX) classes.push('auto-x');
      if (animate) classes.push('tile-wobble');
      btn.className = classes.join(' ');
      btn.disabled = false;
      btn.innerHTML = window.GameSprites.renderXMarkSVG();
    } else {
      classes.push('unrevealed');
      if (animate) classes.push('tile-wobble');
      btn.className = classes.join(' ');
      btn.disabled = false;
      btn.innerHTML = '';
    }
  }

  function getTileEl(idx) {
    return document.querySelector(`#puzzle-grid .md-tile[data-idx="${idx}"]`);
  }

  function refreshAllTiles() {
    if (!current) return;
    const nodes = document.querySelectorAll('#puzzle-grid .md-tile');
    for (let i = 0; i < nodes.length; i++) {
      applyTileVisual(nodes[i], current.cells[i], false);
    }
  }

  /* ========================================================================
     5. SWIPE-ADD / SWIPE-REMOVE X (BRESENHAM) + PINCH-ZOOM + PAN + DOUBLE-TAP
     ======================================================================== */

  function getCellFromClientPoint(clientX, clientY) {
    if (!current) return null;
    const grid = document.getElementById('puzzle-grid');
    if (!grid) return null;
    const rect = grid.getBoundingClientRect();
    if (clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) {
      return null;
    }
    const c = Math.floor(((clientX - rect.left) / rect.width) * current.N);
    const r = Math.floor(((clientY - rect.top) / rect.height) * current.N);
    if (r < 0 || r >= current.N || c < 0 || c >= current.N) return null;
    return { r, c, idx: r * current.N + c };
  }

  function markCellsAlongLine(r0, c0, r1, c1) {
    let x0 = c0, y0 = r0;
    const x1 = c1, y1 = r1;
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      markTileDuringSwipe(y0 * current.N + x0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function markTileDuringSwipe(idx) {
    if (!current || current.status !== 'playing') return;
    if (dragVisited.has(idx)) return;
    dragVisited.add(idx);

    const cell = current.cells[idx];
    if (!cell || cell.foundCat) return;

    if (dragMode === 'remove') {
      if (!cell.markedX) return;
      cell.markedX = false;
      cell.autoX = false;
    } else {
      if (cell.markedX && !cell.autoX) return;
      cell.markedX = true;
      cell.autoX = false;
    }

    const btn = getTileEl(idx);
    if (btn) {
      applyTileVisual(btn, cell, true);
      btn.classList.remove('tile-wobble');
      void btn.offsetWidth;
      btn.classList.add('tile-wobble');
    }

    window.GameAudio.playMarkX(dragMode === 'add');
    window.GameAudio.vibrate(14);
  }

  function getTwoPointerMetrics() {
    const pts = Array.from(activePointers.values());
    return {
      dist: Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
      midX: (pts[0].x + pts[1].x) / 2,
      midY: (pts[0].y + pts[1].y) / 2
    };
  }

  function bindDelegatedGridEvents() {
    if (gridBound) return;
    gridBound = true;

    const well = document.getElementById('puzzle-grid-well');
    if (!well) return;

    well.addEventListener('contextmenu', (e) => {
      if (!current || current.status !== 'playing') return;
      e.preventDefault();
      window.GameAudio.unlockAudio();
      clearPendingTap();
      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      if (hit) toggleXMark(hit.idx);
    });

    well.addEventListener('wheel', (e) => {
      if (!current) return;
      e.preventDefault();
      setZoom(zoom + (e.deltaY < 0 ? 0.25 : -0.25), true);
    }, { passive: false });

    well.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!current || current.status !== 'playing') return;

      window.GameAudio.unlockAudio();
      try { well.setPointerCapture(e.pointerId); } catch (_) {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        clearPendingTap();
        isDraggingX = false; isPanning = false; downInfo = null;
        isPinching = true;
        const m = getTwoPointerMetrics();
        pinchStart = { dist: m.dist, midX: m.midX, midY: m.midY, zoom, panX, panY };
        return;
      }
      if (activePointers.size > 2) return;

      primaryPointerId = e.pointerId;
      if (inputMode === 'pan' && zoom > 1.02) {
        clearPendingTap();
        isPanning = true;
        panStart = { x: e.clientX, y: e.clientY, panX, panY };
        return;
      }

      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      if (!hit) return;
      setHoverLine(hit.r, hit.c);

      downInfo = {
        pointerId: e.pointerId,
        startX: e.clientX, startY: e.clientY,
        startIdx: hit.idx, startR: hit.r, startC: hit.c
      };
      isDraggingX = false;
      dragVisited.clear();
      lastDragCell = { r: hit.r, c: hit.c };

      const btn = getTileEl(hit.idx);
      if (btn && !current.cells[hit.idx].foundCat) btn.classList.add('tile-pressed');
    });

    well.addEventListener('pointermove', (e) => {
      // Subtle hover highlight of row/col clue numbers on mouse move
      if (activePointers.size === 0 && current && current.status === 'playing') {
        const hoverHit = getCellFromClientPoint(e.clientX, e.clientY);
        if (hoverHit) setHoverLine(hoverHit.r, hoverHit.c);
        return;
      }

      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (isPinching && activePointers.size >= 2 && pinchStart) {
        const m = getTwoPointerMetrics();
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, pinchStart.zoom * (m.dist / pinchStart.dist)));
        panX = pinchStart.panX + (m.midX - pinchStart.midX);
        panY = pinchStart.panY + (m.midY - pinchStart.midY);
        applyZoomTransform(); updateZoomUI();
        return;
      }

      if (isPanning && e.pointerId === primaryPointerId && panStart) {
        panX = panStart.panX + (e.clientX - panStart.x);
        panY = panStart.panY + (e.clientY - panStart.y);
        applyZoomTransform();
        return;
      }

      if (!downInfo || e.pointerId !== downInfo.pointerId || !current || current.status !== 'playing') return;

      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      if (hit) setHoverLine(hit.r, hit.c);
      const movedPx = Math.hypot(e.clientX - downInfo.startX, e.clientY - downInfo.startY);

      if (!isDraggingX) {
        const enteredNewCell = hit && hit.idx !== downInfo.startIdx;
        if (enteredNewCell || movedPx >= DRAG_MOVE_PX) {
          isDraggingX = true;
          clearPendingTap();
          const startCell = current.cells[downInfo.startIdx];
          dragMode = (startCell && startCell.markedX) ? 'remove' : 'add';
          const startBtn = getTileEl(downInfo.startIdx);
          if (startBtn) startBtn.classList.remove('tile-pressed');
          markTileDuringSwipe(downInfo.startIdx);
          lastDragCell = { r: downInfo.startR, c: downInfo.startC };
        }
      }

      if (isDraggingX && hit) {
        if (!lastDragCell) markTileDuringSwipe(hit.idx);
        else if (hit.r !== lastDragCell.r || hit.c !== lastDragCell.c) {
          markCellsAlongLine(lastDragCell.r, lastDragCell.c, hit.r, hit.c);
        }
        lastDragCell = { r: hit.r, c: hit.c };
      }
    });

    function finishPointer(e, cancelled = false) {
      activePointers.delete(e.pointerId);

      if (isPinching) {
        if (activePointers.size === 0) {
          isPinching = false; pinchStart = null;
          if (zoom <= 1.02) resetZoom(true);
        }
        return;
      }
      if (isPanning && e.pointerId === primaryPointerId) {
        isPanning = false; panStart = null;
        return;
      }
      if (!downInfo || e.pointerId !== downInfo.pointerId) return;

      const info = downInfo;
      const wasDrag = isDraggingX;
      downInfo = null; isDraggingX = false; lastDragCell = null; dragVisited.clear();

      const startBtn = getTileEl(info.startIdx);
      if (startBtn) startBtn.classList.remove('tile-pressed');

      if (cancelled || wasDrag || !current || current.status !== 'playing') return;

      const idx = info.startIdx;
      if (current.cells[idx].foundCat) return;

      if (inputMode === 'direct') { attemptFindCat(idx); return; }

      const now = Date.now();
      if (pendingTap && pendingTap.idx === idx && (now - pendingTap.time) <= DOUBLE_TAP_MS) {
        clearTimeout(pendingTap.timerId);
        pendingTap = null;
        attemptFindCat(idx);
        return;
      }

      if (pendingTap && pendingTap.idx !== idx) {
        const prevIdx = pendingTap.idx;
        clearTimeout(pendingTap.timerId);
        pendingTap = null;
        toggleXMark(prevIdx);
      }

      const timerId = setTimeout(() => { pendingTap = null; toggleXMark(idx); }, DOUBLE_TAP_MS);
      pendingTap = { idx, time: now, timerId };
    }

    well.addEventListener('pointerup', (e) => finishPointer(e, false));
    well.addEventListener('pointercancel', (e) => finishPointer(e, true));
    well.addEventListener('pointerleave', () => setHoverLine(-1, -1));

    window.addEventListener('resize', () => { if (current) applyZoomTransform(); });
    window.addEventListener('orientationchange', () => { setTimeout(() => { if (current) applyZoomTransform(); }, 180); });
  }

  function toggleXMark(idx) {
    if (!current || current.status !== 'playing') return;
    const cell = current.cells[idx];
    if (!cell || cell.foundCat) return;

    cell.markedX = !cell.markedX;
    cell.autoX = false;

    const btn = getTileEl(idx);
    if (btn) {
      applyTileVisual(btn, cell, true);
      btn.classList.remove('tile-wobble');
      void btn.offsetWidth;
      btn.classList.add('tile-wobble');
    }

    window.GameAudio.playMarkX(cell.markedX);
    window.GameAudio.vibrate(22);
  }

  /* ========================================================================
     6. REVEAL CAT, SMART LOGICAL HINT & WIN / LOSE FLOW
     ======================================================================== */

  function attemptFindCat(idx) {
    if (!current || current.status !== 'playing') return;
    const cell = current.cells[idx];
    if (!cell || cell.foundCat) return;

    current.moves++;

    if (cell.isCat) {
      cell.markedX = false;
      cell.autoX = false;
      cell.hintGlow = false;
      cell.foundCat = true;

      current.foundCount++;
      current.streak++;
      const pts = 50 + Math.min(80, (current.streak - 1) * 10);
      current.score += pts;
      document.getElementById('hud-score').textContent = current.score;

      const lineJustSolved = checkAndUpdateSolvedLines(current);
      if (lineJustSolved) {
        updateClueSolvedStates();
        if (autoXEnabled) refreshAllTiles();
      }

      const btn = getTileEl(idx);
      if (btn) applyTileVisual(btn, cell, true);

      window.GameAudio.playMeow(0.98 + (current.foundCount % 5) * 0.05);
      window.GameAudio.vibrate(26);

      updateTargetBar();

      if (current.foundCount >= current.totalCats) {
        handleWin();
      } else if (lineJustSolved) {
        updateStatusBanner(`Reihe oder Spalte gelöst! Kombiniere die neuen Hinweise weiter.`, 'success');
      } else {
        updateStatusBanner(`Richtig! Noch ${current.totalCats - current.foundCount} Katzen versteckt.`, 'normal');
      }
    } else {
      current.mistakes++;
      current.streak = 0;
      current.lives = Math.max(0, current.lives - 1);
      updateLivesHUD();

      updateStatusBanner(
        `Hier ist keine Katze (Reihe ${cell.r + 1}, Spalte ${cell.c + 1}) · ${current.lives} Versuche übrig.`,
        'error'
      );

      window.GameAudio.playOops();
      window.GameAudio.vibrate([32, 32, 32]);

      cell.markedX = true;
      cell.autoX = false;

      const btn = getTileEl(idx);
      if (btn) {
        applyTileVisual(btn, cell, false);
        btn.classList.remove('tile-wrong-flash');
        void btn.offsetWidth;
        btn.classList.add('tile-wrong-flash');
      }

      const frame = document.getElementById('puzzle-board-frame');
      if (frame) {
        frame.classList.remove('board-shake');
        void frame.offsetWidth;
        frame.classList.add('board-shake');
      }

      if (current.lives <= 0) handleLose();
    }
  }

  function useHint() {
    if (!current || current.status !== 'playing') return;
    window.GameAudio.unlockAudio();

    if (current.freeHintsLeft > 0) {
      current.freeHintsLeft--;
    } else {
      if (!window.GameStorage.spendFish(5)) {
        window.GameMain.showToast('Du brauchst 5 Fische für einen weiteren Hinweis!');
        window.GameAudio.playOops();
        return;
      }
      window.GameMain.refreshFishCounters();
    }
    updateHintButton();

    // Ask our real logical solver which unrevealed cat is logically deducible NEXT!
    const known = new Int8Array(current.N * current.N);
    for (let i = 0; i < current.cells.length; i++) {
      if (current.cells[i].foundCat) known[i] = 1;
      else if (current.cells[i].markedX && !current.cells[i].isCat) known[i] = -1;
    }

    const res = solveNonogramLogically(current.N, current.rowClues, current.colClues, known);
    let pickIdx = res.nextHintCell;
    if (pickIdx < 0 || current.cells[pickIdx].foundCat) {
      const rem = current.cells.find(c => c.isCat && !c.foundCat);
      if (!rem) return;
      pickIdx = rem.idx;
    }

    const cell = current.cells[pickIdx];
    cell.markedX = false;
    cell.hintGlow = true;
    const btn = getTileEl(cell.idx);
    if (btn) applyTileVisual(btn, cell, true);

    window.GameAudio.playFishCoin();
    updateStatusBanner(
      `Logik-Hinweis: Schau dir Reihe ${cell.r + 1} & Spalte ${cell.c + 1} an – dort sitzt eine Katze!`,
      'success'
    );
  }

  function handleWin() {
    current.status = 'won';
    stopTimer();
    clearPendingTap();
    resetGestureState();
    current.elapsedSec = Math.max(1, Math.floor((Date.now() - current.startTime) / 1000));

    window.GameAudio.playVictory();
    window.GameAudio.vibrate([40, 40, 80]);
    window.GameMain.launchConfetti(110);
    updateStatusBanner(`Alle ${current.totalCats} Katzen rein logisch gefunden!`, 'success');

    const diff = current.diff;
    const baseFish = diff.baseReward;
    const levelBonus = Math.min(20, Math.floor((current.levelNum - 1) * 2));
    const perfectBonus = current.mistakes === 0 ? diff.perfectBonus : 0;
    const speedBonus = current.elapsedSec <= diff.speedLimitSec ? diff.speedBonus : 0;
    const totalReward = baseFish + levelBonus + perfectBonus + speedBonus;

    const state = window.GameStorage.get();
    window.GameStorage.addFish(totalReward);
    state.stats.totalWins += 1;
    state.stats.catsFound += current.totalCats;
    if (current.mistakes === 0) state.stats.perfectWins += 1;

    if (state.stats.bestTime[current.diffId] === null || current.elapsedSec < state.stats.bestTime[current.diffId]) {
      state.stats.bestTime[current.diffId] = current.elapsedSec;
    }

    const completedLevel = current.levelNum;
    state.levels[current.diffId] = completedLevel + 1;
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 8);
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();

    setTimeout(() => {
      const modal = document.getElementById('modal-victory');
      document.getElementById('victory-title').textContent = `${diff.name} · Level ${completedLevel} gelöst!`;
      document.getElementById('victory-cat-name').textContent = `Alle ${current.totalCats} Katzen logisch gefunden!`;
      document.getElementById('victory-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        current.displayCat.id, { mood: 'victory', showSparkles: true }
      );

      let rows = `<div class="reward-row"><span>${diff.name}-Belohnung</span><strong>+${baseFish} Fische</strong></div>`;
      if (levelBonus > 0) rows += `<div class="reward-row"><span>Level-Bonus</span><strong>+${levelBonus} Fische</strong></div>`;
      if (perfectBonus > 0) rows += `<div class="reward-row bonus"><span>Perfekt (0 Fehler)</span><strong>+${perfectBonus} Fische</strong></div>`;
      if (speedBonus > 0) rows += `<div class="reward-row bonus"><span>Blitzschnell</span><strong>+${speedBonus} Fische</strong></div>`;
      rows += `<div class="reward-row total"><span>Gesamt verdient</span><strong>+${totalReward} Fische</strong></div>`;
      document.getElementById('victory-fish-breakdown').innerHTML = rows;

      document.getElementById('victory-stats').innerHTML = `
        <div class="stat-pill"><span>Zeit</span><strong>${formatTime(current.elapsedSec)}</strong></div>
        <div class="stat-pill"><span>Punkte</span><strong>${current.score}</strong></div>
        <div class="stat-pill"><span>Fehler</span><strong>${current.mistakes}</strong></div>
      `;
      modal.classList.add('open');
    }, 850);
  }

  function handleLose() {
    current.status = 'lost';
    stopTimer();
    clearPendingTap();
    resetGestureState();

    for (const c of current.cells) {
      if (c.isCat && !c.foundCat) c.foundCat = true;
    }
    refreshAllTiles();

    setTimeout(() => {
      const modal = document.getElementById('modal-defeat');
      document.getElementById('defeat-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        current.displayCat.id, { mood: 'idle' }
      );
      document.getElementById('defeat-msg').textContent =
        `Alle Versuche aufgebraucht! Oben siehst du die eindeutige Lösung (${current.foundCount}/${current.totalCats} gefunden).`;
      modal.classList.add('open');
    }, 950);
  }

  function nextLevel() {
    if (!current) return;
    document.getElementById('modal-victory').classList.remove('open');
    startLevel(current.diffId);
  }

  function retryLevel() {
    if (!current) return;
    document.getElementById('modal-defeat').classList.remove('open');
    startLevel(current.diffId, current.envId);
  }

  function cleanup() { stopTimer(); clearPendingTap(); resetGestureState(); }
  function getCurrent() { return current; }

  return {
    startLevel,
    switchEnvironment,
    setInputMode,
    togglePanMode,
    toggleAutoX,
    adjustZoom,
    resetZoom,
    setZoom,
    pulseTargetRegion,
    useHint,
    nextLevel,
    retryLevel,
    cleanup,
    getCurrent,
    formatTime,
    solveNonogramLogically // exposed for automated solver verification!
  };
})();
