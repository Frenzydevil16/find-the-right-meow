/* ==========================================================================
   FIND THE RIGHT MEOW — WATER SORT PUZZLE MINIGAME
   Transparent Glass Test Tubes · Non-Blending Layers · Guaranteed Solvable
   BFS/DFS Smart Hint · Undo · Exact Reset · 3 Difficulties · Fish Rewards
   ========================================================================== */

window.GameWaterSort = (function () {
  const CAPACITY = 4;

  let diffId = 'easy';
  let levelNum = 1;
  let tubes = [];
  let initialTubes = [];
  let undoStack = [];
  let selectedIdx = -1;
  let moves = 0;
  let hintPair = null; // [fromIdx, toIdx]
  let isAnimating = false;
  let solvedFlag = false;
  let lastPouredIdx = -1;
  let lastCompletedIdx = -1;

  function cloneTubes(src) {
    return src.map(t => t.slice());
  }

  function getColorMeta(colorId) {
    return window.GAME_DATA.waterSortColors.find(c => c.id === colorId) || {
      id: colorId, name: colorId, hex: '#888', light: '#aaa', dark: '#555'
    };
  }

  function isTubeComplete(tube) {
    if (tube.length !== CAPACITY) return false;
    const c = tube[0];
    for (let i = 1; i < CAPACITY; i++) {
      if (tube[i] !== c) return false;
    }
    return true;
  }

  function isTubeMonochrome(tube) {
    if (tube.length === 0) return true;
    const c = tube[0];
    for (let i = 1; i < tube.length; i++) {
      if (tube[i] !== c) return false;
    }
    return true;
  }

  function isSolved(state) {
    for (let i = 0; i < state.length; i++) {
      const t = state[i];
      if (t.length === 0) continue;
      if (!isTubeComplete(t)) return false;
    }
    return true;
  }

  function canPourState(state, fromIdx, toIdx) {
    if (fromIdx === toIdx) return false;
    const src = state[fromIdx];
    const dst = state[toIdx];
    if (!src || !dst || src.length === 0 || dst.length >= CAPACITY) return false;
    if (dst.length === 0) return true;
    return dst[dst.length - 1] === src[src.length - 1];
  }

  function applyPourToState(state, fromIdx, toIdx) {
    const next = cloneTubes(state);
    const src = next[fromIdx];
    const dst = next[toIdx];
    const topColor = src[src.length - 1];
    let poured = 0;
    while (src.length > 0 && src[src.length - 1] === topColor && dst.length < CAPACITY) {
      dst.push(src.pop());
      poured++;
    }
    return { next, poured, color: topColor };
  }

  function canonicalKey(state) {
    return state.map(t => t.join(',')).sort().join('|');
  }

  // Fast bounded best-first / DFS solver for Water Sort.
  // Guarantees generated puzzles are solvable AND powers the Smart Hint!
  function findWinningFirstMove(startState, maxVisited) {
    if (isSolved(startState)) return null;
    const visited = new Set([canonicalKey(startState)]);
    const stack = [{ state: cloneTubes(startState), firstMove: null, depth: 0 }];
    const maxDepth = 95;
    let explored = 0;

    while (stack.length > 0 && explored < maxVisited) {
      const node = stack.pop();
      explored++;
      const st = node.state;

      // Generate candidate moves with heuristic scoring
      const candidates = [];
      let usedEmptyDst = false;

      for (let i = 0; i < st.length; i++) {
        const src = st[i];
        if (src.length === 0 || isTubeComplete(src)) continue;
        const srcMono = isTubeMonochrome(src);
        const topColor = src[src.length - 1];

        // Count contiguous top block in src
        let topRun = 1;
        for (let k = src.length - 2; k >= 0 && src[k] === topColor; k--) topRun++;

        for (let j = 0; j < st.length; j++) {
          if (i === j) continue;
          const dst = st[j];
          if (dst.length >= CAPACITY) continue;

          if (dst.length === 0) {
            // Never move a monochrome tube into an empty tube (no progress)
            if (srcMono) continue;
            // Only try one empty tube per source state
            if (usedEmptyDst) continue;
            usedEmptyDst = true;
            candidates.push({ from: i, to: j, score: 1 });
          } else if (dst[dst.length - 1] === topColor) {
            const space = CAPACITY - dst.length;
            const dstMono = isTubeMonochrome(dst);
            // Avoid splitting a contiguous run unless it completes dst
            const willComplete = dstMono && (dst.length + Math.min(topRun, space) === CAPACITY);
            const clearsRun = topRun <= space;
            let score = 4;
            if (willComplete) score = 20;
            else if (dstMono && clearsRun) score = 14;
            else if (clearsRun) score = 9;
            else score = 2;
            candidates.push({ from: i, to: j, score });
          }
        }
      }

      // Sort ascending so highest-score move is popped first (LIFO stack)
      candidates.sort((a, b) => a.score - b.score);

      for (let c = 0; c < candidates.length; c++) {
        const mv = candidates[c];
        const { next } = applyPourToState(st, mv.from, mv.to);
        const firstMove = node.firstMove || [mv.from, mv.to];
        if (isSolved(next)) return firstMove;

        if (node.depth + 1 >= maxDepth) continue;
        const key = canonicalKey(next);
        if (visited.has(key)) continue;
        visited.add(key);
        stack.push({ state: next, firstMove, depth: node.depth + 1 });
      }
    }
    return null;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getColorCountForLevel(diff, lvl) {
    if (diff.minColors === diff.maxColors) return diff.minColors;
    return lvl <= 2 ? diff.minColors : diff.maxColors;
  }

  // Generate a guaranteed-solvable, well-mixed Water Sort puzzle
  function generateLevel(dId, lvl) {
    const diff = window.GAME_DATA.waterSortDifficulties[dId] || window.GAME_DATA.waterSortDifficulties.easy;
    const numColors = getColorCountForLevel(diff, lvl);
    const palette = shuffleArray(window.GAME_DATA.waterSortColors).slice(0, numColors).map(c => c.id);

    for (let attempt = 0; attempt < 40; attempt++) {
      const pool = [];
      palette.forEach(cid => {
        for (let k = 0; k < CAPACITY; k++) pool.push(cid);
      });
      const mixed = shuffleArray(pool);

      const deal = [];
      let hasPreSolvedTube = false;
      for (let t = 0; t < numColors; t++) {
        const tube = mixed.slice(t * CAPACITY, (t + 1) * CAPACITY);
        if (isTubeComplete(tube)) {
          hasPreSolvedTube = true;
          break;
        }
        deal.push(tube);
      }
      if (hasPreSolvedTube) continue;

      for (let e = 0; e < diff.emptyTubes; e++) deal.push([]);

      if (isSolved(deal)) continue;

      // Verify solvability with our solver!
      const solvableMove = findWinningFirstMove(deal, numColors >= 7 ? 5500 : 2800);
      if (solvableMove) {
        return deal;
      }
    }

    // Ultra-safe deterministic fallback: cyclic interleave (always solvable with 2 empty tubes!)
    const fallback = [];
    for (let t = 0; t < numColors; t++) {
      const tube = [];
      for (let k = 0; k < CAPACITY; k++) {
        tube.push(palette[(t + k) % numColors]);
      }
      fallback.push(tube);
    }
    for (let e = 0; e < diff.emptyTubes; e++) fallback.push([]);
    return fallback;
  }

  // ---- PUBLIC LIFECYCLE ----
  function start(dId) {
    const state = window.GameStorage.get();
    if (!state.waterSort) {
      state.waterSort = {
        levels: { easy: 1, medium: 1, hard: 1 },
        completed: 0,
        highestLevel: 1,
        bestMoves: { easy: null, medium: null, hard: null },
        achievements: []
      };
      window.GameStorage.save();
    }

    diffId = dId || diffId || 'easy';
    levelNum = state.waterSort.levels[diffId] || 1;
    initialTubes = generateLevel(diffId, levelNum);
    tubes = cloneTubes(initialTubes);
    undoStack = [];
    selectedIdx = -1;
    moves = 0;
    hintPair = null;
    isAnimating = false;
    solvedFlag = false;
    lastPouredIdx = -1;
    lastCompletedIdx = -1;

    renderDifficultyTabs();
    renderHUD();
    renderTubes();
    updateStatus('Wähle ein Röhrchen und gieße gleiche Farben zusammen!');
  }

  function resetLevel() {
    if (isAnimating) return;
    window.GameAudio.playClick();
    tubes = cloneTubes(initialTubes);
    undoStack = [];
    selectedIdx = -1;
    moves = 0;
    hintPair = null;
    solvedFlag = false;
    lastPouredIdx = -1;
    lastCompletedIdx = -1;
    renderHUD();
    renderTubes();
    updateStatus('Level auf den Anfangszustand zurückgesetzt.');
  }

  function undo() {
    if (isAnimating || solvedFlag) return;
    if (undoStack.length === 0) {
      window.GameAudio.haptic('click');
      window.GameMain.showToast('Kein Zug zum Rückgängigmachen!');
      return;
    }
    window.GameAudio.playClick();
    const prev = undoStack.pop();
    tubes = prev.tubes;
    moves = prev.moves;
    selectedIdx = -1;
    hintPair = null;
    lastPouredIdx = -1;
    lastCompletedIdx = -1;
    renderHUD();
    renderTubes();
    updateStatus('Letzter Zug rückgängig gemacht.');
  }

  function useHint() {
    if (isAnimating || solvedFlag) return;
    window.GameAudio.playClick();
    const move = findWinningFirstMove(tubes, 7000);
    if (!move) {
      window.GameAudio.playWrong();
      window.GameAudio.haptic('wrong');
      updateStatus('Keine Lösung von hier aus – nutze Rückgängig oder Neustart!');
      window.GameMain.showToast('Sackgasse! Nutze Rückgängig oder Neustart.');
      return;
    }
    hintPair = move;
    selectedIdx = move[0];
    window.GameAudio.playFishCoin();
    window.GameAudio.haptic('catFound');
    renderTubes();
    updateStatus(`Hinweis: Gieße von Röhrchen ${move[0] + 1} in Röhrchen ${move[1] + 1}!`);
  }

  function nextLevel() {
    document.getElementById('modal-ws-victory').classList.remove('open');
    start(diffId);
  }

  function setDifficulty(newDiffId) {
    if (isAnimating) return;
    window.GameAudio.playClick();
    start(newDiffId);
  }

  // ---- INTERACTION ----
  function handleTubeTap(idx) {
    if (isAnimating || solvedFlag) return;
    window.GameAudio.unlockAudio();

    const tapped = tubes[idx];

    // Nothing selected yet
    if (selectedIdx === -1) {
      if (tapped.length === 0) {
        window.GameAudio.haptic('click');
        updateStatus('Dieses Röhrchen ist leer – wähle zuerst ein gefülltes Röhrchen.');
        return;
      }
      if (isTubeComplete(tapped)) {
        window.GameAudio.haptic('click');
        updateStatus('Dieses Röhrchen ist bereits fertig sortiert!');
        return;
      }
      selectedIdx = idx;
      window.GameAudio.playClick();
      renderTubes();
      const topMeta = getColorMeta(tapped[tapped.length - 1]);
      updateStatus(`Röhrchen ${idx + 1} (${topMeta.name}) gewählt – tippe auf das Zielröhrchen!`);
      return;
    }

    // Same tube tapped -> deselect
    if (selectedIdx === idx) {
      selectedIdx = -1;
      window.GameAudio.playClick();
      renderTubes();
      updateStatus('Auswahl aufgehoben.');
      return;
    }

    // Try to pour from selectedIdx -> idx
    if (canPourState(tubes, selectedIdx, idx)) {
      performPour(selectedIdx, idx);
    } else {
      // Invalid pour feedback
      window.GameAudio.playWrong();
      window.GameAudio.haptic('wrong');
      const targetEl = document.querySelector(`.ws-tube[data-tube-idx="${idx}"]`);
      if (targetEl) {
        targetEl.classList.remove('ws-shake');
        void targetEl.offsetWidth;
        targetEl.classList.add('ws-shake');
      }
      const dst = tubes[idx];
      if (dst.length >= CAPACITY) {
        updateStatus('Dieses Röhrchen ist bereits voll!');
      } else {
        updateStatus('Nur auf ein leeres Röhrchen oder die gleiche oberste Farbe gießen!');
      }
      selectedIdx = -1;
      setTimeout(() => renderTubes(), 240);
    }
  }

  function performPour(fromIdx, toIdx) {
    isAnimating = true;
    hintPair = null;

    // Save undo snapshot
    undoStack.push({
      tubes: cloneTubes(tubes),
      moves
    });

    const fromEl = document.querySelector(`.ws-tube[data-tube-idx="${fromIdx}"]`);
    const toEl = document.querySelector(`.ws-tube[data-tube-idx="${toIdx}"]`);
    if (fromEl) {
      const tiltDir = toIdx > fromIdx ? 'tilt-right' : 'tilt-left';
      fromEl.classList.add('ws-pouring', tiltDir);
    }
    if (toEl) {
      toEl.classList.add('ws-receiving');
    }

    window.GameAudio.playBubbles();
    window.GameAudio.haptic('catFound');

    setTimeout(() => {
      const { next } = applyPourToState(tubes, fromIdx, toIdx);
      tubes = next;
      moves++;
      selectedIdx = -1;
      lastPouredIdx = toIdx;
      isAnimating = false;

      const completedNow = isTubeComplete(tubes[toIdx]);
      lastCompletedIdx = completedNow ? toIdx : -1;

      renderHUD();
      renderTubes();

      if (completedNow) {
        window.GameAudio.playFishCoin();
        window.GameAudio.haptic('lineDone');
        const colName = getColorMeta(tubes[toIdx][0]).name;
        updateStatus(`Super! Farbe ${colName} komplett sortiert!`);
      } else {
        updateStatus(`Zug ${moves} – weiter so!`);
      }

      if (isSolved(tubes)) {
        solvedFlag = true;
        setTimeout(() => handleWin(), 380);
      }
    }, 180);
  }

  function handleWin() {
    const state = window.GameStorage.get();
    const diff = window.GAME_DATA.waterSortDifficulties[diffId];
    const reward = diff ? diff.reward : 10;

    state.fish += reward;
    state.waterSort.completed = (state.waterSort.completed || 0) + 1;
    state.waterSort.levels[diffId] = (state.waterSort.levels[diffId] || 1) + 1;
    if (state.waterSort.levels[diffId] > (state.waterSort.highestLevel || 1)) {
      state.waterSort.highestLevel = state.waterSort.levels[diffId];
    }
    const prevBest = state.waterSort.bestMoves[diffId];
    if (prevBest === null || prevBest === undefined || moves < prevBest) {
      state.waterSort.bestMoves[diffId] = moves;
    }
    window.GameStorage.save();
    window.GameMain.refreshFishCounters();

    window.GameAudio.playVictory();
    window.GameAudio.haptic('levelWin');
    window.GameMain.launchConfetti();

    const titleEl = document.getElementById('ws-victory-title');
    const subEl = document.getElementById('ws-victory-sub');
    const statsEl = document.getElementById('ws-victory-stats');
    if (titleEl) titleEl.textContent = `${diff.name} · Level ${levelNum} gelöst!`;
    if (subEl) subEl.textContent = 'Alle Farben sind perfekt sortiert!';
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="reward-row"><span>Benötigte Züge</span><strong>${moves}</strong></div>
        <div class="reward-row"><span>Bisher gelöst</span><strong>${state.waterSort.completed} Level</strong></div>
        <div class="reward-row total"><span>Belohnung</span><strong>+${reward} ${window.GameSprites.renderFishIconSVG('inline-fish-ico')}</strong></div>
      `;
    }
    document.getElementById('modal-ws-victory').classList.add('open');
  }

  // ---- RENDERING ----
  function renderDifficultyTabs() {
    document.querySelectorAll('.ws-diff-tab').forEach(btn => {
      const isAct = btn.dataset.wsDiff === diffId;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  }

  function renderHUD() {
    const diff = window.GAME_DATA.waterSortDifficulties[diffId];
    const lvlEl = document.getElementById('ws-level-badge');
    const movesEl = document.getElementById('ws-moves-count');
    const undoBtn = document.getElementById('btn-ws-undo');

    if (lvlEl && diff) lvlEl.textContent = `${diff.name} · Level ${levelNum}`;
    if (movesEl) movesEl.textContent = String(moves);
    if (undoBtn) undoBtn.disabled = undoStack.length === 0 || solvedFlag;
  }

  function renderTubes() {
    const stage = document.getElementById('ws-tubes-stage');
    if (!stage) return;

    const count = tubes.length;
    stage.className = `ws-tubes-stage ws-count-${count}`;

    stage.innerHTML = tubes.map((tube, idx) => {
      const isSel = idx === selectedIdx;
      const isDone = isTubeComplete(tube);
      const isHintFrom = hintPair && hintPair[0] === idx;
      const isHintTo = hintPair && hintPair[1] === idx;
      const isPoured = idx === lastPouredIdx;
      const isJustDone = idx === lastCompletedIdx;

      const classes = ['ws-tube'];
      if (isSel) classes.push('selected');
      if (isDone) classes.push('completed');
      if (isHintFrom) classes.push('hint-from');
      if (isHintTo) classes.push('hint-to');
      if (isPoured) classes.push('just-poured');
      if (isJustDone) classes.push('just-completed');

      // Render 4 layer slots from bottom (0) to top (3) using flex-direction: column-reverse
      const layersHTML = tube.map((colorId, layerIdx) => {
        const meta = getColorMeta(colorId);
        const isTop = layerIdx === tube.length - 1;
        const isBottom = layerIdx === 0;
        return `
          <div class="ws-layer ${isTop ? 'ws-layer-top' : ''} ${isBottom ? 'ws-layer-bottom' : ''}"
               style="--liq-hex:${meta.hex}; --liq-light:${meta.top || meta.hex}; --liq-dark:${meta.hex};">
            ${isTop ? '<span class="ws-meniscus" aria-hidden="true"></span>' : ''}
          </div>
        `;
      }).join('');

      return `
        <button type="button"
                class="${classes.join(' ')}"
                data-tube-idx="${idx}"
                aria-label="Röhrchen ${idx + 1}, ${tube.length} von ${CAPACITY} Schichten">
          <span class="ws-tube-rim" aria-hidden="true"></span>
          <span class="ws-tube-glass">
            <span class="ws-liquid-stack">${layersHTML}</span>
            <span class="ws-glass-shine" aria-hidden="true"></span>
          </span>
          ${isDone ? '<span class="ws-done-badge" aria-hidden="true">★</span>' : ''}
          ${isHintFrom ? '<span class="ws-hint-tag">VON</span>' : ''}
          ${isHintTo ? '<span class="ws-hint-tag ws-hint-tag-to">HIER</span>' : ''}
        </button>
      `;
    }).join('');

    stage.querySelectorAll('.ws-tube').forEach(btn => {
      btn.addEventListener('click', () => {
        handleTubeTap(parseInt(btn.dataset.tubeIdx, 10));
      });
    });
  }

  function updateStatus(text) {
    const el = document.getElementById('ws-status-bar');
    if (el) el.textContent = text;
  }

  function cleanup() {
    isAnimating = false;
    selectedIdx = -1;
    hintPair = null;
  }

  return {
    start,
    resetLevel,
    undo,
    useHint,
    nextLevel,
    setDifficulty,
    cleanup
  };
})();
