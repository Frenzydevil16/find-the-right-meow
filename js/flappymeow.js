/* ==========================================================================
   FLAPPY MEOW — Standalone Independent Cat Flappy-Bird Minigame
   • 100% Modular & Isolated (own state, own canvas loop, own localStorage key)
   • 6 Selectable Cute Cats (Black, White, Orange, Gray, Tabby, Baby Kitten)
   • 4 Cat-Themed Obstacles (Kratzbaum, Katzenhaus, Futterdosen, Wollknäuel)
   • Touch / Mouse Click / Spacebar controls (strictly active only on #screen-flappy)
   ========================================================================== */

window.GameFlappyMeow = (function () {
  const BEST_STORAGE_KEY = 'flappyMeow_best_v1';
  const LOGICAL_W = 400;
  const LOGICAL_H = 600;
  const GROUND_H = 74;
  const PLAY_H = LOGICAL_H - GROUND_H;

  const GRAVITY = 1120;
  const FLAP_VEL = -375;
  const BASE_SPEED = 165;
  const PIPE_W = 68;
  const PIPE_GAP = 154;
  const PIPE_INTERVAL = 1.62; // seconds between obstacle pairs

  const CAT_ROSTER = [
    { id: 'black',  name: 'Puma',     label: 'Schwarz',   body: '#2C2834', belly: '#433D4F', stripe: '#1B1822', ear: '#F29AB2', eye: '#FFD447', nose: '#FF8FA8', size: 1.0,  collar: '#FF7EA5' },
    { id: 'white',  name: 'Snowball', label: 'Weiß',      body: '#FFFDF9', belly: '#F4EEF2', stripe: '#E4DAE4', ear: '#FFC1D3', eye: '#4EA3E8', nose: '#FF94AE', size: 1.0,  collar: '#80C4FF' },
    { id: 'orange', name: 'Mochi',    label: 'Orange',    body: '#F7A452', belly: '#FFF2DC', stripe: '#D67326', ear: '#FFB5C5', eye: '#3B2314', nose: '#FF8599', size: 1.0,  collar: '#7ED998' },
    { id: 'gray',   name: 'Cloud',    label: 'Grau',      body: '#A5B2C4', belly: '#E6ECF5', stripe: '#77859B', ear: '#F5B5C8', eye: '#38465C', nose: '#F08CA4', size: 1.0,  collar: '#C8A6FF' },
    { id: 'tabby',  name: 'Tiger',    label: 'Getigert',  body: '#D8A267', belly: '#F9EBD4', stripe: '#7A4A21', ear: '#F5B5B5', eye: '#3E7A48', nose: '#D46D6D', size: 1.0,  collar: '#FFD466' },
    { id: 'kitten', name: 'Kitten',   label: 'Babykatze', body: '#FCE0C5', belly: '#FFF7EE', stripe: '#E4AE82', ear: '#FFAEC4', eye: '#3B2314', nose: '#FF8BA8', size: 0.84, collar: '#FF82B2', isBaby: true }
  ];

  const OBSTACLE_THEMES = ['tree', 'house', 'cans', 'yarn'];

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let active = false;
  let bound = false;

  let selectedCatId = 'black';
  let phase = 'ready'; // 'ready' | 'playing' | 'gameover'
  let score = 0;
  let bestScore = loadBest();

  let cat = { x: 108, y: PLAY_H * 0.45, vy: 0, rot: 0, wingPhase: 0 };
  let obstacles = [];
  let particles = [];
  let floatingTexts = [];
  let clouds = [];
  let spawnTimer = 0;
  let groundOffset = 0;
  let hitFlash = 0;

  function loadBest() {
    try {
      const v = parseInt(localStorage.getItem(BEST_STORAGE_KEY), 10);
      return Number.isFinite(v) && v >= 0 ? v : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      localStorage.setItem(BEST_STORAGE_KEY, String(val));
    } catch (_) {}
  }

  function getSelectedCat() {
    return CAT_ROSTER.find(c => c.id === selectedCatId) || CAT_ROSTER[0];
  }

  function isScreenActive() {
    const el = document.getElementById('screen-flappy');
    return Boolean(el && el.classList.contains('active'));
  }

  function initClouds() {
    clouds = [
      { x: 45,  y: 72,  w: 84, s: 16 },
      { x: 210, y: 122, w: 68, s: 12 },
      { x: 345, y: 58,  w: 92, s: 18 }
    ];
  }

  function resetRound(targetPhase) {
    phase = targetPhase || 'ready';
    score = 0;
    cat = { x: 108, y: PLAY_H * 0.45, vy: 0, rot: 0, wingPhase: 0 };
    obstacles = [];
    particles = [];
    floatingTexts = [];
    spawnTimer = 0.65;
    hitFlash = 0;
    updateHUD();
    syncOverlays();
  }

  function enter() {
    canvas = document.getElementById('flappy-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    setupCanvasDPI();
    bindEventsOnce();
    initClouds();
    renderCatSelector();
    bestScore = loadBest();
    resetRound('ready');

    active = true;
    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function leave() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setupCanvasDPI() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function bindEventsOnce() {
    if (bound) return;
    bound = true;

    const stage = document.getElementById('flappy-canvas-wrap');
    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        if (!active || !isScreenActive()) return;
        // Ignore clicks on buttons/cat-picker inside overlays
        if (e.target.closest('button')) return;
        e.preventDefault();
        triggerFlap();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!active || !isScreenActive()) return;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (phase === 'gameover') {
          startPlaying();
        } else {
          triggerFlap();
        }
      }
    });

    const startBtn = document.getElementById('btn-flappy-start');
    if (startBtn) {
      startBtn.addEventListener('click', () => startPlaying());
    }

    const restartBtn = document.getElementById('btn-flappy-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => startPlaying());
    }

    const changeCatBtn = document.getElementById('btn-flappy-pick-cat');
    if (changeCatBtn) {
      changeCatBtn.addEventListener('click', () => {
        if (window.GameAudio) window.GameAudio.playClick();
        resetRound('ready');
      });
    }
  }

  function startPlaying() {
    if (window.GameAudio) window.GameAudio.unlockAudio();
    resetRound('playing');
    triggerFlap();
  }

  function triggerFlap() {
    if (phase === 'ready') {
      phase = 'playing';
      syncOverlays();
    }
    if (phase !== 'playing') return;

    cat.vy = FLAP_VEL;
    cat.wingPhase = 1.0;

    // Sparkle puff behind cat
    for (let i = 0; i < 5; i++) {
      particles.push({
        x: cat.x - 16 + (Math.random() - 0.5) * 8,
        y: cat.y + 4 + (Math.random() - 0.5) * 10,
        vx: -45 - Math.random() * 55,
        vy: (Math.random() - 0.5) * 65,
        life: 0.42,
        maxLife: 0.42,
        r: 3 + Math.random() * 3,
        color: i % 2 === 0 ? '#FFF7D6' : '#FFD1E3'
      });
    }

    if (window.GameAudio) {
      window.GameAudio.unlockAudio();
      window.GameAudio.playClick();
    }
  }

  function spawnObstacle() {
    const minTop = 66;
    const maxTop = PLAY_H - PIPE_GAP - 76;
    const topH = minTop + Math.random() * Math.max(20, maxTop - minTop);
    const theme = OBSTACLE_THEMES[Math.floor(Math.random() * OBSTACLE_THEMES.length)];
    obstacles.push({
      x: LOGICAL_W + 24,
      topH,
      gap: PIPE_GAP,
      theme,
      passed: false
    });
  }

  function handleCollision() {
    if (phase === 'gameover') return;
    phase = 'gameover';
    hitFlash = 0.35;

    if (score > bestScore) {
      bestScore = score;
      saveBest(bestScore);
    }

    if (window.GameAudio) {
      window.GameAudio.playOops();
      if (window.GameAudio.haptic) window.GameAudio.haptic('wrong');
    }

    updateHUD();
    syncOverlays();
  }

  function update(dt) {
    // Clouds always drift gently
    for (let i = 0; i < clouds.length; i++) {
      clouds[i].x -= clouds[i].s * dt;
      if (clouds[i].x + clouds[i].w < -20) {
        clouds[i].x = LOGICAL_W + 30;
        clouds[i].y = 44 + Math.random() * 110;
      }
    }

    if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - dt);

    // Update sparkle particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating +1 labels
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (phase === 'ready') {
      groundOffset = (groundOffset + BASE_SPEED * 0.45 * dt) % 48;
      cat.y = PLAY_H * 0.45 + Math.sin(performance.now() * 0.0045) * 9;
      cat.rot = Math.sin(performance.now() * 0.0045) * 0.08;
      return;
    }

    if (phase !== 'playing') return;

    const speed = BASE_SPEED + Math.min(72, score * 3.2);
    groundOffset = (groundOffset + speed * dt) % 48;

    // Cat physics
    cat.vy += GRAVITY * dt;
    cat.vy = Math.min(cat.vy, 540);
    cat.y += cat.vy * dt;
    cat.rot = Math.max(-0.48, Math.min(1.1, cat.vy / 460));
    if (cat.wingPhase > 0) cat.wingPhase = Math.max(0, cat.wingPhase - dt * 3.8);

    // Spawn obstacles
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = Math.max(1.22, PIPE_INTERVAL - Math.min(0.32, score * 0.012));
    }

    const catMeta = getSelectedCat();
    const hitR = 16 * catMeta.size;

    // Ceiling & ground check
    if (cat.y - hitR < 4) {
      cat.y = 4 + hitR;
      cat.vy = 20;
    }
    if (cat.y + hitR >= PLAY_H) {
      cat.y = PLAY_H - hitR;
      handleCollision();
      return;
    }

    // Move obstacles & check score / collision
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;

      if (!ob.passed && ob.x + PIPE_W < cat.x) {
        ob.passed = true;
        score++;
        if (score > bestScore) {
          bestScore = score;
          saveBest(bestScore);
        }
        updateHUD();
        floatingTexts.push({ x: cat.x + 12, y: cat.y - 26, text: '+1', life: 0.75 });
        if (window.GameAudio) {
          window.GameAudio.playFishCoin();
          if (window.GameAudio.haptic) window.GameAudio.haptic('click');
        }
      }

      // AABB vs circle collision (fair & forgiving by 3px)
      const inX = (cat.x + hitR - 3 > ob.x) && (cat.x - hitR + 3 < ob.x + PIPE_W);
      if (inX) {
        const hitTop = (cat.y - hitR + 3) < ob.topH;
        const hitBot = (cat.y + hitR - 3) > (ob.topH + ob.gap);
        if (hitTop || hitBot) {
          handleCollision();
          return;
        }
      }

      if (ob.x + PIPE_W < -30) obstacles.splice(i, 1);
    }
  }

  /* ========================================================================
     2D CARTOON CANVAS RENDERER
     ======================================================================== */
  function draw() {
    if (!ctx) return;

    // 1. Pastel Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, PLAY_H);
    sky.addColorStop(0, '#BFE6FF');
    sky.addColorStop(0.55, '#E9F4FF');
    sky.addColorStop(1, '#FFF3DF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, PLAY_H);

    // Warm sun glow
    ctx.save();
    const sunGrad = ctx.createRadialGradient(315, 92, 10, 315, 92, 72);
    sunGrad.addColorStop(0, 'rgba(255, 245, 196, 0.95)');
    sunGrad.addColorStop(1, 'rgba(255, 245, 196, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(315, 92, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    for (const c of clouds) {
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, 24, 12);
      ctx.arc(c.x + c.w * 0.3, c.y + 4, 16, 0, Math.PI * 2);
      ctx.arc(c.x + c.w * 0.62, c.y + 2, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant pastel cat-hill silhouettes
    ctx.fillStyle = '#D5EDC8';
    ctx.beginPath();
    ctx.moveTo(0, PLAY_H);
    ctx.quadraticCurveTo(95, PLAY_H - 72, 200, PLAY_H - 28);
    ctx.quadraticCurveTo(310, PLAY_H - 86, LOGICAL_W, PLAY_H - 36);
    ctx.lineTo(LOGICAL_W, PLAY_H);
    ctx.closePath();
    ctx.fill();

    // 2. Cat-Themed Obstacles
    for (const ob of obstacles) {
      drawObstaclePair(ob);
    }

    // 3. Scrolling Paw-Print Ground
    drawGround();

    // 4. Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Flying Cat Character
    drawFlyingCat(cat.x, cat.y, cat.rot, getSelectedCat(), cat.wingPhase);

    // 6. Floating +1 Score Popups
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.font = '900 22px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#4A2D1E';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = '#FFE066';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 7. Brief hit flash
    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 110, 140, ${hitFlash * 0.85})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
  }

  function drawGround() {
    // Top grass lip
    ctx.fillStyle = '#9ED98A';
    ctx.fillRect(0, PLAY_H, LOGICAL_W, 16);
    // Warm earth path
    ctx.fillStyle = '#EBCFA8';
    ctx.fillRect(0, PLAY_H + 16, LOGICAL_W, GROUND_H - 16);

    // Repeating diagonal grass stripes + tiny paw prints
    ctx.fillStyle = '#85C672';
    for (let x = -48; x < LOGICAL_W + 48; x += 48) {
      const gx = x - groundOffset;
      ctx.fillRect(gx, PLAY_H, 22, 14);
      // Tiny paw print in sand
      ctx.fillStyle = 'rgba(130, 88, 56, 0.25)';
      ctx.beginPath();
      ctx.arc(gx + 22, PLAY_H + 42, 5, 0, Math.PI * 2);
      ctx.arc(gx + 16, PLAY_H + 35, 2.3, 0, Math.PI * 2);
      ctx.arc(gx + 22, PLAY_H + 33, 2.3, 0, Math.PI * 2);
      ctx.arc(gx + 28, PLAY_H + 35, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#85C672';
    }

    // Ground ink outline
    ctx.strokeStyle = '#4A2D1E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, PLAY_H);
    ctx.lineTo(LOGICAL_W, PLAY_H);
    ctx.stroke();
  }

  function drawObstaclePair(ob) {
    const botY = ob.topH + ob.gap;
    const botH = PLAY_H - botY;

    drawSingleObstacle(ob.x, 0, PIPE_W, ob.topH, ob.theme, true);
    drawSingleObstacle(ob.x, botY, PIPE_W, botH, ob.theme, false);
  }

  function drawSingleObstacle(x, y, w, h, theme, isTop) {
    if (h <= 0) return;
    ctx.save();
    ctx.strokeStyle = '#4A2D1E';
    ctx.lineWidth = 3;

    if (theme === 'tree') {
      // Kratzbaum: Sisal rope pillar + plush pastel cap!
      const postX = x + 10;
      const postW = w - 20;
      ctx.fillStyle = '#DFBA88';
      ctx.fillRect(postX, y, postW, h);
      // Sisal rope stripes
      ctx.strokeStyle = 'rgba(130, 86, 46, 0.45)';
      ctx.lineWidth = 2;
      for (let sy = y + 8; sy < y + h - 4; sy += 10) {
        ctx.beginPath();
        ctx.moveTo(postX + 2, sy);
        ctx.lineTo(postX + postW - 2, sy + 5);
        ctx.stroke();
      }
      ctx.strokeStyle = '#4A2D1E';
      ctx.lineWidth = 3;
      ctx.strokeRect(postX, y, postW, h);

      // Plush perch cap
      const capH = 22;
      const capY = isTop ? (y + h - capH) : y;
      ctx.fillStyle = '#F7B7C8';
      ctx.beginPath();
      ctx.roundRect(x - 3, capY, w + 6, capH, 10);
      ctx.fill();
      ctx.stroke();
    } else if (theme === 'house') {
      // Katzenhaus: Cozy pastel cat condo with cat-ear opening!
      ctx.fillStyle = '#F6DFB8';
      ctx.beginPath();
      ctx.roundRect(x + 2, y, w - 4, h, 8);
      ctx.fill();
      ctx.stroke();

      // Cute cat-head doorway near the gap end
      const doorY = isTop ? (y + h - 46) : (y + 20);
      if (h > 54) {
        ctx.fillStyle = '#5E3C2B';
        ctx.beginPath();
        ctx.arc(x + w / 2, doorY + 14, 13, 0, Math.PI * 2);
        ctx.fill();
        // Little ears on doorway
        ctx.beginPath();
        ctx.moveTo(x + w / 2 - 12, doorY + 8);
        ctx.lineTo(x + w / 2 - 14, doorY - 3);
        ctx.lineTo(x + w / 2 - 3, doorY + 4);
        ctx.moveTo(x + w / 2 + 12, doorY + 8);
        ctx.lineTo(x + w / 2 + 14, doorY - 3);
        ctx.lineTo(x + w / 2 + 3, doorY + 4);
        ctx.fill();
      }

      // Roof trim bar
      const roofH = 16;
      const roofY = isTop ? (y + h - roofH) : y;
      ctx.fillStyle = '#E8929E';
      ctx.beginPath();
      ctx.roundRect(x - 4, roofY, w + 8, roofH, 8);
      ctx.fill();
      ctx.stroke();
    } else if (theme === 'cans') {
      // Futterdosen: Stacked colorful cat food tins with little fish badges!
      const canH = 38;
      const colors = ['#A5D8F3', '#F7B7C8', '#B8E3B5', '#FCE09B'];
      const count = Math.ceil(h / canH);
      for (let i = 0; i < count; i++) {
        const cy = isTop ? (y + h - (i + 1) * canH) : (y + i * canH);
        const drawY = Math.max(y, cy);
        const drawH = Math.min(y + h, cy + canH) - drawY;
        if (drawH <= 4) continue;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.roundRect(x + 3, drawY + 1, w - 6, drawH - 2, 6);
        ctx.fill();
        ctx.stroke();
        // Little white fish label strip
        if (drawH > 22) {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillRect(x + 12, drawY + drawH * 0.34, w - 24, 10);
        }
      }
    } else {
      // Wollknäuel: Pillar topped with a giant colorful yarn ball!
      const postX = x + 12;
      const postW = w - 24;
      ctx.fillStyle = '#D9C4F7';
      ctx.fillRect(postX, y, postW, h);
      ctx.strokeRect(postX, y, postW, h);

      const r = 27;
      const cy = isTop ? (y + h - r + 2) : (y + r - 2);
      ctx.fillStyle = isTop ? '#FF87A8' : '#65C8E8';
      ctx.beginPath();
      ctx.arc(x + w / 2, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Yarn crisscross threads
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x + w / 2 - 8, cy, 16, -0.8, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w / 2 + 8, cy, 16, 2.3, 3.9);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFlyingCat(x, y, rot, meta, wingPhase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(meta.size, meta.size);

    const ink = '#3E271A';

    // Cute wagging tail behind body
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(-28, -2 - wingPhase * 8, -24, -12);
    ctx.stroke();
    ctx.strokeStyle = meta.body;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cute little angel/cloud wing fluttering!
    ctx.save();
    ctx.translate(-4, 2);
    ctx.rotate(-0.2 - wingPhase * 0.75);
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-6, -4, 11, 6.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Round chubby cat body + head silhouette
    ctx.fillStyle = meta.body;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft belly patch
    ctx.fillStyle = meta.belly;
    ctx.beginPath();
    ctx.ellipse(2, 9, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tabby stripes for orange/tabby/gray/kitten
    if (meta.id === 'orange' || meta.id === 'tabby' || meta.id === 'gray') {
      ctx.strokeStyle = meta.stripe;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-4, -14); ctx.lineTo(-4, -8);
      ctx.moveTo(2, -15);  ctx.lineTo(2, -8);
      ctx.moveTo(8, -14);  ctx.lineTo(8, -8);
      ctx.stroke();
    }

    // Left & right pointed ears
    drawEar(-11, -11, -17, -25, -2, -16, meta.body, meta.ear, ink);
    drawEar(4, -14, 13, -26, 15, -11, meta.body, meta.ear, ink);

    // Cute collar
    ctx.strokeStyle = meta.collar;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(2, 6, 13, 0.35, 1.45);
    ctx.stroke();

    // Expressive eyes
    const eyeR = meta.isBaby ? 4.3 : 3.5;
    ctx.fillStyle = meta.eye;
    ctx.beginPath();
    ctx.arc(5, -2, eyeR, 0, Math.PI * 2);
    ctx.arc(14, -2, eyeR, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6.2, -3.4, 1.5, 0, Math.PI * 2);
    ctx.arc(15.2, -3.4, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 138, 168, 0.52)';
    ctx.beginPath();
    ctx.ellipse(2, 3, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 3, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Little pink nose & smile
    ctx.fillStyle = meta.nose;
    ctx.beginPath();
    ctx.arc(10, 1.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(8.2, 3.5, 2.2, 0, Math.PI);
    ctx.arc(11.8, 3.5, 2.2, 0, Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  function drawEar(x1, y1, tx, ty, x2, y2, fill, inner, ink) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(tx, ty);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo((x1 + tx) / 2, (y1 + ty) / 2 + 2);
    ctx.lineTo(tx + (x1 + x2 - 2 * tx) * 0.25, ty + 4);
    ctx.lineTo((x2 + tx) / 2, (y2 + ty) / 2 + 2);
    ctx.closePath();
    ctx.fill();
  }

  function loop(ts) {
    if (!active) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* ========================================================================
     UI HELPERS (Own HUD, Start Screen & Game Over Overlay)
     ======================================================================== */
  function updateHUD() {
    const scEl = document.getElementById('flappy-score-live');
    const bestEl = document.getElementById('flappy-best-live');
    if (scEl) scEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(bestScore);
  }

  function syncOverlays() {
    const startOv = document.getElementById('flappy-overlay-start');
    const overOv = document.getElementById('flappy-overlay-gameover');
    if (startOv) startOv.classList.toggle('visible', phase === 'ready');
    if (overOv) overOv.classList.toggle('visible', phase === 'gameover');

    if (phase === 'gameover') {
      const fScore = document.getElementById('flappy-final-score');
      const fBest = document.getElementById('flappy-final-best');
      const fMedal = document.getElementById('flappy-medal-badge');
      if (fScore) fScore.textContent = String(score);
      if (fBest) fBest.textContent = String(bestScore);
      if (fMedal) {
        if (score >= 25) fMedal.textContent = 'Platin-Katze';
        else if (score >= 15) fMedal.textContent = 'Gold-Katze';
        else if (score >= 8) fMedal.textContent = 'Silber-Katze';
        else if (score >= 3) fMedal.textContent = 'Bronze-Katze';
        else fMedal.textContent = 'Flug-Anfänger';
      }
    }
  }

  function renderCatSelector() {
    const grid = document.getElementById('flappy-cat-picker');
    if (!grid) return;

    grid.innerHTML = CAT_ROSTER.map(c => `
      <button type="button"
              class="flappy-cat-opt ${c.id === selectedCatId ? 'selected' : ''}"
              data-flappy-cat="${c.id}">
        <span class="fco-swatch" style="background:${c.body}; border-color:${c.collar};"></span>
        <span class="fco-name">${c.name}</span>
        <small class="fco-sub">${c.label}</small>
      </button>
    `).join('');

    grid.querySelectorAll('[data-flappy-cat]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedCatId = btn.dataset.flappyCat;
        if (window.GameAudio) {
          window.GameAudio.unlockAudio();
          window.GameAudio.playMeow(1.0);
        }
        renderCatSelector();
      });
    });
  }

  return {
    enter,
    leave,
    startPlaying
  };
})();
