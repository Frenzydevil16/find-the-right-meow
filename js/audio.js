/* ==========================================================================
   FIND THE RIGHT MEOW — Procedural Kawaii Web Audio Synthesizer
   Zero external audio bloat · Works offline & on file:// · Rich SFX + Music Box
   ========================================================================== */

window.GameAudio = (function () {
  let ctx = null;
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getSettings() {
    return window.GameStorage.get().settings;
  }

  function sfxGain() {
    const s = getSettings();
    if (!s.sfxEnabled) return 0;
    return Math.max(0, Math.min(1, s.sfxVolume));
  }

  function musicGain() {
    const s = getSettings();
    if (!s.musicEnabled) return 0;
    return Math.max(0, Math.min(1, s.musicVolume));
  }

  function playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, vol = 0.22, delay = 0, attack = 0.008 }) {
    const gVol = sfxGain() * vol;
    if (gVol <= 0.001) return;
    const c = ensureContext();
    if (!c) return;

    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gVol, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Cute Kawaii button click + subtle haptic feedback
  function playClick() {
    playTone({ freq: 620, endFreq: 880, type: 'triangle', duration: 0.07, vol: 0.22 });
    haptic('click');
  }

  // Soft wooden pop for X-marking
  function playMarkX(marked) {
    if (marked) {
      playTone({ freq: 340, endFreq: 250, type: 'triangle', duration: 0.08, vol: 0.24 });
      playTone({ freq: 520, endFreq: 420, type: 'sine', duration: 0.06, vol: 0.12, delay: 0.02 });
    } else {
      playTone({ freq: 300, endFreq: 440, type: 'sine', duration: 0.07, vol: 0.18 });
    }
  }

  // Tile reveal — pitch rises slightly when closer to the cat!
  function playReveal(distance, maxDist) {
    const closeness = maxDist > 0 ? Math.max(0, 1 - distance / maxDist) : 0.5;
    const base = 420 + closeness * 460;
    playTone({ freq: base, endFreq: base * 1.25, type: 'sine', duration: 0.13, vol: 0.22 });
    playTone({ freq: base * 1.5, endFreq: base * 1.6, type: 'triangle', duration: 0.1, vol: 0.1, delay: 0.04 });
  }

  // Trap hit / oops sound
  function playOops() {
    playTone({ freq: 240, endFreq: 130, type: 'sawtooth', duration: 0.16, vol: 0.16 });
    playTone({ freq: 185, endFreq: 110, type: 'triangle', duration: 0.22, vol: 0.22, delay: 0.08 });
  }

  // Golden bonus fish / coin pickup
  function playFishCoin() {
    playTone({ freq: 784, type: 'sine', duration: 0.11, vol: 0.22, delay: 0 });
    playTone({ freq: 1046.5, type: 'sine', duration: 0.14, vol: 0.24, delay: 0.07 });
    playTone({ freq: 1318.5, type: 'triangle', duration: 0.2, vol: 0.18, delay: 0.14 });
  }

  // Synthesized cute Meow (smooth pitch arch + soft harmonic)
  function playMeow(pitchScale = 1.0) {
    const gVol = sfxGain() * 0.26;
    if (gVol <= 0.001) return;
    const c = ensureContext();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);

    // Classic cute "Mee-ow!" contour
    const f0 = 560 * pitchScale;
    const fPeak = 920 * pitchScale;
    const fEnd = 490 * pitchScale;

    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(fPeak, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + 0.38);

    osc2.frequency.setValueAtTime(f0 * 2, now);
    osc2.frequency.exponentialRampToValueAtTime(fPeak * 1.9, now + 0.12);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * 1.8, now + 0.38);

    filter.frequency.setValueAtTime(1000 * pitchScale, now);
    filter.frequency.exponentialRampToValueAtTime(1750 * pitchScale, now + 0.13);
    filter.frequency.exponentialRampToValueAtTime(880 * pitchScale, now + 0.38);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gVol, now + 0.045);
    gain.gain.linearRampToValueAtTime(gVol * 0.78, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    const g2 = c.createGain();
    g2.gain.value = 0.28;

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.45);
    osc2.stop(now + 0.45);
  }

  // Cozy rhythmic Purr
  function playPurr() {
    const gVol = sfxGain() * 0.18;
    if (gVol <= 0.001) return;
    const c = ensureContext();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    const mainGain = c.createGain();
    const filter = c.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(64, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(185, now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(gVol * 0.55, now);

    mainGain.gain.setValueAtTime(0.0001, now);
    mainGain.gain.linearRampToValueAtTime(gVol, now + 0.12);
    mainGain.gain.setValueAtTime(gVol, now + 0.55);
    mainGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

    lfo.connect(lfoGain);
    lfoGain.connect(mainGain.gain);
    osc.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(c.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.8);
    lfo.stop(now + 0.8);
  }

  // Eating crunch/chomp sound
  function playEat() {
    for (let i = 0; i < 3; i++) {
      playTone({ freq: 280 + i * 35, endFreq: 180, type: 'triangle', duration: 0.08, vol: 0.2, delay: i * 0.14 });
      playTone({ freq: 520 + i * 40, endFreq: 380, type: 'sine', duration: 0.05, vol: 0.12, delay: i * 0.14 + 0.03 });
    }
  }

  // Grooming bubbles
  function playBubbles() {
    const notes = [520, 680, 820, 980, 1180];
    notes.forEach((f, idx) => {
      playTone({ freq: f, endFreq: f * 1.25, type: 'sine', duration: 0.09, vol: 0.16, delay: idx * 0.075 });
    });
  }

  // Playful boing
  function playBoing() {
    playTone({ freq: 300, endFreq: 720, type: 'sine', duration: 0.16, vol: 0.22 });
    playTone({ freq: 580, endFreq: 860, type: 'triangle', duration: 0.14, vol: 0.16, delay: 0.12 });
  }

  // Victory fanfare
  function playVictory() {
    const melody = [
      { f: 523.25, d: 0.13, t: 0.00 },
      { f: 659.25, d: 0.13, t: 0.11 },
      { f: 783.99, d: 0.13, t: 0.22 },
      { f: 1046.5, d: 0.34, t: 0.34 },
      { f: 783.99, d: 0.13, t: 0.56 },
      { f: 1046.5, d: 0.45, t: 0.68 }
    ];
    melody.forEach(n => {
      playTone({ freq: n.f, type: 'triangle', duration: n.d, vol: 0.24, delay: n.t });
      playTone({ freq: n.f * 0.5, type: 'sine', duration: n.d, vol: 0.12, delay: n.t });
    });
    setTimeout(() => playMeow(1.15), 350);
  }

  // Cat unlock magical sparkle fanfare
  function playUnlock() {
    const arp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    arp.forEach((f, i) => {
      playTone({ freq: f, type: 'sine', duration: 0.28, vol: 0.2, delay: i * 0.065 });
      playTone({ freq: f * 2, type: 'triangle', duration: 0.16, vol: 0.07, delay: i * 0.065 + 0.02 });
    });
    setTimeout(() => playMeow(1.2), 450);
  }

  // Purchase chime
  function playPurchase() {
    playTone({ freq: 659.25, type: 'triangle', duration: 0.1, vol: 0.22, delay: 0 });
    playTone({ freq: 880, type: 'triangle', duration: 0.12, vol: 0.22, delay: 0.08 });
    playTone({ freq: 1174.66, type: 'sine', duration: 0.22, vol: 0.22, delay: 0.16 });
  }

  // Cozy Kawaii Pastel Music-Box Background Loop (C major pentatonic lullaby)
  const BGM_MELODY = [
    523.25, 659.25, 783.99, 659.25,  880.00, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99,  659.25, 0,      587.33, 0,
    659.25, 783.99, 880.00, 1046.5,  880.00, 783.99, 659.25, 523.25,
    587.33, 659.25, 523.25, 0,       523.25, 0,      0,      0
  ];
  const BGM_BASS = [
    261.63, 0, 0, 0,  220.00, 0, 0, 0,
    174.61, 0, 0, 0,  196.00, 0, 0, 0,
    261.63, 0, 0, 0,  220.00, 0, 0, 0,
    196.00, 0, 0, 0,  261.63, 0, 0, 0
  ];

  function playMusicNote(freq, vol, duration, type = 'sine') {
    const c = ensureContext();
    if (!c || !freq || vol <= 0.001) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      const mVol = musicGain();
      if (mVol <= 0.001 || !ctx || ctx.state !== 'running') return;
      const idx = musicStep % BGM_MELODY.length;
      const mel = BGM_MELODY[idx];
      const bass = BGM_BASS[idx];
      if (mel) playMusicNote(mel, mVol * 0.14, 0.42, 'sine');
      if (bass) playMusicNote(bass, mVol * 0.11, 0.95, 'triangle');
      musicStep++;
    }, 360);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function unlockAudio() {
    ensureContext();
    if (getSettings().musicEnabled) startMusic();
  }

  // Stronger, distinct Haptic Feedback Manager (with anti-overlap protection)
  let lastHapticAt = 0;
  const HAPTIC_PATTERNS = {
    click:    20,                       // Subtle tactile button press
    xMark:    38,                       // Clear crisp X-mark tap
    wrong:    [75, 45, 95],             // Noticeable double-buzz on wrong tile / mistake
    catFound: [45, 30, 68],             // Pleasant positive confirmation on correct cat spot
    lineDone: [55, 35, 85, 35, 60],     // Stronger milestone pulse (row/region/tube completed)
    levelWin: [80, 45, 105, 45, 145]    // Multi-stage celebratory victory pattern
  };

  function vibrate(pattern = 38) {
    const s = getSettings();
    if (!s.hapticsEnabled || !navigator.vibrate) return;
    const now = Date.now();
    if (now - lastHapticAt < 35) return; // Prevent overlapping vibration spam
    lastHapticAt = now;
    try {
      navigator.vibrate(0); // Cancel any stale vibration cleanly
      navigator.vibrate(pattern);
    } catch (_) {}
  }

  function haptic(type = 'click') {
    const pat = HAPTIC_PATTERNS[type];
    if (pat !== undefined) vibrate(pat);
  }

  return {
    unlockAudio,
    startMusic,
    stopMusic,
    vibrate,
    haptic,
    playClick,
    playMarkX,
    playReveal,
    playOops,
    playFishCoin,
    playMeow,
    playPurr,
    playEat,
    playBubbles,
    playBoing,
    playVictory,
    playUnlock,
    playPurchase
  };
})();
