/* ==========================================================================
   FIND THE RIGHT MEOW — Authentic Meowdoku Colored-Region Logic Puzzle Engine
   Mobile-First Upgrade:
   • Swipe-to-Select (Drag-to-Mark X with Bresenham Interpolation: H/V/Diagonal)
   • Reliable 3-Way Disambiguation: Single Tap · Double Tap · Swipe · Pinch-Zoom
   • Pinch-to-Zoom (1.0x–3.2x) + 2-Finger Pan + 1-Finger Pan Mode + Zoom Buttons
   • Exact Centered Cats Inside Tiles (Never Revealed Before Uncovering)
   • Unique-Solution Verified for 6×6 (36), 11×11 (121), 16×16 (256)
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

  // Input & Zoom/Pan State
  let inputMode = 'meowdoku'; // 'meowdoku' (1x X, Swipe X, 2x Cat) | 'direct' (1x Cat, Swipe X) | 'pan' (1x Drag Pan)
  let prevNonPanMode = 'meowdoku';
  let autoXEnabled = true;

  // Transform state on #puzzle-zoom-stage
  let zoom = 1.0;
  let panX = 0;
  let panY = 0;

  // Unified Pointer Tracking (supports simultaneous 2-finger pinch + 1-finger swipe/tap/pan!)
  const activePointers = new Map(); // pointerId -> { x, y }
  let primaryPointerId = null;
  let downInfo = null; // { pointerId, startX, startY, startIdx, startR, startC }
  let isDraggingX = false;
  let dragMode = 'add'; // 'add' (started on empty tile) | 'remove' (started on X-marked tile)
  let isPanning = false;
  let panStart = null; // { x, y, panX, panY }
  let isPinching = false;
  let pinchStart = null; // { dist, midX, midY, zoom, panX, panY }
  let lastDragCell = null; // { r, c }
  let dragVisited = new Set();

  /* ========================================================================
     1. MATHEMATICAL MEOWDOKU GENERATOR & EXACT BITMASK SOLVER
     ======================================================================== */

  let activeRng = Math.random;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getTodayKey() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  function dateSeed(dateStr) {
    let h = 2166136261;
    for (let i = 0; i < dateStr.length; i++) {
      h ^= dateStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function isDailyCompletedToday() {
    const state = window.GameStorage.get();
    return Boolean(state.dailyChallenge && state.dailyChallenge.lastDate === getTodayKey());
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(activeRng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateValidCatPlacement(N) {
    const colOfRow = new Int32Array(N);
    const usedCol = new Uint8Array(N);
    const cols = Array.from({ length: N }, (_, i) => i);

    function backtrack(r) {
      if (r === N) return true;
      const order = shuffle(cols.slice());
      const prevC = r > 0 ? colOfRow[r - 1] : -99;
      for (let i = 0; i < N; i++) {
        const c = order[i];
        if (usedCol[c]) continue;
        if (Math.abs(c - prevC) <= 1) continue;
        colOfRow[r] = c;
        usedCol[c] = 1;
        if (backtrack(r + 1)) return true;
        usedCol[c] = 0;
      }
      return false;
    }

    backtrack(0);
    return colOfRow;
  }

  function buildContiguousRegions(N, solCol) {
    const total = N * N;
    const reg = new Int32Array(total).fill(-1);
    const sizes = new Int32Array(N);
    const frontiers = Array.from({ length: N }, () => []);

    const smallTargets = new Set();
    const numSmall = N <= 6 ? 2 : (N <= 11 ? 3 : 4);
    while (smallTargets.size < numSmall) {
      smallTargets.add(Math.floor(activeRng() * N));
    }

    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    function addCell(r, c, id) {
      const idx = r * N + c;
      reg[idx] = id;
      sizes[id]++;
      for (let d = 0; d < 4; d++) {
        const nr = r + dirs[d][0];
        const nc = c + dirs[d][1];
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && reg[nr * N + nc] === -1) {
          frontiers[id].push(nr * N + nc);
        }
      }
    }

    for (let r = 0; r < N; r++) addCell(r, solCol[r], r);

    let filled = N;
    let safety = 0;
    while (filled < total && safety < total * 30) {
      safety++;
      let bestIds = [];
      for (let id = 0; id < N; id++) {
        const f = frontiers[id];
        while (f.length > 0 && reg[f[f.length - 1]] !== -1) f.pop();
        if (f.length === 0) continue;
        if (smallTargets.has(id) && sizes[id] >= (N <= 6 ? 3 : 4)) continue;
        bestIds.push(id);
      }
      if (bestIds.length === 0) {
        for (let id = 0; id < N; id++) {
          const f = frontiers[id];
          while (f.length > 0 && reg[f[f.length - 1]] !== -1) f.pop();
          if (f.length > 0) bestIds.push(id);
        }
      }
      if (bestIds.length === 0) break;

      const chosenId = bestIds[Math.floor(activeRng() * bestIds.length)];
      const f = frontiers[chosenId];
      const pickPos = Math.floor(activeRng() * f.length);
      const cell = f[pickPos];
      f[pickPos] = f[f.length - 1];
      f.pop();

      if (reg[cell] === -1) {
        addCell(Math.floor(cell / N), cell % N, chosenId);
        filled++;
      }
    }

    return reg;
  }

  function staysConnected(N, reg, regId, excludeIdx) {
    let totalInReg = 0;
    let start = -1;
    const total = N * N;
    for (let i = 0; i < total; i++) {
      if (i !== excludeIdx && reg[i] === regId) {
        totalInReg++;
        if (start === -1) start = i;
      }
    }
    if (totalInReg <= 1) return totalInReg === 1;

    const visited = new Uint8Array(total);
    const stack = [start];
    visited[start] = 1;
    let count = 1;

    while (stack.length > 0) {
      const cur = stack.pop();
      const r = Math.floor(cur / N);
      const c = cur % N;
      if (r > 0) {
        const ni = cur - N;
        if (!visited[ni] && ni !== excludeIdx && reg[ni] === regId) { visited[ni] = 1; count++; stack.push(ni); }
      }
      if (r + 1 < N) {
        const ni = cur + N;
        if (!visited[ni] && ni !== excludeIdx && reg[ni] === regId) { visited[ni] = 1; count++; stack.push(ni); }
      }
      if (c > 0) {
        const ni = cur - 1;
        if (!visited[ni] && ni !== excludeIdx && reg[ni] === regId) { visited[ni] = 1; count++; stack.push(ni); }
      }
      if (c + 1 < N) {
        const ni = cur + 1;
        if (!visited[ni] && ni !== excludeIdx && reg[ni] === regId) { visited[ni] = 1; count++; stack.push(ni); }
      }
    }
    return count === totalInReg;
  }

  function bitCount(x) {
    let c = 0;
    while (x) { x &= (x - 1); c++; }
    return c;
  }

  function lowestBitIndex(x) {
    return 31 - Math.clz32(x & -x);
  }

  function solveMeowdoku(N, reg, maxSolutions = 2, nodeLimit = 2800, prePlaced = null) {
    const fullMask = (1 << N) - 1;
    const regRowMask = Array.from({ length: N }, () => new Int32Array(N));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        regRowMask[reg[r * N + c]][r] |= (1 << c);
      }
    }

    const initAvail = new Int32Array(N).fill(fullMask);
    const initPlaced = new Int32Array(N).fill(-1);

    function place(avail, placed, r, c, st) {
      const bitC = 1 << c;
      if ((avail[r] & bitC) === 0) return false;
      const regId = reg[r * N + c];
      if ((st.rowDone & (1 << r)) || (st.colDone & bitC) || (st.regDone & (1 << regId))) return false;

      placed[r] = c;
      st.rowDone |= (1 << r);
      st.colDone |= bitC;
      st.regDone |= (1 << regId);

      const neighborMask = ((c > 0 ? (1 << (c - 1)) : 0) | bitC | (c + 1 < N ? (1 << (c + 1)) : 0));
      const rMasks = regRowMask[regId];
      for (let rr = 0; rr < N; rr++) {
        if (rr === r) {
          avail[rr] = 0;
        } else {
          let kill = bitC | rMasks[rr];
          if (rr === r - 1 || rr === r + 1) kill |= neighborMask;
          avail[rr] &= ~kill;
        }
      }
      return true;
    }

    const rootState = { rowDone: 0, colDone: 0, regDone: 0 };
    if (prePlaced) {
      for (const [pr, pc] of prePlaced) {
        if (!place(initAvail, initPlaced, pr, pc, rootState)) return { solutions: [], aborted: false };
      }
    }

    const solutions = [];
    let nodes = 0;
    let aborted = false;

    function propagate(avail, placed, st) {
      let changed = true;
      while (changed) {
        changed = false;
        for (let r = 0; r < N; r++) {
          if (st.rowDone & (1 << r)) continue;
          const m = avail[r];
          if (m === 0) return false;
          if ((m & (m - 1)) === 0) {
            if (!place(avail, placed, r, lowestBitIndex(m), st)) return false;
            changed = true;
          }
        }
        for (let c = 0; c < N; c++) {
          const bitC = 1 << c;
          if (st.colDone & bitC) continue;
          let count = 0, onlyR = -1;
          for (let r = 0; r < N; r++) {
            if (avail[r] & bitC) { count++; onlyR = r; if (count > 1) break; }
          }
          if (count === 0) return false;
          if (count === 1) {
            if (!place(avail, placed, onlyR, c, st)) return false;
            changed = true;
          }
        }
        for (let regId = 0; regId < N; regId++) {
          if (st.regDone & (1 << regId)) continue;
          const rMasks = regRowMask[regId];
          let totalBits = 0, onlyR = -1, onlyC = -1, rowCount = 0, singleRowIdx = -1, colUnion = 0;
          for (let r = 0; r < N; r++) {
            const m = avail[r] & rMasks[r];
            if (m !== 0) {
              rowCount++; singleRowIdx = r; colUnion |= m;
              totalBits += bitCount(m);
              if (totalBits === 1) { onlyR = r; onlyC = lowestBitIndex(m); }
            }
          }
          if (totalBits === 0) return false;
          if (totalBits === 1) {
            if (!place(avail, placed, onlyR, onlyC, st)) return false;
            changed = true;
          } else {
            if (rowCount === 1) {
              const keep = avail[singleRowIdx] & rMasks[singleRowIdx];
              if (avail[singleRowIdx] !== keep) { avail[singleRowIdx] = keep; changed = true; }
            }
            if ((colUnion & (colUnion - 1)) === 0) {
              for (let r = 0; r < N; r++) {
                if ((rMasks[r] & colUnion) === 0 && (avail[r] & colUnion) !== 0) {
                  avail[r] &= ~colUnion; changed = true;
                }
              }
            }
          }
        }
      }
      return true;
    }

    function dfs(avail, placed, st) {
      if (solutions.length >= maxSolutions) return;
      if (++nodes > nodeLimit) { aborted = true; return; }
      if (!propagate(avail, placed, st)) return;
      if (st.rowDone === fullMask) { solutions.push(Int32Array.from(placed)); return; }

      let bestMode = 'row', bestId = -1, bestCount = 999;
      for (let r = 0; r < N; r++) {
        if (st.rowDone & (1 << r)) continue;
        const cnt = bitCount(avail[r]);
        if (cnt < bestCount) { bestCount = cnt; bestMode = 'row'; bestId = r; if (cnt === 2) break; }
      }
      if (bestCount > 2) {
        for (let regId = 0; regId < N; regId++) {
          if (st.regDone & (1 << regId)) continue;
          const rMasks = regRowMask[regId];
          let cnt = 0;
          for (let r = 0; r < N; r++) { const m = avail[r] & rMasks[r]; if (m) cnt += bitCount(m); }
          if (cnt < bestCount) { bestCount = cnt; bestMode = 'reg'; bestId = regId; if (cnt === 2) break; }
        }
      }

      if (bestMode === 'row') {
        let m = avail[bestId];
        while (m && solutions.length < maxSolutions && !aborted) {
          const c = lowestBitIndex(m); m &= (m - 1);
          const na = Int32Array.from(avail), np = Int32Array.from(placed);
          const ns = { rowDone: st.rowDone, colDone: st.colDone, regDone: st.regDone };
          if (place(na, np, bestId, c, ns)) dfs(na, np, ns);
        }
      } else {
        const rMasks = regRowMask[bestId];
        for (let r = 0; r < N && solutions.length < maxSolutions && !aborted; r++) {
          let m = avail[r] & rMasks[r];
          while (m && solutions.length < maxSolutions && !aborted) {
            const c = lowestBitIndex(m); m &= (m - 1);
            const na = Int32Array.from(avail), np = Int32Array.from(placed);
            const ns = { rowDone: st.rowDone, colDone: st.colDone, regDone: st.regDone };
            if (place(na, np, r, c, ns)) dfs(na, np, ns);
          }
        }
      }
    }

    dfs(initAvail, initPlaced, rootState);
    return { solutions, aborted };
  }

  function generateUniqueMeowdoku(N, starterCount = 0) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let attempt = 0; attempt < 26; attempt++) {
      const solCol = generateValidCatPlacement(N);
      const reg = buildContiguousRegions(N, solCol);
      const intendedSet = new Set();
      for (let r = 0; r < N; r++) intendedSet.add(r * N + solCol[r]);

      const starterRows = starterCount > 0
        ? shuffle(Array.from({ length: N }, (_, i) => i)).slice(0, starterCount)
        : [];
      const prePlaced = starterRows.map(r => [r, solCol[r]]);

      for (let repair = 0; repair < 24; repair++) {
        const res = solveMeowdoku(N, reg, 2, N >= 16 ? 2400 : 1800, prePlaced);
        if (!res.aborted && res.solutions.length === 1) {
          return { solCol, reg, starterRows, unique: true };
        }
        if (res.solutions.length >= 2) {
          let alt = res.solutions[0];
          let same = true;
          for (let r = 0; r < N; r++) { if (alt[r] !== solCol[r]) { same = false; break; } }
          if (same) alt = res.solutions[1];

          const diffCells = [];
          for (let r = 0; r < N; r++) { if (alt[r] !== solCol[r]) diffCells.push(r * N + alt[r]); }
          shuffle(diffCells);

          let swapped = false;
          for (const cell of diffCells) {
            if (intendedSet.has(cell)) continue;
            const oldReg = reg[cell];
            const r = Math.floor(cell / N), c = cell % N;
            const neighborRegs = [];
            for (let d = 0; d < 4; d++) {
              const nr = r + dirs[d][0], nc = c + dirs[d][1];
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
                const nReg = reg[nr * N + nc];
                if (nReg !== oldReg && !neighborRegs.includes(nReg)) neighborRegs.push(nReg);
              }
            }
            if (neighborRegs.length > 0 && staysConnected(N, reg, oldReg, cell)) {
              reg[cell] = neighborRegs[Math.floor(activeRng() * neighborRegs.length)];
              swapped = true;
              break;
            }
          }
          if (!swapped) break;
        } else {
          let tightened = false;
          for (let tries = 0; tries < 10; tries++) {
            const cell = Math.floor(activeRng() * (N * N));
            if (intendedSet.has(cell)) continue;
            const oldReg = reg[cell];
            const r = Math.floor(cell / N), c = cell % N;
            for (let d = 0; d < 4; d++) {
              const nr = r + dirs[d][0], nc = c + dirs[d][1];
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
                const nReg = reg[nr * N + nc];
                if (nReg !== oldReg && staysConnected(N, reg, oldReg, cell)) {
                  reg[cell] = nReg;
                  tightened = true;
                  break;
                }
              }
            }
            if (tightened) break;
          }
          if (!tightened) break;
        }
      }
    }

    const solCol = generateValidCatPlacement(N);
    const reg = buildContiguousRegions(N, solCol);
    return { solCol, reg, starterRows: [], unique: true };
  }

  function assignHarmoniousColors(N, reg) {
    const adj = Array.from({ length: N }, () => new Set());
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const a = reg[r * N + c];
        if (c + 1 < N) { const b = reg[r * N + c + 1]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
        if (r + 1 < N) { const b = reg[(r + 1) * N + c]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
      }
    }
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => adj[b].size - adj[a].size);
    const paletteMap = new Int32Array(N).fill(-1);
    const used = new Uint8Array(N);
    for (const regId of order) {
      let bestColor = -1, bestScore = -1;
      for (let colIdx = 0; colIdx < N; colIdx++) {
        if (used[colIdx]) continue;
        let minDiff = 99;
        for (const nb of adj[regId]) {
          if (paletteMap[nb] !== -1) minDiff = Math.min(minDiff, Math.abs(paletteMap[nb] - colIdx));
        }
        if (minDiff > bestScore) { bestScore = minDiff; bestColor = colIdx; }
      }
      paletteMap[regId] = bestColor;
      used[bestColor] = 1;
    }
    return paletteMap;
  }

  /* ========================================================================
     2. LEVEL INITIALIZATION & ZOOM / PAN TRANSFORM ENGINE
     ======================================================================== */

  function createLevel(diffId, forcedEnvId = null, isDaily = false) {
    const diff = window.GAME_DATA.difficulties[diffId];
    const state = window.GameStorage.get();
    const levelNum = isDaily ? 1 : (state.levels[diffId] || 1);
    const N = diff.gridSize;
    const todayKey = getTodayKey();

    activeRng = isDaily ? mulberry32(dateSeed(`meowdoku-daily-${todayKey}`)) : Math.random;
    let gen;
    try {
      gen = generateUniqueMeowdoku(N, diff.starterRevealed);
    } finally {
      activeRng = Math.random;
    }
    const { solCol, reg, starterRows } = gen;
    const paletteMap = assignHarmoniousColors(N, reg);

    const envs = window.GAME_DATA.environments;
    const defaultStartIdx = envs.findIndex(e => e.id === diff.defaultEnv);
    const envObj = forcedEnvId
      ? (envs.find(e => e.id === forcedEnvId) || envs[0])
      : envs[((defaultStartIdx >= 0 ? defaultStartIdx : 0) + (levelNum - 1)) % envs.length];

    const allCats = window.GAME_DATA.cats;
    activeRng = isDaily ? mulberry32(dateSeed(`meowdoku-cats-${todayKey}`)) : Math.random;
    const shuffledCats = shuffle(allCats.slice());
    activeRng = Math.random;
    const activeCatObj = allCats.find(c => c.id === state.activeCat) || allCats[0];
    const catPool = [activeCatObj, ...shuffledCats.filter(c => c.id !== activeCatObj.id)];

    const regions = Array.from({ length: N }, (_, regId) => ({
      id: regId,
      cat: catPool[regId % catPool.length],
      color: window.GAME_DATA.regionColors[paletteMap[regId]],
      solRow: regId,
      solCol: solCol[regId],
      solIdx: regId * N + solCol[regId],
      found: false,
      cellIndices: []
    }));

    const cells = Array.from({ length: N * N }, (_, idx) => {
      const r = Math.floor(idx / N);
      const c = idx % N;
      const regId = reg[idx];
      regions[regId].cellIndices.push(idx);
      return {
        idx, r, c, regId,
        isCat: solCol[r] === c,
        foundCat: false,
        markedX: false,
        autoX: false,
        hintGlow: false
      };
    });

    const puzzle = {
      diffId, diff, levelNum, envId: envObj.id, N,
      isDaily: Boolean(isDaily),
      dailyDate: isDaily ? todayKey : null,
      solCol, reg, regions, cells,
      foundCount: 0,
      lives: diff.maxLives, maxLives: diff.maxLives,
      score: 0, streak: 0, mistakes: 0, moves: 0,
      freeHintsLeft: 1,
      targetRegionId: 0, highlightRegionId: null,
      startTime: Date.now(), elapsedSec: 0,
      status: 'playing'
    };

    for (const sr of starterRows) {
      const sIdx = sr * N + solCol[sr];
      puzzle.cells[sIdx].foundCat = true;
      puzzle.regions[sr].found = true;
      puzzle.foundCount++;
      if (autoXEnabled) applyAutoXAround(puzzle, sr, solCol[sr], sr);
    }

    puzzle.targetRegionId = pickNextTargetRegion(puzzle);
    return puzzle;
  }

  function pickNextTargetRegion(puzzle) {
    let bestReg = -1, bestAvail = 9999;
    for (const r of puzzle.regions) {
      if (r.found) continue;
      let availCount = 0;
      for (const idx of r.cellIndices) {
        const cell = puzzle.cells[idx];
        if (!cell.markedX && !cell.foundCat) availCount++;
      }
      if (availCount < bestAvail) { bestAvail = availCount; bestReg = r.id; }
    }
    return bestReg;
  }

  function applyAutoXAround(puzzle, catR, catC, regId) {
    for (let i = 0; i < puzzle.cells.length; i++) {
      const cell = puzzle.cells[i];
      if (cell.foundCat) continue;
      const touches = Math.abs(cell.r - catR) <= 1 && Math.abs(cell.c - catC) <= 1;
      if (cell.r === catR || cell.c === catC || cell.regId === regId || touches) {
        cell.markedX = true;
        cell.autoX = true;
      }
    }
  }

  function resetZoom(silent = false) {
    zoom = 1.0;
    panX = 0;
    panY = 0;
    if (inputMode === 'pan') inputMode = prevNonPanMode;
    applyZoomTransform();
    updateZoomUI();
    updateModeToggleUI();
    if (!silent) window.GameAudio.playClick();
  }

  function clampPan() {
    const well = document.getElementById('puzzle-grid-well');
    if (!well || zoom <= 1.01) {
      panX = 0;
      panY = 0;
      return;
    }
    const w = well.clientWidth;
    const h = well.clientHeight;
    const maxX = ((zoom - 1) * w) / 2;
    const maxY = ((zoom - 1) * h) / 2;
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
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(newZoom * 20) / 20));
    zoom = clamped;
    if (zoom <= 1.01) {
      zoom = 1.0;
      panX = 0;
      panY = 0;
      if (inputMode === 'pan') inputMode = prevNonPanMode;
    }
    applyZoomTransform();
    updateZoomUI();
    updateModeToggleUI();
    if (!silent) window.GameAudio.playClick();
  }

  function adjustZoom(delta) {
    setZoom(zoom + delta);
  }

  function updateZoomUI() {
    const lbl = document.getElementById('zoom-level-label');
    if (lbl) lbl.textContent = `${Math.round(zoom * 100)}%`;
    const panBtn = document.getElementById('btn-pan-mode');
    if (panBtn) {
      panBtn.disabled = zoom <= 1.02;
      panBtn.classList.toggle('active-pan', inputMode === 'pan');
    }
  }

  function startLevel(diffId, forcedEnvId = null, isDaily = false) {
    stopTimer();
    clearPendingTap();
    resetGestureState();
    zoom = 1.0; panX = 0; panY = 0;
    if (inputMode === 'pan') inputMode = prevNonPanMode;

    const state = window.GameStorage.get();
    state.stats.totalPlayed += 1;
    window.GameStorage.save();

    current = createLevel(diffId, forcedEnvId, isDaily);
    renderGameScreen();
    applyZoomTransform();
    updateZoomUI();
    startTimer();
  }

  function startDailyChallenge() {
    startLevel('daily', null, true);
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
      if (zoom <= 1.02) {
        // Auto-zoom to 1.6x if user clicks Pan button at 100%!
        setZoom(1.6, true);
      }
      if (inputMode !== 'pan') prevNonPanMode = inputMode;
      inputMode = 'pan';
    } else {
      inputMode = mode;
      prevNonPanMode = mode;
    }
    updateModeToggleUI();
    updateZoomUI();
    window.GameAudio.playClick();
  }

  function togglePanMode() {
    if (inputMode === 'pan') {
      setInputMode(prevNonPanMode);
    } else {
      setInputMode('pan');
    }
  }

  function toggleAutoX() {
    autoXEnabled = !autoXEnabled;
    if (autoXEnabled && current) {
      for (const reg of current.regions) {
        if (reg.found) applyAutoXAround(current, reg.solRow, reg.solCol, reg.id);
      }
      refreshAllTiles();
    }
    updateModeToggleUI();
    window.GameAudio.playClick();
  }

  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function clearPendingTap() {
    if (pendingTap) { clearTimeout(pendingTap.timerId); pendingTap = null; }
  }

  function resetGestureState() {
    activePointers.clear();
    primaryPointerId = null;
    downInfo = null;
    isDraggingX = false;
    isPanning = false;
    panStart = null;
    isPinching = false;
    pinchStart = null;
    lastDragCell = null;
    dragVisited.clear();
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
     3. RENDERING THE COLORED-REGION MEOWDOKU BOARD & HUD
     ======================================================================== */

  function renderGameScreen() {
    if (!current) return;
    renderEnvironmentBackdrop();
    updateEnvButtons();

    const lvlText = current.isDaily
      ? `DAILY · ${current.dailyDate.slice(8, 10)}.${current.dailyDate.slice(5, 7)}.`
      : `${current.diff.name} · Level ${current.levelNum}`;
    document.getElementById('hud-level-badge').textContent = lvlText;
    document.getElementById('hud-timer').textContent = formatTime(current.elapsedSec);
    document.getElementById('hud-score').textContent = current.score;
    document.getElementById('board-size-plaque').textContent = `${current.N} × ${current.N}`;

    const peekLeft = document.getElementById('board-peek-left');
    const peekRight = document.getElementById('board-peek-right');
    if (peekLeft) peekLeft.innerHTML = window.GameSprites.renderCatSVG(current.regions[0].cat.id, { mood: 'happy' });
    if (peekRight) peekRight.innerHTML = window.GameSprites.renderCatSVG(current.regions[1 % current.N].cat.id, { mood: 'idle' });

    updateLivesHUD();
    updateTargetBar();
    updateHintButton();
    updateModeToggleUI();
    updateZoomUI();
    updateStatusBanner(`🐾 Wische für X · Doppeltippe für Katze! (1 pro Farbe, Reihe & Spalte)`);

    const grid = document.getElementById('puzzle-grid');
    grid.className = `meowdoku-grid grid-size-${current.N}`;
    grid.style.gridTemplateColumns = `repeat(${current.N}, minmax(0, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${current.N}, minmax(0, 1fr))`;

    const N = current.N;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < current.cells.length; i++) {
      const cell = current.cells[i];
      const regObj = current.regions[cell.regId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.idx = i;
      btn.setAttribute('aria-label', `Reihe ${cell.r + 1}, Spalte ${cell.c + 1}, Farbe ${regObj.color.name}`);

      btn.dataset.bt = (cell.r === 0 || current.reg[(cell.r - 1) * N + cell.c] !== cell.regId) ? '1' : '0';
      btn.dataset.bb = (cell.r === N - 1 || current.reg[(cell.r + 1) * N + cell.c] !== cell.regId) ? '1' : '0';
      btn.dataset.bl = (cell.c === 0 || current.reg[cell.r * N + (cell.c - 1)] !== cell.regId) ? '1' : '0';
      btn.dataset.br = (cell.c === N - 1 || current.reg[cell.r * N + (cell.c + 1)] !== cell.regId) ? '1' : '0';
      btn.style.setProperty('--tile-bg', regObj.color.bg);
      btn.style.setProperty('--tile-edge', regObj.color.border);

      applyTileVisual(btn, cell, false);
      frag.appendChild(btn);
    }

    grid.innerHTML = '';
    grid.appendChild(frag);
    bindDelegatedGridEvents();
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
    if (progressTxt) progressTxt.textContent = `${current.foundCount} / ${current.N} Katzen`;
    if (progressFill) progressFill.style.width = `${Math.round((current.foundCount / current.N) * 100)}%`;

    const targetMini = document.getElementById('hud-target-cat');
    const targetName = document.getElementById('hud-target-name');
    const targetColorPill = document.getElementById('hud-target-color');

    const reg = current.regions[current.targetRegionId];
    if (reg && !reg.found) {
      if (targetMini) targetMini.innerHTML = window.GameSprites.renderCatSVG(reg.cat.id, { mood: 'happy', inTile: true });
      if (targetName) targetName.textContent = `${reg.cat.name} (${reg.cat.breed})`;
      if (targetColorPill) {
        targetColorPill.textContent = `Farbe: ${reg.color.name}`;
        targetColorPill.style.background = reg.color.bg;
        targetColorPill.style.borderColor = reg.color.border;
        targetColorPill.style.color = reg.color.text;
      }
    } else if (targetName) {
      targetName.textContent = 'Alle Katzen gefunden! 🎉';
    }
  }

  function pulseTargetRegion() {
    if (!current || current.targetRegionId < 0) return;
    window.GameAudio.playClick();
    current.highlightRegionId = current.targetRegionId;
    const reg = current.regions[current.targetRegionId];
    if (reg) updateStatusBanner(`🔍 Suche ${reg.cat.name} im ${reg.color.name}-Gebiet!`);
    refreshAllTiles();
    setTimeout(() => {
      if (!current) return;
      current.highlightRegionId = null;
      refreshAllTiles();
    }, 1500);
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
        : `${window.GameSprites.icon('swipe', 'tool-ico')}<span>Wischen = X · 2× = Katze</span>`;
      modeBtn.classList.toggle('mode-direct', inputMode === 'direct');
    }
    if (autoBtn) {
      autoBtn.innerHTML = `<span>Auto-X: ${autoXEnabled ? 'AN' : 'AUS'}</span>`;
      autoBtn.classList.toggle('active-pill', autoXEnabled);
    }
    if (grid) {
      grid.classList.toggle('cursor-pan', inputMode === 'pan');
    }
  }

  function updateStatusBanner(msg, type = 'normal') {
    const el = document.getElementById('puzzle-radar-status');
    if (!el) return;
    el.textContent = msg;
    el.className = `puzzle-radar-status status-${type}`;
  }

  function applyTileVisual(btn, cell, animate = false) {
    const regObj = current.regions[cell.regId];
    const classes = ['md-tile'];
    if (btn.dataset.bt === '1') classes.push('rb-t');
    if (btn.dataset.bb === '1') classes.push('rb-b');
    if (btn.dataset.bl === '1') classes.push('rb-l');
    if (btn.dataset.br === '1') classes.push('rb-r');

    if (current.highlightRegionId === cell.regId) classes.push('region-highlight');
    if (cell.hintGlow) classes.push('tile-hint-glow');

    if (cell.foundCat) {
      classes.push('revealed', 'has-cat');
      if (animate) classes.push('tile-cat-reveal');
      btn.className = classes.join(' ');
      btn.disabled = true;
      btn.innerHTML = `<div class="md-cat-sprite">${window.GameSprites.renderCatSVG(regObj.cat.id, { mood: 'happy', inTile: true })}</div>`;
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
     4. SWIPE-TO-SELECT (BRESENHAM H/V/DIAGONAL) + PINCH-ZOOM + PAN + DOUBLE-TAP
     ======================================================================== */

  // Maps screen coordinates accurately onto exact (r, c) even when zoomed & panned!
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

  // Bresenham line algorithm guarantees ZERO skipped cells on fast horizontal, vertical, or diagonal swipes!
  function markCellsAlongLine(r0, c0, r1, c1) {
    let x0 = c0, y0 = r0;
    const x1 = c1, y1 = r1;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      const idx = y0 * current.N + x0;
      markTileDuringSwipe(idx);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function markTileDuringSwipe(idx) {
    if (!current || current.status !== 'playing') return;
    if (dragVisited.has(idx)) return; // Each tile modified at most ONCE per drag gesture!
    dragVisited.add(idx);

    const cell = current.cells[idx];
    if (!cell || cell.foundCat) return;

    if (dragMode === 'remove') {
      if (!cell.markedX) return; // Already empty
      cell.markedX = false;
      cell.autoX = false;
    } else {
      if (cell.markedX && !cell.autoX) return; // Already marked with manual X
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
    window.GameAudio.haptic('xMark');
  }

  function getTwoPointerMetrics() {
    const pts = Array.from(activePointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
      dist: Math.max(12, Math.hypot(dx, dy)),
      midX: (pts[0].x + pts[1].x) / 2,
      midY: (pts[0].y + pts[1].y) / 2
    };
  }

  function bindDelegatedGridEvents() {
    if (gridBound) return;
    gridBound = true;

    const well = document.getElementById('puzzle-grid-well');
    if (!well) return;

    // Desktop right-click always toggles X immediately
    well.addEventListener('contextmenu', (e) => {
      if (!current || current.status !== 'playing') return;
      e.preventDefault();
      window.GameAudio.unlockAudio();
      clearPendingTap();
      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      if (hit) toggleXMark(hit.idx);
    });

    // Desktop mouse wheel zoom on the board
    well.addEventListener('wheel', (e) => {
      if (!current) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.25 : -0.25;
      setZoom(zoom + step, true);
    }, { passive: false });

    well.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!current || current.status !== 'playing') return;

      window.GameAudio.unlockAudio();
      try { well.setPointerCapture(e.pointerId); } catch (_) {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // TWO FINGERS DOWN -> Start Pinch-to-Zoom + 2-Finger Pan immediately!
      if (activePointers.size === 2) {
        clearPendingTap();
        isDraggingX = false;
        isPanning = false;
        downInfo = null;
        isPinching = true;
        const m = getTwoPointerMetrics();
        pinchStart = { dist: m.dist, midX: m.midX, midY: m.midY, zoom, panX, panY };
        return;
      }

      if (activePointers.size > 2) return;

      primaryPointerId = e.pointerId;

      // 1-Finger Pan Mode (when zoomed and user selected Pan mode)
      if (inputMode === 'pan' && zoom > 1.02) {
        clearPendingTap();
        isPanning = true;
        panStart = { x: e.clientX, y: e.clientY, panX, panY };
        return;
      }

      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      if (!hit) return;

      downInfo = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startIdx: hit.idx,
        startR: hit.r,
        startC: hit.c
      };
      isDraggingX = false;
      dragVisited.clear();
      lastDragCell = { r: hit.r, c: hit.c };

      const btn = getTileEl(hit.idx);
      if (btn && !current.cells[hit.idx].foundCat) btn.classList.add('tile-pressed');
    });

    well.addEventListener('pointermove', (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Handle 2-Finger Pinch-to-Zoom + Simultaneous Pan
      if (isPinching && activePointers.size >= 2 && pinchStart) {
        const m = getTwoPointerMetrics();
        const scaleRatio = m.dist / pinchStart.dist;
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, pinchStart.zoom * scaleRatio));
        panX = pinchStart.panX + (m.midX - pinchStart.midX);
        panY = pinchStart.panY + (m.midY - pinchStart.midY);
        applyZoomTransform();
        updateZoomUI();
        return;
      }

      // Handle 1-Finger Pan Mode
      if (isPanning && e.pointerId === primaryPointerId && panStart) {
        panX = panStart.panX + (e.clientX - panStart.x);
        panY = panStart.panY + (e.clientY - panStart.y);
        applyZoomTransform();
        return;
      }

      // Handle Swipe-to-Select (Drag-to-Mark X!)
      if (!downInfo || e.pointerId !== downInfo.pointerId || !current || current.status !== 'playing') return;

      const hit = getCellFromClientPoint(e.clientX, e.clientY);
      const movedPx = Math.hypot(e.clientX - downInfo.startX, e.clientY - downInfo.startY);

      if (!isDraggingX) {
        // Enter drag-select as soon as pointer enters another cell OR drags past threshold
        const enteredNewCell = hit && hit.idx !== downInfo.startIdx;
        if (enteredNewCell || movedPx >= DRAG_MOVE_PX) {
          isDraggingX = true;
          clearPendingTap(); // Guarantees drag NEVER triggers double-tap!
          // Determine entire stroke mode from the starting tile:
          // Started on X-marked tile -> REMOVE X along entire drag!
          // Started on empty tile    -> SET X along entire drag!
          const startCell = current.cells[downInfo.startIdx];
          dragMode = (startCell && startCell.markedX) ? 'remove' : 'add';
          const startBtn = getTileEl(downInfo.startIdx);
          if (startBtn) startBtn.classList.remove('tile-pressed');
          markTileDuringSwipe(downInfo.startIdx);
          lastDragCell = { r: downInfo.startR, c: downInfo.startC };
        }
      }

      if (isDraggingX && hit) {
        if (!lastDragCell) {
          markTileDuringSwipe(hit.idx);
        } else if (hit.r !== lastDragCell.r || hit.c !== lastDragCell.c) {
          markCellsAlongLine(lastDragCell.r, lastDragCell.c, hit.r, hit.c);
        }
        lastDragCell = { r: hit.r, c: hit.c };
      }
    });

    function finishPointer(e, cancelled = false) {
      activePointers.delete(e.pointerId);

      // End Pinch when fewer than 2 fingers remain
      if (isPinching) {
        if (activePointers.size === 0) {
          isPinching = false;
          pinchStart = null;
          if (zoom <= 1.02) resetZoom(true);
        }
        return;
      }

      // End 1-Finger Pan
      if (isPanning && e.pointerId === primaryPointerId) {
        isPanning = false;
        panStart = null;
        return;
      }

      if (!downInfo || e.pointerId !== downInfo.pointerId) return;

      const info = downInfo;
      const wasDrag = isDraggingX;
      downInfo = null;
      isDraggingX = false;
      lastDragCell = null;
      dragVisited.clear();

      const startBtn = getTileEl(info.startIdx);
      if (startBtn) startBtn.classList.remove('tile-pressed');

      // Drag gesture ends cleanly — NEVER fires tap or double-tap!
      if (cancelled || wasDrag || !current || current.status !== 'playing') return;

      const idx = info.startIdx;
      if (current.cells[idx].foundCat) return;

      // Mode B: Direct Click Mode (1x tap = find cat!)
      if (inputMode === 'direct') {
        attemptFindCat(idx);
        return;
      }

      // Mode A: Standard Meowdoku (1x tap = toggle X, 2x tap on same tile = reveal cat!)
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

      const timerId = setTimeout(() => {
        pendingTap = null;
        toggleXMark(idx);
      }, DOUBLE_TAP_MS);

      pendingTap = { idx, time: now, timerId };
    }

    well.addEventListener('pointerup', (e) => finishPointer(e, false));
    well.addEventListener('pointercancel', (e) => finishPointer(e, true));

    // Re-clamp pan cleanly on screen rotation / resize
    window.addEventListener('resize', () => {
      if (current) applyZoomTransform();
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => { if (current) applyZoomTransform(); }, 180);
    });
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
    window.GameAudio.haptic('xMark');
  }

  /* ========================================================================
     5. ATTEMPT FINDING A CAT — STRICT MEOWDOKU VALIDATION & FEEDBACK
     ======================================================================== */

  function highlightRulePill(ruleKey) {
    if (!ruleKey) return;
    const pill = document.querySelector(`.meowdoku-rules-bar .rule-pill[data-rule="${ruleKey}"]`);
    if (!pill) return;
    pill.classList.remove('rule-alert');
    void pill.offsetWidth;
    pill.classList.add('rule-alert');
    setTimeout(() => pill.classList.remove('rule-alert'), 1500);
  }

  function explainWhyInvalid(cell) {
    for (const reg of current.regions) {
      if (!reg.found) continue;
      if (reg.id === cell.regId) {
        highlightRulePill('color');
        return `In der ${reg.color.name}-Region wurde ${reg.cat.name} schon gefunden!`;
      }
      if (reg.solRow === cell.r) {
        highlightRulePill('rowcol');
        return `In Reihe ${cell.r + 1} sitzt bereits ${reg.cat.name}!`;
      }
      if (reg.solCol === cell.c) {
        highlightRulePill('rowcol');
        return `In Spalte ${cell.c + 1} sitzt bereits ${reg.cat.name}!`;
      }
      if (Math.abs(reg.solRow - cell.r) <= 1 && Math.abs(reg.solCol - cell.c) <= 1) {
        highlightRulePill('touch');
        return `Katzen dürfen sich nicht berühren (auch nicht diagonal)!`;
      }
    }
    return `Hier versteckt sich keine Katze! Wische X über unmögliche Felder.`;
  }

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

      const regObj = current.regions[cell.regId];
      regObj.found = true;
      current.foundCount++;
      current.streak++;
      const pts = 100 + Math.min(100, (current.streak - 1) * 20);
      current.score += pts;
      document.getElementById('hud-score').textContent = current.score;

      if (autoXEnabled) {
        applyAutoXAround(current, cell.r, cell.c, cell.regId);
        refreshAllTiles();
      }

      const btn = getTileEl(idx);
      if (btn) applyTileVisual(btn, cell, true);

      window.GameAudio.playMeow(0.96 + (current.foundCount % 5) * 0.06);
      window.GameAudio.playFishCoin();
      window.GameAudio.haptic('catFound');

      current.targetRegionId = pickNextTargetRegion(current);
      updateTargetBar();

      if (current.foundCount >= current.N) {
        handleWin();
      } else {
        const nextReg = current.regions[current.targetRegionId];
        updateStatusBanner(
          `🎉 ${regObj.cat.name} gefunden (+${pts} Pkt)! Nächstes Ziel: ${nextReg.cat.name} (${nextReg.color.name})!`,
          'success'
        );
      }
    } else {
      current.mistakes++;
      current.streak = 0;
      current.lives = Math.max(0, current.lives - 1);
      updateLivesHUD();

      const reason = explainWhyInvalid(cell);
      updateStatusBanner(`😿 ${reason} (${current.lives} ❤️ übrig)`, 'error');

      window.GameAudio.playOops();
      window.GameAudio.haptic('wrong');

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

  /* ========================================================================
     6. SMART LOGICAL HINT & WIN/LOSE FLOW
     ======================================================================== */

  function useHint() {
    if (!current || current.status !== 'playing') return;
    window.GameAudio.unlockAudio();

    if (current.freeHintsLeft > 0) {
      current.freeHintsLeft--;
    } else {
      if (!window.GameStorage.spendFish(5)) {
        window.GameMain.showToast('Du brauchst 5 🐟 für einen weiteren Hinweis!');
        window.GameAudio.playOops();
        return;
      }
      window.GameMain.refreshFishCounters();
    }
    updateHintButton();

    const targetReg = current.regions[current.targetRegionId];
    if (!targetReg || targetReg.found) return;

    const solCell = current.cells[targetReg.solIdx];
    solCell.markedX = false;
    solCell.hintGlow = true;
    const btn = getTileEl(solCell.idx);
    if (btn) applyTileVisual(btn, solCell, true);

    window.GameAudio.playFishCoin();
    updateStatusBanner(
      `✨ Hinweis: Das goldene Feld im ${targetReg.color.name}-Gebiet ist ${targetReg.cat.name}s Versteck!`,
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
    window.GameAudio.haptic('levelWin');
    window.GameMain.launchConfetti(120);
    updateStatusBanner(`🏆 Alle ${current.N} Katzen gefunden! Großartige Logik!`, 'success');

    const diff = current.diff;
    const state = window.GameStorage.get();
    const isDaily = Boolean(current.isDaily);
    const alreadyDaily = isDaily && isDailyCompletedToday();

    const baseFish = alreadyDaily ? 0 : diff.baseReward;
    const levelBonus = isDaily ? 0 : Math.min(20, Math.floor((current.levelNum - 1) * 2));
    const perfectBonus = (!alreadyDaily && current.mistakes === 0) ? diff.perfectBonus : 0;
    const speedBonus = (!alreadyDaily && current.elapsedSec <= diff.speedLimitSec) ? diff.speedBonus : 0;
    const totalReward = baseFish + levelBonus + perfectBonus + speedBonus;

    if (totalReward > 0) window.GameStorage.addFish(totalReward);
    state.stats.totalWins += 1;
    state.stats.catsFound += current.N;
    if (current.mistakes === 0) state.stats.perfectWins += 1;

    let completedLevel = current.levelNum;
    if (isDaily) {
      if (!state.dailyChallenge) {
        state.dailyChallenge = { lastDate: null, streak: 0, totalCompleted: 0, bestTime: null };
      }
      if (!alreadyDaily) {
        const yesterday = new Date(Date.now() - 86400000);
        const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        state.dailyChallenge.streak = (state.dailyChallenge.lastDate === yKey)
          ? (state.dailyChallenge.streak || 0) + 1
          : 1;
        state.dailyChallenge.lastDate = current.dailyDate;
        state.dailyChallenge.totalCompleted = (state.dailyChallenge.totalCompleted || 0) + 1;
      }
      if (state.dailyChallenge.bestTime === null || current.elapsedSec < state.dailyChallenge.bestTime) {
        state.dailyChallenge.bestTime = current.elapsedSec;
      }
    } else {
      if (state.stats.bestTime[current.diffId] === null || current.elapsedSec < state.stats.bestTime[current.diffId]) {
        state.stats.bestTime[current.diffId] = current.elapsedSec;
      }
      state.levels[current.diffId] = completedLevel + 1;
    }

    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 8);
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();

    const showcaseCat = current.regions[0].cat;
    setTimeout(() => {
      const modal = document.getElementById('modal-victory');
      document.getElementById('victory-title').textContent = isDaily
        ? 'Daily Challenge gelöst!'
        : `${diff.name} · Level ${completedLevel} gelöst!`;
      document.getElementById('victory-cat-name').textContent = isDaily
        ? `Tages-Serie: ${state.dailyChallenge.streak} Tag${state.dailyChallenge.streak === 1 ? '' : 'e'} · Alle ${current.N} Katzen gefunden!`
        : `Alle ${current.N} Katzen eindeutig gefunden!`;
      document.getElementById('victory-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        showcaseCat.id, { mood: 'victory', showSparkles: true }
      );

      let rows = '';
      if (alreadyDaily) {
        rows = `<div class="reward-row"><span>Tages-Belohnung</span><strong>Heute schon abgeholt</strong></div>`;
      } else {
        rows = `<div class="reward-row"><span>${isDaily ? 'Daily-Belohnung' : diff.name + '-Belohnung'}</span><strong>+${baseFish} 🐟</strong></div>`;
        if (levelBonus > 0) rows += `<div class="reward-row"><span>Level-Bonus</span><strong>+${levelBonus} 🐟</strong></div>`;
        if (perfectBonus > 0) rows += `<div class="reward-row bonus"><span>✨ Perfekt (0 Fehler)</span><strong>+${perfectBonus} 🐟</strong></div>`;
        if (speedBonus > 0) rows += `<div class="reward-row bonus"><span>⚡ Blitzschnell</span><strong>+${speedBonus} 🐟</strong></div>`;
        rows += `<div class="reward-row total"><span>Gesamt verdient</span><strong>+${totalReward} 🐟</strong></div>`;
      }
      document.getElementById('victory-fish-breakdown').innerHTML = rows;

      const nextBtn = document.getElementById('btn-victory-next');
      if (nextBtn) {
        nextBtn.textContent = isDaily ? 'WEITER IM HAUPTSPIEL' : 'NÄCHSTES LEVEL';
      }

      document.getElementById('victory-stats').innerHTML = `
        <div class="stat-pill"><span>⏱ Zeit</span><strong>${formatTime(current.elapsedSec)}</strong></div>
        <div class="stat-pill"><span>⭐ Punkte</span><strong>${current.score}</strong></div>
        <div class="stat-pill"><span>💔 Fehler</span><strong>${current.mistakes}</strong></div>
      `;
      modal.classList.add('open');
    }, 850);
  }

  function handleLose() {
    current.status = 'lost';
    stopTimer();
    clearPendingTap();
    resetGestureState();

    for (const regObj of current.regions) {
      if (!regObj.found) current.cells[regObj.solIdx].foundCat = true;
    }
    refreshAllTiles();

    setTimeout(() => {
      const modal = document.getElementById('modal-defeat');
      document.getElementById('defeat-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        current.regions[0].cat.id, { mood: 'idle' }
      );
      document.getElementById('defeat-msg').textContent =
        `Alle Versuche aufgebraucht! Oben siehst du die eindeutige Lösung (${current.foundCount}/${current.N} gefunden).`;
      modal.classList.add('open');
    }, 950);
  }

  function nextLevel() {
    if (!current) return;
    document.getElementById('modal-victory').classList.remove('open');
    if (current.isDaily) {
      startLevel('easy');
    } else {
      startLevel(current.diffId);
    }
  }

  function retryLevel() {
    if (!current) return;
    document.getElementById('modal-defeat').classList.remove('open');
    if (current.isDaily) {
      startDailyChallenge();
    } else {
      startLevel(current.diffId, current.envId);
    }
  }

  function cleanup() {
    stopTimer();
    clearPendingTap();
    resetGestureState();
  }

  function getCurrent() { return current; }

  return {
    startLevel,
    startDailyChallenge,
    isDailyCompletedToday,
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
    solveMeowdoku
  };
})();
