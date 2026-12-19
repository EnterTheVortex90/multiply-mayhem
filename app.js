"use strict";
/* Multiply Mayhem v2 — original studio-grade times-tables fluency app.
   No external assets or dependencies. Progress stays on this device. */

const STORAGE_KEY = "multiply-mayhem-v2";
const LEGACY_KEY = "multiply-mayhem-v1";
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fmtMs = (ms) => ms == null || !isFinite(ms) ? "—" : `${(ms / 1000).toFixed(1)}s`;

/* ---------------- Catalogue (ids preserved from v1 for migration) ---------------- */
const SKINS = [
  { id: "skin-1", name: "Porcelain", color: "#f2c9a4" }, { id: "skin-2", name: "Sand", color: "#e6b183" },
  { id: "skin-3", name: "Honey", color: "#cf9257" }, { id: "skin-4", name: "Amber", color: "#b5763a" },
  { id: "skin-5", name: "Bronze", color: "#8a5527" }, { id: "skin-6", name: "Deep", color: "#5f3a1e" }
];
const HAIR_STYLES = [
  { id: "hair-short", name: "Sharp Crop", cost: 0, glyph: "◠" },
  { id: "hair-long", name: "Long Layers", cost: 60, glyph: "≋" },
  { id: "hair-mohawk", name: "Mohawk", cost: 90, glyph: "▲" },
  { id: "hair-bun", name: "Top Knot", cost: 50, glyph: "●" },
  { id: "hair-curly", name: "Curls", cost: 70, glyph: "◎" },
  { id: "hair-spiky", name: "Textured Spike", cost: 40, glyph: "✦" }
];
const HAIR_COLORS = [
  { id: "hc-brown", name: "Brown", color: "#4a2f1d" }, { id: "hc-black", name: "Black", color: "#17181c" },
  { id: "hc-blonde", name: "Blonde", color: "#d9b45b" }, { id: "hc-red", name: "Copper", color: "#c6502a" },
  { id: "hc-pink", name: "Magenta", color: "#e83e8c" }, { id: "hc-blue", name: "Cobalt", color: "#2f6fed" },
  { id: "hc-purple", name: "Violet", color: "#7c3aed" }, { id: "hc-teal", name: "Teal", color: "#0e9594" }
];
const OUTFITS = [
  { id: "out-tee", name: "Studio Tee", cost: 0, main: "#232a33", trim: "#c8f542", motif: "bolt" },
  { id: "out-jacket", name: "Leather Jacket", cost: 120, main: "#15171b", trim: "#ff4d8d", motif: "zip" },
  { id: "out-hoodie", name: "Tour Hoodie", cost: 80, main: "#173f3a", trim: "#e8f3ee", motif: "pocket" },
  { id: "out-star", name: "Headliner Suit", cost: 200, main: "#2c1e5c", trim: "#ffb02e", motif: "star" },
  { id: "out-flame", name: "Flame Shirt", cost: 150, main: "#571f16", trim: "#ffb02e", motif: "flame" },
  { id: "out-denim", name: "Denim Jacket", cost: 100, main: "#21365e", trim: "#d9b45b", motif: "zip" }
];
const GUITARS = [
  { id: "gtr-acoustic", name: "Starter Electric", cost: 0, body: "#a96f35", dark: "#6e451d", shape: "round" },
  { id: "gtr-red", name: "Cherry Electric", cost: 140, body: "#c6283c", dark: "#701423", shape: "electric" },
  { id: "gtr-teal", name: "Teal Electric", cost: 140, body: "#0e9594", dark: "#075e5d", shape: "electric" },
  { id: "gtr-gold", name: "Gold Top", cost: 300, body: "#d9a92c", dark: "#8a6508", shape: "electric" },
  { id: "gtr-purple", name: "Cosmic V", cost: 220, body: "#6d28d9", dark: "#3b1478", shape: "vee" },
  { id: "gtr-pink", name: "Magenta Thunder", cost: 180, body: "#e83e8c", dark: "#8f1d52", shape: "electric" }
];
const ACCESSORIES = [
  { id: "acc-none", name: "No Extra", cost: 0, glyph: "—" },
  { id: "acc-star-glasses", name: "Mirror Shades", cost: 40, glyph: "▬" },
  { id: "acc-cap", name: "Tour Cap", cost: 60, glyph: "∩" },
  { id: "acc-phones", name: "Studio Headphones", cost: 90, glyph: "◉" },
  { id: "acc-crown", name: "Headliner Chain", cost: 250, glyph: "◆" }
];
const ALL_ITEMS = [...HAIR_STYLES, ...OUTFITS, ...GUITARS, ...ACCESSORIES];
const itemById = (id) => ALL_ITEMS.find((i) => i.id === id);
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
  { id: "collector", name: "Gear Collector", desc: "Own 10 wardrobe or gear items", mark: "10" }
];
const MODES = [
  { id: "arena", kicker: "Race · 60 seconds", name: "Arena", glyph: "A", featured: true,
    blurb: "Race three rival performers. Every correct answer moves you up the board — speed and streaks decide the placing." },
  { id: "studio", kicker: "Timed fluency · 60 seconds", name: "Studio Session", glyph: "S",
    blurb: "The core workout. Sixty seconds, adaptive questions, score built on speed and accuracy." },
  { id: "soundcheck", kicker: "Diagnostic · 20 questions", name: "Soundcheck", glyph: "?",
    blurb: "A short check across every table to find the facts that need work, then target them." },
  { id: "festival", kicker: "Challenge · 3 rounds", name: "Festival", glyph: "F",
    blurb: "Three escalating 30-second rounds, from warm-up tables to the full headline set." },
  { id: "practice", kicker: "Untimed · your pace", name: "Garage Practice", glyph: "P",
    blurb: "No clock. Pick tables or drill your weakest facts until they stick." }
];

/* ---------------- State + v1 migration ---------------- */
function defaultState() {
  return {
    version: 2, profileCreated: false, stageName: "Nova", coins: 60,
    avatar: { skin: "skin-3", hairStyle: "hair-short", hairColor: "hc-brown", outfit: "out-tee", guitar: "gtr-acoustic", accessory: "acc-none" },
    owned: ["hair-short", "out-tee", "gtr-acoustic", "acc-none"],
    gigs: {}, facts: {}, totalAnswered: 0, totalCorrect: 0, totalMs: 0,
    settings: { sound: true, haptics: true, reducedMotion: false },
    practiceTables: [2, 5, 10], sessions: [], achievements: [],
    daily: { date: todayKey(), answered: 0, goal: 30, streakDays: 0, lastPlayedDate: null },
    best: {}
  };
}
function normaliseState(raw, migrated) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const s = {
    ...base, ...raw, version: 2,
    profileCreated: migrated ? true : !!raw.profileCreated,
    avatar: { ...base.avatar, ...(raw.avatar || {}) },
    settings: { ...base.settings, ...(raw.settings || {}) },
    owned: Array.isArray(raw.owned) ? [...new Set([...base.owned, ...raw.owned])] : base.owned,
    gigs: raw.gigs || {}, facts: raw.facts || {}, best: raw.best || {},
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(0, 30) : [],
    achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
    practiceTables: Array.isArray(raw.practiceTables) && raw.practiceTables.length ? raw.practiceTables.filter((t) => t >= 2 && t <= 12) : base.practiceTables,
    daily: { ...base.daily, ...(raw.daily || {}) }
  };
  if (!s.totalMs && s.facts) s.totalMs = Object.values(s.facts).reduce((sum, f) => sum + (f.totalMs || 0), 0);
  if (s.daily.date !== todayKey()) { s.daily.date = todayKey(); s.daily.answered = 0; }
  return s;
}
let state = loadState();
function loadState() {
  try {
    const raw2 = localStorage.getItem(STORAGE_KEY);
    if (raw2) return normaliseState(JSON.parse(raw2), false);
    const raw1 = localStorage.getItem(LEGACY_KEY);
    if (raw1) {
      const migrated = normaliseState(JSON.parse(raw1), true);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); } catch (e) { /* keep playing */ }
      return migrated;
    }
  } catch (e) { /* fall through to fresh state */ }
  return defaultState();
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: keep playing */ }
  const el = $("#coinCount"); if (el) el.textContent = state.coins;
  document.body.classList.toggle("reduced-motion", !!state.settings.reducedMotion);
}
function rankInfo() {
  let idx = 0;
  RANKS.forEach((r, i) => { if (state.totalCorrect >= r.min) idx = i; });
  const current = RANKS[idx], next = RANKS[idx + 1] || null;
  const pct = next ? clamp(Math.round(100 * (state.totalCorrect - current.min) / (next.min - current.min)), 0, 100) : 100;
  return { current, next, pct };
}
const accuracy = () => state.totalAnswered ? Math.round(100 * state.totalCorrect / state.totalAnswered) : 0;
const avgMs = () => state.totalAnswered && state.totalMs ? state.totalMs / state.totalAnswered : null;

/* ---------------- Sound + haptics ---------------- */
let audioCtx = null;
function tone(freq, start, dur, type, gain) {
  if (!state.settings.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime + start;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type || "triangle"; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination); osc.start(t); osc.stop(t + dur + 0.05);
  } catch (e) { /* no audio: fine */ }
}
const sfx = {
  click: () => tone(520, 0, 0.06, "triangle", 0.05),
  correct: () => { tone(740, 0, 0.1, "triangle", 0.1); tone(1108, 0.07, 0.14, "triangle", 0.1); },
  wrong: () => tone(164, 0, 0.2, "sawtooth", 0.05),
  buy: () => { tone(880, 0, 0.1); tone(1318, 0.08, 0.16); },
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.28, "triangle", 0.14))
};
let userInteracted = false;
window.addEventListener("pointerdown", () => { userInteracted = true; }, { once: true });
window.addEventListener("keydown", () => { userInteracted = true; }, { once: true });
function buzz(pattern) {
  if (userInteracted && state.settings.haptics && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) { /* unsupported */ } }
}

/* ---------------- Performer artwork: original layered 2.5D SVG ----------------
   Poster-style pseudo-3D: perspective stage, separated depth layers,
   gradient-shaded face/hair/clothes/guitar, rim + key light, cast shadow
   and floor reflection. No external assets; every customisation option
   (skin, hair style/colour, outfit, guitar, accessory) stays visible.
   Item ids are unchanged from v1 so saved progress migrates cleanly. */
let avatarUid = 0;
function avatarSVG(override) {
  const a = { ...state.avatar, ...(override || {}) };
  const skin = (SKINS.find((x) => x.id === a.skin) || SKINS[2]).color;
  const hair = (HAIR_COLORS.find((x) => x.id === a.hairColor) || HAIR_COLORS[0]).color;
  const outfit = OUTFITS.find((x) => x.id === a.outfit) || OUTFITS[0];
  const guitar = GUITARS.find((x) => x.id === a.guitar) || GUITARS[0];
  const u = `av${++avatarUid}`;
  const shade = "rgba(8,10,14,.42)", hi = "rgba(255,255,255,.34)";

  /* Hair silhouettes: angular, swept, nothing round or toy-like. */
  let backHair = "", topHair = "";
  if (a.hairStyle === "hair-long") {
    backHair = `<path d="M96 52 L84 176 L104 190 L108 96 Z" fill="url(#${u}hair)"/>
      <path d="M164 52 L178 172 L156 190 L152 96 Z" fill="url(#${u}hair)"/>
      <path d="M92 70 L88 168 M170 70 L174 164" stroke="${hi}" stroke-width="3" fill="none" opacity=".5"/><path d="M100 80 L98 170 M162 80 L164 166" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>`;
    topHair = `<path d="M98 74 L100 40 L126 26 L156 34 L164 72 L150 52 L124 46 L106 58 Z" fill="url(#${u}hair)"/>`;
  } else if (a.hairStyle === "hair-mohawk") {
    topHair = `<path d="M118 58 L122 8 L134 2 L142 44 L146 62 L132 50 L120 64 Z" fill="url(#${u}hair)"/>
      <path d="M126 48 L130 14" stroke="${hi}" stroke-width="3" opacity=".55"/>`;
  } else if (a.hairStyle === "hair-bun") {
    topHair = `<path d="M116 30 L130 12 L146 22 L144 40 L120 42 Z" fill="url(#${u}hair)"/>
      <path d="M100 70 L104 42 L128 32 L154 40 L160 70 L146 52 L118 50 L104 62 Z" fill="url(#${u}hair)"/>`;
  } else if (a.hairStyle === "hair-curly") {
    topHair = `<path d="M96 72 L92 48 L106 34 L112 22 L128 30 L140 18 L150 32 L164 38 L162 58 L168 70 L150 56 L132 50 L112 54 L100 66 Z" fill="url(#${u}hair)"/>
      <path d="M108 44 L120 34 M134 40 L146 32" stroke="${hi}" stroke-width="3" fill="none" opacity=".5"/>`;
  } else if (a.hairStyle === "hair-spiky") {
    topHair = `<path d="M98 72 L100 38 L114 52 L120 24 L132 46 L144 20 L150 48 L164 34 L160 72 L146 54 L120 50 L104 62 Z" fill="url(#${u}hair)"/>`;
  } else {
    topHair = `<path d="M98 74 L100 42 L122 28 L152 32 L164 58 L162 76 L148 54 L118 50 L104 64 Z" fill="url(#${u}hair)"/>
      <path d="M108 46 L136 36 L156 46" stroke="${hi}" stroke-width="3.5" fill="none" opacity=".55"/>`;
  }

  /* Outfit motif on the inner shirt, above the guitar. */
  let motif = "";
  if (outfit.motif === "bolt") motif = `<path d="M138 142 L120 176 L132 176 L124 204 L150 164 L137 164 Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "star") motif = `<path d="M130 146 l8 17 18 2 -13 12 3 18 -16 -9 -16 9 3 -18 -13 -12 18 -2 Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "flame") motif = `<path d="M130 142 Q148 164 138 182 Q152 172 144 200 Q130 214 116 200 Q106 180 120 164 Q118 152 130 142Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "zip") motif = `<path d="M130 136 L130 208" stroke="${outfit.trim}" stroke-width="5"/><path d="M104 146 L124 164 M156 146 L136 164" stroke="${outfit.trim}" stroke-width="4" stroke-linecap="round"/>`;
  else motif = `<path d="M112 186 h36 l-5 24 h-26Z" fill="${outfit.trim}" opacity=".85"/><path d="M108 140 q22 14 44 0" stroke="${outfit.trim}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

  /* Electric guitar bodies (starter included) with a darker offset edge
     underneath so the body reads as a thick, glossy solid. */
  let guitarBody = "", guitarEdge = "";
  if (guitar.shape === "vee") {
    guitarEdge = `<path d="M52 292 L118 216 L134 232 L96 306 L78 272 L62 308 Z" fill="${guitar.dark}" transform="translate(5 6)"/>`;
    guitarBody = `<path d="M52 292 L118 216 L134 232 L96 306 L78 272 L62 308 Z" fill="url(#${u}gtr)"/>
      <path d="M70 282 L112 232" stroke="${hi}" stroke-width="4" opacity=".6"/>`;
  } else if (guitar.shape === "electric") {
    guitarEdge = `<path d="M54 302 L44 266 L66 246 L56 220 L84 202 L114 200 L130 222 L150 202 L162 226 L146 250 L164 274 L142 302 L102 316 L68 312 Z" fill="${guitar.dark}" transform="translate(5 6)"/>`;
    guitarBody = `<path d="M54 302 L44 266 L66 246 L56 220 L84 202 L114 200 L130 222 L150 202 L162 226 L146 250 L164 274 L142 302 L102 316 L68 312 Z" fill="url(#${u}gtr)"/>
      <path d="M62 292 L54 266 L72 250" stroke="${hi}" stroke-width="5" fill="none" opacity=".55"/>`;
  } else {
    guitarEdge = `<path d="M56 300 L46 262 L70 244 L64 216 L92 202 L122 204 L136 226 L156 238 L148 266 L158 288 L128 310 L84 314 Z" fill="${guitar.dark}" transform="translate(5 6)"/>`;
    guitarBody = `<path d="M56 300 L46 262 L70 244 L64 216 L92 202 L122 204 L136 226 L156 238 L148 266 L158 288 L128 310 L84 314 Z" fill="url(#${u}gtr)"/>
      <path d="M64 290 L56 264 L74 250" stroke="${hi}" stroke-width="5" fill="none" opacity=".5"/>`;
  }

  let accessory = "";
  if (a.accessory === "acc-star-glasses") accessory = `<path d="M100 76 L162 72 L156 92 L138 90 L131 82 L124 90 L104 92 Z" fill="#0d1117" stroke="#39d5e8" stroke-width="2.5"/>
    <path d="M106 80 L124 86 M140 79 L154 84" stroke="rgba(57,213,232,.8)" stroke-width="3" stroke-linecap="round"/>`;
  else if (a.accessory === "acc-cap") accessory = `<path d="M98 58 L106 34 L132 26 L156 36 L162 58 Z" fill="#141a21"/>
    <path d="M158 54 L196 48 L202 60 L162 66 Z" fill="#c8f542"/><path d="M112 40 L150 38" stroke="#c8f542" stroke-width="6" stroke-linecap="round"/>`;
  else if (a.accessory === "acc-phones") accessory = `<path d="M94 92 Q92 34 131 32 Q170 34 168 92" fill="none" stroke="#10151b" stroke-width="11" stroke-linecap="round"/>
    <rect x="82" y="84" width="22" height="42" rx="8" fill="#10151b"/><rect x="158" y="84" width="22" height="42" rx="8" fill="#10151b"/>
    <rect x="89" y="94" width="8" height="22" rx="4" fill="#c8f542"/><rect x="165" y="94" width="8" height="22" rx="4" fill="#c8f542"/>`;
  else if (a.accessory === "acc-crown") accessory = `<path d="M108 132 Q130 158 152 132" fill="none" stroke="#ffb02e" stroke-width="5" stroke-linecap="round"/>
    <path d="M130 150 l8 13 -8 13 -8 -13Z" fill="#ffb02e"/>`;

  const face = a.accessory === "acc-star-glasses" ? "" :
    `<path d="M106 72 L124 69 M156 72 L138 69" stroke="#191008" stroke-width="5" stroke-linecap="round"/>
     <path d="M108 82 L122 81 M154 82 L140 81" stroke="#120d08" stroke-width="4.5" stroke-linecap="round"/>`;

  return `<svg class="avatar-svg" viewBox="0 0 260 348" role="img" aria-label="${esc(state.stageName)}, your performer">
    <defs>
      <linearGradient id="${u}skin" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${skin}"/><stop offset=".62" stop-color="${skin}"/>
        <stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
      <linearGradient id="${u}hair" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${hair}"/><stop offset=".55" stop-color="${hair}"/>
        <stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <linearGradient id="${u}cloth" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${outfit.main}"/><stop offset=".58" stop-color="${outfit.main}"/>
        <stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
      <linearGradient id="${u}gtr" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".35" stop-color="${guitar.body}"/>
        <stop offset="1" stop-color="${guitar.dark}"/></linearGradient>
      <linearGradient id="${u}beamL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ff4d8d" stop-opacity=".34"/><stop offset="1" stop-color="#ff4d8d" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}beamR" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#39d5e8" stop-opacity=".36"/><stop offset="1" stop-color="#39d5e8" stop-opacity="0"/></linearGradient>
      <radialGradient id="${u}glow" cx=".5" cy=".38" r=".55">
        <stop offset="0" stop-color="#39d5e8" stop-opacity=".26"/><stop offset="1" stop-color="#39d5e8" stop-opacity="0"/></radialGradient>
    </defs>

    <!-- depth layer: stage -->
    <g class="av-layer av-back">
      <rect x="6" y="6" width="248" height="336" rx="18" fill="url(#${u}glow)"/>
      <polygon points="26,4 58,4 118,300 30,300" fill="url(#${u}beamL)"/>
      <polygon points="202,4 234,4 232,300 146,300" fill="url(#${u}beamR)"/>
      <g fill="rgba(255,255,255,.07)">
        <rect x="18" y="196" width="12" height="104"/><rect x="36" y="160" width="12" height="140"/>
        <rect x="212" y="176" width="12" height="124"/><rect x="230" y="214" width="12" height="86"/></g>
      <polygon points="8,300 252,300 260,342 0,342" fill="rgba(10,14,18,.72)"/>
      <path d="M8 300 L252 300 M30 318 L238 318 M54 300 L38 342 M130 300 L130 342 M206 300 L224 342"
        stroke="rgba(57,213,232,.22)" stroke-width="2"/>
      <ellipse cx="130" cy="324" rx="86" ry="13" fill="rgba(0,0,0,.55)"/>
      <ellipse cx="130" cy="320" rx="58" ry="8" fill="rgba(200,245,66,.14)"/>
    </g>

    <!-- depth layer: performer -->
    <g class="av-layer av-body">
      ${backHair}
      <!-- legs: wide confident stance, tapered trousers, boots -->
      <path d="M104 214 L84 306 L108 310 L124 238 L136 238 L154 310 L178 306 L158 214 Z" fill="#141a21"/>
      <path d="M158 214 L178 306" stroke="#39d5e8" stroke-width="3.5" opacity=".65"/>
      <path d="M104 214 L84 306" stroke="#ff4d8d" stroke-width="3" opacity=".5"/>
      <path d="M76 306 L112 310 L118 324 L68 324 Z" fill="#0b0f14"/>
      <path d="M148 310 L184 306 L196 324 L144 324 Z" fill="#0b0f14"/>
      <path d="M76 306 L112 310 M148 310 L184 306" stroke="${hi}" stroke-width="2.5" opacity=".5"/>
      <!-- torso: broad shoulders, tapered waist, open jacket over inner shirt -->
      <path d="M78 132 L104 118 L156 118 L184 134 L172 224 L90 224 Z" fill="url(#${u}cloth)"/>
      <path d="M112 122 L130 150 L148 122 L154 224 L106 224 Z" fill="#10141a"/>
      <path d="M104 118 L130 150 L112 224 L90 224 L78 132 Z" fill="url(#${u}cloth)" opacity=".92"/>
      <path d="M156 118 L130 150 L148 224 L172 224 L184 134 Z" fill="${shade}"/>
      <path d="M104 118 L130 150 M156 118 L130 150" stroke="${outfit.trim}" stroke-width="4" fill="none"/>
      <path d="M184 134 L172 224" stroke="#39d5e8" stroke-width="3.5" opacity=".7"/>
      <path d="M78 132 L90 224" stroke="#ff4d8d" stroke-width="3" opacity=".55"/>
      ${motif}
      <path d="M96 150 L102 216 M164 150 L158 216" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>
      <path d="M90 224 L172 224" stroke="rgba(255,255,255,.16)" stroke-width="3"/>
      <path d="M108 244 L100 300 M152 244 L162 300" stroke="rgba(255,255,255,.13)" stroke-width="3" fill="none"/>
      <!-- guitar strap -->
      <path d="M100 124 L158 214" stroke="#0d1117" stroke-width="13"/>
      <path d="M100 124 L158 214" stroke="${outfit.trim}" stroke-width="3" opacity=".8"/>
    </g>

    <!-- depth layer: guitar, held diagonally across the body -->
    <g class="av-layer av-guitar">
      <polygon points="126,226 226,124 238,136 142,240" fill="#2c1c10"/>
      <polygon points="126,226 226,124 231,130 136,234" fill="#4a3018"/>
      <path d="M150 208 L162 220 M172 186 L184 198 M194 164 L206 176" stroke="rgba(255,255,255,.55)" stroke-width="3"/>
      <path d="M224 122 L250 104 L256 122 L240 140 Z" fill="${guitar.dark}"/>
      <circle cx="240" cy="116" r="3.5" fill="#d8dee6"/><circle cx="248" cy="124" r="3.5" fill="#d8dee6"/>
      ${guitarEdge}${guitarBody}
      <rect x="86" y="252" width="34" height="10" rx="3" transform="rotate(-38 103 257)" fill="#10141a"/>
      <rect x="98" y="272" width="30" height="8" rx="3" transform="rotate(-38 113 276)" fill="#10141a"/>
      <circle cx="76" cy="292" r="4.5" fill="#10141a"/><circle cx="94" cy="300" r="4.5" fill="#10141a"/>
      <path d="M70 286 L244 118 M78 294 L248 128" stroke="rgba(242,244,241,.75)" stroke-width="1.7"/>
    </g>

    <!-- depth layer: arms + head, closest to viewer -->
    <g class="av-layer av-front">
      <path d="M84 136 L56 190 L84 232" fill="none" stroke="url(#${u}cloth)" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 196 L84 232" fill="none" stroke="url(#${u}skin)" stroke-width="17" stroke-linecap="round"/>
      <path d="M178 138 L208 168 L202 150" fill="none" stroke="url(#${u}cloth)" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M206 164 L202 148" fill="none" stroke="url(#${u}skin)" stroke-width="16" stroke-linecap="round"/>
      <path d="M84 136 L56 190" fill="none" stroke="#ff4d8d" stroke-width="3" opacity=".55"/>
      <path d="M178 138 L208 168" fill="none" stroke="#39d5e8" stroke-width="3.5" opacity=".7"/>
      <path d="M76 224 L94 220 L98 234 L84 242 L72 236 Z" fill="url(#${u}skin)"/><path d="M82 238 L88 228 M90 240 L94 230" stroke="rgba(20,12,6,.45)" stroke-width="2.5"/>
      <path d="M192 138 L210 146 L206 162 L188 156 Z" fill="url(#${u}skin)"/>
      <!-- neck + angular jaw, side-plane shading -->
      <path d="M118 100 L142 100 L144 126 L116 126 Z" fill="url(#${u}skin)"/>
      <path d="M130 100 L142 100 L144 126 L130 126 Z" fill="rgba(8,10,14,.22)"/>
      <path d="M100 52 L160 52 L156 92 L142 112 L130 118 L116 110 L102 90 Z" fill="url(#${u}skin)"/>
      <path d="M130 52 L160 52 L156 92 L142 112 L130 118 Z" fill="rgba(8,10,14,.18)"/>
      <path d="M100 52 L102 90 L116 110" fill="none" stroke="#ff4d8d" stroke-width="3" opacity=".55"/>
      <path d="M160 52 L156 92 L142 112" fill="none" stroke="#39d5e8" stroke-width="3" opacity=".7"/>
      <path d="M131 84 L128 96 L134 98" fill="none" stroke="rgba(20,12,6,.55)" stroke-width="3" stroke-linecap="round"/>
      <path d="M118 105 L140 103" stroke="#4a2413" stroke-width="4" stroke-linecap="round"/>
      ${face}
      ${topHair}
      ${accessory}
    </g>
  </svg>`;
}

/* Rival busts for Arena standings: same 2.5D treatment at chip size. */
const RIVALS = [
  { name: "Milo", skin: "#e6b183", hair: "#17181c", outfit: "#173f3a", trim: "#39d5e8", style: "spiky" },
  { name: "Juno", skin: "#8a5527", hair: "#e83e8c", outfit: "#2c1e5c", trim: "#ffb02e", style: "long" },
  { name: "Vex", skin: "#f2c9a4", hair: "#0e9594", outfit: "#571f16", trim: "#ff4d8d", style: "mohawk" }
];
function rivalSVG(rival) {
  const r = rival || RIVALS[0];
  const u = `rv${++avatarUid}`;
  const hairShape = r.style === "mohawk"
    ? `<path d="M42 30 L46 4 L54 2 L58 26 L50 20 Z" fill="url(#${u}h)"/>`
    : r.style === "long"
      ? `<path d="M30 34 L28 74 L40 78 L40 40 Z M70 34 L74 72 L62 78 L62 40 Z" fill="url(#${u}h)"/>
         <path d="M31 36 L36 16 L52 12 L66 18 L69 36 L58 26 L42 28 Z" fill="url(#${u}h)"/>`
      : `<path d="M30 36 L34 14 L44 24 L50 8 L56 24 L66 14 L68 36 L58 26 L40 28 Z" fill="url(#${u}h)"/>`;
  return `<svg class="rival-svg" viewBox="0 0 100 100" role="img" aria-label="${esc(r.name)}, rival performer">
    <defs>
      <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${r.skin}"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
      <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${r.hair}"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${r.outfit}"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    </defs>
    <rect x="2" y="2" width="96" height="96" rx="14" fill="rgba(57,213,232,.1)"/>
    <polygon points="6,2 22,2 44,98 10,98" fill="rgba(255,77,141,.16)"/>
    <polygon points="78,2 94,2 92,98 58,98" fill="rgba(57,213,232,.18)"/>
    <path d="M22 98 L30 66 L44 58 L58 58 L72 68 L80 98 Z" fill="url(#${u}c)"/>
    <path d="M44 58 L51 72 L58 58 L60 98 L42 98 Z" fill="#10141a"/>
    <path d="M44 58 L51 72 M58 58 L51 72" stroke="${r.trim}" stroke-width="3" fill="none"/>
    <polygon points="58,88 92,52 97,58 66,94" fill="#2c1c10"/>
    <path d="M34 88 Q30 74 44 72 Q56 72 54 86 Q52 98 40 97 Q34 96 34 88Z" fill="${r.trim}"/>
    <path d="M44 50 L58 50 L59 62 L43 62 Z" fill="url(#${u}s)"/>
    <path d="M32 26 L68 26 L65 48 L56 58 L50 60 L42 56 L34 46 Z" fill="url(#${u}s)"/>
    <path d="M50 26 L68 26 L65 48 L56 58 L50 60 Z" fill="rgba(8,10,14,.4)"/>
    <path d="M38 40 L46 39 M62 40 L54 39" stroke="#120d08" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M43 52 L57 51" stroke="#4a2413" stroke-width="3" stroke-linecap="round"/>
    ${hairShape}
    <path d="M68 26 L65 48" stroke="#39d5e8" stroke-width="2.5" opacity=".75"/>
  </svg>`;
}

/* ---------------- Facts, mastery, recommendations ---------------- */
const factKey = (a, b) => `${a}x${b}`;
function factMastery(f) {
  if (!f || !f.seen) return null;
  const acc = f.correct / f.seen;
  const avg = f.totalMs / Math.max(1, f.seen);
  const speed = clamp(1 - (avg - 1200) / 5200, 0, 1);
  return Math.round(100 * (0.72 * acc + 0.28 * speed));
}
function factStats() {
  return Object.entries(state.facts).map(([key, f]) => {
    const [a, b] = key.split("x").map(Number);
    return { key, a, b, ...f, mastery: factMastery(f), avgMs: f.seen ? f.totalMs / f.seen : null };
  }).filter((f) => f.seen > 0);
}
function weakFacts(limit) {
  return factStats().filter((f) => f.seen >= 2).sort((x, y) => (x.mastery - y.mastery) || (y.wrong - x.wrong)).slice(0, limit || 6);
}
function tableMastery(table) {
  const rows = factStats().filter((f) => f.a === table);
  if (!rows.length) return null;
  const seen = rows.reduce((s, f) => s + f.seen, 0);
  return Math.round(rows.reduce((s, f) => s + f.mastery * f.seen, 0) / Math.max(1, seen));
}
function recommendedMode() {
  if (state.totalAnswered < 20) return { mode: "soundcheck", title: "Start with a Soundcheck", text: "Twenty questions across every table. It maps your strengths and finds the facts worth drilling." };
  const weak = weakFacts(3);
  if (weak.length && weak[0].mastery < 65) return { mode: "practice", focusWeak: true, title: "Drill your weak facts", text: `${weak.map((f) => `${f.a}×${f.b}`).join(", ")} are costing you time. A focused Garage Practice set will tighten them up.` };
  if (state.daily.answered < state.daily.goal) return { mode: "studio", title: "Hit today's goal", text: `${state.daily.goal - state.daily.answered} answers to go. One Studio Session should close most of the gap.` };
  return { mode: "arena", title: "Take on the Arena", text: "Daily goal done. Race the rivals and defend your placing." };
}
function unlockAchievements(session) {
  const newly = [];
  const has = (id) => state.achievements.includes(id);
  const grant = (id, ok) => { if (ok && !has(id)) { state.achievements.push(id); newly.push(ACHIEVEMENTS.find((a) => a.id === id)); } };
  grant("first-session", !!session);
  grant("correct-100", state.totalCorrect >= 100);
  grant("correct-500", state.totalCorrect >= 500);
  grant("streak-10", !!session && session.bestStreak >= 10);
  grant("arena-win", !!session && session.mode === "arena" && session.place === 1);
  grant("festival", !!session && session.mode === "festival" && session.completed);
  grant("sharp", !!session && session.answered >= 20 && session.correct / session.answered >= 0.9);
  grant("fast", !!session && session.answered >= 15 && session.totalMs / session.answered < 2500);
  grant("collector", state.owned.length >= 10);
  return newly.filter(Boolean);
}

/* ---------------- Navigation, toast, modal ---------------- */
let currentView = "home";
const viewEl = $("#view");
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._timer); toast._timer = setTimeout(() => { t.hidden = true; }, 2800);
  $("#srStatus").textContent = msg;
}
function show(view) {
  if (!state.profileCreated && view !== "onboarding") view = "onboarding";
  currentView = view;
  document.body.classList.toggle("playing", view === "game" || view === "results");
  $("#tabbar").hidden = view === "game" || view === "results" || view === "onboarding";
  $$(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.nav === view));
  ({ onboarding: renderOnboarding, home: renderHome, play: renderPlayHub, studio: renderStudio, stats: renderStats, settings: renderSettings })[view]?.();
  window.scrollTo({ top: 0 });
}
function openModal(html, label) {
  $("#modalRoot").innerHTML = `<div class="modal-backdrop" data-close-modal>
    <section class="modal panel" role="dialog" aria-modal="true" aria-label="${esc(label || "Dialog")}">${html}</section></div>`;
  const first = $("#modalRoot .modal button:not(.modal-close), #modalRoot .modal input");
  if (first) first.focus();
}
function closeModal() { $("#modalRoot").innerHTML = ""; }
function modalHead(eyebrow, title) {
  return `<div class="modal-head"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2></div>
    <button class="modal-close" type="button" data-close aria-label="Close">×</button></div>`;
}

/* ---------------- Onboarding ---------------- */
let onboardDraft = null;
function renderOnboarding() {
  if (!onboardDraft) onboardDraft = { name: state.stageName || "Nova", skin: state.avatar.skin, hairStyle: "hair-short", hairColor: state.avatar.hairColor, goal: 30 };
  const d = onboardDraft;
  viewEl.innerHTML = `<div class="onboard">
    <section class="panel onboard-hero">
      <div class="onboard-hero-copy">
        <p class="eyebrow">Multiply Mayhem</p>
        <h1>Build your performer.<br>Own the tables.</h1>
        <p class="lede">Timed sessions, arena races and adaptive drills for ages 11–13. Set up your profile once — progress saves on this device and works offline.</p>
      </div>
      <div class="avatar-stage onboard-art" aria-hidden="true">${avatarSVG({ skin: d.skin, hairStyle: d.hairStyle, hairColor: d.hairColor })}</div>
    </section>
    <div class="onboard-grid">
      <section class="panel mini-panel">
        <div class="field"><label for="onboardName">Stage name</label>
          <input id="onboardName" type="text" maxlength="18" value="${esc(d.name)}" autocomplete="off"></div>
        <div class="field" style="margin-top:18px"><label>Daily goal</label>
          <div class="choice-row">${[20, 30, 50].map((g) => `<button type="button" class="choice" data-onboard-goal="${g}" aria-pressed="${d.goal === g}">${g} answers</button>`).join("")}</div></div>
        <div class="field" style="margin-top:18px"><label>Skin tone</label>
          <div class="swatches">${SKINS.map((s) => `<button type="button" class="swatch" data-onboard-skin="${s.id}" style="background:${s.color}" aria-pressed="${d.skin === s.id}" aria-label="${s.name}"></button>`).join("")}</div></div>
      </section>
      <section class="panel mini-panel">
        <div class="field"><label>Hair style</label>
          <div class="choice-row">${HAIR_STYLES.filter((h) => h.cost === 0 || h.id === "hair-spiky").map((h) => `<button type="button" class="choice" data-onboard-hair="${h.id}" aria-pressed="${d.hairStyle === h.id}">${h.name}</button>`).join("")}</div></div>
        <div class="field" style="margin-top:18px"><label>Hair colour</label>
          <div class="swatches">${HAIR_COLORS.map((h) => `<button type="button" class="swatch" data-onboard-haircolor="${h.id}" style="background:${h.color}" aria-pressed="${d.hairColor === h.id}" aria-label="${h.name}"></button>`).join("")}</div></div>
        <p class="lede" style="font-size:14px">More outfits, guitars and gear unlock with coins in the Studio.</p>
      </section>
    </div>
    <button class="btn primary" type="button" data-action="create-profile" style="width:100%;margin-top:16px;min-height:54px;font-size:17px">Create profile and enter</button>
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
  const dailyPct = clamp(Math.round(100 * state.daily.answered / state.daily.goal), 0, 100);
  viewEl.innerHTML = `<div class="home-grid">
    <section class="panel performer-card" aria-label="Performer profile">
      <div class="performer-copy">
        <p class="eyebrow">Performer</p>
        <h1 class="stage-name">${esc(state.stageName)}</h1>
        <p class="rank-line"><span class="rank-dot"></span>${esc(r.current.name)}${state.daily.streakDays ? ` · ${state.daily.streakDays}-day streak` : ""}</p>
        <div class="rank-progress">
          <div class="labels"><span>${state.totalCorrect} correct</span><span>${r.next ? `${r.next.min - state.totalCorrect} to ${esc(r.next.name)}` : "Top rank"}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${r.pct}%"></div></div>
        </div>
        <div class="hero-actions">
          <button class="btn primary" type="button" data-action="recommended">Play recommended</button>
          <button class="btn" type="button" data-nav="play">All modes</button>
          <button class="btn ghost" type="button" data-nav="studio">Studio</button>
        </div>
      </div>
      <div class="performer-art avatar-stage">${avatarSVG()}</div>
    </section>
    <div class="side-stack">
      <section class="panel recommend">
        <p class="eyebrow">Next session</p><h2>${esc(rec.title)}</h2><p>${esc(rec.text)}</p>
        <button class="btn primary" type="button" data-action="recommended">Start</button>
      </section>
      <section class="panel mini-panel">
        <div class="mini-panel-head"><h3>Today</h3><span class="chip lime">${state.daily.answered}/${state.daily.goal}</span></div>
        <div class="daily-line"><span>Daily goal</span><span>${dailyPct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${dailyPct}%"></div></div>
        <div class="metric-row" style="margin-top:14px">
          <div class="metric"><b>${accuracy()}%</b><span>Accuracy</span></div>
          <div class="metric"><b>${fmtMs(avgMs())}</b><span>Avg answer</span></div>
          <div class="metric"><b>${state.sessions.length}</b><span>Sessions</span></div>
        </div>
      </section>
      <section class="panel mini-panel">
        <div class="mini-panel-head"><h3>Weak facts</h3><button class="btn small ghost" type="button" data-action="drill-weak">Drill</button></div>
        ${weak.length ? `<div class="weak-list">${weak.map((f) => `<span class="chip magenta">${f.a}×${f.b} · ${f.mastery}%</span>`).join("")}</div>`
          : `<p class="empty">Run a Soundcheck and your weakest facts will show here.</p>`}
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
  setup = {
    mode: modeId,
    tables: modeId === "practice" ? [...state.practiceTables] : modeId === "soundcheck" || modeId === "festival" ? [2,3,4,5,6,7,8,9,10,11,12] : [3,4,6,7,8,9],
    focusWeak: !!(preset && preset.focusWeak),
    difficulty: "pro"
  };
  const tableSection = modeId === "practice" ? `
    <div class="setup-group"><h3>Tables</h3>
      <div class="table-picker">${[2,3,4,5,6,7,8,9,10,11,12].map((t) => `<button type="button" class="table-chip" data-setup-table="${t}" aria-pressed="${setup.tables.includes(t)}">${t}×</button>`).join("")}</div>
      <div class="choice-row" style="margin-top:12px">
        <button type="button" class="choice" data-setup-focus aria-pressed="${setup.focusWeak}">Focus weakest facts</button>
      </div></div>`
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

/* ---------------- Studio (wardrobe / gear) ---------------- */
let studioTab = "outfit";
const STUDIO_TABS = [
  ["outfit", "Outfits"], ["guitar", "Guitars"], ["hairStyle", "Hair"], ["hairColor", "Hair colour"],
  ["skin", "Skin tone"], ["accessory", "Extras"]
];
function gearPreview(kind, item) {
  if (kind === "skin" || kind === "hairColor") return `<span class="gear-swatch" style="background:${item.color}"></span>`;
  if (kind === "outfit") return `<span class="gear-swatch" style="background:linear-gradient(135deg,${item.main} 62%,${item.trim} 62%)"></span>`;
  if (kind === "guitar") return `<svg width="56" height="42" viewBox="0 0 56 42" aria-hidden="true"><polygon points="24,26 48,6 52,10 30,30" fill="#2c1c10"/><path d="M6 36 Q2 24 13 20 Q10 11 20 10 Q29 9 30 17 L37 13 Q42 18 37 24 Q44 30 36 36 Q24 42 12 40 Q7 39 6 36Z" fill="${item.body}"/><path d="M9 33 Q7 25 14 21" stroke="rgba(255,255,255,.5)" stroke-width="2.5" fill="none"/><rect x="16" y="24" width="12" height="4" rx="1.5" transform="rotate(-32 22 26)" fill="#10141a"/></svg>`;
  return `<span aria-hidden="true">${esc(item.glyph || "◆")}</span>`;
}
function gearItems(kind) {
  return { outfit: OUTFITS, guitar: GUITARS, hairStyle: HAIR_STYLES, hairColor: HAIR_COLORS, skin: SKINS, accessory: ACCESSORIES }[kind];
}
function renderStudio() {
  const r = rankInfo();
  const items = gearItems(studioTab);
  viewEl.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Studio</p><h1>Performer gear</h1>
    <p class="lede">Backstage wardrobe. Earn coins in sessions, spend them on the look.</p></div>
    <span class="chip lime">◉ ${state.coins}</span></div>
    <div class="studio-grid">
      <section class="panel identity-card">
        <p class="eyebrow">Identity card</p>
        <h2>${esc(state.stageName)}</h2>
        <p class="rank-line" style="margin-top:6px"><span class="rank-dot"></span>${esc(r.current.name)} · ${state.totalCorrect} correct</p>
        <div class="identity-art avatar-stage">${avatarSVG()}</div>
        <div class="field"><label for="stageNameInput">Stage name</label>
          <div style="display:flex;gap:9px"><input id="stageNameInput" type="text" maxlength="18" value="${esc(state.stageName)}" autocomplete="off" style="flex:1">
          <button class="btn" type="button" data-action="save-name">Save</button></div></div>
      </section>
      <section>
        <div class="gear-tabs" role="group" aria-label="Gear category">
          ${STUDIO_TABS.map(([id, label]) => `<button type="button" class="gear-tab" data-studio-tab="${id}" aria-pressed="${studioTab === id}">${label}</button>`).join("")}
        </div>
        <div class="panel gear-panel"><div class="gear-grid">
          ${items.map((item) => {
            const equipped = state.avatar[studioTab] === item.id;
            const owned = !item.cost || state.owned.includes(item.id);
            const stateText = equipped ? "Equipped" : owned ? "Tap to equip" : `◉ ${item.cost}`;
            return `<button type="button" class="gear-item" data-equip-kind="${studioTab}" data-equip-id="${item.id}" aria-pressed="${equipped}" aria-label="${esc(item.name)}, ${stateText}">
              <span class="gear-preview">${gearPreview(studioTab, item)}</span>
              <strong>${esc(item.name)}</strong><span class="gear-state">${stateText}</span></button>`;
          }).join("")}
        </div></div>
      </section>
    </div>`;
}
function equip(kind, id) {
  const item = gearItems(kind).find((i) => i.id === id);
  if (!item) return;
  if (item.cost > 0 && !state.owned.includes(id)) {
    if (state.coins < item.cost) { toast(`Need ${item.cost - state.coins} more coins for ${item.name}.`); buzz(60); return; }
    state.coins -= item.cost; state.owned.push(id); sfx.buy(); toast(`${item.name} unlocked.`);
    unlockAchievements(null);
  } else sfx.click();
  state.avatar[kind] = id; save(); renderStudio();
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
    <p class="lede">${esc(state.stageName)} · ${esc(rankInfo().current.name)} · ${state.daily.streakDays}-day streak</p></div>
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
          <div class="legend"><span><i style="background:#202833"></i>Not practised</span><span><i style="background:#7c2d4b"></i>Weak</span><span><i style="background:#a8cf35"></i>Building</span><span><i style="background:#c8f542"></i>Mastered</span></div>
        </section>
      </div>
      <div class="side-stack">
        <section class="panel mini-panel">
          <div class="mini-panel-head"><h3>Weakest facts</h3><button class="btn small ghost" type="button" data-action="drill-weak">Drill</button></div>
          ${weak.length ? weak.map((f) => `<div class="recent-item"><div><strong>${f.a} × ${f.b} = ${f.a * f.b}</strong><small>${f.correct}/${f.seen} correct · avg ${fmtMs(f.avgMs)}</small></div><span class="chip magenta">${f.mastery}%</span></div>`).join("")
            : `<p class="empty">No weak facts mapped yet. Run a Soundcheck first.</p>`}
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
        <p class="lede" style="font-size:14px">Clear profile, coins, gear, mastery and history from this device. This cannot be undone.</p>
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
function nextQuestion(session) {
  const tables = session.tables.length ? session.tables : [2,3,4,5,6,7,8,9,10,11,12];
  let chosen = null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const a = pick(tables);
    const candidates = [];
    for (let b = 2; b <= 12; b++) candidates.push({ a, b, weight: factWeight(a, b, session.focusWeak) });
    chosen = weightedPick(candidates);
    if (factKey(chosen.a, chosen.b) !== session.lastKey) break;
  }
  const { a, b } = chosen, product = a * b;
  const roll = Math.random();
  let type = "multiply", prompt = `${a} × ${b}`, answer = product, label = "Multiply";
  if (roll >= 0.55 && roll < 0.8) { type = "divide"; prompt = `${product} ÷ ${a}`; answer = b; label = "Divide"; }
  else if (roll >= 0.8) { type = "missing"; prompt = `${a} × ? = ${product}`; answer = b; label = "Missing number"; }
  session.lastKey = factKey(a, b);
  return { a, b, key: factKey(a, b), type, prompt, answer, label, startedAt: performance.now() };
}
function recordFact(q, correct, ms) {
  const f = state.facts[q.key] || { seen: 0, correct: 0, wrong: 0, totalMs: 0, bestMs: null, lastWrongAt: null };
  f.seen++; f.totalMs += ms;
  if (correct) { f.correct++; f.bestMs = f.bestMs == null ? ms : Math.min(f.bestMs, ms); }
  else { f.wrong++; f.lastWrongAt = Date.now(); }
  state.facts[q.key] = f;
  state.totalAnswered++; state.totalMs += ms;
  if (correct) state.totalCorrect++;
  if (state.daily.date !== todayKey()) { state.daily.date = todayKey(); state.daily.answered = 0; }
  state.daily.answered++;
}

/* ---------------- Sessions ---------------- */
let session = null;
const FESTIVAL_ROUNDS = [
  { name: "Round 1 · Warm-up", tables: [2,3,4,5,10] },
  { name: "Round 2 · Main stage", tables: [6,7,8,9] },
  { name: "Round 3 · Headline set", tables: [7,8,9,11,12] }
];
function startSession(cfg) {
  closeModal();
  const mode = MODES.find((m) => m.id === cfg.mode);
  session = {
    mode: cfg.mode, title: mode.name, tables: [...cfg.tables], focusWeak: !!cfg.focusWeak,
    difficulty: cfg.difficulty || "pro", round: 0, score: 0, correct: 0, answered: 0,
    streak: 0, bestStreak: 0, totalMs: 0, input: "", locked: false, lastKey: null,
    question: null, wrongFacts: [], startedAt: Date.now(), completed: false, place: null,
    duration: cfg.mode === "studio" || cfg.mode === "arena" ? 60 : cfg.mode === "festival" ? 30 : null,
    target: cfg.mode === "soundcheck" ? 20 : null, timer: null, deadline: null, remaining: null, paused: false,
    opponents: cfg.mode === "arena" ? [
      { name: "Vex", progress: 0, pace: 0 }, { name: "Juno", progress: 0, pace: 0 }, { name: "Milo", progress: 0, pace: 0 }
    ] : []
  };
  if (session.mode === "festival") session.tables = [...FESTIVAL_ROUNDS[0].tables];
  if (session.mode === "arena") {
    const base = { rookie: 0.17, pro: 0.25, legend: 0.34 }[session.difficulty] || 0.25;
    session.opponents.forEach((o, i) => { o.pace = base * (0.82 + i * 0.16) * (0.9 + Math.random() * 0.2); });
  }
  if (session.mode === "practice") state.practiceTables = [...cfg.tables];
  save();
  renderGame();
  askQuestion();
  startTimer();
}
function startTimer() {
  stopTimer();
  if (!session || session.duration == null) return;
  session.deadline = Date.now() + session.duration * 1000;
  session.timer = setInterval(tickTimer, 100);
}
function stopTimer() { if (session && session.timer) { clearInterval(session.timer); session.timer = null; } }
function timeLeft() {
  if (!session || session.duration == null) return null;
  if (session.paused) return Math.max(0, session.remaining / 1000);
  return Math.max(0, (session.deadline - Date.now()) / 1000);
}
function tickTimer() {
  if (!session || session.paused) return;
  const left = timeLeft();
  if (session.mode === "arena") {
    session.opponents.forEach((o) => { o.progress += o.pace * 0.1 * (0.65 + Math.random() * 0.7); });
    renderArenaBoard();
  }
  updateHud();
  if (left <= 0) {
    if (session.mode === "festival" && session.round < 2) nextFestivalRound();
    else finishSession(true);
  }
}
function nextFestivalRound() {
  stopTimer();
  session.round++;
  session.tables = [...FESTIVAL_ROUNDS[session.round].tables];
  session.input = ""; session.locked = true;
  viewEl.innerHTML = `<div class="game-shell"><section class="panel round-banner">
    <p class="eyebrow">Festival</p><div class="big">${esc(FESTIVAL_ROUNDS[session.round].name.split("·")[0].trim())}</div>
    <p class="lede" style="margin-inline:auto">${esc(FESTIVAL_ROUNDS[session.round].name)} · tables ${session.tables.join(", ")} · 30 seconds</p>
    <p><strong>Score so far: ${session.score.toLocaleString()}</strong></p>
    <button class="btn primary" type="button" data-action="festival-next">Start round</button></section></div>`;
  sfx.fanfare(); buzz([40, 40, 80]);
}
function playerProgress() { return session.correct + Math.min(4, session.bestStreak * 0.18); }
function arenaStandings() {
  const rows = [{ name: state.stageName, progress: playerProgress(), you: true },
    ...session.opponents.map((o) => ({ name: o.name, progress: o.progress, you: false }))];
  return rows.sort((a, b) => b.progress - a.progress);
}
const bustCache = {};
function bustHTML(r) {
  const key = r.you ? `you:${JSON.stringify(state.avatar)}` : r.name;
  if (!bustCache[key]) bustCache[key] = r.you ? avatarSVG() : rivalSVG(RIVALS.find((x) => x.name === r.name));
  return bustCache[key];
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
    : session.mode === "soundcheck" ? "20-question diagnostic"
    : session.mode === "practice" ? (session.focusWeak ? "Weak-fact drill" : `Tables ${session.tables.join(", ")}`)
    : session.mode === "arena" ? `${session.difficulty[0].toUpperCase() + session.difficulty.slice(1)} rivals · tables ${session.tables.join(", ")}`
    : `Tables ${session.tables.join(", ")}`;
  viewEl.innerHTML = `<div class="game-shell">
    <div class="game-head">
      <div class="game-title"><small>${esc(sub)}</small><strong>${esc(session.title)}</strong></div>
      <button class="btn small ghost" type="button" data-action="quit-session">${session.mode === "practice" ? "End session" : "Quit"}</button>
    </div>
    ${session.mode === "arena" ? `<section class="panel arena-board" id="arenaBoard" aria-label="Arena standings"></section>` : ""}
    <div class="progress-track" aria-hidden="true"><div class="progress-fill cyan" id="timeBar" style="width:100%"></div></div>
    <div class="hud">
      <div class="hud-cell"><span>${session.duration ? "Time" : session.target ? "Question" : "Answered"}</span><b id="hudTime">—</b></div>
      <div class="hud-cell"><span>Score</span><b id="hudScore">0</b></div>
      <div class="hud-cell"><span>Streak</span><b id="hudStreak">0</b></div>
      <div class="hud-cell"><span>Accuracy</span><b id="hudAcc">—</b></div>
    </div>
    <div class="energy-row"><span>Energy</span><div class="progress-track"><div class="progress-fill magenta" id="energyBar" style="width:18%"></div></div><span id="energyPct">18%</span></div>
    <section class="panel question-card" aria-label="Question">
      <p class="question-type" id="questionType">Multiply</p>
      <p class="question" id="questionText">—</p>
      <div class="answer-box" id="answerBox" aria-label="Your answer"></div>
      <p class="feedback" id="feedback" aria-live="polite"></p>
    </section>
    <div class="pad" role="group" aria-label="Number pad">
      ${[1,2,3,4,5,6,7,8,9].map((d) => `<button type="button" data-digit="${d}">${d}</button>`).join("")}
      <button type="button" class="pad-util" data-pad="clear">Clear</button>
      <button type="button" data-digit="0">0</button>
      <button type="button" class="pad-util" data-pad="del">Delete</button>
    </div>
  </div>`;
  renderArenaBoard(); updateHud();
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
  } else if (session.target) set("#hudTime", `${Math.min(session.answered + 1, session.target)}/${session.target}`);
  else set("#hudTime", session.answered);
  const energy = clamp(18 + session.streak * 9 + (session.answered ? (session.correct / session.answered - 0.5) * 36 : 0), 4, 100);
  const eBar = $("#energyBar"), ePct = $("#energyPct");
  if (eBar) eBar.style.width = `${energy}%`;
  if (ePct) ePct.textContent = `${Math.round(energy)}%`;
}
function pressDigit(d) {
  if (!session || session.locked || session.paused || !session.question) return;
  if (session.input.length >= 4) return;
  session.input += String(d);
  const box = $("#answerBox"); if (box) box.textContent = session.input;
  if (session.input.length >= String(session.question.answer).length) checkAnswer();
}
function padAction(action) {
  if (!session || session.locked || session.paused) return;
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
    if (fb) { fb.textContent = `Correct · +${gained}`; fb.className = "feedback correct"; }
    sfx.correct(); buzz(18);
  } else {
    session.streak = 0; session.score = Math.max(0, session.score - 25);
    if (!session.wrongFacts.includes(q.key)) session.wrongFacts.push(q.key);
    if (box) box.className = "answer-box wrong";
    if (fb) { fb.textContent = `Not quite — ${q.a} × ${q.b} = ${q.a * q.b}.`; fb.className = "feedback wrong"; }
    sfx.wrong(); buzz([45, 35, 45]);
  }
  save(); updateHud(); renderArenaBoard();
  setTimeout(() => {
    if (!session) return;
    if (session.target && session.answered >= session.target) finishSession(true);
    else askQuestion();
  }, correct ? 430 : 820);
}
function pauseSession() {
  if (!session || session.paused) return;
  session.paused = true;
  if (session.duration) session.remaining = Math.max(0, session.deadline - Date.now());
  stopTimer();
}
function resumeSession() {
  if (!session) return;
  session.paused = false;
  if (session.duration) {
    session.deadline = Date.now() + (session.remaining || session.duration * 1000);
    session.timer = setInterval(tickTimer, 100);
  }
  if (session.question) session.question.startedAt = performance.now();
}

function finishSession(completed) {
  if (!session) return;
  stopTimer();
  const s = session;
  s.completed = !!completed;
  if (s.mode === "arena") s.place = arenaStandings().findIndex((r) => r.you) + 1;
  const acc = s.answered ? s.correct / s.answered : 0;
  const modeBonus = { arena: s.place === 1 ? 45 : s.place === 2 ? 28 : s.place === 3 ? 16 : 8,
    festival: completed ? 40 : 10, studio: 12, soundcheck: 15, practice: 5 }[s.mode] || 0;
  const coins = s.answered ? Math.max(3, Math.round(s.correct * 1.6 + acc * 18 + modeBonus)) : 0;
  s.coinsEarned = coins;
  state.coins += coins;
  state.best[s.mode] = Math.max(state.best[s.mode] || 0, s.score);
  const today = todayKey();
  if (state.daily.lastPlayedDate !== today) {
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
  save(); sfx.fanfare(); buzz([50, 50, 110]);
  renderResults(s);
}
function resultHeadline(s) {
  if (s.mode === "arena") return s.place === 1 ? "Arena winner" : `Placed ${s.place}${s.place === 2 ? "nd" : s.place === 3 ? "rd" : "th"}`;
  if (s.mode === "soundcheck") return "Soundcheck complete";
  if (s.mode === "festival") return s.completed ? "Festival complete" : "Festival ended early";
  if (s.mode === "practice") return "Practice complete";
  return "Session complete";
}
function renderResults(s) {
  document.body.classList.add("playing");
  $("#tabbar").hidden = true;
  currentView = "results";
  const acc = s.answered ? Math.round(100 * s.correct / s.answered) : 0;
  const stars = acc >= 92 && s.correct >= 18 ? 3 : acc >= 78 && s.correct >= 10 ? 2 : s.correct >= 4 ? 1 : 0;
  const rehearse = s.wrongFacts.slice(0, 6).map((key) => { const [a, b] = key.split("x").map(Number); return `${a}×${b}=${a * b}`; });
  viewEl.innerHTML = `<div class="results">
    <section class="panel result-hero">
      <p class="eyebrow">${esc(s.title)}</p>
      <h1>${esc(resultHeadline(s))}</h1>
      <div class="result-art avatar-stage" aria-hidden="true">${avatarSVG()}</div>
      <p class="result-score">${s.score.toLocaleString()}</p>
      <p class="lede" style="margin-inline:auto">${"★".repeat(stars)}${"☆".repeat(3 - stars)} · ${esc(state.stageName)} · ${esc(rankInfo().current.name)}</p>
      <div class="result-grid">
        <div class="metric"><b>${s.correct}/${s.answered}</b><span>Correct</span></div>
        <div class="metric"><b>${acc}%</b><span>Accuracy</span></div>
        <div class="metric"><b>${fmtMs(s.answered ? s.totalMs / s.answered : null)}</b><span>Avg answer</span></div>
        <div class="metric"><b>+${s.coinsEarned}</b><span>Coins</span></div>
      </div>
      <p class="empty">Best streak <strong>${s.bestStreak}</strong> · Coins now <strong>◉ ${state.coins}</strong>${s.place ? ` · Arena placing <strong>${s.place}</strong>` : ""}</p>
      ${rehearse.length ? `<p style="margin-top:14px"><span class="chip magenta">Rehearse: ${rehearse.join(" · ")}</span></p>` : ""}
      ${s.newAchievements && s.newAchievements.length ? `<p style="margin-top:12px"><span class="chip lime">Unlocked: ${s.newAchievements.map((a) => esc(a.name)).join(", ")}</span></p>` : ""}
      <div class="modal-actions">
        <button class="btn" type="button" data-nav="stats">View stats</button>
        <button class="btn primary" type="button" data-action="play-again">Play again</button>
      </div>
      <button class="btn ghost" type="button" data-nav="home" style="margin-top:10px">Back home</button>
    </section></div>`;
  window.scrollTo({ top: 0 });
}

/* ---------------- Backup ---------------- */
function exportProgress() {
  const blob = new Blob([JSON.stringify({ app: "multiply-mayhem", version: 2, exportedAt: new Date().toISOString(), state }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "multiply-mayhem-backup.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 800);
  toast("Backup exported.");
}
function importProgress(file) {
  if (!file) return;
  file.text().then((text) => {
    const parsed = JSON.parse(text);
    const incoming = parsed && parsed.state ? parsed.state : parsed;
    if (!incoming || typeof incoming !== "object" || !incoming.avatar) throw new Error("bad backup");
    state = normaliseState(incoming, incoming.version === 1);
    state.profileCreated = true;
    save(); syncSoundButton(); show("settings"); toast("Backup imported.");
  }).catch(() => toast("That backup file could not be read."));
}

/* ---------------- Events ---------------- */
function syncSoundButton() {
  const btn = $("#soundToggle");
  btn.setAttribute("aria-pressed", String(!!state.settings.sound));
  btn.setAttribute("aria-label", state.settings.sound ? "Sound on. Tap to mute." : "Sound off. Tap to unmute.");
}
$("#soundToggle").addEventListener("click", () => {
  state.settings.sound = !state.settings.sound; save(); syncSoundButton();
  if (state.settings.sound) sfx.click();
});
document.addEventListener("click", (e) => {
  const close = e.target.closest("[data-close]");
  if (close) { closeModal(); if (session && session.paused && currentView === "game") resumeSession(); return; }
  if (e.target.classList && e.target.classList.contains("modal-backdrop")) {
    closeModal(); if (session && session.paused && currentView === "game") resumeSession(); return;
  }
  const nav = e.target.closest("[data-nav]");
  if (nav) { sfx.click(); stopTimerSafe(); session = null; show(nav.dataset.nav); return; }
  const modeBtn = e.target.closest("[data-mode]");
  if (modeBtn) { sfx.click(); openSetup(modeBtn.dataset.mode); return; }
  const digit = e.target.closest("[data-digit]");
  if (digit) { pressDigit(digit.dataset.digit); return; }
  const pad = e.target.closest("[data-pad]");
  if (pad) { padAction(pad.dataset.pad); return; }
  const studioTabBtn = e.target.closest("[data-studio-tab]");
  if (studioTabBtn) { studioTab = studioTabBtn.dataset.studioTab; sfx.click(); renderStudio(); return; }
  const equipBtn = e.target.closest("[data-equip-id]");
  if (equipBtn) { equip(equipBtn.dataset.equipKind, equipBtn.dataset.equipId); return; }
  const setupTable = e.target.closest("[data-setup-table]");
  if (setupTable && setup) {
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
  if (setupFocus && setup) { setup.focusWeak = !setup.focusWeak; setupFocus.setAttribute("aria-pressed", String(setup.focusWeak)); sfx.click(); return; }
  const setupDiff = e.target.closest("[data-setup-difficulty]");
  if (setupDiff && setup) {
    setup.difficulty = setupDiff.dataset.setupDifficulty;
    $$("[data-setup-difficulty]").forEach((b) => b.setAttribute("aria-pressed", String(b === setupDiff))); sfx.click(); return;
  }
  const setting = e.target.closest("[data-setting]");
  if (setting) {
    const key = setting.dataset.setting;
    state.settings[key] = !state.settings[key]; save(); syncSoundButton(); renderSettings();
    if (key === "sound" && state.settings.sound) sfx.click();
    return;
  }
  const goalBtn = e.target.closest("[data-goal]");
  if (goalBtn) { state.daily.goal = Number(goalBtn.dataset.goal); save(); renderSettings(); return; }
  if (onboardDraft) {
    const nameInput = $("#onboardName");
    if (nameInput) onboardDraft.name = nameInput.value;
    const og = e.target.closest("[data-onboard-goal]");
    if (og) { onboardDraft.goal = Number(og.dataset.onboardGoal); renderOnboarding(); return; }
    const os = e.target.closest("[data-onboard-skin]");
    if (os) { onboardDraft.skin = os.dataset.onboardSkin; renderOnboarding(); return; }
    const oh = e.target.closest("[data-onboard-hair]");
    if (oh) { onboardDraft.hairStyle = oh.dataset.onboardHair; renderOnboarding(); return; }
    const ohc = e.target.closest("[data-onboard-haircolor]");
    if (ohc) { onboardDraft.hairColor = ohc.dataset.onboardHaircolor; renderOnboarding(); return; }
  }
  const actionBtn = e.target.closest("[data-action]");
  if (!actionBtn) return;
  const action = actionBtn.dataset.action;
  if (action === "create-profile") {
    const name = ($("#onboardName")?.value || "").trim().slice(0, 18);
    state.stageName = name || "Nova";
    state.avatar.skin = onboardDraft.skin; state.avatar.hairStyle = onboardDraft.hairStyle; state.avatar.hairColor = onboardDraft.hairColor;
    if (!state.owned.includes(onboardDraft.hairStyle)) state.owned.push(onboardDraft.hairStyle);
    state.daily.goal = onboardDraft.goal; state.profileCreated = true;
    save(); sfx.fanfare(); toast(`Welcome, ${state.stageName}.`); show("home");
  }
  else if (action === "recommended") { const rec = recommendedMode(); openSetup(rec.mode, { focusWeak: rec.focusWeak }); }
  else if (action === "drill-weak") openSetup("practice", { focusWeak: true });
  else if (action === "start-session") {
    if (!setup.tables.length) { toast("Pick at least one table."); return; }
    startSession(setup);
  }
  else if (action === "quit-session") {
    if (session && session.mode === "practice") finishSession(true);
    else if (session && session.answered > 0) {
      pauseSession();
      openModal(`${modalHead(session.title, "Quit this session?")}
        <p class="lede" style="margin-top:0">Your answers so far are saved to your stats. Coins and the result are awarded if you finish now.</p>
        <div class="modal-actions"><button class="btn ghost" type="button" data-close>Keep playing</button>
        <button class="btn primary" type="button" data-action="confirm-quit">Finish now</button></div>`, "Quit session");
    } else { session = null; show("play"); }
  }
  else if (action === "confirm-quit") { closeModal(); if (session) { session.paused = false; finishSession(false); } }
  else if (action === "festival-next") {
    session.locked = false; renderGame(); askQuestion();
    session.duration = 30; startTimer();
  }
  else if (action === "play-again") {
    const mode = session ? session.mode : "studio";
    const cfg = session ? { mode, tables: session.mode === "festival" ? [2,3,4,5,10] : [...session.tables], focusWeak: session.focusWeak, difficulty: session.difficulty } : null;
    session = null;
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
      <p class="lede" style="margin-top:0">Profile, coins, gear, mastery and history will be cleared from this device. Export a backup first if you might want them back.</p>
      <div class="modal-actions"><button class="btn ghost" type="button" data-close>Cancel</button>
      <button class="btn danger" type="button" data-action="confirm-reset">Reset everything</button></div>`, "Reset confirmation");
  }
  else if (action === "confirm-reset") {
    localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(LEGACY_KEY);
    state = defaultState(); onboardDraft = null; session = null;
    closeModal(); save(); syncSoundButton(); show("onboarding"); toast("Progress reset.");
  }
});
function stopTimerSafe() { if (session && session.timer) clearInterval(session.timer); }
document.addEventListener("input", (e) => {
  if (e.target.id === "onboardName" && onboardDraft) onboardDraft.name = e.target.value;
});
document.addEventListener("change", (e) => {
  if (e.target.id === "importFile") importProgress(e.target.files[0]);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#modalRoot").innerHTML) {
    closeModal(); if (session && session.paused && currentView === "game") resumeSession(); return;
  }
  if (!session || currentView === "results" || $("#modalRoot").innerHTML) return;
  if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
  else if (e.key === "Backspace") { e.preventDefault(); padAction("del"); }
  else if (e.key === "Delete") padAction("clear");
});

/* ---------------- Service worker + init ---------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const hadController = !!navigator.serviceWorker.controller;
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
      if (reloading) return; reloading = true; window.location.reload();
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

/* Test hooks (used by automated verification; harmless in production). */
window.__MM__ = {
  version: 2,
  getState: () => JSON.parse(JSON.stringify(state)),
  getSession: () => session ? JSON.parse(JSON.stringify({ ...session, timer: undefined, question: session.question })) : null,
  show, openSetup, startSession, finishSession,
  answerCurrent: (value) => { if (session && session.question) { session.input = String(value == null ? session.question.answer : value); checkAnswer(); } },
  setCoins: (n) => { state.coins = n; save(); }
};
