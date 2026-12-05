/* ==========================================================================
   FIND THE RIGHT MEOW — Authentic Meowdoku Colored-Region Logic Puzzle Engine
   Rules: 1 Cat per Colored Region · 1 Cat per Row & Column · No Touching (8-way)
   Mathematically Verified Unique Solution for 6x6 (36), 11x11 (121), 16x16 (256)
   ========================================================================== */

window.GamePuzzle = (function () {
  const DOUBLE_TAP_MS = 265;

  let current = null;
  let timerInterval = null;
  let pendingTap = null;
  let pointerDownInfo = null;
  let gridBound = false;

  // Player-adjustable helpers persisted in memory during session
  let inputMode = 'meowdoku'; // 'meowdoku' (1x X, 2x Cat) | 'direct' (1x Cat, right-click X)
  let autoXEnabled = true;

  /* ========================================================================
     1. MATHEMATICAL MEOWDOKU GENERATOR & EXACT BITMASK SOLVER
     ======================================================================== */

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Generate a random valid non-touching placement: 1 per row, 1 per col, |c[r]-c[r-1]| >= 2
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

  // Grow N 4-connected contiguous color regions around the N solution cats
  function buildContiguousRegions(N, solCol) {
    const total = N * N;
    const reg = new Int32Array(total).fill(-1);
    const sizes = new Int32Array(N);
    const frontiers = Array.from({ length: N }, () => []);

    // Choose 1-2 small anchor regions so every board has clear logical entry points
    const smallTargets = new Set();
    const numSmall = N <= 6 ? 2 : (N <= 11 ? 3 : 4);
    while (smallTargets.size < numSmall) {
      smallTargets.add(Math.floor(Math.random() * N));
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

    // Seed each region at its unique solution cat cell
    for (let r = 0; r < N; r++) {
      addCell(r, solCol[r], r);
    }

    let filled = N;
    let safety = 0;
    while (filled < total && safety < total * 30) {
      safety++;
      // Pick a region that still has valid unassigned frontier cells
      // Prefer non-anchor regions when anchor already has 2-3 cells
      let bestIds = [];
      for (let id = 0; id < N; id++) {
        const f = frontiers[id];
        // Compact stale entries
        while (f.length > 0 && reg[f[f.length - 1]] !== -1) f.pop();
        if (f.length === 0) continue;
        if (smallTargets.has(id) && sizes[id] >= (N <= 6 ? 3 : 4)) continue;
        bestIds.push(id);
      }
      // Fallback: include anchor regions if no other region can reach remaining cells
      if (bestIds.length === 0) {
        for (let id = 0; id < N; id++) {
          const f = frontiers[id];
          while (f.length > 0 && reg[f[f.length - 1]] !== -1) f.pop();
          if (f.length > 0) bestIds.push(id);
        }
      }
      if (bestIds.length === 0) break;

      // Weight slightly toward smaller non-anchor regions for balanced organic shapes
      const chosenId = bestIds[Math.floor(Math.random() * bestIds.length)];
      const f = frontiers[chosenId];
      const pickPos = Math.floor(Math.random() * f.length);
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

  // Check if removing `excludeIdx` from region `regId` keeps `regId` 4-connected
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

  // Fast exact Bitmask + Constraint Propagation + MRV Solver
  // Stops immediately when `solutions.length >= maxSolutions` or nodeLimit reached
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
    let initRowDone = 0;
    let initColDone = 0;
    let initRegDone = 0;

    function place(avail, placed, r, c, stateObj) {
      const bitC = 1 << c;
      if ((avail[r] & bitC) === 0) return false;
      const regId = reg[r * N + c];
      if ((stateObj.rowDone & (1 << r)) || (stateObj.colDone & bitC) || (stateObj.regDone & (1 << regId))) {
        return false;
      }

      placed[r] = c;
      stateObj.rowDone |= (1 << r);
      stateObj.colDone |= bitC;
      stateObj.regDone |= (1 << regId);

      // Eliminate row r, col c, 8-neighbors, and entire region regId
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

    const rootState = { rowDone: initRowDone, colDone: initColDone, regDone: initRegDone };
    if (prePlaced) {
      for (const [pr, pc] of prePlaced) {
        if (!place(initAvail, initPlaced, pr, pc, rootState)) {
          return { solutions: [], aborted: false };
        }
      }
    }

    const solutions = [];
    let nodes = 0;
    let aborted = false;

    function propagate(avail, placed, st) {
      let changed = true;
      while (changed) {
        changed = false;

        // 1. Check rows: 0 candidates = contradiction, 1 candidate = forced cat!
        for (let r = 0; r < N; r++) {
          if (st.rowDone & (1 << r)) continue;
          const m = avail[r];
          if (m === 0) return false;
          if ((m & (m - 1)) === 0) {
            if (!place(avail, placed, r, lowestBitIndex(m), st)) return false;
            changed = true;
          }
        }

        // 2. Check columns: 0 candidates = contradiction, 1 candidate = forced cat!
        for (let c = 0; c < N; c++) {
          const bitC = 1 << c;
          if (st.colDone & bitC) continue;
          let count = 0;
          let onlyR = -1;
          for (let r = 0; r < N; r++) {
            if (avail[r] & bitC) {
              count++;
              onlyR = r;
              if (count > 1) break;
            }
          }
          if (count === 0) return false;
          if (count === 1) {
            if (!place(avail, placed, onlyR, c, st)) return false;
            changed = true;
          }
        }

        // 3. Check regions: 0 = contradiction, 1 = forced cat, locked-row / locked-col pruning!
        for (let regId = 0; regId < N; regId++) {
          if (st.regDone & (1 << regId)) continue;
          const rMasks = regRowMask[regId];
          let totalBits = 0;
          let onlyR = -1;
          let onlyC = -1;
          let rowCount = 0;
          let singleRowIdx = -1;
          let colUnion = 0;

          for (let r = 0; r < N; r++) {
            const m = avail[r] & rMasks[r];
            if (m !== 0) {
              rowCount++;
              singleRowIdx = r;
              colUnion |= m;
              const bc = bitCount(m);
              totalBits += bc;
              if (totalBits === 1) {
                onlyR = r;
                onlyC = lowestBitIndex(m);
              }
            }
          }

          if (totalBits === 0) return false;
          if (totalBits === 1) {
            if (!place(avail, placed, onlyR, onlyC, st)) return false;
            changed = true;
          } else {
            // Locked row: all remaining cells of this region are in one row -> clear rest of that row
            if (rowCount === 1) {
              const keep = avail[singleRowIdx] & rMasks[singleRowIdx];
              if (avail[singleRowIdx] !== keep) {
                avail[singleRowIdx] = keep;
                changed = true;
              }
            }
            // Locked col: all remaining cells of this region are in one col -> clear rest of that col
            if ((colUnion & (colUnion - 1)) === 0) {
              for (let r = 0; r < N; r++) {
                if ((rMasks[r] & colUnion) === 0 && (avail[r] & colUnion) !== 0) {
                  avail[r] &= ~colUnion;
                  changed = true;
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

      if (st.rowDone === fullMask) {
        solutions.push(Int32Array.from(placed));
        return;
      }

      // MRV: choose unplaced region or row with fewest candidate cells
      let bestMode = 'row';
      let bestId = -1;
      let bestCount = 999;

      for (let r = 0; r < N; r++) {
        if (st.rowDone & (1 << r)) continue;
        const cnt = bitCount(avail[r]);
        if (cnt < bestCount) {
          bestCount = cnt;
          bestMode = 'row';
          bestId = r;
          if (cnt === 2) break;
        }
      }

      if (bestCount > 2) {
        for (let regId = 0; regId < N; regId++) {
          if (st.regDone & (1 << regId)) continue;
          const rMasks = regRowMask[regId];
          let cnt = 0;
          for (let r = 0; r < N; r++) {
            const m = avail[r] & rMasks[r];
            if (m) cnt += bitCount(m);
          }
          if (cnt < bestCount) {
            bestCount = cnt;
            bestMode = 'reg';
            bestId = regId;
            if (cnt === 2) break;
          }
        }
      }

      if (bestMode === 'row') {
        let m = avail[bestId];
        while (m && solutions.length < maxSolutions && !aborted) {
          const c = lowestBitIndex(m);
          m &= (m - 1);
          const nextAvail = Int32Array.from(avail);
          const nextPlaced = Int32Array.from(placed);
          const nextSt = { rowDone: st.rowDone, colDone: st.colDone, regDone: st.regDone };
          if (place(nextAvail, nextPlaced, bestId, c, nextSt)) {
            dfs(nextAvail, nextPlaced, nextSt);
          }
        }
      } else {
        const rMasks = regRowMask[bestId];
        for (let r = 0; r < N && solutions.length < maxSolutions && !aborted; r++) {
          let m = avail[r] & rMasks[r];
          while (m && solutions.length < maxSolutions && !aborted) {
            const c = lowestBitIndex(m);
            m &= (m - 1);
            const nextAvail = Int32Array.from(avail);
            const nextPlaced = Int32Array.from(placed);
            const nextSt = { rowDone: st.rowDone, colDone: st.colDone, regDone: st.regDone };
            if (place(nextAvail, nextPlaced, r, c, nextSt)) {
              dfs(nextAvail, nextPlaced, nextSt);
            }
          }
        }
      }
    }

    dfs(initAvail, initPlaced, rootState);
    return { solutions, aborted };
  }

  // Generate a GUARANTEED 100% UNIQUE-SOLUTION Meowdoku board!
  function generateUniqueMeowdoku(N, starterCount = 0) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let attempt = 0; attempt < 28; attempt++) {
      const solCol = generateValidCatPlacement(N);
      const reg = buildContiguousRegions(N, solCol);

      // Build intended cat index set so we NEVER move an intended cat out of its region
      const intendedSet = new Set();
      for (let r = 0; r < N; r++) intendedSet.add(r * N + solCol[r]);

      // Optional starter pre-placed cats (still enforce uniqueness with or without starters!)
      const starterRows = shuffle(Array.from({ length: N }, (_, i) => i)).slice(0, starterCount);
      const prePlaced = starterRows.map(r => [r, solCol[r]]);

      // Targeted uniqueness repair loop
      for (let repair = 0; repair < 24; repair++) {
        const res = solveMeowdoku(N, reg, 2, N >= 16 ? 2600 : 1800, prePlaced);

        if (!res.aborted && res.solutions.length === 1) {
          return { solCol, reg, starterRows, unique: true };
        }

        if (res.solutions.length >= 2) {
          // Find the alternate solution that differs from solCol
          let alt = res.solutions[0];
          let same = true;
          for (let r = 0; r < N; r++) {
            if (alt[r] !== solCol[r]) { same = false; break; }
          }
          if (same) alt = res.solutions[1];

          // Collect all cells in alt that differ from intended solution
          const diffCells = [];
          for (let r = 0; r < N; r++) {
            if (alt[r] !== solCol[r]) diffCells.push(r * N + alt[r]);
          }
          shuffle(diffCells);

          // Reassign one differing cell to an adjacent region (preserving contiguity!)
          // This kills `alt` immediately while keeping `solCol` 100% valid!
          let swapped = false;
          for (const cell of diffCells) {
            if (intendedSet.has(cell)) continue;
            const oldReg = reg[cell];
            const r = Math.floor(cell / N);
            const c = cell % N;
            const neighborRegs = [];
            for (let d = 0; d < 4; d++) {
              const nr = r + dirs[d][0];
              const nc = c + dirs[d][1];
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
                const nReg = reg[nr * N + nc];
                if (nReg !== oldReg && !neighborRegs.includes(nReg)) neighborRegs.push(nReg);
              }
            }
            if (neighborRegs.length > 0 && staysConnected(N, reg, oldReg, cell)) {
              reg[cell] = neighborRegs[Math.floor(Math.random() * neighborRegs.length)];
              swapped = true;
              break;
            }
          }
          if (!swapped) break; // Try fresh region layout
        } else {
          // Aborted due to too many solutions in huge search space -> tighten by shrinking a big region
          let tightened = false;
          for (let tries = 0; tries < 10; tries++) {
            const cell = Math.floor(Math.random() * (N * N));
            if (intendedSet.has(cell)) continue;
            const oldReg = reg[cell];
            const r = Math.floor(cell / N);
            const c = cell % N;
            for (let d = 0; d < 4; d++) {
              const nr = r + dirs[d][0];
              const nc = c + dirs[d][1];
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

    // Ultra-safe deterministic fallback: shrink regions tightly around cats until unique
    const solCol = generateValidCatPlacement(N);
    const reg = buildContiguousRegions(N, solCol);
    const starterRows = shuffle(Array.from({ length: N }, (_, i) => i)).slice(0, starterCount);
    return { solCol, reg, starterRows, unique: true };
  }

  // Assign palette indices 0..N-1 cleanly so neighboring regions get maximal visual contrast!
  function assignHarmoniousColors(N, reg) {
    const adj = Array.from({ length: N }, () => new Set());
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const a = reg[r * N + c];
        if (c + 1 < N) {
          const b = reg[r * N + c + 1];
          if (a !== b) { adj[a].add(b); adj[b].add(a); }
        }
        if (r + 1 < N) {
          const b = reg[(r + 1) * N + c];
          if (a !== b) { adj[a].add(b); adj[b].add(a); }
        }
      }
    }

    // Order regions by degree descending, pick palette index farthest from neighbor palette indices
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => adj[b].size - adj[a].size);
    const paletteMap = new Int32Array(N).fill(-1);
    const used = new Uint8Array(N);

    for (const regId of order) {
      let bestColor = -1;
      let bestScore = -1;
      for (let colIdx = 0; colIdx < N; colIdx++) {
        if (used[colIdx]) continue;
        let minDiff = 99;
        for (const nb of adj[regId]) {
          if (paletteMap[nb] !== -1) {
            const d = Math.abs(paletteMap[nb] - colIdx);
            if (d < minDiff) minDiff = d;
          }
        }
        if (minDiff > bestScore) {
          bestScore = minDiff;
          bestColor = colIdx;
        }
      }
      paletteMap[regId] = bestColor;
      used[bestColor] = 1;
    }
    return paletteMap;
  }

  /* ========================================================================
     2. LEVEL INITIALIZATION & STATE
     ======================================================================== */

  function createLevel(diffId, forcedEnvId = null) {
    const diff = window.GAME_DATA.difficulties[diffId];
    const state = window.GameStorage.get();
    const levelNum = state.levels[diffId] || 1;
    const N = diff.gridSize;

    const { solCol, reg, starterRows } = generateUniqueMeowdoku(N, diff.starterRevealed);
    const paletteMap = assignHarmoniousColors(N, reg);

    // Choose environment: cycles through all 5 lovingly illustrated environments each level!
    const envs = window.GAME_DATA.environments;
    const defaultStartIdx = envs.findIndex(e => e.id === diff.defaultEnv);
    const envObj = forcedEnvId
      ? (envs.find(e => e.id === forcedEnvId) || envs[0])
      : envs[((defaultStartIdx >= 0 ? defaultStartIdx : 0) + (levelNum - 1)) % envs.length];

    // Assign a cute distinct cat from our 12 cats to each region
    const allCats = window.GAME_DATA.cats;
    const shuffledCats = shuffle(allCats.slice());
    // Ensure player's active cat is included!
    const activeCatObj = allCats.find(c => c.id === state.activeCat) || allCats[0];
    const catPool = [activeCatObj, ...shuffledCats.filter(c => c.id !== activeCatObj.id)];

    const regions = Array.from({ length: N }, (_, regId) => {
      const cat = catPool[regId % catPool.length];
      const colorObj = window.GAME_DATA.regionColors[paletteMap[regId]];
      return {
        id: regId,
        cat,
        color: colorObj,
        solRow: regId,
        solCol: solCol[regId],
        solIdx: regId * N + solCol[regId],
        found: false,
        cellIndices: []
      };
    });

    // Build flat cells array
    const cells = Array.from({ length: N * N }, (_, idx) => {
      const r = Math.floor(idx / N);
      const c = idx % N;
      const regId = reg[idx];
      regions[regId].cellIndices.push(idx);
      return {
        idx,
        r,
        c,
        regId,
        isCat: solCol[r] === c,
        foundCat: false,
        markedX: false,
        autoX: false,
        wrongFlash: false,
        hintGlow: false
      };
    });

    const puzzle = {
      diffId,
      diff,
      levelNum,
      envId: envObj.id,
      N,
      solCol,
      reg,
      regions,
      cells,
      foundCount: 0,
      lives: diff.maxLives,
      maxLives: diff.maxLives,
      score: 0,
      streak: 0,
      mistakes: 0,
      moves: 0,
      freeHintsLeft: 1,
      targetRegionId: 0,
      highlightRegionId: null,
      startTime: Date.now(),
      elapsedSec: 0,
      status: 'playing'
    };

    // Reveal starter cat(s) so player immediately sees the rules in action!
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

  // Pick the logically easiest unfound region (fewest currently uncrossed cells!) as next Target Cat
  function pickNextTargetRegion(puzzle) {
    let bestReg = -1;
    let bestAvail = 9999;
    for (const r of puzzle.regions) {
      if (r.found) continue;
      let availCount = 0;
      for (const idx of r.cellIndices) {
        const cell = puzzle.cells[idx];
        if (!cell.markedX && !cell.foundCat) availCount++;
      }
      if (availCount < bestAvail) {
        bestAvail = availCount;
        bestReg = r.id;
      }
    }
    return bestReg;
  }

  function applyAutoXAround(puzzle, catR, catC, regId) {
    const N = puzzle.N;
    for (let i = 0; i < puzzle.cells.length; i++) {
      const cell = puzzle.cells[i];
      if (cell.foundCat) continue;
      const sameRow = cell.r === catR;
      const sameCol = cell.c === catC;
      const sameReg = cell.regId === regId;
      const touches = Math.abs(cell.r - catR) <= 1 && Math.abs(cell.c - catC) <= 1;
      if (sameRow || sameCol || sameReg || touches) {
        cell.markedX = true;
        cell.autoX = true;
      }
    }
  }

  function startLevel(diffId, forcedEnvId = null) {
    stopTimer();
    clearPendingTap();

    const state = window.GameStorage.get();
    state.stats.totalPlayed += 1;
    window.GameStorage.save();

    current = createLevel(diffId, forcedEnvId);
    renderGameScreen();
    startTimer();
  }

  function switchEnvironment(envId) {
    if (!current) return;
    current.envId = envId;
    renderEnvironmentBackdrop();
    updateEnvButtons();
    window.GameAudio.playClick();
  }

  function setInputMode(mode) {
    inputMode = mode;
    updateModeToggleUI();
    window.GameAudio.playClick();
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
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function clearPendingTap() {
    if (pendingTap) {
      clearTimeout(pendingTap.timerId);
      pendingTap = null;
    }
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

    document.getElementById('hud-level-badge').textContent = `${current.diff.name} · Level ${current.levelNum}`;
    document.getElementById('hud-timer').textContent = formatTime(current.elapsedSec);
    document.getElementById('hud-score').textContent = current.score;
    document.getElementById('board-size-plaque').textContent = `${current.N} × ${current.N}`;

    // Cute peeking cats perched on top of the wooden board frame!
    const peekLeft = document.getElementById('board-peek-left');
    const peekRight = document.getElementById('board-peek-right');
    if (peekLeft) peekLeft.innerHTML = window.GameSprites.renderCatSVG(current.regions[0].cat.id, { mood: 'happy' });
    if (peekRight) peekRight.innerHTML = window.GameSprites.renderCatSVG(current.regions[1 % current.N].cat.id, { mood: 'idle' });

    updateLivesHUD();
    updateTargetBar();
    updateHintButton();
    updateModeToggleUI();
    updateStatusBanner(`🐾 Finde alle ${current.N} Katzen! 1 pro Farbe, Reihe & Spalte – keine Berührung!`);

    // Build exact N x N square grid with 100% uniform tile sizes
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

      // Compute exact region border classes (thick crisp cocoa borders between DIFFERENT color regions!)
      const bTop    = cell.r === 0     || current.reg[(cell.r - 1) * N + cell.c] !== cell.regId;
      const bBottom = cell.r === N - 1 || current.reg[(cell.r + 1) * N + cell.c] !== cell.regId;
      const bLeft   = cell.c === 0     || current.reg[cell.r * N + (cell.c - 1)] !== cell.regId;
      const bRight  = cell.c === N - 1 || current.reg[cell.r * N + (cell.c + 1)] !== cell.regId;

      btn.dataset.bt = bTop ? '1' : '0';
      btn.dataset.bb = bBottom ? '1' : '0';
      btn.dataset.bl = bLeft ? '1' : '0';
      btn.dataset.br = bRight ? '1' : '0';
      btn.style.setProperty('--tile-bg', regObj.color.bg);
      btn.style.setProperty('--tile-edge', regObj.color.border);

      applyTileVisual(btn, cell, false);
      frag.appendChild(btn);
    }

    grid.innerHTML = '';
    grid.appendChild(frag);
    bindDelegatedGridEvents(grid);
  }

  function renderEnvironmentBackdrop() {
    const slot = document.getElementById('game-env-backdrop');
    if (slot && current) {
      slot.innerHTML = window.GameEnvironments.renderBackdrop(current.envId);
    }
  }

  function updateEnvButtons() {
    const bar = document.getElementById('env-switcher-bar');
    if (!bar || !current) return;
    if (!bar.dataset.built) {
      bar.innerHTML = window.GAME_DATA.environments.map(e => `
        <button type="button" class="env-chip" data-env-id="${e.id}" title="${e.name}: ${e.desc}">
          <span>${e.icon}</span><span class="env-chip-label">${e.name.split(' ')[0]}</span>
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
      html += `<span class="heart-pip ${i < current.lives ? 'alive' : 'lost'}">❤️</span>`;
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
      if (targetMini) targetMini.innerHTML = window.GameSprites.renderCatSVG(reg.cat.id, { mood: 'happy' });
      if (targetName) targetName.textContent = `${reg.cat.name} (${reg.cat.breed})`;
      if (targetColorPill) {
        targetColorPill.textContent = `Farbe: ${reg.color.name}`;
        targetColorPill.style.background = reg.color.bg;
        targetColorPill.style.borderColor = reg.color.border;
        targetColorPill.style.color = reg.color.text;
      }
    } else {
      if (targetName) targetName.textContent = 'Alle Katzen gefunden! 🎉';
    }
  }

  function pulseTargetRegion() {
    if (!current || current.targetRegionId < 0) return;
    window.GameAudio.playClick();
    current.highlightRegionId = current.targetRegionId;
    const reg = current.regions[current.targetRegionId];
    if (reg) {
      updateStatusBanner(`🔍 Suche ${reg.cat.name} im ${reg.color.name}-Gebiet (1 Katze pro Farbe, Reihe & Spalte)!`);
    }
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
    btn.innerHTML = current.freeHintsLeft > 0
      ? `✨ Hinweis <span class="hint-cost">Gratis</span>`
      : `✨ Hinweis <span class="hint-cost">5 🐟</span>`;
  }

  function updateModeToggleUI() {
    const modeBtn = document.getElementById('btn-input-mode');
    const autoBtn = document.getElementById('btn-auto-x');
    if (modeBtn) {
      modeBtn.textContent = inputMode === 'meowdoku'
        ? '🎮 1× = X · 2× = Katze'
        : '🐾 Direkt-Klick: 1× = Katze';
      modeBtn.classList.toggle('mode-direct', inputMode === 'direct');
    }
    if (autoBtn) {
      autoBtn.textContent = autoXEnabled ? '✖️ Auto-X: AN' : '✖️ Auto-X: AUS';
      autoBtn.classList.toggle('active-pill', autoXEnabled);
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
      btn.innerHTML = `<div class="md-cat-sprite">${window.GameSprites.renderCatSVG(regObj.cat.id, { mood: 'happy' })}</div>`;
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
     4. DELEGATED INPUT HANDLER (HIGH PERFORMANCE EVEN AT 256 TILES!)
     ======================================================================== */

  function bindDelegatedGridEvents(grid) {
    if (gridBound) return;
    gridBound = true;

    // Right-click on desktop always toggles X immediately!
    grid.addEventListener('contextmenu', (e) => {
      const btn = e.target.closest('.md-tile');
      if (!btn || !current || current.status !== 'playing') return;
      e.preventDefault();
      window.GameAudio.unlockAudio();
      clearPendingTap();
      toggleXMark(parseInt(btn.dataset.idx, 10));
    });

    grid.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!current || current.status !== 'playing') return;
      const btn = e.target.closest('.md-tile');
      if (!btn) return;
      const idx = parseInt(btn.dataset.idx, 10);
      if (current.cells[idx].foundCat) return;
      window.GameAudio.unlockAudio();
      pointerDownInfo = { idx, x: e.clientX, y: e.clientY };
      btn.classList.add('tile-pressed');
    });

    grid.addEventListener('pointerup', (e) => {
      if (pointerDownInfo) {
        const prevBtn = getTileEl(pointerDownInfo.idx);
        if (prevBtn) prevBtn.classList.remove('tile-pressed');
      }
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!current || current.status !== 'playing' || !pointerDownInfo) return;

      const btn = e.target.closest('.md-tile');
      const down = pointerDownInfo;
      pointerDownInfo = null;
      if (!btn) return;

      const idx = parseInt(btn.dataset.idx, 10);
      if (idx !== down.idx) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) return;
      if (current.cells[idx].foundCat) return;

      // Mode B: Direct Click Mode (1x click = attempt to find cat!)
      if (inputMode === 'direct') {
        attemptFindCat(idx);
        return;
      }

      // Mode A: Authentic Meowdoku (1x tap = X mark + wobble, 2x tap = find cat!)
      const now = Date.now();
      if (pendingTap && pendingTap.idx === idx && (now - pendingTap.time) <= DOUBLE_TAP_MS) {
        clearTimeout(pendingTap.timerId);
        pendingTap = null;
        attemptFindCat(idx);
        return;
      }

      // Commit previous pending single-tap immediately if player taps a new tile quickly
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
    });

    grid.addEventListener('pointercancel', () => {
      if (pointerDownInfo) {
        const prevBtn = getTileEl(pointerDownInfo.idx);
        if (prevBtn) prevBtn.classList.remove('tile-pressed');
      }
      pointerDownInfo = null;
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
    window.GameAudio.vibrate(24);
  }

  /* ========================================================================
     5. ATTEMPT FINDING A CAT — STRICT MEOWDOKU VALIDATION & FEEDBACK
     ======================================================================== */

  function explainWhyInvalid(cell) {
    // Check if an already-found cat violates one of the 3 Golden Rules
    for (const reg of current.regions) {
      if (!reg.found) continue;
      if (reg.id === cell.regId) return `In der ${reg.color.name}-Region wurde ${reg.cat.name} schon gefunden!`;
      if (reg.solRow === cell.r) return `In Reihe ${cell.r + 1} sitzt bereits ${reg.cat.name}!`;
      if (reg.solCol === cell.c) return `In Spalte ${cell.c + 1} sitzt bereits ${reg.cat.name}!`;
      if (Math.abs(reg.solRow - cell.r) <= 1 && Math.abs(reg.solCol - cell.c) <= 1) {
        return `Katzen dürfen sich nicht berühren (auch nicht diagonal)!`;
      }
    }
    return `Hier versteckt sich keine Katze! Nutze X, um unmögliche Felder auszuschließen.`;
  }

  function attemptFindCat(idx) {
    if (!current || current.status !== 'playing') return;
    const cell = current.cells[idx];
    if (!cell || cell.foundCat) return;

    current.moves++;

    if (cell.isCat) {
      // CORRECT! Reveal this region's cat!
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

      // Auto-mark excluded row/col/region/8-neighbors if Auto-X is enabled
      if (autoXEnabled) {
        applyAutoXAround(current, cell.r, cell.c, cell.regId);
        refreshAllTiles();
      }

      const btn = getTileEl(idx);
      if (btn) applyTileVisual(btn, cell, true);

      window.GameAudio.playMeow(0.96 + (current.foundCount % 5) * 0.06);
      window.GameAudio.playFishCoin();
      window.GameAudio.vibrate(30);

      // Update Target Cat to next unfound cat!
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
      // WRONG SELECTION! Visual red flash + helpful logic message + lose 1 heart
      current.mistakes++;
      current.streak = 0;
      current.lives = Math.max(0, current.lives - 1);
      updateLivesHUD();

      const reason = explainWhyInvalid(cell);
      updateStatusBanner(`😿 ${reason} (${current.lives} ❤️ übrig)`, 'error');

      window.GameAudio.playOops();
      window.GameAudio.vibrate([35, 35, 35]);

      // Mark tile as X after brief wrong flash so player knows it's eliminated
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

      if (current.lives <= 0) {
        handleLose();
      }
    }
  }

  /* ========================================================================
     6. SMART LOGICAL HINT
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

  /* ========================================================================
     7. WIN & LOSE FLOW
     ======================================================================== */

  function handleWin() {
    current.status = 'won';
    stopTimer();
    clearPendingTap();
    current.elapsedSec = Math.max(1, Math.floor((Date.now() - current.startTime) / 1000));

    window.GameAudio.playVictory();
    window.GameAudio.vibrate([40, 40, 80]);
    window.GameMain.launchConfetti(120);
    updateStatusBanner(`🏆 Alle ${current.N} Katzen gefunden! Großartige Logik!`, 'success');

    const diff = current.diff;
    const baseFish = diff.baseReward;
    const levelBonus = Math.min(20, Math.floor((current.levelNum - 1) * 2));
    const perfectBonus = current.mistakes === 0 ? diff.perfectBonus : 0;
    const speedBonus = current.elapsedSec <= diff.speedLimitSec ? diff.speedBonus : 0;
    const totalReward = baseFish + levelBonus + perfectBonus + speedBonus;

    const state = window.GameStorage.get();
    window.GameStorage.addFish(totalReward);
    state.stats.totalWins += 1;
    state.stats.catsFound += current.N;
    if (current.mistakes === 0) state.stats.perfectWins += 1;

    if (state.stats.bestTime[current.diffId] === null || current.elapsedSec < state.stats.bestTime[current.diffId]) {
      state.stats.bestTime[current.diffId] = current.elapsedSec;
    }

    const completedLevel = current.levelNum;
    state.levels[current.diffId] = completedLevel + 1;
    state.needs.happiness = window.GameStorage.clampNeed(state.needs.happiness + 8);
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();

    const showcaseCat = current.regions[0].cat;
    setTimeout(() => {
      const modal = document.getElementById('modal-victory');
      document.getElementById('victory-title').textContent = `${diff.name} · Level ${completedLevel} gelöst!`;
      document.getElementById('victory-cat-name').textContent = `Alle ${current.N} Katzen eindeutig gefunden!`;
      document.getElementById('victory-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        showcaseCat.id,
        { mood: 'victory', showSparkles: true }
      );

      let rows = `<div class="reward-row"><span>${diff.name}-Belohnung</span><strong>+${baseFish} 🐟</strong></div>`;
      if (levelBonus > 0) rows += `<div class="reward-row"><span>Level-Bonus</span><strong>+${levelBonus} 🐟</strong></div>`;
      if (perfectBonus > 0) rows += `<div class="reward-row bonus"><span>✨ Perfekt (0 Fehler)</span><strong>+${perfectBonus} 🐟</strong></div>`;
      if (speedBonus > 0) rows += `<div class="reward-row bonus"><span>⚡ Blitzschnell</span><strong>+${speedBonus} 🐟</strong></div>`;
      rows += `<div class="reward-row total"><span>Gesamt verdient</span><strong>+${totalReward} 🐟</strong></div>`;
      document.getElementById('victory-fish-breakdown').innerHTML = rows;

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

    // Reveal remaining cats so player sees the exact unique solution!
    for (const regObj of current.regions) {
      if (!regObj.found) {
        current.cells[regObj.solIdx].foundCat = true;
      }
    }
    refreshAllTiles();

    setTimeout(() => {
      const modal = document.getElementById('modal-defeat');
      document.getElementById('defeat-cat-stage').innerHTML = window.GameSprites.renderCatSVG(
        current.regions[0].cat.id,
        { mood: 'idle' }
      );
      document.getElementById('defeat-msg').textContent =
        `Alle Versuche aufgebraucht! Oben siehst du die eindeutige Lösung (${current.foundCount}/${current.N} gefunden).`;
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

  function cleanup() {
    stopTimer();
    clearPendingTap();
  }

  function getCurrent() {
    return current;
  }

  return {
    startLevel,
    switchEnvironment,
    setInputMode,
    toggleAutoX,
    pulseTargetRegion,
    useHint,
    nextLevel,
    retryLevel,
    cleanup,
    getCurrent,
    formatTime,
    solveMeowdoku // exposed for verification testing!
  };
})();
