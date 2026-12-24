(() => {
  'use strict';

  const STORAGE_KEY = 'crispsnap_snapbreak_v1';
  const LEVELS = [
    { id: 1, name: 'Cocoa Kitchen', duration: 75, lives: 5, target: 2500, stars: [2500, 4500, 7000], hazardChance: 0.08, speedMult: 0.80, spawnBase: 1.32, spawnMin: 0.62, goldBonus: 0, mintBonus: 0, armorStart: 12, bg: ['#3b2012', '#1d100a', '#120905'], grid: 'rgba(255,218,170,0.045)' },
    { id: 2, name: 'Wafer Factory', duration: 85, lives: 5, target: 5000, stars: [5000, 8200, 12000], hazardChance: 0.11, speedMult: 0.88, spawnBase: 1.22, spawnMin: 0.54, goldBonus: 0.02, mintBonus: 0, armorStart: 5, bg: ['#4a250e', '#24120a', '#140905'], grid: 'rgba(245,179,1,0.055)' },
    { id: 3, name: 'Mint Freezer', duration: 95, lives: 4, target: 8000, stars: [8000, 12500, 17500], hazardChance: 0.13, speedMult: 0.94, spawnBase: 1.15, spawnMin: 0.48, goldBonus: 0.02, mintBonus: 0.07, armorStart: 4, bg: ['#133c3e', '#142024', '#0b0e10'], grid: 'rgba(94,234,212,0.06)' },
    { id: 4, name: 'Golden Vault', duration: 105, lives: 4, target: 11500, stars: [11500, 17500, 24000], hazardChance: 0.15, speedMult: 1.00, spawnBase: 1.08, spawnMin: 0.44, goldBonus: 0.08, mintBonus: 0.02, armorStart: 3, bg: ['#4c3208', '#231607', '#130b04'], grid: 'rgba(255,209,102,0.07)' },
    { id: 5, name: 'Dark Roast Rush', duration: 115, lives: 4, target: 15500, stars: [15500, 22500, 30000], hazardChance: 0.18, speedMult: 1.06, spawnBase: 1.00, spawnMin: 0.40, goldBonus: 0.04, mintBonus: 0.03, armorStart: 2, bg: ['#471618', '#210c0d', '#110607'], grid: 'rgba(248,113,113,0.055)' },
    { id: 6, name: 'Master Kitchen', duration: 130, lives: 4, target: 21000, stars: [21000, 30000, 40000], hazardChance: 0.20, speedMult: 1.12, spawnBase: 0.94, spawnMin: 0.36, goldBonus: 0.06, mintBonus: 0.04, armorStart: 2, bg: ['#2f1b45', '#171024', '#0b0712'], grid: 'rgba(232,121,249,0.055)' },
  ];

  const MODES = {
    levels: { id: 'levels', label: 'Levels', duration: 75, lives: 5, hazardChance: 0.08, speedMult: 0.80, spawnBase: 1.32, spawnMin: 0.62, missPenalty: true },
    blitz: { id: 'blitz', label: 'Blitz 90s', duration: 90, lives: 0, hazardChance: 0.12, speedMult: 0.94, spawnBase: 1.18, spawnMin: 0.44, missPenalty: false },
    endless: { id: 'endless', label: 'Endless', duration: 0, lives: 5, hazardChance: 0.13, speedMult: 0.90, spawnBase: 1.25, spawnMin: 0.42, missPenalty: true },
    hardcore: { id: 'hardcore', label: 'Hardcore 60s', duration: 60, lives: 0, hazardChance: 0.19, speedMult: 1.10, spawnBase: 0.92, spawnMin: 0.34, missPenalty: false },
  };

  const seed = (rows) => rows.map(([name, score, combo]) => ({ name, score, combo, date: 'House', isSeed: true }));
  const SEED_BOARDS = {
    levels: seed([['Master Chef', 28500, 8], ['Vault King', 18400, 7], ['Mint Pro', 11200, 6], ['Wafer Ace', 6900, 5], ['Cocoa Starter', 3400, 3]]),
    blitz: seed([['Cocoa Ace', 14800, 8], ['Wafer Kid', 11200, 6], ['Caramel Pro', 8600, 5], ['Crisp Spark', 6200, 4], ['Gold Snap', 3900, 3]]),
    endless: seed([['Mint Drift', 18200, 8], ['Roast King', 13400, 7], ['Snap Streak', 8900, 5], ['Biscuit Run', 5400, 4], ['Sweet Start', 2800, 3]]),
    hardcore: seed([['Turbo Crisp', 13800, 8], ['Dark Roast', 10200, 6], ['Quick Foil', 7400, 5], ['Heat Rush', 4900, 4], ['First Bite', 2700, 3]]),
  };

  const ACHIEVEMENTS = [
    ['first_snap', 'First Crunch', 'Snap your first bar'],
    ['combo_5', 'On a Roll', 'Reach a x5 combo'],
    ['triple_swipe', 'Clean Sweep', '3+ bars in one swipe'],
    ['fever_on', 'Gold Rush', 'Trigger Gold Fever'],
    ['score_5k', 'High Roller', 'Score 5,000+ in a run'],
    ['rank_one', 'Top of the Tray', 'Claim #1 on any mode'],
    ['level_clear', 'Kitchen Pass', 'Clear any campaign level'],
    ['campaign_win', 'Master Chef', 'Beat Level 6'],
  ].map(([id, title, desc]) => ({ id, title, desc }));

  const BAR_SPECS = {
    classic: { points: 100, fever: 9, radius: 40, width: 92, height: 50, hp: 1 },
    wafer: { points: 140, fever: 12, radius: 38, width: 104, height: 38, hp: 1 },
    gold: { points: 320, fever: 24, radius: 42, width: 96, height: 52, hp: 1 },
    mint: { points: 180, fever: 14, radius: 39, width: 88, height: 48, hp: 1 },
    armored: { points: 250, fever: 18, radius: 44, width: 98, height: 58, hp: 2 },
    pinata: { points: 120, fever: 10, radius: 48, width: 94, height: 64, hp: 4 },
    hazard: { points: -150, fever: 0, radius: 35, width: 70, height: 70, hp: 1 },
  };

  const COMBO_TIERS = [[0, 1], [3, 2], [6, 3], [10, 4], [15, 5], [22, 8]];
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];
  const REDUCED_MOTION = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const MEME_STAMPS = ['SHEESH', 'CRISP', 'NO CAP', 'GOATED', 'W', 'CLEAN', 'BUSSIN'];
  const MEME_QUIPS = {
    first: [['meme-stonks', 'FIRST CRUNCH', 'STONKS', 'win'], ['meme-cat', 'OH WE LIVE', 'OK LET HIM COOK', '']],
    combo: [['meme-fire', 'COMBO HEATING UP', 'LET HIM COOK', 'win'], ['meme-stonks', 'MULTIPLIER UP', 'FREE POINTS FR', 'win']],
    maxCombo: [['meme-gigachad', 'X8 MAX COMBO', 'AURA +9999', 'win'], ['meme-gigachad', 'UNSTOPPABLE', 'BUILT DIFFERENT', 'win']],
    double: [['meme-stonks', 'DOUBLE SNAP', 'TOO EASY', '']],
    triple: [['meme-fire', 'TRIPLE SNAP', 'OH BABY A TRIPLE!', 'win']],
    mega: [['meme-gigachad', 'MEGA SWIPE', 'UNLIMITED POWER', 'win']],
    gold: [['meme-stonks', 'GOLD BAR', 'INFINITE PROFIT', 'win']],
    freeze: [['meme-bigbrain', 'MINT FREEZE', '200 IQ PLAY', 'freeze'], ['meme-bigbrain', 'TIME STOPPED', 'ZA WARUDO!', 'freeze']],
    pinata: [['meme-fire', 'PINATA POP', 'MONEY PRINTER BRR', 'win']],
    fever: [['meme-fire', 'GOLD FEVER 2X', 'ABSOLUTE CINEMA', 'win']],
    newBest: [['meme-gigachad', 'NEW BEST!', 'MAIN CHARACTER ENERGY', 'win']],
    hazard: [['meme-troll', 'BURNT BAR', 'L + RATIO + SKILL ISSUE', 'bad'], ['meme-surprised', 'WAIT WHAT?!', 'BRO TOUCHED BURNT', 'bad']],
    miss: [['meme-cry', 'DROPPED BAR', 'EMOTIONAL DAMAGE', 'bad'], ['meme-cry', 'LIFE LOST', 'MY COMBO NOOOO', 'bad']],
    urgent: [['meme-cat', '5 SECONDS LEFT', 'LOCK IN BRO!!', 'bad']],
    armor: [['meme-cat', 'FOIL ARMOR', 'BONK! HIT AGAIN', '']],
  };

  const defaultData = () => ({
    playerName: 'Player',
    muted: false,
    memesEnabled: true,
    volume: 0.8,
    selectedMode: 'levels',
    selectedLevel: 1,
    unlockedLevel: 1,
    levelStars: {},
    levelBest: {},
    personalBest: { levels: 0, blitz: 0, endless: 0, hardcore: 0 },
    boards: Object.fromEntries(Object.keys(SEED_BOARDS).map((k) => [k, SEED_BOARDS[k].map((e) => ({ ...e }))])),
    achievements: [],
  });

  function loadData() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!p) return defaultData();
      const b = defaultData();
      const unlocked = Math.max(1, Math.min(LEVELS.length, Number(p.unlockedLevel) || 1));
      const boards = {};
      for (const k of Object.keys(b.boards)) boards[k] = Array.isArray(p.boards?.[k]) ? p.boards[k].slice(0, 10) : b.boards[k];
      return {
        playerName: typeof p.playerName === 'string' && p.playerName.trim() ? p.playerName.trim().slice(0, 16) : b.playerName,
        muted: Boolean(p.muted),
        memesEnabled: typeof p.memesEnabled === 'boolean' ? p.memesEnabled : true,
        volume: typeof p.volume === 'number' ? Math.max(0, Math.min(1, p.volume)) : b.volume,
        selectedMode: MODES[p.selectedMode] ? p.selectedMode : 'levels',
        selectedLevel: Math.max(1, Math.min(unlocked, Number(p.selectedLevel) || 1)),
        unlockedLevel: unlocked,
        levelStars: p.levelStars && typeof p.levelStars === 'object' ? p.levelStars : {},
        levelBest: p.levelBest && typeof p.levelBest === 'object' ? p.levelBest : {},
        personalBest: { ...b.personalBest, ...(p.personalBest || {}) },
        boards,
        achievements: Array.isArray(p.achievements) ? p.achievements : [],
      };
    } catch { return defaultData(); }
  }

  let saveData = loadData();
  const persistData = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData)); } catch {} };

  const SoundEngine = (() => {
    let ctx = null, master = null, noiseBuf = null, feverTimer = null, feverStep = 0;

    function unlock() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = saveData.muted ? 0 : saveData.volume;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 0.5);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    const withAudio = (fn) => {
      const c = unlock();
      if (c && !saveData.muted) fn(c, c.currentTime);
    };

    const noise = (c, dur, freq, q, gain, type = 'bandpass', t = c.currentTime) => {
      if (!noiseBuf) return;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      f.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      src.connect(f).connect(g).connect(master);
      src.start(t);
      src.stop(t + dur + 0.01);
    };

    const tone = (c, f1, f2, dur, type, gain, t = c.currentTime) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.02);
    };

    const stopFeverGroove = () => { if (feverTimer !== null) { clearInterval(feverTimer); feverTimer = null; } };

    return {
      unlock,
      stopFeverGroove,
      applyVolume: () => master && ctx && master.gain.setTargetAtTime(saveData.muted ? 0 : saveData.volume, ctx.currentTime, 0.015),
      snap: (streak = 1) => withAudio((c, t) => {
        const j = 0.92 + Math.random() * 0.16;
        noise(c, 0.06, 3200 * j, 1.4, 0.36, 'highpass', t);
        noise(c, 0.095, 1150 * j, 2.2, 0.28, 'bandpass', t);
        tone(c, 230 * j, 76, 0.075, 'triangle', 0.22, t);
        const n = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(streak / 2))];
        tone(c, n, n * 1.01, 0.2, 'sine', 0.14, t + 0.01);
      }),
      crackFoil: () => withAudio((c, t) => { noise(c, 0.08, 4200, 3, 0.28, 'bandpass', t); tone(c, 540, 390, 0.08, 'square', 0.07, t); }),
      goldChime: () => withAudio((c, t) => {
        noise(c, 0.06, 3200, 1.4, 0.3, 'highpass', t);
        [880, 1108.73, 1318.51, 1760].forEach((f, i) => tone(c, f, f * 1.005, 0.32, 'triangle', 0.11, t + i * 0.035));
      }),
      mintFreeze: () => withAudio((c, t) => {
        noise(c, 0.32, 2200, 0.9, 0.18, 'bandpass', t);
        [1567.98, 1318.51, 1046.5, 783.99].forEach((f, i) => tone(c, f, f * 0.98, 0.28, 'sine', 0.11, t + i * 0.045));
      }),
      pinataPop: () => withAudio((c, t) => { tone(c, 420, 920, 0.12, 'triangle', 0.18, t); noise(c, 0.14, 2400, 1.2, 0.26, 'bandpass', t); }),
      multiSnap: (cnt) => withAudio((c, t) => {
        const b = cnt >= 4 ? 783.99 : cnt === 3 ? 659.25 : 587.33;
        [1, 1.25, 1.5, 2].slice(0, Math.min(4, cnt + 1)).forEach((r, i) => tone(c, b * r, b * r, 0.28, 'triangle', 0.13, t + i * 0.045));
      }),
      hazardHit: () => withAudio((c, t) => { tone(c, 150, 46, 0.28, 'sawtooth', 0.28, t); tone(c, 96, 36, 0.34, 'square', 0.16, t); noise(c, 0.24, 520, 0.9, 0.32, 'lowpass', t); }),
      missDrop: () => withAudio((c, t) => tone(c, 280, 160, 0.18, 'triangle', 0.16, t)),
      countdownTick: (go = false) => withAudio((c, t) => go ? (tone(c, 587.33, 587.33, 0.16, 'triangle', 0.15, t), tone(c, 880, 880, 0.34, 'triangle', 0.18, t + 0.04)) : tone(c, 440, 420, 0.09, 'triangle', 0.14, t)),
      urgentTick: (s) => withAudio((c) => { const p = 560 + (5 - s) * 65; tone(c, p, p * 0.96, 0.06, 'sine', 0.12); }),
      newBestFanfare: () => withAudio((c, t) => [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(c, f, f, 0.38, 'triangle', 0.16, t + i * 0.075))),
      finishChime: () => withAudio((c, t) => [523.25, 659.25, 783.99].forEach((f, i) => tone(c, f, f, i === 2 ? 0.45 : 0.25, 'triangle', i === 2 ? 0.16 : 0.14, t + i * 0.09))),
      uiClick: () => withAudio((c) => tone(c, 620, 480, 0.045, 'triangle', 0.07)),
      scoreTick: () => withAudio((c) => tone(c, 900 + Math.random() * 140, 860, 0.028, 'sine', 0.04)),
      startFeverGroove: () => {
        stopFeverGroove();
        withAudio((c, t) => {
          [440, 554.37, 659.25, 880].forEach((f) => tone(c, f, f, 0.32, 'sawtooth', 0.055, t));
          const bass = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
          feverStep = 0;
          feverTimer = setInterval(() => {
            if (!ctx || saveData.muted || state !== 'PLAYING' || feverTime <= 0) return;
            const now = ctx.currentTime;
            const n = bass[feverStep % bass.length];
            tone(ctx, n, n * 0.94, 0.14, 'triangle', 0.11, now);
            if (feverStep % 2 === 1) noise(ctx, 0.035, 6500, 1.5, 0.055, 'highpass', now);
            if (feverStep % 4 === 0) tone(ctx, 125, 48, 0.09, 'sine', 0.16, now);
            feverStep++;
          }, 227);
        });
      },
      memeBoom: () => withAudio((c, t) => { tone(c, 135, 34, 0.72, 'sine', 0.44, t); tone(c, 95, 28, 0.56, 'triangle', 0.24, t); noise(c, 0.18, 220, 0.8, 0.22, 'lowpass', t); }),
      memeAirhorn: () => withAudio((c, t) => [0, 0.14, 0.28].forEach((o, i) => [349.23, 355.5, 440, 523.25].forEach((f) => tone(c, f, f * 0.992, i === 2 ? 0.48 : 0.11, 'sawtooth', 0.065, t + o)))),
      memeBonk: () => withAudio((c, t) => { tone(c, 620, 195, 0.095, 'triangle', 0.34, t); tone(c, 310, 120, 0.08, 'sine', 0.22, t); noise(c, 0.035, 1600, 2.4, 0.16, 'bandpass', t); }),
      memeSadTrombone: () => withAudio((c, t) => [[293.66, 290, 0.28, 0], [277.18, 273, 0.28, 0.3], [261.63, 256, 0.28, 0.6], [246.94, 215, 0.68, 0.9]].forEach(([f1, f2, d, o]) => { tone(c, f1, f2, d, 'sawtooth', 0.085, t + o); tone(c, f1 * 0.5, f2 * 0.5, d, 'triangle', 0.08, t + o); })),
      memeWow: () => withAudio((c, t) => { tone(c, 392, 659.25, 0.16, 'triangle', 0.14, t); tone(c, 523.25, 1046.5, 0.24, 'sine', 0.12, t + 0.07); }),
    };
  })();

  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  const g = canvas.getContext('2d');
  const el = Object.fromEntries([
    'brandHomeBtn', 'headerHud', 'hudLevelWrap', 'hudLevel', 'hudScore', 'hudCombo', 'hudTimer', 'hudTimerLabel', 'hudLives',
    'memeToggleBtn', 'memeToggleText', 'openBoardBtn', 'muteBtn', 'muteIcon', 'pauseBtn',
    'rivalStrip', 'rivalStatus', 'rivalRank', 'rivalFill', 'rivalMarker', 'rivalProgressBar',
    'feverLabel', 'feverPct', 'feverTrack', 'feverFill', 'bannerLayer', 'memeStage', 'toastStack',
    'titleOverlay', 'modeSwitch', 'levelPicker', 'levelPickerSummary', 'levelTotalStars', 'levelGrid',
    'titleBestScore', 'titleTopScore', 'titlePlayerTag', 'startBtn', 'titleBoardBtn',
    'previewModeName', 'previewViewAllBtn', 'titleMiniBoard', 'titleAchieveSummary',
    'countdownOverlay', 'countdownNum', 'countdownSub', 'pauseOverlay', 'pauseMeta',
    'volumeSlider', 'volumeVal', 'resumeBtn', 'pauseRestartBtn', 'pauseBoardBtn', 'pauseHomeBtn',
    'gameOverOverlay', 'resultKicker', 'gameOverTitle', 'resultStars', 'finalScore', 'resultDelta',
    'resultMemeCard', 'resultMemeFace', 'resultMemeTop', 'resultMemeBot',
    'cmpRunBar', 'cmpBestBar', 'cmpTopBar', 'cmpRunVal', 'cmpBestVal', 'cmpTopVal',
    'statSnapped', 'statCombo', 'statMulti', 'statAccuracy', 'saveScoreForm', 'savePromptTitle',
    'savePromptSub', 'playerNameInput', 'resultSavedMsg', 'resultSavedText',
    'nextLevelBtn', 'nextLevelBtnText', 'playAgainBtn', 'resultBoardBtn', 'copyScoreBtn',
    'boardOverlay', 'closeBoardBtn', 'boardTabs', 'boardTableBody', 'achieveCount', 'achieveGrid',
    'defaultNameInput', 'resetBoardBtn', 'resetConfirm', 'confirmResetBtn', 'cancelResetBtn', 'stage',
  ].map((id) => [id, $(id)]));

  let viewW = 1280, viewH = 720, dpr = 1, state = 'TITLE';
  let currentMode = saveData.selectedMode || 'levels';
  let currentLevel = Math.max(1, Math.min(LEVELS.length, saveData.selectedLevel || 1));
  let activeBoardMode = currentMode;
  let score = 0, prevBest = 0, passedBest = false, goalBannerShown = false;
  let timeLeft = 75, elapsed = 0, lastUrgentInt = 6, lastUrgentMeme = false;
  let lives = 5, maxLives = 5, graceTime = 0, nextPinataAt = 26, nextLifeSnap = 25;
  let comboStreak = 0, comboTimer = 0, maxComboMult = 1, comboMult = 1;
  let feverMeter = 0, feverTime = 0, freezeTime = 0;
  let barsSnapped = 0, barsMissed = 0, hazardsHit = 0, bestMultiSnap = 0;
  let spawnTimer = 0.6, attractTimer = 0.4, hitstopTimer = 0, shakeMag = 0, damageFlash = 0, feverFlash = 0;
  let bgTime = 0, lastFrame = 0, countdownTimer = 0, lastCountdown = 4, countUpFrame = null;
  let runSaved = false, prevOverlay = 'TITLE', lastPtr = null, ptrDown = false, swipeCount = 0, lastMemeAt = 0, nextBarId = 1;
  let swipeHits = new Set(), trail = [], bars = [], halves = [], particles = [], popups = [], confetti = [];

  const getCfg = () => currentMode === 'levels' ? { ...MODES.levels, ...LEVELS[currentLevel - 1], label: `Level ${currentLevel} · ${LEVELS[currentLevel - 1].name}` } : MODES[currentMode];
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const esc = (s) => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  const topScoreOf = (m) => (saveData.boards[m]?.[0]?.score) || 0;
  const rankFor = (m, v) => (saveData.boards[m] || []).reduce((r, e) => r + (v <= e.score ? 1 : 0), 1);
  const multFor = (s) => COMBO_TIERS.reduce((m, [min, val]) => (s >= min ? val : m), 1);

  function showBanner(text, variant = '') {
    const n = document.createElement('div');
    n.className = 'banner-pop' + (variant ? ` is-${variant}` : '');
    n.textContent = text;
    el.bannerLayer.appendChild(n);
    while (el.bannerLayer.children.length > 2) el.bannerLayer.firstElementChild.remove();
    setTimeout(() => n.remove(), 1180);
  }

  function showToast(text) {
    const n = document.createElement('div');
    n.className = 'toast';
    n.textContent = text;
    el.toastStack.appendChild(n);
    while (el.toastStack.children.length > 3) el.toastStack.firstElementChild.remove();
    setTimeout(() => n.remove(), 2650);
  }

  function showMeme(kind, force = false, custom = null) {
    if (!saveData.memesEnabled && !force) return;
    const now = performance.now();
    if (!force && now - lastMemeAt < 2100) return;
    const item = custom || (MEME_QUIPS[kind] ? MEME_QUIPS[kind][Math.floor(Math.random() * MEME_QUIPS[kind].length)] : null);
    if (!item) return;
    const [face, top, bot, mood] = Array.isArray(item) ? item : [item.face, item.top, item.bot, item.mood];
    lastMemeAt = now;
    const c = document.createElement('div');
    c.className = 'meme-card' + (mood ? ` is-${mood}` : '');
    c.innerHTML = `<svg class="meme-face" aria-hidden="true"><use href="#${face}"/></svg><div class="meme-copy"><span class="meme-top">${esc(top)}</span><strong class="meme-bot">${esc(bot)}</strong></div>`;
    el.memeStage.innerHTML = '';
    el.memeStage.appendChild(c);
    setTimeout(() => c.parentNode === el.memeStage && c.remove(), 2250);
  }

  const clearMemes = () => { el.memeStage.innerHTML = ''; lastMemeAt = 0; };
  const popEl = (n) => { n.classList.remove('is-pop'); void n.offsetWidth; n.classList.add('is-pop'); setTimeout(() => n.classList.remove('is-pop'), 170); };

  function playMemeSfx(id) {
    SoundEngine.unlock();
    const map = {
      boom: ['memeBoom', ['meme-surprised', 'VINE BOOM', 'WHOA HOLD UP', 'bad'], () => (shakeMag = Math.max(shakeMag, REDUCED_MOTION ? 0 : 10))],
      horn: ['memeAirhorn', ['meme-gigachad', 'MLG AIRHORN', 'CERTIFIED MOMENT', 'win'], () => spawnConfetti(24)],
      bonk: ['memeBonk', ['meme-cat', 'BONK!', 'GO TO SNAP JAIL', '']],
      sad: ['memeSadTrombone', ['meme-cry', 'SAD TROMBONE', 'WAH WAH WAHH', 'bad']],
    };
    const m = map[id];
    if (!m) return;
    SoundEngine[m[0]]();
    showMeme(null, true, m[1]);
    if (m[2]) m[2]();
  }

  function unlockAch(id) {
    if (saveData.achievements.includes(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return;
    saveData.achievements.push(id);
    persistData();
    showToast(`Milestone unlocked: ${a.title}`);
  }

  function chooseBarType(attract = false) {
    const r = Math.random();
    if (attract) return r < 0.16 ? 'gold' : r < 0.30 ? 'mint' : r < 0.56 ? 'wafer' : 'classic';
    if (feverTime > 0) return r < 0.38 ? 'gold' : r < 0.45 ? 'mint' : r < 0.72 ? 'wafer' : 'classic';
    const cfg = getCfg();
    const hazProb = bars.filter((b) => b.type === 'hazard').length >= 2 ? 0 : cfg.hazardChance + Math.min(0.06, elapsed * 0.0009);
    const goldR = 0.09 + (cfg.goldBonus || 0);
    const mintR = 0.055 + (cfg.mintBonus || 0);
    if (r < hazProb && elapsed > 5) return 'hazard';
    if (r < hazProb + goldR) return 'gold';
    if (r < hazProb + goldR + mintR) return 'mint';
    if (r < hazProb + goldR + mintR + 0.08 && elapsed > (cfg.armorStart || 5)) return 'armored';
    if (r < hazProb + goldR + mintR + 0.115 && elapsed > 12 && !bars.some((b) => b.type === 'pinata')) return 'pinata';
    return r < hazProb + goldR + mintR + 0.42 ? 'wafer' : 'classic';
  }

  function spawnBar(forced = null, attract = false) {
    const type = forced || chooseBarType(attract);
    const s = BAR_SPECS[type];
    const cfg = getCfg();
    const sc = Math.max(0.76, Math.min(1.08, Math.min(viewW / 900, viewH / 640)));
    const mx = Math.max(66, viewW * 0.1);
    const x = mx + Math.random() * Math.max(120, viewW - mx * 2);
    const y = viewH + s.height * sc * 0.9;
    const gravity = 860 * Math.max(0.85, Math.min(1.12, viewH / 680));
    const peak = viewH * (type === 'pinata' ? 0.36 + Math.random() * 0.12 : 0.16 + Math.random() * 0.28);
    const vy = -Math.sqrt(2 * gravity * Math.max(220, y - peak)) * (attract ? 0.95 : cfg.speedMult * (0.94 + Math.random() * 0.12));
    bars.push({
      id: nextBarId++, type, x, y,
      vx: ((viewW * 0.5 - x) / viewW) * (240 + Math.random() * 140) + (Math.random() - 0.5) * 110,
      vy, gravity, angle: (Math.random() - 0.5) * 0.4, vAngle: (Math.random() - 0.5) * 3.1,
      w: s.width * sc, h: s.height * sc, radius: s.radius * sc, hp: s.hp, scale: sc,
      hitFlash: 0, hasEntered: false, shimmer: Math.random() * Math.PI * 2,
    });
  }

  function spawnWave() {
    const p = Math.min(1, elapsed / 38);
    const n = feverTime > 0 ? 2 + (Math.random() < 0.72 ? 1 : 0) + (Math.random() < 0.35 ? 1 : 0) : (p > 0.65 && Math.random() < 0.58 ? 3 : p > 0.22 && Math.random() < 0.62 ? 2 : Math.random() < 0.35 ? 2 : 1);
    for (let i = 0; i < n; i++) spawnBar();
  }

  function spawnParticles(x, y, colors, count, sMin = 80, sMax = 320, size = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, spd = sMin + Math.random() * (sMax - sMin);
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 90, size: size * (0.55 + Math.random() * 0.85), color: colors[i % colors.length], life: 0.42 + Math.random() * 0.36, maxLife: 0.78, rot: Math.random() * 6.28, vRot: (Math.random() - 0.5) * 10 });
    }
  }

  function spawnConfetti(count = 48) {
    const pal = ['#ffd166', '#f59e0b', '#fef08a', '#fff4e4', '#34d399', '#fb7185'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45, spd = 240 + Math.random() * 440;
      confetti.push({ x: viewW * 0.5 + (Math.random() - 0.5) * viewW * 0.42, y: viewH * 0.22 + (Math.random() - 0.5) * 60, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, w: 8 + Math.random() * 6, h: 4 + Math.random() * 5, color: pal[i % pal.length], rot: Math.random() * 6.28, vRot: (Math.random() - 0.5) * 12, life: 1.6 + Math.random() * 0.9 });
    }
  }

  const spawnPopup = (x, y, text, color = '#ffd166', size = 22) => popups.push({ x, y, vy: -86, text, color, size, life: 0.88, maxLife: 0.88 });

  function splitHalves(b, cutAngle) {
    const perp = cutAngle + Math.PI / 2;
    const base = { gold: '#d99b08', mint: '#149a8d', wafer: '#9c5628', pinata: '#c026d3' }[b.type] || '#6b3419';
    const rim = b.type === 'gold' ? '#fef08a' : b.type === 'mint' ? '#99f6e4' : '#ffd166';
    const core = b.type === 'gold' ? '#fff3b0' : b.type === 'mint' ? '#e6fffa' : '#f3d5a5';
    [-1, 1].forEach((side) => halves.push({
      x: b.x + Math.cos(perp) * side * 8, y: b.y + Math.sin(perp) * side * 8,
      vx: b.vx * 0.6 + Math.cos(perp) * side * (140 + Math.random() * 75), vy: b.vy * 0.5 - 75 + Math.sin(perp) * side * 40,
      gravity: b.gravity * 1.08, angle: b.angle, vAngle: b.vAngle + side * (4.2 + Math.random() * 2.4),
      w: b.w * 0.52, h: b.h, side, base, rim, core, life: 1,
    }));
  }

  function addScore(pts, x, y, color = '#ffd166', prefix = '+') {
    score = Math.max(0, score + pts);
    popEl(el.hudScore);
    spawnPopup(x, y, pts > 0 ? `${prefix}${fmt(pts)}` : fmt(pts), pts > 0 ? color : '#fca5a5', pts >= 400 ? 27 : pts > 0 ? 21 : 24);
    if (score >= 5000) unlockAch('score_5k');
    if (prevBest > 0 && !passedBest && score > prevBest) {
      passedBest = true;
      SoundEngine.newBestFanfare();
      if (saveData.memesEnabled) SoundEngine.memeAirhorn();
      showBanner('NEW PERSONAL BEST!', 'best');
      showMeme('newBest', true);
      spawnConfetti(60);
      shakeMag = Math.max(shakeMag, REDUCED_MOTION ? 0 : 8);
    }
  }

  function handleBarSnap(b, cutAngle = 0) {
    if (state !== 'PLAYING') return;
    const s = BAR_SPECS[b.type];
    const memes = saveData.memesEnabled;

    if (b.type === 'hazard') {
      b.remove = true;
      if (graceTime > 0) return spawnPopup(b.x, b.y - 10, 'SAVED!', '#99f6e4', 18);
      hazardsHit++;
      comboStreak = 0; comboTimer = 0; comboMult = 1; damageFlash = 0.72; graceTime = 1.25;
      shakeMag = REDUCED_MOTION ? 0 : 14; hitstopTimer = 0.05;
      SoundEngine.hazardHit();
      if (memes) SoundEngine.memeBoom();
      spawnParticles(b.x, b.y, ['#ef4444', '#f97316', '#291712', '#fde047'], 24, 120, 420, 8);
      addScore(-150, b.x, b.y - 10, '#fca5a5', '');
      if (memes) spawnPopup(b.x, b.y + 42, 'L + RATIO', '#fca5a5', 16);
      showBanner('BURNT!', 'bad');
      showMeme('hazard', true);
      if (MODES[currentMode].missPenalty) {
        lives = Math.max(0, lives - 1); updateLivesUI();
        if (lives <= 0) endGame();
      } else {
        timeLeft = Math.max(0, timeLeft - 1.5);
        spawnPopup(b.x, b.y + 22, '-1.5s', '#fca5a5', 20);
      }
      return;
    }

    b.hp -= 1; b.hitFlash = 0.16;
    if (b.hp > 0) {
      const m = comboMult * (feverTime > 0 ? 2 : 1);
      if (b.type === 'pinata') {
        SoundEngine.pinataPop(); addScore(s.points * m, b.x, b.y - 12, '#f9a8d4');
        spawnParticles(b.x, b.y, ['#f472b6', '#ffd166', '#38bdf8', '#a78bfa'], 14, 100, 340, 7);
        b.vy = Math.min(b.vy, -280);
      } else {
        SoundEngine.crackFoil(); if (memes) SoundEngine.memeBonk();
        addScore(90 * m, b.x, b.y - 12, '#fde68a');
        if (memes) spawnPopup(b.x, b.y + 26, 'BONK!', '#fde68a', 17);
        spawnParticles(b.x, b.y, ['#d4d4d8', '#ffd166', '#78350f'], 12, 90, 260, 6);
        showMeme('armor'); b.vy = Math.min(b.vy, -230);
      }
      shakeMag = Math.max(shakeMag, REDUCED_MOTION ? 0 : 4);
      return;
    }

    b.remove = true; barsSnapped++; unlockAch('first_snap');
    comboStreak++; comboTimer = 2.15;
    const prevM = comboMult;
    comboMult = multFor(comboStreak);
    maxComboMult = Math.max(maxComboMult, comboMult);
    if (comboMult >= 5) unlockAch('combo_5');
    if (comboMult > prevM) popEl(el.hudCombo);

    swipeCount++; bestMultiSnap = Math.max(bestMultiSnap, swipeCount);
    const ff = feverTime > 0 ? 2 : 1;
    let earned = s.points * comboMult * ff;

    if (barsSnapped === 1) showMeme('first');
    else if (comboMult >= 8 && prevM < 8) { showMeme('maxCombo', true); if (memes) SoundEngine.memeWow(); }
    else if (comboMult >= 3 && comboMult > prevM) showMeme('combo');

    if (b.type === 'gold') {
      SoundEngine.goldChime(); spawnParticles(b.x, b.y, ['#ffd166', '#fef08a', '#f59e0b', '#fff'], 26, 120, 420, 7);
      feverMeter = Math.min(100, feverMeter + s.fever); showMeme('gold');
    } else if (b.type === 'mint') {
      SoundEngine.mintFreeze(); freezeTime = Math.max(freezeTime, 3.6);
      showBanner('MINT FREEZE!', 'freeze'); showMeme('freeze', true);
      spawnParticles(b.x, b.y, ['#99f6e4', '#2dd4bf', '#fff'], 24, 110, 380, 7);
      feverMeter = Math.min(100, feverMeter + s.fever);
    } else if (b.type === 'pinata') {
      SoundEngine.goldChime(); if (memes) SoundEngine.memeAirhorn();
      earned += 450 * ff; showBanner('PINATA BURST!', 'best'); showMeme('pinata', true);
      spawnParticles(b.x, b.y, ['#f472b6', '#ffd166', '#38bdf8', '#34d399', '#fff'], 36, 150, 480, 8);
      spawnConfetti(26); feverMeter = Math.min(100, feverMeter + 26);
    } else {
      SoundEngine.snap(comboStreak);
      spawnParticles(b.x, b.y, b.type === 'wafer' ? ['#d9a066', '#f3d5a5', '#8b4513', '#ffd166'] : ['#7a3b1d', '#542611', '#d9a066', '#ffd166'], 18, 95, 340, 6.5);
      feverMeter = Math.min(100, feverMeter + (feverTime > 0 ? 0 : s.fever));
      if (memes && Math.random() < 0.24) spawnPopup(b.x, b.y + 26, MEME_STAMPS[Math.floor(Math.random() * MEME_STAMPS.length)], '#fde68a', 15);
    }

    splitHalves(b, cutAngle);
    addScore(earned, b.x, b.y - 10, b.type === 'gold' ? '#fef08a' : b.type === 'mint' ? '#99f6e4' : '#ffd166');
    hitstopTimer = 0.02; shakeMag = Math.max(shakeMag, REDUCED_MOTION ? 0 : (b.type === 'gold' ? 7 : 4.2));

    if (swipeCount === 2) { addScore(150 * ff, b.x, b.y - 44, '#fde68a', 'DOUBLE +'); SoundEngine.multiSnap(2); showMeme('double'); }
    else if (swipeCount === 3) { addScore(350 * ff, b.x, b.y - 48, '#fef08a', 'TRIPLE +'); showBanner('TRIPLE SNAP!'); showMeme('triple', true); SoundEngine.multiSnap(3); if (memes) SoundEngine.memeWow(); unlockAch('triple_swipe'); }
    else if (swipeCount >= 4) { addScore(600 * ff, b.x, b.y - 52, '#fef08a', 'MEGA +'); showBanner(`${swipeCount}X MEGA SNAP!`, 'best'); showMeme('mega', true); SoundEngine.multiSnap(4); if (memes) SoundEngine.memeAirhorn(); unlockAch('triple_swipe'); }

    if (feverMeter >= 100 && feverTime <= 0) {
      feverMeter = 100; feverTime = 6.5; feverFlash = 0.8;
      showBanner('GOLD FEVER · 2X!', 'best'); showMeme('fever', true); spawnConfetti(34);
      if (memes) SoundEngine.memeAirhorn();
      SoundEngine.startFeverGroove(); unlockAch('fever_on');
    }
  }

  function checkSlice(x1, y1, x2, y2, direct = false) {
    if (state !== 'PLAYING') return;
    const ang = Math.atan2(y2 - y1, x2 - x1), pad = direct ? 16 : 12;
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    for (let i = bars.length - 1; i >= 0; i--) {
      const b = bars[i];
      if (b.remove || swipeHits.has(b.id)) continue;
      const t = l2 ? Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / l2)) : 0;
      if (Math.hypot(b.x - (x1 + t * dx), b.y - (y1 + t * dy)) <= b.radius + pad) {
        swipeHits.add(b.id); handleBarSnap(b, ang);
      }
    }
    bars = bars.filter((b) => !b.remove);
  }

  function updateSim(dt) {
    bgTime += dt;
    shakeMag = Math.max(0, shakeMag - dt * 36);
    damageFlash = Math.max(0, damageFlash - dt * 2.2);
    feverFlash = Math.max(0, feverFlash - dt * 1.4);

    for (let i = trail.length - 1; i >= 0; i--) if ((trail[i].life -= dt * 5.2) <= 0) trail.splice(i, 1);
    for (let i = halves.length - 1; i >= 0; i--) {
      const h = halves[i]; h.vy += h.gravity * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.angle += h.vAngle * dt; h.life -= dt * 0.85;
      if (h.life <= 0 || h.y > viewH + 140) halves.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.vy += 680 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vRot * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i]; p.y += p.vy * dt; p.vy *= 0.94; p.life -= dt;
      if (p.life <= 0) popups.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i]; c.vy += 320 * dt; c.vx *= 0.99; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vRot * dt; c.life -= dt;
      if (c.life <= 0 || c.y > viewH + 60) confetti.splice(i, 1);
    }

    if (state === 'TITLE') {
      if ((attractTimer -= dt) <= 0) { spawnBar(null, true); attractTimer = 0.72 + Math.random() * 0.55; }
      for (let i = bars.length - 1; i >= 0; i--) {
        const b = bars[i]; b.vy += b.gravity * 0.72 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.angle += b.vAngle * 0.75 * dt; b.shimmer += dt * 2.5;
        if (b.y > viewH + 140) bars.splice(i, 1);
      }
      return;
    }

    if (state === 'COUNTDOWN') {
      countdownTimer -= dt;
      const v = Math.ceil(countdownTimer);
      if (v !== lastCountdown && v >= 1 && v <= 3) {
        lastCountdown = v; el.countdownNum.textContent = String(v);
        el.countdownNum.style.animation = 'none'; void el.countdownNum.offsetWidth; el.countdownNum.style.animation = '';
        el.countdownSub.textContent = v === 1 ? 'Get ready to snap!' : `Starting in ${v}...`;
        SoundEngine.countdownTick(false);
      }
      if (countdownTimer <= 0) { state = 'PLAYING'; el.countdownOverlay.hidden = true; SoundEngine.countdownTick(true); showBanner('SNAP!', 'best'); }
      return;
    }

    if (state !== 'PLAYING') return;
    if (hitstopTimer > 0) { hitstopTimer = Math.max(0, hitstopTimer - dt); return; }

    elapsed += dt;
    const ws = freezeTime > 0 ? 0.44 : 1;
    freezeTime = Math.max(0, freezeTime - dt);
    graceTime = Math.max(0, graceTime - dt);

    if (feverTime > 0) {
      feverTime = Math.max(0, feverTime - dt);
      feverMeter = (feverTime / 6.5) * 100;
      if (feverTime <= 0) { feverMeter = 0; SoundEngine.stopFeverGroove(); }
    }
    if (comboTimer > 0 && (comboTimer -= dt) <= 0) { comboStreak = 0; comboMult = 1; }

    const cfg = getCfg();
    if (cfg.duration > 0) {
      timeLeft = Math.max(0, timeLeft - dt * (freezeTime > 0 ? 0.65 : 1));
      if (timeLeft <= 5 && timeLeft > 0) {
        const si = Math.ceil(timeLeft);
        if (si !== lastUrgentInt) {
          lastUrgentInt = si; SoundEngine.urgentTick(si);
          if (!lastUrgentMeme) { lastUrgentMeme = true; showMeme('urgent', true); }
        }
      }
      if (timeLeft <= 0) return endGame();
    }

    if (elapsed >= nextPinataAt) { nextPinataAt = elapsed + 28; spawnBar('pinata'); showBanner('BONUS PINATA!', 'best'); SoundEngine.goldChime(); }
    if (currentMode === 'levels' && !goalBannerShown && score >= cfg.target) {
      goalBannerShown = true; showBanner('GOAL CLEARED! PUSH FOR 3★', 'best');
      SoundEngine.newBestFanfare(); if (saveData.memesEnabled) SoundEngine.memeAirhorn(); spawnConfetti(42);
    }
    if (cfg.missPenalty && barsSnapped >= nextLifeSnap) {
      nextLifeSnap += 25;
      if (lives < maxLives) { lives++; updateLivesUI(); showBanner('EXTRA LIFE +1!', 'freeze'); SoundEngine.goldChime(); }
    }

    if ((spawnTimer -= dt * (feverTime > 0 ? 1.32 : 1)) <= 0) {
      spawnWave();
      const ramp = Math.min(1, elapsed / Math.max(55, (cfg.duration || 80) * 0.78));
      spawnTimer = cfg.spawnBase - (cfg.spawnBase - cfg.spawnMin) * ramp + Math.random() * 0.22;
    }

    for (let i = bars.length - 1; i >= 0; i--) {
      const b = bars[i];
      b.vy += b.gravity * ws * dt; b.x += b.vx * ws * dt; b.y += b.vy * ws * dt; b.angle += b.vAngle * ws * dt; b.shimmer += dt * 3.8;
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.y < viewH - 30) b.hasEntered = true;
      if (b.hasEntered && b.y > viewH + 100) {
        if (b.type !== 'hazard') {
          barsMissed++;
          if (cfg.missPenalty && graceTime <= 0) {
            lives = Math.max(0, lives - 1); graceTime = 0.85; comboStreak = 0; comboMult = 1; damageFlash = 0.42;
            SoundEngine.missDrop(); if (saveData.memesEnabled) SoundEngine.memeBonk();
            showMeme('miss', true); updateLivesUI();
            if (lives <= 0) { bars.splice(i, 1); return endGame(); }
          }
        }
        bars.splice(i, 1);
      }
    }
    updateLiveHUD();
  }

  function rr(c, x, y, w, h, r) {
    const q = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + q, y);
    c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q);
    c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath();
  }

  function drawBg() {
    const fev = feverTime > 0 && state === 'PLAYING', frz = freezeTime > 0 && state === 'PLAYING';
    const lvl = currentMode === 'levels' ? LEVELS[currentLevel - 1] : null;
    const cols = fev ? ['#5a3609', '#2b180a', '#140b06'] : frz ? ['#0f3638', '#191d22', '#0e0c0a'] : lvl ? lvl.bg : ['#331c10', '#1d100a', '#120905'];
    const gr = g.createRadialGradient(viewW * 0.5, viewH * 0.25, 40, viewW * 0.5, viewH * 0.55, Math.max(viewW, viewH) * 0.8);
    gr.addColorStop(0, cols[0]); gr.addColorStop(0.55, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.fillRect(0, 0, viewW, viewH);

    g.save();
    g.strokeStyle = fev ? 'rgba(255,209,102,0.085)' : frz ? 'rgba(94,234,212,0.075)' : lvl ? lvl.grid : 'rgba(255,218,170,0.04)';
    g.lineWidth = 1;
    for (let x = -viewH; x < viewW + viewH; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + viewH * 0.65, viewH); g.stroke();
      g.beginPath(); g.moveTo(x + viewH * 0.65, 0); g.lineTo(x, viewH); g.stroke();
    }
    g.restore();

    if (fev && !REDUCED_MOTION) {
      g.save(); g.translate(viewW * 0.5, viewH * 0.9); g.rotate(bgTime * 0.22); g.fillStyle = 'rgba(255,209,102,0.06)';
      for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(-48, -viewH * 1.4); g.lineTo(48, -viewH * 1.4); g.closePath(); g.fill(); }
      g.restore();
    }
    if (damageFlash > 0) { g.fillStyle = `rgba(239,68,68,${damageFlash * 0.24})`; g.fillRect(0, 0, viewW, viewH); }
    if (feverFlash > 0) { g.fillStyle = `rgba(255,209,102,${feverFlash * 0.16})`; g.fillRect(0, 0, viewW, viewH); }
    if (frz) { g.strokeStyle = 'rgba(94,234,212,0.35)'; g.lineWidth = 10; g.strokeRect(5, 5, viewW - 10, viewH - 10); }
  }

  function drawBar(b) {
    g.save(); g.translate(b.x, b.y); g.rotate(b.angle);
    const { w, h, scale: sc, type } = b, hw = w / 2, hh = h / 2;
    g.fillStyle = 'rgba(0,0,0,0.36)'; rr(g, -hw + 3, -hh + 6, w, h, 10); g.fill();

    if (type === 'hazard') {
      g.fillStyle = '#241414'; g.strokeStyle = '#ef4444'; g.lineWidth = 2.6; g.beginPath();
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 10, r = b.radius * (i % 2 === 0 ? 1.04 : 0.78);
        i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath(); g.fill(); g.stroke();
      const xr = b.radius * 0.32; g.strokeStyle = '#fca5a5'; g.lineWidth = 4.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-xr, -xr); g.lineTo(xr, xr); g.moveTo(xr, -xr); g.lineTo(-xr, xr); g.stroke();
      const p = 0.65 + Math.sin(bgTime * 18) * 0.35;
      g.fillStyle = `rgba(251,191,36,${p})`; g.beginPath(); g.arc(0, -b.radius * 1.06, 5 + p * 3, 0, 6.28); g.fill();
      return g.restore();
    }

    if (type === 'pinata') {
      const pg = g.createLinearGradient(-hw, -hh, hw, hh);
      pg.addColorStop(0, '#ec4899'); pg.addColorStop(0.5, '#f59e0b'); pg.addColorStop(1, '#3b82f6');
      rr(g, -hw, -hh, w, h, 14); g.fillStyle = pg; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fef08a'; g.stroke();
      g.fillStyle = '#fff'; g.font = `800 ${Math.round(24 * sc)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${b.hp}x`, 0, 1);
      if (b.hitFlash > 0) { g.fillStyle = `rgba(255,255,255,${b.hitFlash * 3.5})`; rr(g, -hw, -hh, w, h, 14); g.fill(); }
      return g.restore();
    }

    const grad = g.createLinearGradient(-hw, -hh, hw, hh);
    const stops = type === 'gold' ? ['#fef08a', '#f59e0b', '#b45309'] : type === 'mint' ? ['#99f6e4', '#14b8a6', '#0f766e'] : type === 'armored' ? [b.hp === 2 ? '#52525b' : '#b45309', b.hp === 2 ? '#27272a' : '#78350f'] : type === 'wafer' ? ['#c27a3e', '#7c3f18'] : ['#964924', '#4f220e'];
    stops.length === 3 ? (grad.addColorStop(0, stops[0]), grad.addColorStop(0.48, stops[1]), grad.addColorStop(1, stops[2])) : (grad.addColorStop(0, stops[0]), grad.addColorStop(1, stops[1]));
    rr(g, -hw, -hh, w, h, 9); g.fillStyle = grad; g.fill();
    g.lineWidth = 2; g.strokeStyle = type === 'gold' ? '#fff7cc' : type === 'mint' ? '#ccfbf1' : type === 'armored' ? '#e4e4e7' : 'rgba(255,209,102,0.55)'; g.stroke();

    const cols = type === 'wafer' ? 3 : 2, cw = (w - 14 - 5 * (cols - 1)) / cols;
    for (let i = 0; i < cols; i++) {
      rr(g, -hw + 7 + i * (cw + 5), -hh + 7, cw, h - 14, 4);
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1.2; g.stroke();
    }
    g.strokeStyle = type === 'gold' ? 'rgba(255,255,255,0.65)' : 'rgba(255,209,102,0.42)';
    g.lineWidth = 1.8; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(0, -hh + 3); g.lineTo(0, hh - 3); g.stroke(); g.setLineDash([]);

    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (type === 'gold') { g.fillStyle = '#451a03'; g.font = `900 ${Math.round(22 * sc)}px system-ui, sans-serif`; g.fillText('★', 0, 1); }
    else if (type === 'mint') { g.fillStyle = '#fff'; g.font = `800 ${Math.round(22 * sc)}px system-ui, sans-serif`; g.fillText('❄', 0, 1); }
    else if (type === 'armored') { g.fillStyle = '#fff'; g.font = `800 ${Math.round(18 * sc)}px ui-monospace, monospace`; g.fillText(`${b.hp}x`, 0, 1); }

    const sx = -hw + (Math.sin(b.shimmer) * 0.5 + 0.5) * w;
    g.save(); rr(g, -hw, -hh, w, h, 9); g.clip();
    const sg = g.createLinearGradient(sx - 18, -hh, sx + 18, hh);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(sx - 24, -hh, 48, h); g.restore();
    if (b.hitFlash > 0) { g.fillStyle = `rgba(255,255,255,${b.hitFlash * 4})`; rr(g, -hw, -hh, w, h, 9); g.fill(); }
    g.restore();
  }

  function render() {
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shakeMag > 0.1 && !REDUCED_MOTION) g.translate((Math.random() - 0.5) * shakeMag * 2, (Math.random() - 0.5) * shakeMag * 2);
    drawBg();

    for (const h of halves) {
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, h.life)); g.translate(h.x, h.y); g.rotate(h.angle);
      rr(g, -h.w / 2, -h.h / 2, h.w, h.h, 6); g.fillStyle = h.base; g.fill(); g.lineWidth = 1.6; g.strokeStyle = h.rim; g.stroke();
      g.fillStyle = h.core; g.fillRect(h.side < 0 ? h.w / 2 - 4 : -h.w / 2, -h.h / 2 + 3, 4, h.h - 6); g.restore();
    }
    for (const b of bars) drawBar(b);
    for (const p of particles) {
      g.save(); g.globalAlpha = Math.max(0, p.life / p.maxLife); g.translate(p.x, p.y); g.rotate(p.rot);
      g.fillStyle = p.color; g.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8); g.restore();
    }
    for (const cf of confetti) {
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, cf.life)); g.translate(cf.x, cf.y); g.rotate(cf.rot);
      g.fillStyle = cf.color; g.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h); g.restore();
    }
    if (trail.length > 1) {
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = Math.max(0, Math.min(1, trail[i].life));
        g.strokeStyle = feverTime > 0 ? `rgba(254,240,138,${a * 0.9})` : `rgba(255,214,112,${a * 0.85})`;
        g.lineWidth = Math.max(1.5, a * 13); g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke();
        g.strokeStyle = `rgba(255,250,240,${a * 0.95})`;
        g.lineWidth = Math.max(1, a * 5); g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke();
      }
      g.restore();
    }
    for (const p of popups) {
      g.save(); g.globalAlpha = Math.max(0, p.life / p.maxLife);
      g.font = `800 ${p.size}px ui-monospace, Menlo, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(p.text, p.x + 1.5, p.y + 2);
      g.fillStyle = p.color; g.fillText(p.text, p.x, p.y); g.restore();
    }
    g.restore();
  }

  function updateMuteUI() {
    el.muteBtn.setAttribute('aria-pressed', String(saveData.muted));
    el.muteIcon.innerHTML = `<use href="#${saveData.muted ? 'icon-sound-off' : 'icon-sound-on'}"/>`;
    const pct = Math.round(saveData.volume * 100);
    el.volumeSlider.value = String(pct);
    el.volumeVal.textContent = `${pct}%`;
  }

  function updateMemeUI() {
    const on = Boolean(saveData.memesEnabled);
    el.memeToggleBtn.classList.toggle('is-on', on);
    el.memeToggleBtn.setAttribute('aria-pressed', String(on));
    el.memeToggleText.textContent = on ? 'Memes' : 'Muted';
  }

  function updateLivesUI() {
    const show = getCfg().missPenalty;
    el.hudLives.hidden = !show;
    if (show) el.hudLives.querySelectorAll('.life-bar').forEach((bar, i) => { bar.hidden = i >= maxLives; bar.classList.toggle('is-lost', i >= lives); });
  }

  function updateLiveHUD() {
    const cfg = getCfg(), isLvl = currentMode === 'levels';
    el.hudLevelWrap.hidden = !isLvl;
    if (isLvl) el.hudLevel.textContent = `L${currentLevel}`;
    el.hudScore.textContent = fmt(score);
    el.hudCombo.textContent = `x${comboMult}${feverTime > 0 ? '★' : ''}`;
    el.hudTimerLabel.textContent = cfg.duration > 0 ? 'Time' : 'Snapped';
    el.hudTimer.textContent = cfg.duration > 0 ? `${timeLeft.toFixed(1)}s` : fmt(barsSnapped);
    el.hudTimer.classList.toggle('is-urgent', cfg.duration > 0 && timeLeft <= 5 && state === 'PLAYING');

    if (isLvl) {
      const max = Math.max(cfg.stars[2], score, cfg.target);
      el.rivalFill.style.width = `${Math.min(100, (score / max) * 100)}%`;
      el.rivalFill.classList.toggle('is-passed', score >= cfg.target);
      el.rivalMarker.style.display = 'block';
      el.rivalMarker.style.left = `${Math.min(98, (cfg.target / max) * 100)}%`;
      el.rivalProgressBar.setAttribute('aria-valuenow', String(Math.round(Math.min(100, (score / cfg.target) * 100))));
      const st = score >= cfg.stars[2] ? 3 : score >= cfg.stars[1] ? 2 : score >= cfg.stars[0] ? 1 : 0;
      el.rivalStatus.textContent = st ? `Cleared! ${st}★ · 3★ at ${fmt(cfg.stars[2])}` : `${fmt(cfg.target - score)} to clear L${currentLevel} (${fmt(cfg.target)})`;
      el.rivalRank.textContent = `${st}/3 ★`;
    } else {
      const top = topScoreOf(currentMode), goal = Math.max(prevBest, 1000), scale = Math.max(goal * 1.15, score * 1.05, 1000);
      el.rivalFill.style.width = `${Math.min(100, (score / scale) * 100)}%`;
      el.rivalFill.classList.toggle('is-passed', prevBest > 0 && score > prevBest);
      el.rivalMarker.style.display = prevBest > 0 ? 'block' : 'none';
      el.rivalMarker.style.left = `${prevBest > 0 ? Math.min(98, (prevBest / scale) * 100) : 0}%`;
      el.rivalProgressBar.setAttribute('aria-valuenow', String(Math.round(Math.min(100, (score / goal) * 100))));
      el.rivalStatus.textContent = prevBest === 0 ? (score >= top && top > 0 ? 'New #1 Pace!' : `Chase #1: ${fmt(top)}`) : score > prevBest ? `New Best +${fmt(score - prevBest)}` : `${fmt(prevBest - score)} to beat Best (${fmt(prevBest)})`;
      const r = rankFor(currentMode, score);
      el.rivalRank.textContent = r <= 10 ? `Rank #${r}` : 'Rank #10+';
    }
    const fp = Math.round(Math.max(0, Math.min(100, feverMeter)));
    el.feverFill.style.width = `${fp}%`;
    el.feverTrack.classList.toggle('is-active', feverTime > 0);
    el.feverLabel.textContent = feverTime > 0 ? `Fever 2x · ${feverTime.toFixed(1)}s` : 'Gold Fever';
    el.feverPct.textContent = `${fp}%`;
  }

  function renderTitle() {
    const cfg = getCfg(), isLvl = currentMode === 'levels';
    el.modeSwitch.querySelectorAll('.mode-btn').forEach((b) => { const a = b.dataset.mode === currentMode; b.classList.toggle('is-active', a); b.setAttribute('aria-selected', String(a)); });
    el.levelPicker.hidden = !isLvl;
    if (isLvl) {
      const total = LEVELS.reduce((s, l) => s + (Number(saveData.levelStars[l.id]) || 0), 0);
      const act = LEVELS[currentLevel - 1];
      el.levelPickerSummary.textContent = `Level ${act.id} · ${act.name} (${act.duration}s)`;
      el.levelTotalStars.textContent = `${total} / ${LEVELS.length * 3} ★`;
      el.levelGrid.innerHTML = LEVELS.map((l) => {
        const ok = l.id <= saveData.unlockedLevel, st = Number(saveData.levelStars[l.id]) || 0;
        return `<button type="button" class="level-btn ${l.id === currentLevel ? 'is-active' : ''}" data-level="${l.id}" ${ok ? '' : 'disabled'}><span class="level-num">L${l.id}</span><span class="level-stars ${st ? '' : 'is-empty'}">${ok ? '★'.repeat(st) + '☆'.repeat(3 - st) : 'LOCK'}</span><span class="level-goal">${l.duration}s</span></button>`;
      }).join('');
    }
    el.titleBestScore.textContent = fmt(isLvl ? (saveData.levelBest[currentLevel] || 0) : (saveData.personalBest[currentMode] || 0));
    el.titleTopScore.textContent = fmt(topScoreOf(currentMode));
    el.titlePlayerTag.textContent = saveData.playerName;
    el.previewModeName.textContent = isLvl ? 'Levels' : cfg.label;
    el.titleAchieveSummary.textContent = `${saveData.achievements.length} / ${ACHIEVEMENTS.length} badges unlocked`;
    el.startBtn.querySelector('span').textContent = isLvl ? `Play Level ${currentLevel}` : 'Play Now';
    const list = (saveData.boards[currentMode] || []).slice(0, 5);
    el.titleMiniBoard.innerHTML = list.length ? list.map((r, i) => `<li class="${r.isSeed ? '' : 'is-user'}"><span class="mini-rank">#${i + 1}</span><span class="mini-name">${esc(r.name)}</span><span class="mini-score">${fmt(r.score)}</span></li>`).join('') : '<li><span class="mini-rank">—</span><span class="mini-name">No scores yet</span><span class="mini-score">0</span></li>';
  }

  function renderBoard() {
    el.boardTabs.querySelectorAll('.tab-btn').forEach((b) => { const a = b.dataset.mode === activeBoardMode; b.classList.toggle('is-active', a); b.setAttribute('aria-selected', String(a)); });
    const list = saveData.boards[activeBoardMode] || [];
    el.boardTableBody.innerHTML = list.length
      ? list.map((r, i) => `<tr class="${r.isSeed ? '' : 'is-user'}"><td class="board-rank ${i < 3 ? 'is-top' : ''}">#${i + 1}</td><td><strong>${esc(r.name)}</strong><span class="board-player-meta">${esc(r.date || '')}</span></td><td class="num">x${r.combo || 1}</td><td class="num"><strong>${fmt(r.score)}</strong></td></tr>`).join('')
      : '<tr><td colspan="4" style="text-align:center;color:var(--ink-dim);padding:26px;">No scores saved yet. Play a round to claim #1!</td></tr>';
    el.achieveCount.textContent = `${saveData.achievements.length} / ${ACHIEVEMENTS.length}`;
    el.achieveGrid.innerHTML = ACHIEVEMENTS.map((a) => {
      const ok = saveData.achievements.includes(a.id);
      return `<div class="achieve-item ${ok ? 'is-unlocked' : ''}"><strong>${ok ? '★ ' : ''}${esc(a.title)}</strong><span>${esc(a.desc)}</span></div>`;
    }).join('');
    el.defaultNameInput.value = saveData.playerName;
    el.resetConfirm.hidden = true; el.resetBoardBtn.hidden = false;
  }

  function openBoard(mode = currentMode) {
    SoundEngine.uiClick();
    if (state === 'PLAYING') pauseGame();
    prevOverlay = state; activeBoardMode = mode; renderBoard(); el.boardOverlay.hidden = false;
  }

  function closeBoard() {
    SoundEngine.uiClick(); el.boardOverlay.hidden = true;
    if (prevOverlay === 'TITLE') renderTitle();
  }

  function startRun() {
    SoundEngine.unlock(); SoundEngine.uiClick(); SoundEngine.stopFeverGroove();
    const cfg = getCfg();
    score = 0; prevBest = currentMode === 'levels' ? (saveData.levelBest[currentLevel] || 0) : (saveData.personalBest[currentMode] || 0);
    passedBest = false; goalBannerShown = false; timeLeft = cfg.duration; elapsed = 0;
    lastUrgentInt = 6; lastUrgentMeme = false; lives = cfg.lives; maxLives = cfg.lives || 5;
    graceTime = 0; nextPinataAt = 26; nextLifeSnap = 25; clearMemes();
    comboStreak = 0; comboTimer = 0; maxComboMult = 1; comboMult = 1; feverMeter = 0; feverTime = 0; freezeTime = 0;
    barsSnapped = 0; barsMissed = 0; hazardsHit = 0; bestMultiSnap = 0;
    spawnTimer = 0.25; hitstopTimer = 0; shakeMag = 0; damageFlash = 0; feverFlash = 0; runSaved = false;
    bars = []; halves = []; particles = []; popups = []; confetti = []; trail = [];
    el.titleOverlay.hidden = el.pauseOverlay.hidden = el.gameOverOverlay.hidden = el.boardOverlay.hidden = true;
    el.headerHud.hidden = el.rivalStrip.hidden = el.pauseBtn.hidden = el.countdownOverlay.hidden = false;
    state = 'COUNTDOWN'; countdownTimer = 2.6; lastCountdown = 4;
    updateLivesUI(); updateLiveHUD();
  }

  function pauseGame() {
    if (state !== 'PLAYING') return;
    state = 'PAUSED'; SoundEngine.stopFeverGroove();
    el.pauseMeta.textContent = `${getCfg().label} · Score ${fmt(score)}`;
    el.pauseOverlay.hidden = false;
  }

  function resumeGame() {
    if (state !== 'PAUSED') return;
    SoundEngine.uiClick(); el.pauseOverlay.hidden = true; state = 'PLAYING'; lastFrame = performance.now();
    if (feverTime > 0) SoundEngine.startFeverGroove();
  }

  function goToTitle() {
    SoundEngine.uiClick(); SoundEngine.stopFeverGroove(); clearMemes();
    if (countUpFrame) cancelAnimationFrame(countUpFrame);
    state = 'TITLE';
    el.headerHud.hidden = el.rivalStrip.hidden = el.pauseBtn.hidden = el.countdownOverlay.hidden = el.pauseOverlay.hidden = el.gameOverOverlay.hidden = el.boardOverlay.hidden = true;
    el.titleOverlay.hidden = false; bars = []; renderTitle();
  }

  function endGame() {
    SoundEngine.stopFeverGroove();
    if (countUpFrame) cancelAnimationFrame(countUpFrame);
    state = 'GAME_OVER'; el.pauseBtn.hidden = true;

    const cfg = getCfg(), isLvl = currentMode === 'levels';
    const stars = isLvl ? (score >= cfg.stars[2] ? 3 : score >= cfg.stars[1] ? 2 : score >= cfg.stars[0] ? 1 : 0) : 0;
    const cleared = isLvl && stars >= 1, beatBest = score > prevBest, oldBest = prevBest;

    if (isLvl) {
      if (score > (saveData.levelBest[currentLevel] || 0)) saveData.levelBest[currentLevel] = score;
      if (score > (saveData.personalBest.levels || 0)) saveData.personalBest.levels = score;
      if (stars > (Number(saveData.levelStars[currentLevel]) || 0)) saveData.levelStars[currentLevel] = stars;
      if (cleared) {
        unlockAch('level_clear');
        if (currentLevel === LEVELS.length) unlockAch('campaign_win');
        if (currentLevel < LEVELS.length && saveData.unlockedLevel < currentLevel + 1) saveData.unlockedLevel = currentLevel + 1;
      }
      persistData();
    } else if (beatBest) { saveData.personalBest[currentMode] = score; persistData(); }

    if (beatBest || cleared) { SoundEngine.newBestFanfare(); if (saveData.memesEnabled) SoundEngine.memeAirhorn(); spawnConfetti(68); }
    else if (score < 600 && saveData.memesEnabled) SoundEngine.memeSadTrombone();
    else SoundEngine.finishChime();

    const top = Math.max(topScoreOf(currentMode), score), pr = rankFor(currentMode, score);
    const total = barsSnapped + barsMissed + hazardsHit, acc = total ? Math.round((barsSnapped / total) * 100) : 0;

    el.resultKicker.textContent = isLvl ? `${cfg.label} · ${lives > 0 ? 'Completed' : 'Out of Lives'}` : `Run Complete · ${cfg.label}`;
    el.gameOverTitle.textContent = isLvl ? (cleared ? (stars === 3 ? '3-Star Masterpiece!' : `Level ${currentLevel} Cleared!`) : 'Level Failed — Retry!') : (beatBest ? 'New Personal Best!' : pr <= 3 ? 'Top 3 Finish!' : 'Sweet Break!');
    el.resultStars.hidden = !isLvl;
    if (isLvl) el.resultStars.innerHTML = [1, 2, 3].map((n) => `<span class="result-star ${n <= stars ? 'is-earned' : ''}">★</span>`).join('');
    el.nextLevelBtn.hidden = !(isLvl && cleared && currentLevel < LEVELS.length);
    if (!el.nextLevelBtn.hidden) el.nextLevelBtnText.textContent = `Level ${currentLevel + 1} →`;

    el.resultDelta.className = 'result-delta';
    if (isLvl) {
      el.resultDelta.textContent = stars === 3 ? `Perfect! All 3 stars on Level ${currentLevel}` : cleared ? `${fmt(cfg.stars[stars] - score)} pts to earn ${stars + 1}★` : `${fmt(cfg.target - score)} pts needed to clear Level ${currentLevel}`;
      el.resultDelta.classList.add(cleared ? 'is-win' : 'is-close');
    } else if (oldBest === 0) { el.resultDelta.textContent = 'First benchmark locked in'; el.resultDelta.classList.add('is-win'); }
    else if (beatBest) { el.resultDelta.textContent = `+${fmt(score - oldBest)} above your previous best`; el.resultDelta.classList.add('is-win'); }
    else { el.resultDelta.textContent = oldBest - score <= 600 ? `Only ${fmt(oldBest - score)} pts short of your best — so close!` : `${fmt(oldBest - score)} pts to beat your best`; el.resultDelta.classList.add('is-close'); }

    if (saveData.memesEnabled) {
      const [face, topTxt, botTxt, mood] = (stars === 3 || beatBest || pr === 1) ? ['meme-gigachad', isLvl ? `LEVEL ${currentLevel} CRUSHED` : `RANK #${pr} VERDICT`, 'ABSOLUTE CINEMA. GOATED.', 'win']
        : (isLvl && !cleared) ? ['meme-cry', 'SO CLOSE', 'RUN IT BACK. LOCK IN.', 'bad']
        : score < 600 ? ['meme-cat', 'HUH?', 'TRY SWIPING THE BARS BRO', 'bad']
        : hazardsHit >= 2 ? ['meme-troll', 'BURNT ENTHUSIAST', 'BRO REALLY ATE CHARCOAL', 'bad']
        : (oldBest > 0 && oldBest - score <= 600) ? ['meme-cry', 'SO CLOSE', 'PAIN. LITERALLY 1 MORE BAR.', 'bad']
        : (acc >= 85 && score >= 3000) ? ['meme-fire', 'CHEF APPROVED', 'CERTIFIED SNAPPER FR', 'win']
        : ['meme-stonks', 'DECENT RUN', 'STONKS. NOW RUN IT BACK.', ''];
      el.resultMemeCard.hidden = false;
      el.resultMemeCard.className = 'result-meme-card' + (mood ? ` is-${mood}` : '');
      el.resultMemeFace.innerHTML = `<use href="#${face}"/>`;
      el.resultMemeTop.textContent = topTxt;
      el.resultMemeBot.textContent = botTxt;
    } else el.resultMemeCard.hidden = true;

    const sm = Math.max(top, oldBest, score, 1000);
    el.cmpRunVal.textContent = fmt(score); el.cmpBestVal.textContent = fmt(Math.max(oldBest, score)); el.cmpTopVal.textContent = fmt(top);
    el.cmpRunBar.style.width = el.cmpBestBar.style.width = el.cmpTopBar.style.width = '0%';
    requestAnimationFrame(() => {
      el.cmpRunBar.style.width = `${Math.max(2, (score / sm) * 100)}%`;
      el.cmpBestBar.style.width = `${Math.max(2, (Math.max(oldBest, score) / sm) * 100)}%`;
      el.cmpTopBar.style.width = `${Math.max(2, (top / sm) * 100)}%`;
    });

    el.statSnapped.textContent = fmt(barsSnapped); el.statCombo.textContent = `x${maxComboMult}`;
    el.statMulti.textContent = String(Math.max(1, bestMultiSnap)); el.statAccuracy.textContent = `${acc}%`;

    const canSave = score > 0 && pr <= 10;
    el.saveScoreForm.hidden = !canSave; el.resultSavedMsg.hidden = canSave;
    if (canSave) {
      el.savePromptTitle.textContent = pr === 1 ? 'Claim #1 Spot!' : 'Top 10 Finish — Save Your Score';
      el.savePromptSub.textContent = `Projected rank #${pr}`;
      el.playerNameInput.value = saveData.playerName;
    } else {
      el.resultSavedText.textContent = score === 0 ? 'Snap a bar to earn a spot on the leaderboard!' : `Rank #${pr} — beat ${fmt(saveData.boards[currentMode]?.[9]?.score || 0)} to enter Top 10`;
    }

    el.gameOverOverlay.hidden = false; el.finalScore.textContent = '0';
    const dur = REDUCED_MOTION ? 10 : 720, t0 = performance.now();
    let lt = 0;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      el.finalScore.textContent = fmt(score * (1 - Math.pow(1 - t, 3)));
      if (t < 1) { if (now - lt > 75 && score > 0) { SoundEngine.scoreTick(); lt = now; } countUpFrame = requestAnimationFrame(tick); }
      else el.finalScore.textContent = fmt(score);
    };
    countUpFrame = requestAnimationFrame(tick);
  }

  function saveScore(raw) {
    if (runSaved || score <= 0) return;
    const name = (raw || '').trim().slice(0, 16) || 'Player';
    saveData.playerName = name;
    const list = (saveData.boards[currentMode] || []).slice();
    const entry = { name, score, combo: maxComboMult, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), isSeed: false };
    list.push(entry); list.sort((a, b) => b.score - a.score);
    saveData.boards[currentMode] = list.slice(0, 10);
    const rk = saveData.boards[currentMode].indexOf(entry) + 1;
    if (rk === 1) unlockAch('rank_one');
    persistData(); runSaved = true;
    el.saveScoreForm.hidden = true; el.resultSavedMsg.hidden = false;
    el.resultSavedText.textContent = rk > 0 ? `Saved as ${name} at Rank #${rk}!` : `Score saved for ${name}!`;
    SoundEngine.goldChime(); showToast(`Saved #${rk} on ${getCfg().label}`); renderTitle();
  }

  const coords = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const endPtr = () => { ptrDown = false; lastPtr = null; swipeHits.clear(); swipeCount = 0; };
  canvas.addEventListener('pointerdown', (e) => {
    SoundEngine.unlock(); if (state !== 'PLAYING') return;
    ptrDown = true; swipeHits.clear(); swipeCount = 0;
    const pt = coords(e); lastPtr = pt; trail.push({ ...pt, life: 1 }); checkSlice(pt.x, pt.y, pt.x, pt.y, true);
    try { canvas.setPointerCapture?.(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptrDown || state !== 'PLAYING') return;
    const pt = coords(e); if (lastPtr) checkSlice(lastPtr.x, lastPtr.y, pt.x, pt.y);
    lastPtr = pt; trail.push({ ...pt, life: 1 }); if (trail.length > 26) trail.shift();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => canvas.addEventListener(ev, endPtr));

  document.addEventListener('keydown', (e) => {
    const typing = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === 'Escape') {
      if (!el.boardOverlay.hidden) return closeBoard();
      return state === 'PLAYING' ? pauseGame() : state === 'PAUSED' && resumeGame();
    }
    if (typing) return;
    const k = e.key.toLowerCase();
    if (k === 'm') { saveData.muted = !saveData.muted; persistData(); SoundEngine.applyVolume(); updateMuteUI(); showToast(saveData.muted ? 'Sound muted' : 'Sound on'); }
    else if (k === 'p') state === 'PLAYING' ? pauseGame() : state === 'PAUSED' && resumeGame();
    else if (k === 'x') { saveData.memesEnabled = !saveData.memesEnabled; persistData(); updateMemeUI(); if (!saveData.memesEnabled) clearMemes(); showToast(saveData.memesEnabled ? 'Memes ON' : 'Memes OFF'); }
    else if (k === 'r' && /PLAYING|PAUSED|GAME_OVER/.test(state)) startRun();
    else if ((k === ' ' || k === 'enter') && el.boardOverlay.hidden && /TITLE|GAME_OVER/.test(state)) { e.preventDefault(); startRun(); }
  });

  el.modeSwitch.addEventListener('click', (e) => { const b = e.target.closest('.mode-btn'); if (!b) return; SoundEngine.unlock(); SoundEngine.uiClick(); currentMode = saveData.selectedMode = b.dataset.mode; persistData(); renderTitle(); });
  el.boardTabs.addEventListener('click', (e) => { const b = e.target.closest('.tab-btn'); if (!b) return; SoundEngine.uiClick(); activeBoardMode = b.dataset.mode; renderBoard(); });
  el.levelGrid.addEventListener('click', (e) => { const b = e.target.closest('.level-btn'); if (!b || b.disabled) return; SoundEngine.unlock(); SoundEngine.uiClick(); currentLevel = saveData.selectedLevel = Number(b.dataset.level) || 1; persistData(); renderTitle(); });
  el.nextLevelBtn.addEventListener('click', () => { if (currentLevel < LEVELS.length) { currentLevel = saveData.selectedLevel = currentLevel + 1; persistData(); } startRun(); });
  [el.startBtn, el.playAgainBtn, el.pauseRestartBtn].forEach((b) => b.addEventListener('click', startRun));
  el.resumeBtn.addEventListener('click', resumeGame);
  el.pauseHomeBtn.addEventListener('click', goToTitle);
  el.brandHomeBtn.addEventListener('click', () => (state === 'PLAYING' ? pauseGame() : goToTitle()));
  el.pauseBtn.addEventListener('click', () => (state === 'PLAYING' ? pauseGame() : state === 'PAUSED' && resumeGame()));
  el.memeToggleBtn.addEventListener('click', () => {
    SoundEngine.unlock(); saveData.memesEnabled = !saveData.memesEnabled; persistData(); updateMemeUI();
    if (saveData.memesEnabled) { SoundEngine.memeWow(); showMeme(null, true, ['meme-gigachad', 'MEMES ENABLED', 'WE ARE SO BACK', 'win']); }
    else { clearMemes(); showToast('Memes turned off'); }
  });
  document.querySelectorAll('[data-meme-sfx]').forEach((b) => b.addEventListener('click', () => playMemeSfx(b.dataset.memeSfx)));
  el.muteBtn.addEventListener('click', () => { SoundEngine.unlock(); saveData.muted = !saveData.muted; persistData(); SoundEngine.applyVolume(); updateMuteUI(); });
  el.volumeSlider.addEventListener('input', (e) => { SoundEngine.unlock(); saveData.volume = Number(e.target.value) / 100; if (saveData.volume > 0) saveData.muted = false; persistData(); SoundEngine.applyVolume(); updateMuteUI(); });
  [el.openBoardBtn, el.titleBoardBtn, el.previewViewAllBtn, el.pauseBoardBtn, el.resultBoardBtn].forEach((b) => b.addEventListener('click', () => openBoard(currentMode)));
  el.closeBoardBtn.addEventListener('click', closeBoard);
  el.boardOverlay.addEventListener('click', (e) => { if (e.target === el.boardOverlay) closeBoard(); });
  el.saveScoreForm.addEventListener('submit', (e) => { e.preventDefault(); saveScore(el.playerNameInput.value); });
  el.defaultNameInput.addEventListener('change', () => { saveData.playerName = el.defaultNameInput.value.trim().slice(0, 16) || 'Player'; el.defaultNameInput.value = saveData.playerName; persistData(); renderTitle(); });
  el.resetBoardBtn.addEventListener('click', () => { SoundEngine.uiClick(); el.resetBoardBtn.hidden = true; el.resetConfirm.hidden = false; });
  el.cancelResetBtn.addEventListener('click', () => { SoundEngine.uiClick(); el.resetConfirm.hidden = true; el.resetBoardBtn.hidden = false; });
  el.confirmResetBtn.addEventListener('click', () => {
    SoundEngine.uiClick(); saveData = { ...defaultData(), playerName: saveData.playerName, muted: saveData.muted, volume: saveData.volume, memesEnabled: saveData.memesEnabled };
    saveData.boards = { levels: [], blitz: [], endless: [], hardcore: [] }; currentLevel = 1;
    persistData(); renderBoard(); renderTitle(); showToast('Leaderboards & levels reset');
  });
  el.copyScoreBtn.addEventListener('click', () => {
    const txt = `Snap Break (${getCfg().label}) — Score: ${fmt(score)} | Max Combo: x${maxComboMult} | Best Multi: ${Math.max(1, bestMultiSnap)} | Can you beat my best?`;
    navigator.clipboard?.writeText ? navigator.clipboard.writeText(txt).then(() => showToast('Score copied to clipboard!')).catch(() => showToast('Could not copy automatically.')) : showToast(txt);
  });

  function resize() {
    const r = el.stage.getBoundingClientRect();
    viewW = Math.max(320, Math.floor(r.width)); viewH = Math.max(240, Math.floor(r.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(viewW * dpr); canvas.height = Math.floor(viewH * dpr);
  }
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - (lastFrame || now)) / 1000));
    lastFrame = now; updateSim(dt); render(); requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize(); updateMuteUI(); updateMemeUI(); renderTitle();
  for (let i = 0; i < 3; i++) { spawnBar(null, true); bars[i].y = viewH * (0.35 + i * 0.18); }
  requestAnimationFrame(loop);
})();
