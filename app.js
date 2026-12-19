"use strict";
/* Multiply Mayhem v3 — original studio-grade times-tables fluency app.
   Premium performer roster artwork ships locally in characters/.
   Progress stays on this device. */

const STORAGE_KEY = "multiply-mayhem-v3";
const LEGACY_KEYS = ["multiply-mayhem-v2", "multiply-mayhem-v1"];
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fmtMs = (ms) => ms == null || !isFinite(ms) ? "—" : `${(ms / 1000).toFixed(1)}s`;

/* ---------------- Performer roster + Studio catalogue ---------------- */
const PERFORMERS = [
  { id: "kade", name: "Kade", trait: "Voltage green · precision player", img: "characters/kade.webp", accent: "#c8f542", cost: 0 },
  { id: "lyra", name: "Lyra", trait: "Magenta storm · fearless lead", img: "characters/lyra.webp", accent: "#ff4d8d", cost: 0 },
  { id: "zola", name: "Zola", trait: "Cyan current · rhythm ace", img: "characters/zola.webp", accent: "#39d5e8", cost: 0 },
  { id: "dante", name: "Dante", trait: "Amber groove · cool under pressure", img: "characters/dante.webp", accent: "#ffb02e", cost: 350 },
  { id: "mira", name: "Mira", trait: "Violet surge · headline energy", img: "characters/mira.webp", accent: "#a78bfa", cost: 550 },
  { id: "soren", name: "Soren", trait: "Silver-blue · ice-cold accuracy", img: "characters/soren.webp", accent: "#93c5fd", cost: 800 }
];
const STAGE_THEMES = [
  { id: "theme-studio", name: "Studio Lights", desc: "Lime and cyan house rig", cost: 0, a: "#c8f542", b: "#39d5e8" },
  { id: "theme-magenta", name: "Magenta Heat", desc: "Pink spotlights, main-stage glow", cost: 180, a: "#ff4d8d", b: "#ff8a5c" },
  { id: "theme-ultraviolet", name: "Ultraviolet", desc: "Deep violet arena wash", cost: 260, a: "#a78bfa", b: "#ff4d8d" },
  { id: "theme-amber", name: "Amber Encore", desc: "Warm gold festival lights", cost: 320, a: "#ffb02e", b: "#ff7847" },
  { id: "theme-ice", name: "Ice Blue", desc: "Cold silver-blue beams", cost: 420, a: "#93c5fd", b: "#39d5e8" }
];
const FRAMES = [
  { id: "frame-none", name: "Clean Frame", desc: "No border, just the performer", cost: 0 },
  { id: "frame-neon", name: "Neon Edge", desc: "Electric lime outline and glow", cost: 120 },
  { id: "frame-chrome", name: "Chrome Plate", desc: "Polished silver stage frame", cost: 240 },
  { id: "frame-star", name: "Headliner Gold", desc: "Gold frame for top billing", cost: 400 },
  { id: "frame-prism", name: "Prism", desc: "Full-spectrum light frame", cost: 600 }
];
/* v1/v2 wardrobe prices, used once to refund owned gear on migration. */
const LEGACY_ITEM_COSTS = {
  "hair-long": 60, "hair-mohawk": 90, "hair-bun": 50, "hair-curly": 70, "hair-spiky": 40,
  "out-jacket": 120, "out-hoodie": 80, "out-star": 200, "out-flame": 150, "out-denim": 100,
  "gtr-red": 140, "gtr-teal": 140, "gtr-gold": 300, "gtr-purple": 220, "gtr-pink": 180,
  "acc-star-glasses": 40, "acc-cap": 60, "acc-phones": 90, "acc-crown": 250
};
const performerById = (id) => PERFORMERS.find((x) => x.id === id) || PERFORMERS[0];
const themeById = (id) => STAGE_THEMES.find((x) => x.id === id) || STAGE_THEMES[0];
const RANKS = [
  { min: 0, name: "Garage Rookie" }, { min: 60, name: "Session Player" },
  { min: 180, name: "Club Regular" }, { min: 400, name: "Arena Act" },
  { min: 800, name: "Headliner" }, { min: 1500, name: "Multiplication Legend" }
];
const ACHIEVEMENTS = [
  { id: "first-session", name: "First Take", desc: "Finish any session", mark: "◆" },
  { id: "correct-100", name: "Century", desc: "100 correct answers in total", mark: "100" },
  { id: "correct-500", name: "Five Hundred", desc: "500 correct answers in total", mark: "500" },
  { id: "streak-10", name: "On Fire", desc: "Reach a 10-answer streak", mark: "×10" },
  { id: "arena-win", name: "Arena Winner", desc: "Finish first in Arena", mark: "1st" },
  { id: "festival", name: "Festival Set", desc: "Complete all three Festival rounds", mark: "III" },
  { id: "sharp", name: "Sharp", desc: "90% accuracy in a 20+ question session", mark: "90%" },
  { id: "fast", name: "Fast Hands", desc: "Average under 2.5s in a 15+ question session", mark: "2.5s" },
  { id: "collector", name: "Roster Collector", desc: "Unlock 8 performers, themes or frames", mark: "8" },
  { id: "correct-1000", name: "Thousand Club", desc: "1,000 correct answers in total", mark: "1k" },
  { id: "streak-15", name: "Inferno", desc: "Reach a 15-answer streak", mark: "×15" },
  { id: "legend-win", name: "Legend Slayer", desc: "Win an Arena race on Legend", mark: "L" },
  { id: "soundcheck-star", name: "Soundcheck Star", desc: "90% accuracy in a full Soundcheck", mark: "★" },
  { id: "full-roster", name: "Full Roster", desc: "Unlock all six performers", mark: "6" },
  { id: "streak-3days", name: "Three-Day Streak", desc: "Play on three days in a row", mark: "3d" }
];
const MODES = [
  { id: "arena", kicker: "Race · 60 seconds", name: "Arena", glyph: "A", featured: true,
    blurb: "Race three rival performers. Every correct answer moves you up the board — speed and streaks decide the placing." },
  { id: "studio", kicker: "Timed fluency · 60 seconds", name: "Studio Session", glyph: "S",
    blurb: "The core workout. Sixty seconds, adaptive questions, score built on speed and accuracy." },
  { id: "soundcheck", kicker: "Diagnostic · 22 questions", name: "Soundcheck", glyph: "?",
    blurb: "Two questions from every table to find the facts that need work, then target them." },
  { id: "festival", kicker: "Challenge · 3 rounds", name: "Festival", glyph: "F",
    blurb: "Three escalating 30-second rounds, from warm-up tables to the full headline set." },
  { id: "practice", kicker: "Untimed · your pace", name: "Garage Practice", glyph: "P",
    blurb: "No clock. Pick tables or level up the facts you miss until they stick." }
];

/* ---------------- State + v1 migration ---------------- */
function defaultState() {
  return {
    version: 3, rev: 0, profileCreated: false, stageName: "Nova", coins: 60,
    performerId: "kade", ownedPerformers: ["kade", "lyra", "zola"],
    stageTheme: "theme-studio", ownedThemes: ["theme-studio"],
    frame: "frame-none", ownedFrames: ["frame-none"],
    gigs: {}, facts: {}, totalAnswered: 0, totalCorrect: 0, totalMs: 0,
    settings: { sound: true, haptics: true, reducedMotion: false },
    practiceTables: [2, 5, 10], sessions: [], achievements: [],
    daily: { date: todayKey(), answered: 0, goal: 30, streakDays: 0, lastPlayedDate: null },
    best: {}
  };
}
/* Imported/stored state is untrusted: every field is whitelisted,
   coerced and clamped here, so a crafted backup cannot execute script,
   brick the profile, or mint coins. Unknown fields are dropped. */
const clampInt = (v, lo, hi, def) => { const n = Number(v); return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : (def || 0); };
const cleanName = (v) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 18);
const validDateKey = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
function normaliseFacts(rawFacts) {
  const out = {};
  if (!rawFacts || typeof rawFacts !== "object" || Array.isArray(rawFacts)) return out;
  for (const [key, f] of Object.entries(rawFacts)) {
    if (!/^([2-9]|1[0-2])x([2-9]|1[0-2])$/.test(key) || !f || typeof f !== "object") continue;
    const seen = clampInt(f.seen, 0, 100000);
    if (!seen) continue;
    const correct = clampInt(f.correct, 0, seen);
    out[key] = {
      seen, correct,
      wrong: clampInt(f.wrong, 0, seen - correct),
      totalMs: clampInt(f.totalMs, 0, seen * 180000),
      bestMs: f.bestMs == null ? null : clampInt(f.bestMs, 0, 180000),
      lastWrongAt: Number.isFinite(Number(f.lastWrongAt)) && f.lastWrongAt != null ? Number(f.lastWrongAt) : null
    };
  }
  return out;
}
function normaliseSessions(rawSessions) {
  if (!Array.isArray(rawSessions)) return [];
  const modeName = (id) => (MODES.find((m) => m.id === id) || {}).name;
  return rawSessions.filter((x) => x && typeof x === "object" && modeName(x.mode)).map((x) => {
    const answered = clampInt(x.answered, 0, 10000);
    const correct = clampInt(x.correct, 0, answered);
    const date = typeof x.date === "string" && !Number.isNaN(Date.parse(x.date)) ? x.date : new Date(0).toISOString();
    return {
      date, mode: x.mode, title: modeName(x.mode),
      score: clampInt(x.score, 0, 10000000), correct, answered,
      accuracy: answered ? Math.round(100 * correct / answered) : 0,
      avgMs: x.avgMs == null ? null : clampInt(x.avgMs, 0, 180000),
      coins: clampInt(x.coins, 0, 100000),
      place: [1,2,3,4].includes(Number(x.place)) ? Number(x.place) : null
    };
  }).slice(0, 30);
}
function normaliseState(raw, migrated) {
  const base = defaultState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const rawVersion = clampInt(raw.version, 0, 99, 1) || 1;
  const isLegacy = migrated || rawVersion < 3 || !!raw.avatar;
  /* Legacy gear refund: once, deduplicated, known items only, and only
     for genuinely old saves — a crafted v3 file cannot re-mint it. */
  const legacyRefund = rawVersion < 3 && Array.isArray(raw.owned)
    ? [...new Set(raw.owned)].reduce((sum, id) => sum + (LEGACY_ITEM_COSTS[id] || 0), 0) : 0;
  const validIds = (list, catalogue, fallback) => {
    const ids = Array.isArray(list) ? list.filter((id) => catalogue.some((x) => x.id === id)) : [];
    return [...new Set([...fallback, ...ids])];
  };
  const ownedPerformers = validIds(raw.ownedPerformers, PERFORMERS, base.ownedPerformers);
  const ownedThemes = validIds(raw.ownedThemes, STAGE_THEMES, base.ownedThemes);
  const ownedFrames = validIds(raw.ownedFrames, FRAMES, base.ownedFrames);
  const facts = normaliseFacts(raw.facts);
  const totalAnswered = clampInt(raw.totalAnswered, 0, 10000000);
  const rawSettings = raw.settings && typeof raw.settings === "object" ? raw.settings : {};
  const rawDaily = raw.daily && typeof raw.daily === "object" ? raw.daily : {};
  const best = {};
  if (raw.best && typeof raw.best === "object") for (const m of MODES) if (raw.best[m.id] != null) best[m.id] = clampInt(raw.best[m.id], 0, 10000000);
  const s = {
    version: 3,
    rev: clampInt(raw.rev, 0, 1000000000),
    profileCreated: migrated ? true : raw.profileCreated === true,
    stageName: cleanName(raw.stageName) || "Nova",
    coins: clampInt((Number(raw.coins) || 0) + legacyRefund, 0, 999999),
    performerId: ownedPerformers.includes(raw.performerId) ? raw.performerId : "kade",
    ownedPerformers,
    stageTheme: ownedThemes.includes(raw.stageTheme) ? raw.stageTheme : "theme-studio",
    ownedThemes,
    frame: ownedFrames.includes(raw.frame) ? raw.frame : "frame-none",
    ownedFrames,
    gigs: {}, facts, best,
    totalAnswered,
    totalCorrect: clampInt(raw.totalCorrect, 0, totalAnswered),
    totalMs: clampInt(raw.totalMs, 0, 10000000000),
    settings: {
      sound: rawSettings.sound !== false,
      haptics: rawSettings.haptics !== false,
      reducedMotion: rawSettings.reducedMotion === true
    },
    practiceTables: [...new Set((Array.isArray(raw.practiceTables) ? raw.practiceTables : [])
      .map((t) => clampInt(t, 0, 99)).filter((t) => t >= 2 && t <= 12))],
    sessions: normaliseSessions(raw.sessions),
    achievements: [...new Set((Array.isArray(raw.achievements) ? raw.achievements : [])
      .filter((id) => ACHIEVEMENTS.some((a) => a.id === id)))],
    daily: {
      date: validDateKey(rawDaily.date) || todayKey(),
      answered: clampInt(rawDaily.answered, 0, 100000),
      goal: [20, 30, 50].includes(Number(rawDaily.goal)) ? Number(rawDaily.goal) : 30,
      streakDays: clampInt(rawDaily.streakDays, 0, 3650),
      lastPlayedDate: validDateKey(rawDaily.lastPlayedDate)
    }
  };
  if (!s.practiceTables.length) s.practiceTables = base.practiceTables;
  if (legacyRefund) s.legacyGearRefund = legacyRefund;
  if (!s.totalMs) s.totalMs = Object.values(facts).reduce((sum, f) => sum + f.totalMs, 0);
  if (s.daily.date !== todayKey()) { s.daily.date = todayKey(); s.daily.answered = 0; }
  return s;
}
let state = loadState();
let lastSavedRev = state.rev || 0;
let lastSavedSnapshot = null;
function snapshotOf(st) {
  return { coins: st.coins, totalAnswered: st.totalAnswered, totalCorrect: st.totalCorrect,
    totalMs: st.totalMs, dailyAnswered: st.daily.answered };
}
function loadState() {
  try {
    const raw3 = localStorage.getItem(STORAGE_KEY);
    if (raw3) return normaliseState(JSON.parse(raw3), false);
    for (const key of LEGACY_KEYS) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const migrated = normaliseState(JSON.parse(raw), true);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); } catch (e) { /* keep playing */ }
        return migrated;
      }
    }
  } catch (e) { /* fall through to fresh state */ }
  return defaultState();
}
/* Two-tab guard: if another tab saved since we last did, merge its
   state with our unsaved deltas instead of reverting its purchases. */
function mergeExternal(stored) {
  const snap = lastSavedSnapshot || snapshotOf(state);
  const merged = stored;
  merged.coins = clamp(stored.coins + (state.coins - snap.coins), 0, 999999);
  merged.totalAnswered = Math.max(stored.totalAnswered, stored.totalAnswered + (state.totalAnswered - snap.totalAnswered));
  merged.totalCorrect = clamp(Math.max(stored.totalCorrect, stored.totalCorrect + (state.totalCorrect - snap.totalCorrect)), 0, merged.totalAnswered);
  merged.totalMs = Math.max(stored.totalMs, stored.totalMs + (state.totalMs - snap.totalMs));
  merged.daily.answered = Math.max(stored.daily.answered, stored.daily.answered + (state.daily.answered - snap.dailyAnswered));
  for (const kind of ["ownedPerformers", "ownedThemes", "ownedFrames"]) {
    merged[kind] = [...new Set([...stored[kind], ...state[kind]])];
  }
  merged.achievements = [...new Set([...stored.achievements, ...state.achievements])];
  for (const [key, f] of Object.entries(state.facts)) {
    const sf = merged.facts[key];
    if (!sf || f.seen > sf.seen || (f.seen === sf.seen && f.correct > sf.correct)) merged.facts[key] = f;
  }
  const seenSessions = new Set();
  merged.sessions = [...state.sessions, ...stored.sessions]
    .filter((x) => { const k = `${x.date}|${x.mode}|${x.score}|${x.answered}`; if (seenSessions.has(k)) return false; seenSessions.add(k); return true; })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 30);
  for (const m of MODES) merged.best[m.id] = Math.max(stored.best[m.id] || 0, state.best[m.id] || 0) || undefined;
  if (!merged.ownedPerformers.includes(merged.performerId)) merged.performerId = state.performerId;
  return merged;
}
let saveWarnedAt = 0;
function save(force) {
  let ok = true;
  try {
    if (!force) {
      const rawStored = localStorage.getItem(STORAGE_KEY);
      if (rawStored) {
        const stored = normaliseState(JSON.parse(rawStored), false);
        if ((stored.rev || 0) > lastSavedRev) state = mergeExternal(stored);
      }
    }
    state.rev = Math.max(state.rev || 0, lastSavedRev) + 1;
    const text = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, text);
    /* Verify: a quota-full or blocked write must never look like success. */
    if (localStorage.getItem(STORAGE_KEY) !== text) ok = false;
    else { lastSavedRev = state.rev; lastSavedSnapshot = snapshotOf(state); }
  } catch (e) { ok = false; }
  if (!ok && Date.now() - saveWarnedAt > 60000) {
    saveWarnedAt = Date.now();
    toast("Progress could not be saved on this device — storage may be full. Export a backup from Settings.");
  }
  const el = $("#coinCount"); if (el) el.textContent = state.coins;
  document.body.classList.toggle("reduced-motion", !!state.settings.reducedMotion);
  return ok;
}
window.addEventListener("storage", (e) => {
  if (e.key !== STORAGE_KEY || !e.newValue) return;
  try {
    const stored = normaliseState(JSON.parse(e.newValue), false);
    if ((stored.rev || 0) <= lastSavedRev) return;
    if (session && !session.finished && currentView === "game") return; /* save() merges at next write */
    state = mergeExternal(stored);
    lastSavedRev = stored.rev || 0;
    lastSavedSnapshot = snapshotOf(state);
    syncSoundButton();
    if (currentView !== "game" && currentView !== "results") show(currentView);
    const el = $("#coinCount"); if (el) el.textContent = state.coins;
  } catch (err) { /* ignore malformed external write */ }
});
function rankInfo() {
  let idx = 0;
  RANKS.forEach((r, i) => { if (state.totalCorrect >= r.min) idx = i; });
  const current = RANKS[idx], next = RANKS[idx + 1] || null;
  const pct = next ? clamp(Math.round(100 * (state.totalCorrect - current.min) / (next.min - current.min)), 0, 100) : 100;
  return { current, next, pct };
}
const accuracy = () => state.totalAnswered ? Math.round(100 * state.totalCorrect / state.totalAnswered) : 0;
const avgMs = () => state.totalAnswered && state.totalMs ? state.totalMs / state.totalAnswered : null;
/* A streak only displays while it is still alive (played today/yesterday). */
function effectiveStreak() {
  const last = state.daily.lastPlayedDate;
  if (!last) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
  return (last === todayKey() || last === yKey) ? state.daily.streakDays : 0;
}

/* ---------------- Sound + haptics ---------------- */
let audioCtx = null;
function ensureAudio() {
  if (!state.settings.sound) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch (e) { return null; }
}
function tone(freq, start, dur, type, gain) {
  const ctx = ensureAudio(); if (!ctx) return;
  try {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || "triangle"; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t + dur + 0.05);
  } catch (e) { /* no audio: fine */ }
}
/* Original synth identity: detuned guitar-ish power-chord stabs and a
   filtered-noise crowd cheer. No audio files, nothing external. */
function guitarStab(rootFreq, start, gain) {
  const ctx = ensureAudio(); if (!ctx) return;
  try {
    const t = ctx.currentTime + (start || 0);
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 2400; filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.09, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    filter.connect(g).connect(ctx.destination);
    [1, 1.5, 2].forEach((mult, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth"; osc.frequency.value = rootFreq * mult;
      osc.detune.value = i === 1 ? 6 : -4;
      osc.connect(filter); osc.start(t); osc.stop(t + 0.4);
    });
  } catch (e) { /* no audio: fine */ }
}
function crowdCheer(start, dur, gain) {
  const ctx = ensureAudio(); if (!ctx) return;
  try {
    const t = ctx.currentTime + (start || 0);
    const len = Math.floor(ctx.sampleRate * (dur || 0.9));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1100; filter.Q.value = 0.55;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.055, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.9));
    src.connect(filter).connect(g).connect(ctx.destination); src.start(t);
  } catch (e) { /* no audio: fine */ }
}
const sfx = {
  click: () => tone(520, 0, 0.06, "triangle", 0.05),
  /* Correct pitch climbs a semitone ladder with the streak. */
  correct: (streak) => {
    const step = Math.min(12, Math.max(0, (streak || 1) - 1));
    const base = 659 * Math.pow(2, step / 12);
    tone(base, 0, 0.1, "triangle", 0.1); tone(base * 1.5, 0.06, 0.15, "triangle", 0.1);
    if ((streak || 0) >= 5 && (streak || 0) % 5 === 0) { guitarStab(196, 0.02, 0.1); crowdCheer(0.05, 1.0, 0.06); }
  },
  wrong: () => { tone(164, 0, 0.2, "sawtooth", 0.045); tone(110, 0.02, 0.24, "triangle", 0.06); },
  buy: () => { guitarStab(220, 0, 0.1); [880, 1108, 1318].forEach((f, i) => tone(f, 0.05 + i * 0.08, 0.18)); crowdCheer(0.1, 1.1, 0.06); },
  fanfare: () => {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.13));
    guitarStab(262, 0.36, 0.11); crowdCheer(0.3, 1.4, 0.07);
  },
  softFinish: () => { tone(523, 0, 0.16, "triangle", 0.09); tone(659, 0.12, 0.22, "triangle", 0.09); }
};
let userInteracted = false;
window.addEventListener("pointerdown", () => { userInteracted = true; }, { once: true });
window.addEventListener("keydown", () => { userInteracted = true; }, { once: true });
function buzz(pattern) {
  if (userInteracted && state.settings.haptics && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) { /* unsupported */ } }
}

/* ---------------- Performer artwork (premium roster) ---------------- */
const currentPerformer = () => performerById(state.performerId);
const currentTheme = () => themeById(state.stageTheme);
function performerImg(performer, cls, eager) {
  return `<img class="${cls || "performer-img"}" src="${performer.img}" alt="${esc(performer.name)}, rock performer with electric guitar" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
function heroStyle(theme) {
  const t = theme || currentTheme();
  return `--theme-a:${t.a};--theme-b:${t.b}`;
}

/* ---------------- Facts, mastery, recommendations ---------------- */
const factKey = (a, b) => `${a}x${b}`;
function factMastery(f) {
  if (!f || !f.seen) return null;
  /* Accuracy dominates and the speed curve is gentle: perfect-but-slow
     is mastered, not "weak" — slowness alone never shames a fact. */
  const acc = f.correct / f.seen;
  const avg = f.totalMs / Math.max(1, f.seen);
  const speed = clamp(1 - (avg - 2000) / 9000, 0, 1);
  return Math.round(100 * (0.85 * acc + 0.15 * speed));
}
/* Mercy display: no percentage until a fact has 3+ attempts. */
function factChipLabel(f) {
  return f.seen >= 3 ? `${f.a}×${f.b} · ${f.mastery}%` : `${f.a}×${f.b} · level up`;
}
function factStats() {
  return Object.entries(state.facts).map(([key, f]) => {
    const [a, b] = key.split("x").map(Number);
    return { key, a, b, ...f, mastery: factMastery(f), avgMs: f.seen ? f.totalMs / f.seen : null };
  }).filter((f) => f.seen > 0);
}
function weakFacts(limit) {
  /* "Facts to level up": only facts actually missed, still below 80%
     mastery. Correct-but-slow never appears, and the list genuinely
     clears as accuracy improves. One miss is enough to flag (a
     Soundcheck sees each fact once or twice). */
  return factStats()
    .filter((f) => f.wrong > 0 && f.mastery < 80)
    .sort((x, y) => (x.mastery - y.mastery) || (y.wrong - x.wrong))
    .slice(0, limit || 6);
}
const soundcheckDone = () => state.sessions.some((x) => x.mode === "soundcheck");
function tableMastery(table) {
  const rows = factStats().filter((f) => f.a === table);
  if (!rows.length) return null;
  const seen = rows.reduce((s, f) => s + f.seen, 0);
  return Math.round(rows.reduce((s, f) => s + f.mastery * f.seen, 0) / Math.max(1, seen));
}
function recommendedMode() {
  if (!state.sessions.length) return { mode: "arena", direct: true, cta: "Race in Arena",
    title: "Your first Arena race", secondary: "soundcheck",
    text: "Sixty seconds against three rival performers, on Rookie level so it is winnable. Every correct answer moves you up the board." };
  if (!soundcheckDone() && state.totalAnswered < 60) return { mode: "soundcheck", cta: "Start Soundcheck",
    title: "Run a Soundcheck", text: "Two questions from every table. It maps your strengths and finds the facts worth levelling up." };
  const weak = weakFacts(3);
  const lastMode = state.sessions[0] && state.sessions[0].mode;
  const lastTwoPractice = state.sessions.slice(0, 2).every((x) => x.mode === "practice");
  /* Rotate: levelling-up drill is suggested, never prescribed forever. */
  if (weak.length && weak[0].mastery < 65 && lastMode !== "practice" && !lastTwoPractice) return { mode: "practice", focusWeak: true, cta: "Level-up drill", title: "Level up these facts", text: `${weak.map((f) => `${f.a}×${f.b}`).join(", ")} are costing you time. A focused Garage Practice set will tighten them up — then race again.` };
  if (state.daily.answered < state.daily.goal) {
    const rotation = [
      { mode: "studio", cta: "Start Studio Session", title: "Hit today's goal", text: `${state.daily.goal - state.daily.answered} answers to go. One Studio Session should close most of the gap.` },
      { mode: "arena", cta: "Race in Arena", title: "Race toward today's goal", text: `${state.daily.goal - state.daily.answered} answers to go — a 60-second race is the fun way to bank them.` },
      { mode: "festival", cta: "Play Festival", title: "Festival toward today's goal", text: `${state.daily.goal - state.daily.answered} answers to go across three escalating rounds.` }
    ];
    return rotation[state.sessions.length % rotation.length];
  }
  return { mode: "arena", cta: "Race in Arena", title: "Take on the Arena", text: "Daily goal done. Race the rivals and defend your placing." };
}
function unlockAchievements(session) {
  const newly = [];
  const has = (id) => state.achievements.includes(id);
  const grant = (id, ok) => { if (ok && !has(id)) { state.achievements.push(id); newly.push(ACHIEVEMENTS.find((a) => a.id === id)); } };
  grant("first-session", !!session && session.answered >= 3);
  grant("correct-100", state.totalCorrect >= 100);
  grant("correct-500", state.totalCorrect >= 500);
  grant("streak-10", !!session && session.bestStreak >= 10);
  grant("arena-win", !!session && session.mode === "arena" && session.place === 1 && session.genuineComplete && session.answered >= 8);
  grant("festival", !!session && session.mode === "festival" && session.genuineComplete && session.answered >= 18 && session.correct >= 10);
  grant("sharp", !!session && session.achievementComplete && session.answered >= 20 && session.correct / session.answered >= 0.9);
  grant("fast", !!session && session.achievementComplete && session.answered >= 15
    && session.correct / session.answered >= 0.6 && session.totalMs / session.answered < 2500);
  grant("collector", (state.ownedPerformers.length + state.ownedThemes.length + state.ownedFrames.length) >= 8);
  grant("correct-1000", state.totalCorrect >= 1000);
  grant("streak-15", !!session && session.bestStreak >= 15);
  grant("legend-win", !!session && session.mode === "arena" && session.difficulty === "legend" && session.place === 1 && session.genuineComplete && session.answered >= 8);
  grant("soundcheck-star", !!session && session.mode === "soundcheck" && session.genuineComplete && session.answered >= 20 && session.correct / session.answered >= 0.9);
  grant("full-roster", state.ownedPerformers.length >= PERFORMERS.length);
  grant("streak-3days", effectiveStreak() >= 3);
  return newly.filter(Boolean);
}

/* ---------------- Next unlock + celebrations ---------------- */
function nextUnlock() {
  /* Always point at the next performer first — never nag about a frame
     while Dante is still locked. Themes/frames only once the roster
     is complete. */
  const performer = PERFORMERS.filter((i) => i.cost > 0 && !state.ownedPerformers.includes(i.id))
    .sort((a, b) => a.cost - b.cost)[0];
  if (performer) return { ...performer, kind: "performers" };
  const rest = [
    ...STAGE_THEMES.map((i) => ({ ...i, kind: "themes" })),
    ...FRAMES.map((i) => ({ ...i, kind: "frames" }))
  ].filter((i) => i.cost > 0 && !studioOwned(i.kind).includes(i.id))
    .sort((a, b) => a.cost - b.cost);
  return rest[0] || null;
}
function nextUnlockHTML() {
  const next = nextUnlock();
  if (!next) return `<p class="next-unlock">Every performer, theme and frame unlocked. Full roster.</p>`;
  const short = next.cost - state.coins;
  return short > 0
    ? `<p class="next-unlock">◉ ${short} to <strong>${esc(next.name)}</strong></p>`
    : `<p class="next-unlock">You can unlock <strong>${esc(next.name)}</strong> now in the Studio.</p>`;
}

/* ---------------- Navigation, toast, modal ---------------- */
/* Tap-through guard: a double-tapping kid's second tap must not fall
   through a modal/screen transition onto whatever is underneath
   (backdrop-close, cancel a buy, land on the wrong tab). */
let tapGuardUntil = 0;
function guardTaps(ms) { tapGuardUntil = Math.max(tapGuardUntil, performance.now() + (ms || 550)); }
const tapsGuarded = () => performance.now() < tapGuardUntil;
/* Same-target debounce for toggles/chips so a slow double-tap cannot
   flip a setting or table straight back off. */
let lastToggleKey = "", lastToggleAt = 0;
function toggleDebounced(key) {
  const now = performance.now();
  if (key === lastToggleKey && now - lastToggleAt < 450) return true;
  lastToggleKey = key; lastToggleAt = now; return false;
}
let currentView = "home";
const viewEl = $("#view");
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._timer); toast._timer = setTimeout(() => { t.hidden = true; }, 2800);
  $("#srStatus").textContent = msg;
}
function show(view) {
  if (!state.profileCreated && view !== "onboarding") view = "onboarding";
  guardTaps();
  currentView = view;
  document.body.classList.toggle("playing", view === "game" || view === "results");
  $("#tabbar").hidden = view === "game" || view === "results" || view === "onboarding";
  $$(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.nav === view));
  ({ onboarding: renderOnboarding, home: renderHome, play: renderPlayHub, studio: renderStudio, stats: renderStats, settings: renderSettings })[view]?.();
  window.scrollTo({ top: 0 });
}
function openModal(html, label) {
  guardTaps();
  $("#modalRoot").innerHTML = `<div class="modal-backdrop" data-close-modal>
    <section class="modal panel" role="dialog" aria-modal="true" aria-label="${esc(label || "Dialog")}">${html}</section></div>`;
  const first = $("#modalRoot .modal button:not(.modal-close), #modalRoot .modal input");
  if (first) first.focus();
}
function closeModal() { if ($("#modalRoot").innerHTML) guardTaps(); $("#modalRoot").innerHTML = ""; }
function modalHead(eyebrow, title) {
  return `<div class="modal-head"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2></div>
    <button class="modal-close" type="button" data-close aria-label="Close">×</button></div>`;
}

/* ---------------- Onboarding ---------------- */
let onboardDraft = null;
function renderOnboarding() {
  if (!onboardDraft) onboardDraft = { name: "", performerId: state.performerId || "kade", goal: 30 };
  const d = onboardDraft;
  const perf = performerById(d.performerId);
  viewEl.innerHTML = `<div class="onboard">
    <section class="panel onboard-hero frame-${esc(state.frame.replace("frame-",""))}" style="${heroStyle()};--accent:${perf.accent}">
      ${performerImg(perf, "onboard-performer-img", true)}
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="onboard-hero-copy">
        <p class="eyebrow">Multiply Mayhem</p>
        <h1>Choose your<br>performer.</h1>
        <p class="lede">Timed sessions, arena races and adaptive drills for ages 11–13. Progress saves on this device and works offline.</p>
        <p class="performer-tag"><strong>${esc(perf.name)}</strong><span>${esc(perf.trait)}</span></p>
      </div>
    </section>
    <div class="onboard-grid">
      <section class="panel mini-panel">
        <div class="field"><label for="onboardName">Stage name</label>
          <input id="onboardName" type="text" maxlength="18" value="${esc(d.name)}" placeholder="Nova" autocomplete="off">
          <p class="field-hint">Type your own, or leave it blank to play as Nova.</p></div>
      </section>
      <section class="panel mini-panel">
        <div class="field"><label>Daily goal</label>
          <div class="choice-row">${[20, 30, 50].map((g) => `<button type="button" class="choice" data-onboard-goal="${g}" aria-pressed="${d.goal === g}">${g} answers</button>`).join("")}</div></div>
      </section>
    </div>
    <section class="panel mini-panel roster-panel">
      <div class="mini-panel-head"><h3>Starting roster</h3><span class="chip lime">3 performers included</span></div>
      <div class="roster-strip" role="group" aria-label="Choose your performer">
        ${PERFORMERS.filter((x) => x.cost === 0).map((x) => `
          <button type="button" class="roster-choice" data-onboard-performer="${x.id}" aria-pressed="${d.performerId === x.id}" aria-label="Choose ${esc(x.name)}">
            ${performerImg(x, "roster-choice-img")}
            <span class="roster-choice-name">${esc(x.name)}</span>
            <span class="roster-choice-trait">${esc(x.trait.split("·")[0].trim())}</span>
          </button>`).join("")}
      </div>
      <p class="lede" style="font-size:14px">Three more performers, stage themes and frames unlock with coins in the Studio.</p>
    </section>
    <button class="btn primary onboard-cta" type="button" data-action="create-profile">Create profile and start playing →</button>
  </div>`;
}

/* ---------------- Home dashboard ---------------- */
function recentHTML() {
  if (!state.sessions.length) return `<p class="empty">No sessions yet. Your recent results will land here.</p>`;
  return state.sessions.slice(0, 4).map((s) => `<div class="recent-item">
    <div><strong>${esc(s.title)}</strong><small>${new Date(s.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${s.correct}/${s.answered} correct${s.place ? ` · placed ${s.place}${s.place === 1 ? "st" : s.place === 2 ? "nd" : s.place === 3 ? "rd" : "th"}` : ""}</small></div>
    <strong>${s.score.toLocaleString()}</strong></div>`).join("");
}
function renderHome() {
  const r = rankInfo(), rec = recommendedMode(), weak = weakFacts(6);
  const perf = currentPerformer();
  const dailyPct = clamp(Math.round(100 * state.daily.answered / state.daily.goal), 0, 100);
  viewEl.innerHTML = `<div class="home-grid">
    <section class="panel performer-card frame-${esc(state.frame.replace("frame-",""))}" style="${heroStyle()};--accent:${perf.accent}" aria-label="Performer profile">
      ${performerImg(perf, "performer-hero-img", true)}
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="performer-copy">
        <p class="eyebrow">Performer · ${esc(perf.name)}</p>
        <h1 class="stage-name">${esc(state.stageName)}</h1>
        <p class="rank-line"><span class="rank-dot"></span>${esc(r.current.name)}${effectiveStreak() ? ` · ${effectiveStreak()}-day streak` : ""}</p>
        <p class="performer-trait">${esc(perf.trait)}</p>
        <div class="rank-progress">
          <div class="labels"><span>${state.totalCorrect} correct</span><span>${r.next ? `${r.next.min - state.totalCorrect} to ${esc(r.next.name)}` : "Top rank"}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${r.pct}%"></div></div>
        </div>
        <div class="hero-actions">
          <button class="btn primary" type="button" data-action="recommended">${esc(rec.cta || "Play")}</button>
          <button class="btn" type="button" data-nav="play">All modes</button>
          <button class="btn ghost" type="button" data-nav="studio">Studio</button>
        </div>
      </div>
    </section>
    <div class="side-stack">
      <section class="panel recommend">
        <p class="eyebrow">Next session</p><h2>${esc(rec.title)}</h2><p>${esc(rec.text)}</p>
        <button class="btn primary" type="button" data-action="recommended">${esc(rec.cta || "Start")}</button>
        ${rec.secondary ? `<button class="btn ghost" type="button" data-mode="soundcheck" style="margin-left:8px">Or run a Soundcheck first</button>` : ""}
      </section>
      <section class="panel mini-panel">
        <div class="mini-panel-head"><h3>Today</h3><span class="chip lime">${state.daily.answered}/${state.daily.goal}</span></div>
        <div class="daily-line"><span>Daily goal${state.daily.answered >= state.daily.goal ? " · complete ✓" : ""}</span><span>${dailyPct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${dailyPct}%"></div></div>
        <p class="today-meta">${effectiveStreak() ? `<span class="chip lime">${effectiveStreak()}-day streak</span>` : `<span class="chip">Play 5+ answers to start a streak</span>`}</p>
        ${nextUnlockHTML()}
        <div class="metric-row" style="margin-top:14px">
          <div class="metric"><b>${accuracy()}%</b><span>Accuracy</span></div>
          <div class="metric"><b>${fmtMs(avgMs())}</b><span>Avg answer</span></div>
          <div class="metric"><b>${state.sessions.length}</b><span>Sessions</span></div>
        </div>
      </section>
      <section class="panel mini-panel">
        <div class="mini-panel-head"><h3>Facts to level up</h3><button class="btn small ghost" type="button" data-action="drill-weak">Drill</button></div>
        ${weak.length ? `<div class="weak-list">${weak.map((f) => `<span class="chip magenta">${factChipLabel(f)}</span>`).join("")}</div>`
          : `<p class="empty">${soundcheckDone() ? "Nothing to level up right now — nice work. Keep racing and any fact you miss will show here." : "Run a Soundcheck and the facts worth levelling up will show here."}</p>`}
      </section>
      <section class="panel mini-panel">
        <div class="mini-panel-head"><h3>Recent results</h3><button class="btn small ghost" type="button" data-nav="stats">Stats</button></div>
        ${recentHTML()}
      </section>
    </div>
  </div>`;
}

/* ---------------- Play hub + setup sheet ---------------- */
function renderPlayHub() {
  viewEl.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Play</p><h1>Choose your set</h1>
    <p class="lede">Race, train, diagnose or drill. Every mode adapts to the facts you miss or answer slowly.</p></div>
    <span class="chip cyan">◉ ${state.coins} coins</span></div>
    <div class="mode-grid">
      ${MODES.map((m) => `<button type="button" class="panel mode-card ${m.featured ? "featured" : ""}" data-mode="${m.id}" data-glyph="${m.glyph}">
        <span class="mode-kicker">${esc(m.kicker)}</span><h2>${esc(m.name)}</h2><p>${esc(m.blurb)}</p>
        <span class="mode-meta">${state.best[m.id] ? `<span class="chip lime">Best ${Number(state.best[m.id]).toLocaleString()}</span>` : `<span class="chip">Not played yet</span>`}
        <span class="chip">Set up →</span></span></button>`).join("")}
    </div>`;
}
let setup = null;
function openSetup(modeId, preset) {
  const mode = MODES.find((m) => m.id === modeId);
  const focusWeak = !!(preset && preset.focusWeak);
  const weak = focusWeak ? weakFacts(8) : [];
  setup = {
    mode: modeId,
    /* A weak-fact drill must actually contain the weak facts' tables. */
    tables: focusWeak
      ? (weak.length ? [...new Set(weak.map((f) => f.a))].sort((a, b) => a - b) : [2,3,4,5,6,7,8,9,10,11,12])
      : modeId === "practice" ? [...state.practiceTables]
      : modeId === "soundcheck" || modeId === "festival" ? [2,3,4,5,6,7,8,9,10,11,12] : [3,4,6,7,8,9],
    focusWeak,
    /* Rookie until she has won an Arena race; then Pro is the default. */
    difficulty: (preset && preset.difficulty) || (state.achievements.includes("arena-win") ? "pro" : "rookie")
  };
  const tableSection = modeId === "practice" ? `
    <div class="setup-group"><h3>Tables</h3>
      <div class="table-picker">${[2,3,4,5,6,7,8,9,10,11,12].map((t) => `<button type="button" class="table-chip" data-setup-table="${t}" aria-pressed="${setup.tables.includes(t)}">${t}×</button>`).join("")}</div>
      <div class="choice-row" style="margin-top:12px">
        <button type="button" class="choice" data-setup-focus aria-pressed="${setup.focusWeak}">Focus facts to level up</button>
      </div>
      ${setup.focusWeak ? `<p class="lede" style="font-size:14px">${weak.length ? `Drilling: ${weak.map((f) => `${f.a}×${f.b}`).join(", ")}.` : "Nothing to level up yet — run a Soundcheck and missed facts will be targeted here."}</p>` : ""}</div>`
    : (modeId === "studio" || modeId === "arena") ? `
    <div class="setup-group"><h3>Table set</h3><div class="choice-row">
      <button type="button" class="choice" data-setup-set="core" aria-pressed="false">Core · 2 5 10</button>
      <button type="button" class="choice" data-setup-set="mixed" aria-pressed="true">Mixed · 3–9</button>
      <button type="button" class="choice" data-setup-set="full" aria-pressed="false">Full · 2–12</button>
    </div></div>` : "";
  const difficultySection = modeId === "arena" ? `
    <div class="setup-group"><h3>Rival level</h3><div class="choice-row">
      ${[["rookie","Rookie"],["pro","Pro"],["legend","Legend"]].map(([id,label]) => `<button type="button" class="choice" data-setup-difficulty="${id}" aria-pressed="${setup.difficulty === id}">${label}</button>`).join("")}
    </div></div>` : "";
  openModal(`${modalHead(mode.kicker, mode.name)}
    <p class="lede" style="margin-top:0">${esc(mode.blurb)}</p>
    ${tableSection}${difficultySection}
    <div class="modal-actions">
      <button class="btn ghost" type="button" data-close>Cancel</button>
      <button class="btn primary" type="button" data-action="start-session">Start ${esc(mode.name)}</button>
    </div>`, `${mode.name} setup`);
}

/* ---------------- Studio (roster, themes, frames) ---------------- */
let studioTab = "performers";
const STUDIO_TABS = [["performers", "Performers"], ["themes", "Stage themes"], ["frames", "Frames"]];
function studioCatalogue(kind) {
  return { performers: PERFORMERS, themes: STAGE_THEMES, frames: FRAMES }[kind];
}
function studioOwned(kind) {
  return { performers: state.ownedPerformers, themes: state.ownedThemes, frames: state.ownedFrames }[kind];
}
function studioEquippedId(kind) {
  return { performers: state.performerId, themes: state.stageTheme, frames: state.frame }[kind];
}
function studioCard(kind, item) {
  const equipped = studioEquippedId(kind) === item.id;
  const owned = item.cost === 0 || studioOwned(kind).includes(item.id);
  const stateText = equipped ? (kind === "performers" ? "Your performer" : "Equipped") : owned ? "Tap to equip" : `◉ ${item.cost}`;
  let art = "";
  if (kind === "performers") art = performerImg(item, "studio-card-img");
  else if (kind === "themes") art = `<span class="theme-preview" style="--theme-a:${item.a};--theme-b:${item.b}" aria-hidden="true"><i></i><i></i></span>`;
  else art = `<span class="frame-preview frame-${esc(item.id.replace("frame-",""))}" aria-hidden="true"><span>${esc(currentPerformer().name[0])}</span></span>`;
  const sub = kind === "performers" ? item.trait : item.desc;
  return `<button type="button" class="studio-card ${kind === "performers" ? "performer-card-item" : ""} ${owned ? "" : "is-locked"}"
      data-studio-kind="${kind}" data-studio-id="${item.id}" aria-pressed="${equipped}"
      aria-label="${esc(item.name)}, ${stateText}">
    <span class="studio-card-art">${art}${owned ? "" : `<span class="lock-chip">Locked</span>`}</span>
    <strong>${esc(item.name)}</strong>
    <span class="studio-card-sub">${esc(sub)}</span>
    <span class="gear-state">${stateText}</span></button>`;
}
function renderStudio() {
  const r = rankInfo();
  const perf = currentPerformer();
  const items = studioCatalogue(studioTab);
  viewEl.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Studio</p><h1>Performer roster</h1>
    <p class="lede">Choose your performer, then unlock the rest of the roster, stage lighting and frames with coins.</p></div>
    <span class="chip lime">◉ ${state.coins}</span></div>
    ${nextUnlockHTML()}
    <div class="studio-grid">
      <section class="panel identity-card frame-${esc(state.frame.replace("frame-",""))}" style="${heroStyle()};--accent:${perf.accent}">
        ${performerImg(perf, "identity-performer-img", true)}
        <div class="hero-shade" aria-hidden="true"></div>
        <div class="identity-copy">
          <p class="eyebrow">Identity card · ${esc(perf.name)}</p>
          <h2>${esc(state.stageName)}</h2>
          <p class="rank-line" style="margin-top:6px"><span class="rank-dot"></span>${esc(r.current.name)} · ${state.totalCorrect} correct</p>
          <p class="performer-trait">${esc(perf.trait)}</p>
          <div class="field"><label for="stageNameInput">Stage name</label>
            <div style="display:flex;gap:9px"><input id="stageNameInput" type="text" maxlength="18" value="${esc(state.stageName)}" autocomplete="off" style="flex:1">
            <button class="btn" type="button" data-action="save-name">Save</button></div></div>
        </div>
      </section>
      <section>
        <div class="gear-tabs" role="group" aria-label="Studio category">
          ${STUDIO_TABS.map(([id, label]) => `<button type="button" class="gear-tab" data-studio-tab="${id}" aria-pressed="${studioTab === id}">${label}</button>`).join("")}
        </div>
        <div class="panel gear-panel"><div class="studio-card-grid ${studioTab === "performers" ? "roster-grid" : ""}">
          ${items.map((item) => studioCard(studioTab, item)).join("")}
        </div></div>
      </section>
    </div>`;
}
let pendingBuy = null;
function equipStudio(kind, id) {
  const item = studioCatalogue(kind).find((i) => i.id === id);
  if (!item) return;
  const ownedList = studioOwned(kind);
  if (item.cost > 0 && !ownedList.includes(id)) {
    if (state.coins < item.cost) { toast(`Need ${item.cost - state.coins} more coins for ${item.name}.`); buzz(60); return; }
    /* One tap to look must never spend: confirm first. */
    pendingBuy = { kind, id };
    openModal(`${modalHead("Studio", `Unlock ${item.name}?`)}
      <p class="lede" style="margin-top:0">${esc(kind === "performers" ? item.trait : item.desc)}</p>
      <p class="empty">Cost <strong>◉ ${item.cost}</strong> · You have <strong>◉ ${state.coins}</strong> · After unlocking: <strong>◉ ${state.coins - item.cost}</strong></p>
      <div class="modal-actions"><button class="btn ghost" type="button" data-close>Not yet</button>
      <button class="btn primary" type="button" data-action="confirm-buy">Unlock for ◉ ${item.cost}</button></div>`,
      `Unlock ${item.name}`);
    return;
  }
  sfx.click();
  applyEquip(kind, id);
}
function applyEquip(kind, id) {
  if (kind === "performers") state.performerId = id;
  else if (kind === "themes") state.stageTheme = id;
  else state.frame = id;
  save(); renderStudio();
}
function confirmBuy() {
  if (!pendingBuy) { closeModal(); return; }
  const { kind, id } = pendingBuy; pendingBuy = null;
  const item = studioCatalogue(kind).find((i) => i.id === id);
  closeModal();
  if (!item) return;
  const ownedList = studioOwned(kind);
  if (item.cost > 0 && !ownedList.includes(id)) {
    if (state.coins < item.cost) { toast(`Need ${item.cost - state.coins} more coins for ${item.name}.`); return; }
    state.coins -= item.cost; ownedList.push(id); sfx.buy();
    unlockAchievements(null);
    applyEquip(kind, id);
    const art = kind === "performers"
      ? `<div class="celebration-art" style="--accent:${item.accent}">${performerImg(item, "celebration-img", true)}<div class="hero-shade" aria-hidden="true"></div></div>`
      : kind === "themes"
        ? `<div class="celebration-art theme-preview" style="--theme-a:${item.a};--theme-b:${item.b}" aria-hidden="true"><i></i><i></i></div>`
        : `<div class="celebration-art frame-preview frame-${esc(item.id.replace("frame-",""))}" aria-hidden="true"><span>${esc(currentPerformer().name[0])}</span></div>`;
    openModal(`<div class="celebration">
      <p class="eyebrow">Unlocked</p>
      <h2>${esc(item.name)} joins the show</h2>
      ${art}
      <p class="lede" style="margin-inline:auto">${esc(kind === "performers" ? item.trait : item.desc)} · equipped now. Coins left: <strong>◉ ${state.coins}</strong></p>
      ${nextUnlockHTML()}
      <div class="modal-actions"><button class="btn primary" type="button" data-close>Keep browsing</button></div>
    </div>`, `${item.name} unlocked`);
    buzz([40, 40, 90]);
    return;
  }
  applyEquip(kind, id);
}

/* ---------------- Stats ---------------- */
function renderStats() {
  const weak = weakFacts(8);
  const history = state.sessions.slice(0, 10).reverse();
  const maxScore = Math.max(1, ...history.map((s) => s.score));
  const tables = [2,3,4,5,6,7,8,9,10,11,12];
  const heatCell = (a, b) => {
    const f = state.facts[factKey(a, b)], m = factMastery(f);
    if (m == null) return `<span class="heat-cell" title="${a}×${b} not practised"></span>`;
    const cls = m < 45 ? "weak" : m < 65 ? "l1" : m < 80 ? "l2" : m < 92 ? "l3" : "l4";
    return `<span class="heat-cell ${cls}" title="${a}×${b} · ${m}% mastery"></span>`;
  };
  viewEl.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Stats</p><h1>Performance</h1>
    <p class="lede">${esc(state.stageName)} · ${esc(rankInfo().current.name)} · ${effectiveStreak()}-day streak</p></div>
    <button class="btn primary" type="button" data-action="recommended">Next session</button></div>
    <div class="stats-grid">
      <section class="panel stat-card"><b>${accuracy()}%</b><span>Accuracy</span></section>
      <section class="panel stat-card"><b>${fmtMs(avgMs())}</b><span>Avg answer</span></section>
      <section class="panel stat-card"><b>${state.totalCorrect}</b><span>Correct total</span></section>
      <section class="panel stat-card"><b>${state.sessions.length}</b><span>Sessions</span></section>
    </div>
    <div class="stats-columns">
      <div class="side-stack">
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Table mastery</h3><span class="chip">2×–12×</span></div>
          <div class="table-bars">${tables.map((t) => { const m = tableMastery(t); return `<div class="table-bar"><span>${t}×</span>
            <div class="progress-track"><div class="progress-fill ${m != null && m < 60 ? "magenta" : ""}" style="width:${m || 0}%"></div></div>
            <output>${m == null ? "—" : m + "%"}</output></div>`; }).join("")}</div>
        </section>
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Fact heatmap</h3><span class="chip cyan">Rows × columns</span></div>
          <div class="heatmap-wrap"><div class="heatmap">
            <span></span>${tables.map((b) => `<span class="heat-label">${b}</span>`).join("")}
            ${tables.map((a) => `<span class="heat-label">${a}×</span>${tables.map((b) => heatCell(a, b)).join("")}`).join("")}
          </div></div>
          <div class="legend"><span><i style="background:#202833"></i>Not practised</span><span><i style="background:#7c2d4b"></i>Level up</span><span><i style="background:#a8cf35"></i>Building</span><span><i style="background:#c8f542"></i>Mastered</span></div>
        </section>
      </div>
      <div class="side-stack">
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Facts to level up</h3><button class="btn small ghost" type="button" data-action="drill-weak">Drill</button></div>
          ${weak.length ? weak.map((f) => `<div class="recent-item"><div><strong>${f.a} × ${f.b} = ${f.a * f.b}</strong><small>${f.correct}/${f.seen} correct · avg ${fmtMs(f.avgMs)}</small></div><span class="chip magenta">${f.seen >= 3 ? f.mastery + "%" : "level up"}</span></div>`).join("")
            : `<p class="empty">Nothing to level up yet. Run a Soundcheck first.</p>`}
        </section>
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Recent scores</h3></div>
          ${history.length ? `<div class="history-chart">${history.map((s) => `<div class="history-bar" style="height:${Math.max(12, Math.round(100 * s.score / maxScore))}%" title="${esc(s.title)} · ${s.score}"><span>${s.score}</span></div>`).join("")}</div>`
            : `<p class="empty">Finish a session and your score history will chart here.</p>`}
        </section>
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Achievements</h3><span class="chip">${state.achievements.length}/${ACHIEVEMENTS.length}</span></div>
          <div class="badge-grid">${ACHIEVEMENTS.map((a) => `<div class="badge ${state.achievements.includes(a.id) ? "unlocked" : ""}">
            <span class="badge-mark">${esc(a.mark)}</span><b>${esc(a.name)}</b><p>${esc(a.desc)}</p></div>`).join("")}</div>
        </section>
      </div>
    </div>`;
}

/* ---------------- Settings + install ---------------- */
let deferredInstall = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; if (currentView === "settings") renderSettings(); });
window.addEventListener("appinstalled", () => { deferredInstall = null; toast("Multiply Mayhem installed."); if (currentView === "settings") renderSettings(); });
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installHTML() {
  if (isStandalone()) return `<p class="empty">Installed and running as an app. Offline play is ready.</p>`;
  if (deferredInstall) return `<p class="empty">Install Multiply Mayhem for full-screen, offline play.</p>
    <div class="button-stack"><button class="btn primary" type="button" data-action="install">Install app</button></div>`;
  if (isIOS()) return `<p class="empty">On iPhone or iPad, install from Safari:</p>
    <ol class="install-steps"><li>Tap <strong>Share</strong></li><li>Choose <strong>Add to Home Screen</strong></li><li>Tap <strong>Add</strong>, then open the new icon</li></ol>`;
  return `<p class="empty">Use your browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong> for full-screen, offline play.</p>`;
}
function switchRow(key, title, desc) {
  return `<div class="setting-row"><div><strong>${title}</strong><p>${desc}</p></div>
    <button type="button" class="switch" role="switch" aria-checked="${!!state.settings[key]}" aria-label="${title}" data-setting="${key}"></button></div>`;
}
function renderSettings() {
  viewEl.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Settings</p><h1>App settings</h1>
    <p class="lede">Profile, feedback, install and your saved progress.</p></div></div>
    <div class="settings-grid">
      <section class="panel mini-panel"><h2>Feedback</h2>
        ${switchRow("sound", "Sound effects", "Studio clicks, correct-answer chimes and finish fanfare.")}
        ${switchRow("haptics", "Haptics", "Short vibration on answers where the device supports it.")}
        ${switchRow("reducedMotion", "Reduced motion", "Calms screen transitions and animation.")}
        <div class="setting-row"><div><strong>Daily goal</strong><p>Answers per day on your dashboard.</p></div>
          <div class="choice-row">${[20,30,50].map((g) => `<button type="button" class="choice" data-goal="${g}" aria-pressed="${state.daily.goal === g}">${g}</button>`).join("")}</div></div>
      </section>
      <section class="panel mini-panel"><h2>Install</h2><div style="margin-top:10px">${installHTML()}</div></section>
      <section class="panel mini-panel"><h2>Progress backup</h2>
        <p class="lede" style="font-size:14px">Progress lives on this device. Export a backup before changing phones or browsers.</p>
        <div class="button-stack">
          <button class="btn" type="button" data-action="export">Export backup</button>
          <button class="btn" type="button" data-action="import">Import backup</button>
          <input id="importFile" type="file" accept="application/json,.json" hidden>
        </div></section>
      <section class="panel mini-panel"><h2>Reset</h2>
        <p class="lede" style="font-size:14px">Clear profile, coins, performers, mastery and history from this device. This cannot be undone.</p>
        <div class="button-stack"><button class="btn danger" type="button" data-action="reset">Reset everything</button></div></section>
    </div>`;
}

/* ---------------- Adaptive question engine ---------------- */
function factWeight(a, b, focusWeak) {
  const f = state.facts[factKey(a, b)];
  if (!f || !f.seen) return focusWeak ? 1.2 : 2.2;
  const mastery = factMastery(f);
  let w = 0.55 + (100 - mastery) / 26;
  if (f.wrong) w += Math.min(2.4, f.wrong * 0.55);
  const avg = f.totalMs / f.seen;
  if (avg > 3500) w += Math.min(1.6, (avg - 3500) / 2600);
  if (focusWeak && mastery < 70) w *= 2.6;
  return w;
}
function weightedPick(candidates) {
  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let roll = Math.random() * total;
  for (const c of candidates) { roll -= c.weight; if (roll <= 0) return c; }
  return candidates[candidates.length - 1];
}
function buildQuestion(session, a, b, type) {
  const product = a * b;
  let prompt = `${a} × ${b}`, answer = product, label = "Multiply";
  if (type === "divide") { prompt = `${product} ÷ ${a}`; answer = b; label = "Divide"; }
  else if (type === "missing") { prompt = `${a} × ? = ${product}`; answer = b; label = "Missing number"; }
  session.lastKey = factKey(a, b);
  session.recentKeys = [...(session.recentKeys || []), session.lastKey].slice(-3);
  return { a, b, key: factKey(a, b), type, prompt, answer, label, startedAt: performance.now() };
}
function randomType() {
  const roll = Math.random();
  return roll >= 0.8 ? "missing" : roll >= 0.55 ? "divide" : "multiply";
}
/* Soundcheck: exactly two questions per table (22 total), mostly multiply
   with some inverse facts, so every table is genuinely checked. */
function buildSoundcheckQueue() {
  const tables = [2,3,4,5,6,7,8,9,10,11,12];
  const types = ["multiply","multiply","multiply","multiply","multiply","multiply","multiply",
    "multiply","multiply","multiply","multiply","multiply","multiply","multiply",
    "divide","divide","divide","divide","missing","missing","missing","missing"];
  for (let i = types.length - 1; i > 0; i--) { const j = rand(i + 1); [types[i], types[j]] = [types[j], types[i]]; }
  const queue = [];
  tables.forEach((a) => {
    const bs = new Set();
    while (bs.size < 2) bs.add(2 + rand(11));
    bs.forEach((b) => queue.push({ a, b }));
  });
  for (let i = queue.length - 1; i > 0; i--) { const j = rand(i + 1); [queue[i], queue[j]] = [queue[j], queue[i]]; }
  queue.forEach((q, i) => { q.type = types[i]; });
  return queue;
}
function nextQuestion(session) {
  /* Missed facts come back 3–5 questions later, as the plain fact. */
  const dueIdx = session.pendingRequeue.findIndex((r) => session.answered >= r.dueAnswered);
  if (dueIdx >= 0) {
    const [due] = session.pendingRequeue.splice(dueIdx, 1);
    session.reasksServed = (session.reasksServed || 0) + 1;
    return buildQuestion(session, due.a, due.b, "multiply");
  }
  if (session.queue && session.queue.length) {
    const spec = session.queue.shift();
    return buildQuestion(session, spec.a, spec.b, spec.type);
  }
  const tables = session.tables.length ? session.tables : [2,3,4,5,6,7,8,9,10,11,12];
  /* Weak-fact drill: most questions come straight from the weak list. */
  if (session.focusWeak) {
    let weak = weakFacts(8).filter((f) => tables.includes(f.a) && !(session.recentKeys || []).includes(factKey(f.a, f.b)));
    if (!weak.length) weak = weakFacts(8).filter((f) => tables.includes(f.a) && factKey(f.a, f.b) !== session.lastKey);
    if (weak.length && Math.random() < 0.75) {
      const f = pick(weak);
      return buildQuestion(session, f.a, f.b, randomType());
    }
  }
  let chosen = null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const a = pick(tables);
    const candidates = [];
    for (let b = 2; b <= 12; b++) candidates.push({ a, b, weight: factWeight(a, b, session.focusWeak) });
    chosen = weightedPick(candidates);
    if (factKey(chosen.a, chosen.b) !== session.lastKey) break;
  }
  return buildQuestion(session, chosen.a, chosen.b, randomType());
}
function recordFact(q, correct, ms, dailyCredit) {
  const f = state.facts[q.key] || { seen: 0, correct: 0, wrong: 0, totalMs: 0, bestMs: null, lastWrongAt: null };
  f.seen++; f.totalMs += ms;
  if (correct) { f.correct++; f.bestMs = f.bestMs == null ? ms : Math.min(f.bestMs, ms); }
  else { f.wrong++; f.lastWrongAt = Date.now(); }
  state.facts[q.key] = f;
  state.totalAnswered++; state.totalMs += ms;
  if (correct) state.totalCorrect++;
  if (state.daily.date !== todayKey()) { state.daily.date = todayKey(); state.daily.answered = 0; }
  /* Daily goal only counts answers at a human pace — tap/key spam at
     a few ms per answer cannot farm it. */
  if (dailyCredit !== false && ms >= 400) state.daily.answered++;
}

/* ---------------- Sessions ---------------- */
let session = null;
const FESTIVAL_ROUNDS = [
  { name: "Round 1 · Warm-up", tables: [2,3,4,5,10] },
  { name: "Round 2 · Main stage", tables: [6,7,8,9] },
  { name: "Round 3 · Headline set", tables: [7,8,9,11,12] }
];
function startSession(cfg) {
  guardTaps();
  closeModal();
  const mode = MODES.find((m) => m.id === cfg.mode);
  session = {
    mode: cfg.mode, title: mode.name, tables: [...cfg.tables], focusWeak: !!cfg.focusWeak,
    difficulty: cfg.difficulty || "rookie", round: 0, score: 0, correct: 0, answered: 0,
    streak: 0, bestStreak: 0, totalMs: 0, input: "", locked: false, lastKey: null,
    question: null, wrongFacts: [], startedAt: Date.now(), completed: false, place: null,
    finished: false, genuineComplete: false, achievementComplete: false,
    rankAtStart: rankInfo().current.name,
    dailyAnsweredAtStart: state.daily.date === todayKey() ? state.daily.answered : 0,
    dailyGoalAtStart: state.daily.goal,
    celebrations: [],
    queue: cfg.mode === "soundcheck" ? buildSoundcheckQueue() : [],
    pendingRequeue: [], requeuedKeys: [], reasksServed: 0, feedbackTimer: null, feedbackPending: false,
    feedbackDelayLeft: 0, feedbackEndsAt: 0, feedbackShownAt: 0, pauseStartedAt: 0, autoPaused: false,
    reaction: "idle", reactionText: "", timeUpPending: false,
    duration: cfg.mode === "studio" || cfg.mode === "arena" ? 60 : cfg.mode === "festival" ? 30 : null,
    target: cfg.mode === "soundcheck" ? 22 : null, timer: null, deadline: null, remaining: null, paused: false,
    opponents: cfg.mode === "arena"
      ? PERFORMERS.filter((x) => x.id !== state.performerId).slice(0, 3)
          .map((x) => ({ name: x.name, performerId: x.id, progress: 0, pace: 0 }))
      : []
  };
  if (session.mode === "festival") session.tables = [...FESTIVAL_ROUNDS[0].tables];
  if (session.mode === "arena") {
    /* Rival pace scales to the player's own speed, including the
       430ms correct-feedback time the clock keeps running through.
       First race assumes a slow-ish 8-correct pace so a genuinely
       slow first impression is not auto-last at Rookie; Pro is a real
       contest at steady pace, Legend aspirational but not a cliff. */
    const acc = state.totalAnswered ? state.totalCorrect / state.totalAnswered : 0.8;
    const expectedCorrect = state.totalAnswered >= 5 && avgMs()
      ? clamp((60000 / (avgMs() + 430)) * acc, 4, 34)
      : 8;
    const expectedProgress = expectedCorrect + Math.min(2, expectedCorrect * 0.08);
    const topTarget = {
      rookie: clamp(0.78 * expectedProgress, 4.2, 12.5),
      pro: clamp(0.98 * expectedProgress, 8, 22),
      legend: clamp(1.18 * expectedProgress, 13, 34)
    }[session.difficulty] || clamp(0.98 * expectedProgress, 8, 22);
    const spread = [0.78, 0.9, 1];
    session.opponents.forEach((o, i) => {
      o.pace = (topTarget / 60) * spread[i] * (0.98 + Math.random() * 0.04);
    });
    session.expectedProgress = expectedProgress;
    session.topRivalTarget = topTarget;
  }
  if (session.mode === "practice") state.practiceTables = [...cfg.tables];
  save();
  renderGame();
  askQuestion();
  startTimer();
}
/* All session timing is monotonic (performance.now): changing the
   device clock cannot win a race, extend a session, or lock the pad. */
const monoNow = () => performance.now();
function startTimer() {
  stopTimer();
  if (!session || session.duration == null) return;
  session.deadline = monoNow() + session.duration * 1000;
  session.timer = setInterval(tickTimer, 100);
}
function stopTimer() { if (session && session.timer) { clearInterval(session.timer); session.timer = null; } }
function teardownSession() {
  if (!session) return;
  stopTimer();
  if (session.feedbackTimer) clearTimeout(session.feedbackTimer);
  session = null;
}
function timeLeft() {
  if (!session || session.duration == null) return null;
  if (session.paused) return Math.max(0, session.remaining / 1000);
  return Math.max(0, (session.deadline - monoNow()) / 1000);
}
function tickTimer() {
  if (!session || session.paused || session.finished || session.duration == null) return;
  const left = timeLeft();
  if (session.mode === "arena") {
    session.opponents.forEach((o) => { o.progress += o.pace * 0.1 * (0.9 + Math.random() * 0.2); });
    renderArenaBoard();
  }
  updateHud();
  if (left <= 0) {
    /* A final answer already submitted (feedback showing) counts, and
       a digit landing within a 250ms grace window still counts. */
    if (session.feedbackPending) { session.timeUpPending = true; return; }
    if (monoNow() < session.deadline + 250) return;
    if (session.mode === "festival" && session.round < 2) nextFestivalRound();
    else finishSession(true);
  }
}
function nextFestivalRound() {
  stopTimer();
  session.awaitingRound = true;
  session.round++;
  session.tables = [...FESTIVAL_ROUNDS[session.round].tables];
  session.input = ""; session.locked = true;
  viewEl.innerHTML = `<div class="game-shell"><section class="panel round-banner">
    <div class="round-art" style="${heroStyle()}">${performerImg(currentPerformer(), "round-performer-img", true)}<div class="stage-shade" aria-hidden="true"></div></div>
    <p class="eyebrow">Festival</p><div class="big">${esc(FESTIVAL_ROUNDS[session.round].name.split("·")[0].trim())}</div>
    <p class="lede" style="margin-inline:auto">${esc(FESTIVAL_ROUNDS[session.round].name)} · tables ${session.tables.join(", ")} · 30 seconds</p>
    <p><strong>Score so far: ${session.score.toLocaleString()}</strong></p>
    <button class="btn primary" type="button" data-action="festival-next">Start round</button></section></div>`;
  sfx.fanfare(); buzz([40, 40, 80]);
}
function playerProgress() { return session.correct + Math.min(4, session.bestStreak * 0.18); }
function arenaStandings() {
  const rows = [{ name: state.stageName, performerId: state.performerId, progress: playerProgress(), you: true },
    ...session.opponents.map((o) => ({ name: o.name, performerId: o.performerId, progress: o.progress, you: false }))];
  return rows.sort((a, b) => b.progress - a.progress);
}
function bustHTML(r) {
  const perf = r.you ? currentPerformer() : performerById(r.performerId);
  return `<img class="racer-bust-img" src="${perf.img}" alt="" loading="eager" decoding="async">`;
}
function renderArenaBoard() {
  const el = $("#arenaBoard"); if (!el || !session) return;
  const rows = arenaStandings(), max = Math.max(16, ...rows.map((r) => r.progress));
  el.innerHTML = rows.map((r, i) => {
    const bust = bustHTML(r);
    return `<div class="racer ${r.you ? "you" : ""}">
    <span class="racer-bust" aria-hidden="true">${bust}</span>
    <span class="racer-name">${i + 1}. ${esc(r.name)}</span>
    <div class="progress-track"><div class="progress-fill ${r.you ? "" : i === 0 ? "magenta" : "cyan"}" style="width:${clamp(100 * r.progress / max, 2, 100)}%"></div></div>
    <output>${Math.floor(r.progress)}</output></div>`;
  }).join("");
}
function renderGame() {
  currentView = "game";
  document.body.classList.add("playing");
  $("#tabbar").hidden = true;
  const sub = session.mode === "festival" ? FESTIVAL_ROUNDS[session.round].name
    : session.mode === "soundcheck" ? "22 questions + re-asks"
    : session.mode === "practice" ? (session.focusWeak ? "Level-up drill" : `Tables ${session.tables.join(", ")}`)
    : session.mode === "arena" ? `${session.difficulty[0].toUpperCase() + session.difficulty.slice(1)} rivals · tables ${session.tables.join(", ")}`
    : `Tables ${session.tables.join(", ")}`;
  viewEl.innerHTML = `<div class="game-shell">
    <div class="game-head">
      <div class="game-title"><small>${esc(sub)}</small><strong>${esc(session.title)}</strong></div>
      <button class="btn small ghost" type="button" data-action="quit-session">${session.mode === "practice" ? "End session" : "Quit"}</button>
    </div>
    <section class="stage-strip" id="stageStrip" style="${heroStyle()};--accent:${currentPerformer().accent}" aria-label="${esc(currentPerformer().name)} on stage">
      ${performerImg(currentPerformer(), "stage-performer-img", true)}
      <div class="stage-shade" aria-hidden="true"></div>
      <div class="stage-copy">
        <strong id="stageName">${esc(currentPerformer().name)} on stage</strong>
        <span id="stageReaction">The crowd is warming up…</span>
      </div>
      <div class="crowd-dots" id="crowdDots" aria-hidden="true">${"<i></i>".repeat(18)}</div>
    </section>
    ${session.mode === "arena" ? `<section class="panel arena-board" id="arenaBoard" aria-label="Arena standings"></section>` : ""}
    ${session.duration ? `<div class="progress-track time-track" aria-hidden="true"><div class="progress-fill cyan" id="timeBar" style="width:100%"></div></div>` : ""}
    <div class="hud">
      <div class="hud-cell"><span>${session.duration ? "Time" : session.target ? "Question" : "Answered"}</span><b id="hudTime">—</b></div>
      <div class="hud-cell"><span>Score</span><b id="hudScore">0</b></div>
      <div class="hud-cell"><span>Streak</span><b id="hudStreak">0</b></div>
      <div class="hud-cell"><span>Accuracy</span><b id="hudAcc">—</b></div>
    </div>
    <div class="energy-row"><span title="Correct answers and streaks fire up the crowd">Crowd energy</span><div class="progress-track"><div class="progress-fill magenta" id="energyBar" style="width:18%"></div></div><span id="energyPct">18%</span></div>
    <section class="panel question-card" aria-label="Question">
      <p class="question-type" id="questionType">Multiply</p>
      <p class="question" id="questionText" aria-live="polite">—</p>
      <div class="answer-box" id="answerBox" aria-label="Your answer"></div>
      <p class="feedback" id="feedback" aria-live="polite"></p>
    </section>
    ${state.totalAnswered < 15 ? `<p class="pad-hint">Just tap the numbers — answers send themselves.</p>` : ""}
    <div class="pad" role="group" aria-label="Number pad">
      ${[1,2,3,4,5,6,7,8,9].map((d) => `<button type="button" data-digit="${d}">${d}</button>`).join("")}
      <button type="button" class="pad-util" data-pad="clear">Clear</button>
      <button type="button" data-digit="0">0</button>
      <button type="button" class="pad-util" data-pad="del">Delete</button>
    </div>
  </div>`;
  renderArenaBoard(); updateHud();
}
function setReaction(kind, text) {
  if (!session) return;
  session.reaction = kind; session.reactionText = text || "";
  const strip = $("#stageStrip"), label = $("#stageReaction");
  if (strip) strip.dataset.reaction = kind;
  if (label && text) label.textContent = text;
}
function askQuestion() {
  if (!session) return;
  session.question = nextQuestion(session);
  session.input = ""; session.locked = false;
  const q = $("#questionText"), type = $("#questionType"), box = $("#answerBox"), fb = $("#feedback");
  if (q) q.textContent = session.question.prompt;
  if (type) type.textContent = session.question.label;
  if (box) { box.textContent = ""; box.className = "answer-box"; }
  if (fb) { fb.textContent = ""; fb.className = "feedback"; }
  if (session.streak < 3) setReaction("idle", session.answered ? "The crowd is with you." : "The crowd is warming up…");
  updateHud();
}
function updateHud() {
  if (!session) return;
  const set = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  set("#hudScore", session.score.toLocaleString());
  set("#hudStreak", session.streak);
  set("#hudAcc", session.answered ? `${Math.round(100 * session.correct / session.answered)}%` : "—");
  if (session.duration) {
    const left = timeLeft();
    set("#hudTime", Math.ceil(left));
    const bar = $("#timeBar"); if (bar) bar.style.width = `${clamp(100 * left / session.duration, 0, 100)}%`;
  } else if (session.target) {
    const planned = session.target + session.pendingRequeue.length + (session.reasksServed || 0);
    set("#hudTime", `${Math.min(session.answered + 1, planned)}/${planned}`);
  }
  else set("#hudTime", session.answered);
  const energy = clamp(18 + session.streak * 9 + (session.answered ? (session.correct / session.answered - 0.5) * 36 : 0), 4, 100);
  const eBar = $("#energyBar"), ePct = $("#energyPct");
  if (eBar) eBar.style.width = `${energy}%`;
  if (ePct) ePct.textContent = `${Math.round(energy)}%`;
  const strip = $("#stageStrip");
  if (strip) strip.style.setProperty("--energy", String(Math.round(energy)));
}
function pressDigit(d) {
  if (!session || session.paused || !session.question) return;
  if (session.locked) {
    /* Untimed modes: tap to move on once she has read the correction.
       Wrong answers dwell at least 900ms so tap-spam cannot skip the
       teaching or farm the session. */
    if (session.feedbackPending && !session.duration
      && monoNow() - (session.feedbackShownAt || 0) >= (session.lastCorrect ? 0 : 900)) advanceAfterFeedback();
    return;
  }
  if (session.input.length >= 4) return;
  if (session.input === "" && String(d) === "0") return; /* leading zero is never an answer */
  session.input += String(d);
  const box = $("#answerBox"); if (box) box.textContent = session.input;
  if (session.input.length >= String(session.question.answer).length) checkAnswer();
}
function padAction(action) {
  if (!session || session.paused) return;
  if (session.locked) {
    if (session.feedbackPending && !session.duration
      && monoNow() - (session.feedbackShownAt || 0) >= (session.lastCorrect ? 0 : 900)) advanceAfterFeedback();
    return;
  }
  session.input = action === "clear" ? "" : session.input.slice(0, -1);
  const box = $("#answerBox"); if (box) box.textContent = session.input;
}
function checkAnswer() {
  if (!session || session.locked) return;
  session.locked = true;
  const q = session.question;
  const ms = Math.max(120, performance.now() - q.startedAt);
  const correct = Number(session.input) === q.answer;
  session.answered++; session.totalMs += ms;
  recordFact(q, correct, ms);
  const box = $("#answerBox"), fb = $("#feedback");
  if (correct) {
    session.correct++; session.streak++; session.bestStreak = Math.max(session.bestStreak, session.streak);
    const gained = 100 + Math.max(0, Math.round(60 - ms / 90)) + Math.min(60, session.streak * 6);
    session.score += gained;
    if (box) box.className = "answer-box correct";
    const milestone = session.streak >= 5 && session.streak % 5 === 0;
    if (fb) { fb.textContent = milestone ? `×${session.streak} ON FIRE · +${gained}` : `Correct · +${gained}`; fb.className = "feedback correct"; }
    setReaction(milestone ? "celebrate" : session.streak >= 3 ? "streak" : "correct",
      milestone ? `×${session.streak} — the crowd is roaring!` : session.streak >= 3 ? `${session.streak} in a row — keep it rolling.` : "Nice — the crowd felt that one.");
    sfx.correct(session.streak); buzz(milestone ? [30, 30, 70] : 18);
  } else {
    session.streak = 0; session.score = Math.max(0, session.score - 25);
    if (!session.wrongFacts.includes(q.key)) session.wrongFacts.push(q.key);
    /* The missed fact returns 3–5 questions later (once per session;
       Soundcheck caps re-asks so the diagnostic stays short). */
    const requeueCap = session.mode === "soundcheck" ? 4 : 99;
    if (!session.requeuedKeys.includes(q.key) && session.requeuedKeys.length < requeueCap) {
      session.requeuedKeys.push(q.key);
      session.pendingRequeue.push({ a: q.a, b: q.b, dueAnswered: session.answered + 3 + rand(3) });
    }
    if (box) box.className = "answer-box wrong";
    const product = q.a * q.b;
    const correction = q.type === "divide" ? `${product} ÷ ${q.a} = ${q.b} (because ${q.a} × ${q.b} = ${product})`
      : `${q.a} × ${q.b} = ${product}`;
    if (fb) { fb.textContent = `Not quite — ${correction}.`; fb.className = "feedback wrong"; }
    setReaction("wrong", "Shake it off — it comes back soon.");
    sfx.wrong(); buzz([45, 35, 45]);
  }
  session.lastCorrect = correct;
  session.feedbackShownAt = monoNow();
  save(); updateHud(); renderArenaBoard();
  session.feedbackPending = true;
  const delay = correct ? 430 : 1600;
  if (!correct && session.duration && !session.paused) {
    /* Reading the correction must not cost race time. */
    session.remaining = Math.max(0, session.deadline - monoNow());
    stopTimer();
    session.feedbackPausedClock = true;
  }
  scheduleFeedbackAdvance(delay);
}
function scheduleFeedbackAdvance(delay) {
  if (!session) return;
  if (session.feedbackTimer) clearTimeout(session.feedbackTimer);
  session.feedbackDelayLeft = delay;
  session.feedbackEndsAt = monoNow() + delay;
  const mine = session;
  session.feedbackTimer = setTimeout(() => { if (session === mine) advanceAfterFeedback(); }, delay);
}
function advanceAfterFeedback() {
  if (!session || session.finished) return;
  if (session.feedbackTimer) { clearTimeout(session.feedbackTimer); session.feedbackTimer = null; }
  session.feedbackPending = false;
  if (session.feedbackPausedClock) {
    session.feedbackPausedClock = false;
    if (session.duration && !session.paused) {
      session.deadline = monoNow() + (session.remaining || 0);
      session.timer = setInterval(tickTimer, 100);
    }
  }
  if (session.timeUpPending) {
    session.timeUpPending = false;
    if (session.mode === "festival" && session.round < 2) nextFestivalRound();
    else finishSession(true);
    return;
  }
  if (session.target && session.answered >= session.target && !session.queue.length && !session.pendingRequeue.length) finishSession(true);
  else askQuestion();
}
function pauseSession() {
  if (!session || session.paused || session.finished) return;
  session.paused = true;
  session.pauseStartedAt = performance.now();
  if (session.awaitingRound) return;
  if (session.duration && !session.feedbackPausedClock) session.remaining = Math.max(0, session.deadline - monoNow());
  stopTimer();
  if (session.feedbackTimer) {
    clearTimeout(session.feedbackTimer); session.feedbackTimer = null;
    session.feedbackDelayLeft = Math.max(60, session.feedbackEndsAt - monoNow());
  }
}
function resumeSession(freshQuestion) {
  if (!session || session.finished) return;
  const wasPaused = session.paused;
  session.paused = false;
  session.autoPaused = false;
  if (session.awaitingRound) { session.pauseStartedAt = 0; return; }
  if (session.duration && !session.feedbackPausedClock) {
    session.deadline = monoNow() + (session.remaining != null ? session.remaining : session.duration * 1000);
    stopTimer();
    session.timer = setInterval(tickTimer, 100);
  }
  if (session.feedbackPending) {
    /* Question already answered: just finish showing the correction. */
    scheduleFeedbackAdvance(session.feedbackDelayLeft || 600);
  } else if (freshQuestion && wasPaused && session.question && !session.locked) {
    /* No free thinking time from a pause: a fresh question on resume. */
    askQuestion();
  } else if (session.question && session.pauseStartedAt) {
    session.question.startedAt += performance.now() - session.pauseStartedAt;
  }
  session.pauseStartedAt = 0;
  updateHud();
}

function finishSession(completed) {
  if (!session || session.finished) return;
  guardTaps();
  const s = session;
  s.finished = true;
  stopTimer();
  if (s.feedbackTimer) { clearTimeout(s.feedbackTimer); s.feedbackTimer = null; }
  s.completed = !!completed;
  /* Genuine completion = the session ran its full course. Practice is
     open-ended, so it scales by answers instead of a finish line. */
  s.genuineComplete = !!completed && (
    (s.mode === "soundcheck" && s.answered >= s.target) ||
    (s.mode === "festival") ||
    ((s.mode === "arena" || s.mode === "studio") && s.duration != null));
  s.achievementComplete = s.genuineComplete || (s.mode === "practice" && s.answered >= 10);
  /* Placing only counts in a race run to the end. */
  s.place = (s.mode === "arena" && s.genuineComplete)
    ? arenaStandings().findIndex((r) => r.you) + 1 : null;
  const acc = s.answered ? s.correct / s.answered : 0;
  let completion;
  if (s.genuineComplete) completion = 1;
  else if (s.target) completion = clamp(s.answered / s.target, 0, 1);
  else if (s.mode === "festival") completion = clamp((s.round + (s.duration ? 1 - timeLeft() / s.duration : 0)) / 3, 0, 1);
  else if (s.mode === "practice") completion = clamp(s.answered / 25, 0, 1);
  else if (s.duration) completion = clamp(1 - timeLeft() / s.duration, 0, 1);
  else completion = clamp(s.answered / 15, 0, 1);
  s.completion = completion;
  /* Volume + accuracy scaling closes the idle-finish, wrong-spam and
     quit-early farms: bonuses need a real session's worth of answers
     at real accuracy, however the session ends. Placing bonus is
     flattened and higher rival levels pay a level bonus, so stepping
     up from Rookie is never coin-punished. */
  const expectedVolume = { arena: 12, studio: 12, festival: 24, soundcheck: 22, practice: 25 }[s.mode] || 15;
  const volume = clamp(s.answered / expectedVolume, 0, 1);
  const accFactor = clamp((acc - 0.3) / 0.7, 0, 1);
  const levelBonus = s.mode === "arena" ? ({ rookie: 0, pro: 8, legend: 16 }[s.difficulty] || 0) : 0;
  const modeBonus = { arena: (s.genuineComplete ? (s.place === 1 ? 30 : s.place === 2 ? 22 : s.place === 3 ? 16 : 10) : 6) + levelBonus,
    festival: 34, studio: 16, soundcheck: 14, practice: 6 }[s.mode] || 0;
  const rewardFactor = s.genuineComplete ? (0.35 + 0.65 * volume) : completion * (0.5 + 0.5 * volume);
  const perCorrect = s.mode === "practice" ? 1.2 : 2.2;
  const correctCoins = s.correct * perCorrect * clamp(acc / 0.6, 0, 1) * rewardFactor;
  const bonusCoins = (acc * 18 + modeBonus) * completion * volume * accFactor;
  const coins = s.answered ? Math.round(correctCoins + bonusCoins) : 0;
  s.coinsEarned = coins;
  if (!s.answered) {
    /* Zero answers records nothing: no coins, streak, session or award. */
    s.newAchievements = [];
    save(); renderResults(s);
    return;
  }
  state.coins += coins;
  if (s.achievementComplete) state.best[s.mode] = Math.max(state.best[s.mode] || 0, s.score);
  /* Daily streak needs a real day's play, not a single tap. */
  const today = todayKey();
  if (state.daily.lastPlayedDate !== today && state.daily.answered >= 5
    && !(state.daily.lastPlayedDate && state.daily.lastPlayedDate > today)) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    state.daily.streakDays = state.daily.lastPlayedDate === yKey ? state.daily.streakDays + 1 : 1;
    state.daily.lastPlayedDate = today;
  }
  state.sessions.unshift({
    date: new Date().toISOString(), mode: s.mode, title: s.title, score: s.score,
    correct: s.correct, answered: s.answered, accuracy: Math.round(acc * 100),
    avgMs: s.answered ? Math.round(s.totalMs / s.answered) : null, coins, place: s.place
  });
  state.sessions = state.sessions.slice(0, 30);
  s.newAchievements = unlockAchievements(s);
  /* Celebrations fire once: rank/goal state is snapshotted at session
     start, so a later session cannot re-celebrate the same crossing. */
  s.celebrations = [];
  const rankNow = rankInfo().current.name;
  if (s.rankAtStart && rankNow !== s.rankAtStart) {
    s.celebrations.push({ kind: "rank", title: `Rank up — ${rankNow}`, text: `${state.totalCorrect} correct answers. The crowd is getting louder.` });
  }
  if (s.dailyAnsweredAtStart < s.dailyGoalAtStart && state.daily.answered >= s.dailyGoalAtStart) {
    s.celebrations.push({ kind: "goal", title: "Daily goal complete ✓", text: `${state.daily.answered}/${s.dailyGoalAtStart} answers today${effectiveStreak() ? ` · ${effectiveStreak()}-day streak` : ""}.` });
  }
  save();
  const celebrate = s.genuineComplete && (s.mode !== "arena" || (s.place || 4) <= 2) && acc >= 0.5;
  if (celebrate) { sfx.fanfare(); buzz([50, 50, 110]); }
  else { sfx.softFinish(); buzz(30); }
  renderResults(s);
}
function resultHeadline(s) {
  if (s.mode === "arena") {
    if (!s.genuineComplete) return "Arena ended early";
    return s.place === 1 ? "Arena winner" : `Placed ${s.place}${s.place === 2 ? "nd" : s.place === 3 ? "rd" : "th"}`;
  }
  if (s.mode === "soundcheck") return s.genuineComplete ? "Soundcheck complete" : "Soundcheck ended early";
  if (s.mode === "festival") return s.genuineComplete ? "Festival complete" : "Festival ended early";
  if (s.mode === "practice") return s.answered >= 10 ? "Practice complete" : "Practice ended";
  return s.genuineComplete ? "Session complete" : "Session ended early";
}
function renderResults(s) {
  document.body.classList.add("playing");
  $("#tabbar").hidden = true;
  currentView = "results";
  const acc = s.answered ? Math.round(100 * s.correct / s.answered) : 0;
  /* Stars track accuracy at the volume she actually answered, so a
     slower player is not stuck on one star and a win never scores the
     same as a distant third. */
  let stars = acc >= 85 && s.correct >= 5 ? 3 : acc >= 60 && s.correct >= 3 ? 2 : s.correct >= 2 ? 1 : 0;
  if (s.mode === "arena" && s.place === 1) stars = Math.max(stars, acc >= 75 ? 3 : 2);
  if (s.mode === "arena" && s.place === 2) stars = Math.max(stars, 1);
  const rehearse = s.wrongFacts.slice(0, 6).map((key) => { const [a, b] = key.split("x").map(Number); return `${a}×${b}=${a * b}`; });
  viewEl.innerHTML = `<div class="results">
    <section class="panel result-hero">
      <p class="eyebrow">${esc(s.title)}</p>
      <h1>${esc(resultHeadline(s))}</h1>
      <div class="result-art frame-${esc(state.frame.replace("frame-",""))}" style="${heroStyle()}">${performerImg(currentPerformer(), "result-performer-img", true)}<div class="hero-shade" aria-hidden="true"></div></div>
      <p class="result-score">${s.score.toLocaleString()}</p>
      <p class="lede" style="margin-inline:auto">${"★".repeat(stars)}${"☆".repeat(3 - stars)} · ${esc(state.stageName)} · ${esc(rankInfo().current.name)}</p>
      ${(s.celebrations || []).map((c) => `<div class="celebration-banner" role="status"><strong>${esc(c.title)}</strong><span>${esc(c.text)}</span></div>`).join("")}
      <div class="result-grid">
        <div class="metric"><b>${s.correct}/${s.answered}</b><span>Correct</span></div>
        <div class="metric"><b>${acc}%</b><span>Accuracy</span></div>
        <div class="metric"><b>${fmtMs(s.answered ? s.totalMs / s.answered : null)}</b><span>Avg answer</span></div>
        <div class="metric"><b>+${s.coinsEarned}</b><span>Coins</span></div>
      </div>
      <p class="empty">Best streak <strong>${s.bestStreak}</strong> · Coins now <strong>◉ ${state.coins}</strong>${s.place ? ` · Arena placing <strong>${s.place}</strong>` : ""}</p>
      ${nextUnlockHTML()}
      <div class="modal-actions result-actions">
        <button class="btn" type="button" data-nav="stats">View stats</button>
        <button class="btn primary" type="button" data-action="play-again">Play again</button>
      </div>
      <button class="btn ghost" type="button" data-nav="home" style="margin-top:10px">Back home</button>
      ${rehearse.length ? `<p style="margin-top:14px"><span class="chip magenta wrap">Rehearse: ${rehearse.join(" · ")}</span></p>` : ""}
      ${s.newAchievements && s.newAchievements.length ? `<p style="margin-top:12px"><span class="chip lime wrap">Unlocked: ${s.newAchievements.map((a) => esc(a.name)).join(", ")}</span></p>` : ""}
    </section></div>`;
  window.scrollTo({ top: 0 });
}

/* ---------------- Backup ---------------- */
function exportProgress() {
  const blob = new Blob([JSON.stringify({ app: "multiply-mayhem", version: 3, exportedAt: new Date().toISOString(), state }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "multiply-mayhem-backup.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 800);
  toast("Backup exported.");
}
let pendingImport = null;
function importProgress(file) {
  if (!file) return;
  if (file.size > 1024 * 1024) { toast("That backup is too large to be a Multiply Mayhem backup."); return; }
  file.text().then((text) => {
    const parsed = JSON.parse(text);
    const incoming = parsed && parsed.state ? parsed.state : parsed;
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)
      || (!incoming.avatar && !incoming.performerId && !incoming.version)) throw new Error("bad backup");
    const normalised = normaliseState(incoming, (clampInt(incoming.version, 0, 99, 1) || 1) < 3);
    normalised.profileCreated = true;
    pendingImport = normalised;
    openModal(`${modalHead("Settings", "Replace current progress?")}
      <p class="lede" style="margin-top:0">This backup replaces everything on this device: profile, coins, performers, mastery and history.</p>
      <p class="empty">Backup: <strong>${esc(normalised.stageName)}</strong> · ◉ ${normalised.coins} · ${normalised.totalCorrect} correct · ${normalised.sessions.length} sessions<br>
      Current: <strong>${esc(state.stageName)}</strong> · ◉ ${state.coins} · ${state.totalCorrect} correct · ${state.sessions.length} sessions</p>
      <div class="modal-actions"><button class="btn ghost" type="button" data-close>Keep current</button>
      <button class="btn primary" type="button" data-action="confirm-import">Replace progress</button></div>`,
      "Import backup confirmation");
  }).catch(() => toast("That backup file could not be read."));
}
function confirmImport() {
  if (!pendingImport) { closeModal(); return; }
  const incoming = pendingImport; pendingImport = null;
  incoming.rev = Math.max(incoming.rev || 0, lastSavedRev);
  state = incoming;
  closeModal();
  const ok = save(true);
  syncSoundButton(); show("settings");
  toast(ok ? "Backup imported." : "Import could not be saved — storage may be full. Nothing was replaced safely; export a backup and free space.");
}

/* ---------------- Events ---------------- */
function syncSoundButton() {
  const btn = $("#soundToggle");
  btn.setAttribute("aria-pressed", String(!!state.settings.sound));
  btn.setAttribute("aria-label", state.settings.sound ? "Sound on. Tap to mute." : "Sound off. Tap to unmute.");
}
$("#soundToggle").addEventListener("click", () => {
  if (tapsGuarded()) return;
  state.settings.sound = !state.settings.sound; save(); syncSoundButton();
  if (state.settings.sound) sfx.click();
});
document.addEventListener("click", (e) => {
  /* The number pad is exempt: the guard must never eat her first digit
     after pressing Start. Everything else waits out the guard. */
  const isPad = e.target.closest && e.target.closest("[data-digit],[data-pad]");
  if (!isPad && tapsGuarded()) { e.preventDefault(); e.stopPropagation(); return; }
  const close = e.target.closest("[data-close]");
  if (close) { closeModal(); pendingBuy = null; pendingImport = null; if (session && session.paused && currentView === "game") resumeSession(true); return; }
  if (e.target.classList && e.target.classList.contains("modal-backdrop")) {
    closeModal(); pendingBuy = null; pendingImport = null; if (session && session.paused && currentView === "game") resumeSession(true); return;
  }
  const nav = e.target.closest("[data-nav]");
  if (nav) { sfx.click(); teardownSession(); show(nav.dataset.nav); return; }
  const modeBtn = e.target.closest("[data-mode]");
  if (modeBtn) { sfx.click(); openSetup(modeBtn.dataset.mode); return; }
  const digit = e.target.closest("[data-digit]");
  if (digit) { pressDigit(digit.dataset.digit); return; }
  const pad = e.target.closest("[data-pad]");
  if (pad) { padAction(pad.dataset.pad); return; }
  const studioTabBtn = e.target.closest("[data-studio-tab]");
  if (studioTabBtn) { if (toggleDebounced("tab:" + studioTabBtn.dataset.studioTab)) return; studioTab = studioTabBtn.dataset.studioTab; sfx.click(); renderStudio(); return; }
  const equipBtn = e.target.closest("[data-studio-id]");
  if (equipBtn) { equipStudio(equipBtn.dataset.studioKind, equipBtn.dataset.studioId); return; }
  const setupTable = e.target.closest("[data-setup-table]");
  if (setupTable && setup) {
    if (toggleDebounced("table:" + setupTable.dataset.setupTable)) return;
    const t = Number(setupTable.dataset.setupTable);
    setup.tables = setup.tables.includes(t) ? setup.tables.filter((x) => x !== t) : [...setup.tables, t].sort((a, b) => a - b);
    setupTable.setAttribute("aria-pressed", String(setup.tables.includes(t))); sfx.click(); return;
  }
  const setupSet = e.target.closest("[data-setup-set]");
  if (setupSet && setup) {
    setup.tables = { core: [2,5,10], mixed: [3,4,6,7,8,9], full: [2,3,4,5,6,7,8,9,10,11,12] }[setupSet.dataset.setupSet];
    $$("[data-setup-set]").forEach((b) => b.setAttribute("aria-pressed", String(b === setupSet))); sfx.click(); return;
  }
  const setupFocus = e.target.closest("[data-setup-focus]");
  if (setupFocus && setup) { if (toggleDebounced("focus")) return; setup.focusWeak = !setup.focusWeak; setupFocus.setAttribute("aria-pressed", String(setup.focusWeak)); sfx.click(); return; }
  const setupDiff = e.target.closest("[data-setup-difficulty]");
  if (setupDiff && setup) {
    setup.difficulty = setupDiff.dataset.setupDifficulty;
    $$("[data-setup-difficulty]").forEach((b) => b.setAttribute("aria-pressed", String(b === setupDiff))); sfx.click(); return;
  }
  const setting = e.target.closest("[data-setting]");
  if (setting) {
    if (toggleDebounced("setting:" + setting.dataset.setting)) return;
    const key = setting.dataset.setting;
    state.settings[key] = !state.settings[key]; save(); syncSoundButton(); renderSettings();
    if (key === "sound" && state.settings.sound) sfx.click();
    return;
  }
  const goalBtn = e.target.closest("[data-goal]");
  if (goalBtn) { if (toggleDebounced("goal:" + goalBtn.dataset.goal)) return; state.daily.goal = Number(goalBtn.dataset.goal); save(); renderSettings(); return; }
  if (onboardDraft) {
    const nameInput = $("#onboardName");
    if (nameInput) onboardDraft.name = nameInput.value;
    const og = e.target.closest("[data-onboard-goal]");
    if (og) { onboardDraft.goal = Number(og.dataset.onboardGoal); renderOnboarding(); return; }
    const op = e.target.closest("[data-onboard-performer]");
    if (op) { onboardDraft.performerId = op.dataset.onboardPerformer; sfx.click(); renderOnboarding(); return; }
  }
  const actionBtn = e.target.closest("[data-action]");
  if (!actionBtn) return;
  const action = actionBtn.dataset.action;
  if (action === "create-profile") {
    const name = ($("#onboardName")?.value || "").trim().slice(0, 18);
    state.stageName = name || "Nova";
    state.performerId = onboardDraft.performerId;
    if (!state.ownedPerformers.includes(onboardDraft.performerId)) state.ownedPerformers.push(onboardDraft.performerId);
    state.daily.goal = onboardDraft.goal; state.profileCreated = true;
    save(); sfx.fanfare(); toast(`Welcome, ${state.stageName}.`); show("home");
  }
  else if (action === "recommended") {
    const rec = recommendedMode();
    if (rec.direct) startSession({ mode: "arena", tables: [3,4,6,7,8,9], difficulty: "rookie" });
    else openSetup(rec.mode, { focusWeak: rec.focusWeak });
  }
  else if (action === "confirm-buy") confirmBuy();
  else if (action === "confirm-import") confirmImport();
  else if (action === "resume-session") { closeModal(); resumeSession(true); }
  else if (action === "drill-weak") openSetup("practice", { focusWeak: true });
  else if (action === "start-session") {
    if (!setup.tables.length) { toast("Pick at least one table."); return; }
    startSession(setup);
  }
  else if (action === "quit-session") {
    if (!session) return;
    if (session.answered === 0) {
      /* Nothing answered: record nothing, and stop every timer so the
         next session starts clean. */
      teardownSession(); show("play"); toast("No answers yet — nothing recorded.");
    } else if (session.mode === "practice") finishSession(true);
    else {
      pauseSession();
      openModal(`${modalHead(session.title, "Quit this session?")}
        <p class="lede" style="margin-top:0">Your answers so far are saved to your stats. Coins scale with how much of the session you played, and Arena placing only counts if you race to the end.</p>
        <div class="modal-actions"><button class="btn ghost" type="button" data-close>Keep playing</button>
        <button class="btn primary" type="button" data-action="confirm-quit">Finish now</button></div>`, "Quit session");
    }
  }
  else if (action === "confirm-quit") { closeModal(); if (session) { session.paused = false; finishSession(false); } }
  else if (action === "festival-next") {
    session.awaitingRound = false; session.locked = false; renderGame(); askQuestion();
    session.duration = 30; startTimer();
  }
  else if (action === "play-again") {
    const mode = session ? session.mode : "studio";
    const cfg = session ? { mode, tables: session.mode === "festival" ? [2,3,4,5,10] : [...session.tables], focusWeak: session.focusWeak, difficulty: session.difficulty } : null;
    teardownSession();
    if (cfg) startSession(cfg); else show("play");
  }
  else if (action === "save-name") {
    const name = ($("#stageNameInput")?.value || "").trim().slice(0, 18);
    if (name) { state.stageName = name; save(); sfx.correct(); toast(`Stage name saved: ${name}`); renderStudio(); }
  }
  else if (action === "install") {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    deferredInstall.userChoice.then(() => { deferredInstall = null; if (currentView === "settings") renderSettings(); });
  }
  else if (action === "export") exportProgress();
  else if (action === "import") $("#importFile")?.click();
  else if (action === "reset") {
    openModal(`${modalHead("Settings", "Reset everything?")}
      <p class="lede" style="margin-top:0">Profile, coins, performers, mastery and history will be cleared from this device. Export a backup first if you might want them back.</p>
      <div class="modal-actions"><button class="btn ghost" type="button" data-close>Cancel</button>
      <button class="btn danger" type="button" data-action="confirm-reset">Reset everything</button></div>`, "Reset confirmation");
  }
  else if (action === "confirm-reset") {
    localStorage.removeItem(STORAGE_KEY); LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    state = defaultState(); onboardDraft = null; teardownSession();
    closeModal(); lastSavedRev = 0; lastSavedSnapshot = null; save(true); syncSoundButton(); show("onboarding"); toast("Progress reset.");
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "onboardName" && onboardDraft) onboardDraft.name = e.target.value;
});
/* Tapping a name field selects what's there, so typing replaces it
   instead of appending to it. */
document.addEventListener("focusin", (e) => {
  if ((e.target.id === "onboardName" || e.target.id === "stageNameInput") && e.target.value) e.target.select();
});
document.addEventListener("change", (e) => {
  if (e.target.id === "importFile") importProgress(e.target.files[0]);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#modalRoot").innerHTML) {
    closeModal(); pendingBuy = null; pendingImport = null; if (session && session.paused && currentView === "game") resumeSession(true); return;
  }
  if (!session || currentView === "results" || $("#modalRoot").innerHTML) return;
  if (e.repeat) return; /* holding a key down must not farm answers */
  if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
  else if (e.key === "Backspace") { e.preventDefault(); padAction("del"); }
  else if (e.key === "Delete") padAction("clear");
});

/* Backgrounding (app switch, call, screen lock) pauses fairly: clock,
   rivals and answer timing all freeze until she taps Resume. */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden") return;
  if (!session || session.finished || session.paused || currentView !== "game") return;
  if ($("#modalRoot").innerHTML) return;
  session.autoPaused = true;
  pauseSession();
  openModal(`${modalHead(session.title, "Paused")}
    <p class="lede" style="margin-top:0">The clock stopped while you were away. Resume when you are ready — you will get a fresh question.</p>
    <div class="modal-actions"><button class="btn primary" type="button" data-action="resume-session">Resume</button></div>`,
    "Paused");
});

/* ---------------- Service worker + init ---------------- */
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && hadController) $("#updateBanner").hidden = false;
        });
      });
    }).catch(() => { /* offline support unavailable: game still plays */ });
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      /* First install must never reload the page under her fingers;
         only an update replacing an existing controller may. */
      if (!hadController || reloading) return;
      reloading = true; window.location.reload();
    });
  });
}
$("#updateReload").addEventListener("click", () => {
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (reg && reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
      else window.location.reload();
    });
  } else window.location.reload();
});
save(); syncSoundButton();
show(state.profileCreated ? "home" : "onboarding");
