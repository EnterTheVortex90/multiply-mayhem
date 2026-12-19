"use strict";
/* Multiply Mayhem — original rock-band times tables game.
   No external assets or dependencies. Progress is stored on this device only. */

const STORAGE_KEY = "multiply-mayhem-v1";
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];

/* ---------------- Catalogue ---------------- */
const SKINS = [
  { id: "skin-1", name: "Porcelain", color: "#ffe0bd" },
  { id: "skin-2", name: "Sand", color: "#f1c27d" },
  { id: "skin-3", name: "Honey", color: "#e0ac69" },
  { id: "skin-4", name: "Amber", color: "#c68642" },
  { id: "skin-5", name: "Bronze", color: "#8d5524" },
  { id: "skin-6", name: "Deep", color: "#5c3a21" }
];
const HAIR_STYLES = [
  { id: "hair-short", name: "Short Crop", cost: 0, glyph: "◠" },
  { id: "hair-long", name: "Long Waves", cost: 60, glyph: "≋" },
  { id: "hair-mohawk", name: "Mohawk", cost: 90, glyph: "▲" },
  { id: "hair-bun", name: "Top Bun", cost: 50, glyph: "●" },
  { id: "hair-curly", name: "Curly Afro", cost: 70, glyph: "✿" },
  { id: "hair-spiky", name: "Spiky", cost: 40, glyph: "✦" }
];
const HAIR_COLORS = [
  { id: "hc-brown", name: "Brown", color: "#5a3a22" },
  { id: "hc-black", name: "Black", color: "#241a20" },
  { id: "hc-blonde", name: "Blonde", color: "#f2c94c" },
  { id: "hc-red", name: "Flame Red", color: "#e4572e" },
  { id: "hc-pink", name: "Bubblegum", color: "#ff5d8f" },
  { id: "hc-blue", name: "Electric Blue", color: "#3a86ff" },
  { id: "hc-purple", name: "Purple Haze", color: "#8338ec" },
  { id: "hc-teal", name: "Teal", color: "#06d6a0" }
];
const OUTFITS = [
  { id: "out-tee", name: "Gig Tee", cost: 0, main: "#3a86ff", trim: "#ffd23f", motif: "bolt" },
  { id: "out-jacket", name: "Leather Jacket", cost: 120, main: "#2b2b34", trim: "#ff5d8f", motif: "zip" },
  { id: "out-hoodie", name: "Cosy Hoodie", cost: 80, main: "#06d6a0", trim: "#fff8ec", motif: "pocket" },
  { id: "out-star", name: "Star Suit", cost: 200, main: "#8338ec", trim: "#ffd23f", motif: "star" },
  { id: "out-flame", name: "Flame Shirt", cost: 150, main: "#e4572e", trim: "#ffd23f", motif: "flame" },
  { id: "out-denim", name: "Denim Hero", cost: 100, main: "#4361ee", trim: "#f2c94c", motif: "zip" }
];
const GUITARS = [
  { id: "gtr-acoustic", name: "Acoustic", cost: 0, body: "#c68642", dark: "#8d5524", shape: "round" },
  { id: "gtr-red", name: "Cherry Electric", cost: 140, body: "#e63946", dark: "#8f1d2c", shape: "electric" },
  { id: "gtr-teal", name: "Surf Electric", cost: 140, body: "#06d6a0", dark: "#047857", shape: "electric" },
  { id: "gtr-gold", name: "Golden Legend", cost: 300, body: "#f2c94c", dark: "#b98a00", shape: "electric" },
  { id: "gtr-purple", name: "Cosmic V", cost: 220, body: "#8338ec", dark: "#4c1d95", shape: "vee" },
  { id: "gtr-pink", name: "Pink Thunder", cost: 180, body: "#ff5d8f", dark: "#b92c5c", shape: "electric" }
];
const ACCESSORIES = [
  { id: "acc-none", name: "No Extra", cost: 0, glyph: "—" },
  { id: "acc-star-glasses", name: "Star Glasses", cost: 40, glyph: "★" },
  { id: "acc-cap", name: "Backwards Cap", cost: 60, glyph: "🧢" },
  { id: "acc-phones", name: "Headphones", cost: 90, glyph: "🎧" },
  { id: "acc-crown", name: "Rock Crown", cost: 250, glyph: "♛" }
];
const ALL_ITEMS = [...HAIR_STYLES, ...OUTFITS, ...GUITARS, ...ACCESSORIES];
const itemById = (id) => ALL_ITEMS.find((i) => i.id === id);

const GIGS = [
  { id: "garage", name: "Garage Warm-Up", tables: [2, 5, 10], color: "#2ee6a8", blurb: "Easy openers to get the crowd moving." },
  { id: "club", name: "Club Night", tables: [3, 4, 6], color: "#4cc9f0", blurb: "A packed little club, lights low." },
  { id: "arena", name: "Arena Lights", tables: [6, 7, 8], color: "#ffd23f", blurb: "Big stage, brighter lights, trickier tables." },
  { id: "stadium", name: "Stadium Surge", tables: [7, 8, 9, 11, 12], color: "#ff7a59", blurb: "Thousands singing every answer back." },
  { id: "encore", name: "Encore Mix", tables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], color: "#ff5d8f", blurb: "Every table. One last song. Go loud." }
];
const RANKS = [
  { min: 0, name: "Garage Rookie" },
  { min: 40, name: "Rising Star" },
  { min: 120, name: "Chart Chaser" },
  { min: 280, name: "Stadium Star" },
  { min: 550, name: "Multiplication Legend" }
];

/* ---------------- State ---------------- */
function defaultState() {
  return {
    version: 1,
    stageName: "Nova",
    coins: 60,
    avatar: {
      skin: "skin-3",
      hairStyle: "hair-short",
      hairColor: "hc-brown",
      outfit: "out-tee",
      guitar: "gtr-acoustic",
      accessory: "acc-none"
    },
    owned: ["hair-short", "out-tee", "gtr-acoustic", "acc-none"],
    gigs: {},
    facts: {},
    totalAnswered: 0,
    totalCorrect: 0,
    settings: { sound: true },
    practiceTables: [2, 5, 10]
  };
}

let state = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      avatar: { ...base.avatar, ...(parsed.avatar || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      owned: Array.isArray(parsed.owned) ? parsed.owned : base.owned,
      gigs: parsed.gigs || {},
      facts: parsed.facts || {},
      practiceTables: Array.isArray(parsed.practiceTables) && parsed.practiceTables.length ? parsed.practiceTables : base.practiceTables
    };
  } catch (e) {
    return defaultState();
  }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep playing */ }
  $("#coinCount").textContent = state.coins;
}
function rank() {
  let current = RANKS[0];
  for (const r of RANKS) if (state.totalCorrect >= r.min) current = r;
  return current.name;
}

/* ---------------- Sound (Web Audio, no files) ---------------- */
let audioCtx = null;
function tone(freq, start, dur, type, gain) {
  if (!state.settings.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime + start;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch (e) { /* no audio: fine */ }
}
const sfx = {
  click: () => tone(660, 0, 0.08, "triangle", 0.08),
  correct: () => { tone(659, 0, 0.14); tone(880, 0.09, 0.16); tone(1318, 0.18, 0.22); },
  wrong: () => { tone(196, 0, 0.22, "sawtooth", 0.07); tone(147, 0.12, 0.26, "sawtooth", 0.07); },
  buy: () => { tone(988, 0, 0.12); tone(1318, 0.1, 0.2); },
  fanfare: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.18)); }
};

/* ---------------- Avatar (original SVG) ---------------- */
function avatarSVG() {
  const a = state.avatar;
  const skin = (SKINS.find((s) => s.id === a.skin) || SKINS[2]).color;
  const hair = (HAIR_COLORS.find((h) => h.id === a.hairColor) || HAIR_COLORS[0]).color;
  const outfit = OUTFITS.find((o) => o.id === a.outfit) || OUTFITS[0];
  const guitar = GUITARS.find((g) => g.id === a.guitar) || GUITARS[0];

  const backHair = a.hairStyle === "hair-long"
    ? `<path d="M62 58 Q58 130 66 168 L84 168 Q76 110 80 66 Z" fill="${hair}"/><path d="M138 58 Q142 130 134 168 L116 168 Q124 110 120 66 Z" fill="${hair}"/>`
    : "";

  let topHair = "";
  if (a.hairStyle === "hair-short") topHair = `<path d="M62 70 Q58 26 100 24 Q142 26 138 70 L130 58 Q124 68 114 56 Q106 68 96 55 Q86 67 76 56 Q68 66 62 70Z" fill="${hair}"/>`;
  else if (a.hairStyle === "hair-long") topHair = `<path d="M62 70 Q58 26 100 24 Q142 26 138 70 Q128 44 100 44 Q72 44 62 70Z" fill="${hair}"/>`;
  else if (a.hairStyle === "hair-mohawk") topHair = `<path d="M88 52 Q86 8 100 4 Q114 8 112 52 Q100 42 88 52Z" fill="${hair}"/>`;
  else if (a.hairStyle === "hair-bun") topHair = `<circle cx="100" cy="22" r="15" fill="${hair}"/><path d="M64 64 Q64 30 100 28 Q136 30 136 64 Q122 46 100 46 Q78 46 64 64Z" fill="${hair}"/>`;
  else if (a.hairStyle === "hair-curly") topHair = `<g fill="${hair}"><circle cx="70" cy="48" r="17"/><circle cx="88" cy="34" r="18"/><circle cx="110" cy="34" r="18"/><circle cx="129" cy="48" r="17"/><circle cx="64" cy="66" r="13"/><circle cx="136" cy="66" r="13"/></g>`;
  else if (a.hairStyle === "hair-spiky") topHair = `<path d="M64 62 L72 30 L86 48 L96 18 L106 46 L120 24 L128 50 L138 36 L136 64 Q118 46 100 46 Q80 46 64 62Z" fill="${hair}"/>`;

  let motif = "";
  if (outfit.motif === "bolt") motif = `<path d="M104 118 L90 146 L100 146 L94 168 L114 138 L103 138Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "star") motif = `<path d="M100 120 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "flame") motif = `<path d="M100 118 Q114 136 106 150 Q118 142 112 164 Q100 176 88 164 Q80 148 92 136 Q90 126 100 118Z" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "zip") motif = `<rect x="97" y="108" width="6" height="66" rx="3" fill="${outfit.trim}"/><circle cx="100" cy="118" r="4" fill="${outfit.trim}"/>`;
  else if (outfit.motif === "pocket") motif = `<path d="M84 150 h32 l-5 22 h-22Z" fill="${outfit.trim}" opacity=".85"/><path d="M84 112 q16 12 32 0" stroke="${outfit.trim}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

  let guitarBody = "";
  if (guitar.shape === "round") {
    guitarBody = `<ellipse cx="72" cy="178" rx="34" ry="30" fill="${guitar.body}"/><ellipse cx="88" cy="162" rx="24" ry="21" fill="${guitar.body}"/><circle cx="82" cy="168" r="10" fill="#2b1a12"/>`;
  } else if (guitar.shape === "vee") {
    guitarBody = `<path d="M38 196 L84 150 L96 162 L66 210 L54 188 L44 212Z" fill="${guitar.body}"/><rect x="72" y="162" width="20" height="8" rx="3" transform="rotate(-42 82 166)" fill="${guitar.dark}"/>`;
  } else {
    guitarBody = `<path d="M44 206 Q30 178 54 164 Q48 146 70 142 Q96 138 100 160 Q116 168 104 190 Q92 212 66 212 Q50 212 44 206Z" fill="${guitar.body}"/><rect x="62" y="166" width="26" height="9" rx="3" transform="rotate(-38 75 170)" fill="${guitar.dark}"/><circle cx="58" cy="196" r="4" fill="${guitar.dark}"/><circle cx="72" cy="202" r="4" fill="${guitar.dark}"/>`;
  }

  let accessory = "";
  if (a.accessory === "acc-star-glasses") {
    const star = (cx) => `<path d="M${cx} 62 l4.5 9.5 10.5 1.4 -7.6 7.3 1.9 10.4 -9.3 -5 -9.3 5 1.9 -10.4 -7.6 -7.3 10.5 -1.4Z" fill="#ffd23f" stroke="#b98a00" stroke-width="2"/>`;
    accessory = `${star(84)}${star(116)}<rect x="92" y="70" width="16" height="4" rx="2" fill="#b98a00"/>`;
  } else if (a.accessory === "acc-cap") {
    accessory = `<path d="M64 52 Q66 26 100 24 Q134 26 136 52Z" fill="#ff5d8f"/><path d="M132 50 Q156 44 162 54 Q146 60 132 58Z" fill="#b92c5c"/><circle cx="100" cy="25" r="5" fill="#ffd23f"/>`;
  } else if (a.accessory === "acc-phones") {
    accessory = `<path d="M60 78 Q58 30 100 28 Q142 30 140 78" fill="none" stroke="#2b2b34" stroke-width="9" stroke-linecap="round"/><rect x="50" y="70" width="18" height="34" rx="8" fill="#2b2b34"/><rect x="132" y="70" width="18" height="34" rx="8" fill="#2b2b34"/><rect x="55" y="78" width="8" height="18" rx="4" fill="#ff5d8f"/><rect x="137" y="78" width="8" height="18" rx="4" fill="#ff5d8f"/>`;
  } else if (a.accessory === "acc-crown") {
    accessory = `<path d="M70 40 L78 16 L92 32 L100 10 L108 32 L122 16 L130 40Z" fill="#ffd23f" stroke="#b98a00" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="30" r="4" fill="#ff5d8f"/>`;
  }

  return `
  <svg viewBox="0 0 200 248" role="img" aria-label="${esc(state.stageName)}, your rock star avatar">
    ${backHair}
    <path d="M82 196 L78 232 L94 232 L98 204 L104 204 L110 232 L126 232 L120 196Z" fill="#2f2a4a"/>
    <ellipse cx="84" cy="238" rx="15" ry="7" fill="#ff5d8f"/>
    <ellipse cx="120" cy="238" rx="15" ry="7" fill="#ff5d8f"/>
    <path d="M68 108 Q100 94 132 108 L138 178 Q100 192 62 178Z" fill="${outfit.main}"/>
    ${motif}
    <path d="M68 112 Q44 128 40 156" stroke="${skin}" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M132 112 Q150 130 146 150" stroke="${skin}" stroke-width="17" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-24 92 168)">
      <rect x="104" y="158" width="74" height="11" rx="5" fill="#6b4423"/>
      <rect x="170" y="154" width="20" height="19" rx="5" fill="${guitar.dark}"/>
      ${guitarBody}
      <path d="M52 176 L186 160 M52 182 L186 166" stroke="rgba(255,248,236,.75)" stroke-width="1.6"/>
    </g>
    <circle cx="42" cy="160" r="10" fill="${skin}"/>
    <circle cx="147" cy="152" r="10" fill="${skin}"/>
    <rect x="90" y="88" width="20" height="22" rx="8" fill="${skin}"/>
    <circle cx="63" cy="70" r="8" fill="${skin}"/>
    <circle cx="137" cy="70" r="8" fill="${skin}"/>
    <ellipse cx="100" cy="66" rx="38" ry="40" fill="${skin}"/>
    <circle cx="85" cy="68" r="4.4" fill="#241547"/>
    <circle cx="115" cy="68" r="4.4" fill="#241547"/>
    <circle cx="86.5" cy="66.5" r="1.5" fill="#fff"/>
    <circle cx="116.5" cy="66.5" r="1.5" fill="#fff"/>
    <path d="M86 86 Q100 98 114 86" stroke="#8a4b2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="74" cy="82" rx="7" ry="4.5" fill="#ff9eb5" opacity=".75"/>
    <ellipse cx="126" cy="82" rx="7" ry="4.5" fill="#ff9eb5" opacity=".75"/>
    ${topHair}
    ${accessory}
  </svg>`;
}

function starsHTML(n) {
  let out = "";
  for (let i = 1; i <= 3; i++) out += i <= n ? "★" : '<span class="off">★</span>';
  return out;
}

/* ---------------- Navigation / toast ---------------- */
let currentView = "home";
const viewEl = $("#view");

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { t.hidden = true; }, 2600);
  $("#srStatus").textContent = msg;
}

function show(view) {
  currentView = view;
  document.body.classList.remove("playing");
  $("#tabbar").hidden = view === "play" || view === "results";
  $$(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.nav === view));
  ({ home: renderHome, wardrobe: renderWardrobe, practice: renderPracticePicker, progress: renderProgress, more: renderMore })[view]?.();
  window.scrollTo({ top: 0 });
}

$$(".tab").forEach((tab) => tab.addEventListener("click", () => { sfx.click(); show(tab.dataset.nav); }));

/* ---------------- Home ---------------- */
function renderHome() {
  viewEl.innerHTML = `
    <section class="stage" aria-label="Your rock star">
      <p class="stage-name-line">${esc(state.stageName)}</p>
      <p class="rank-line">${esc(rank())}</p>
      <div class="stage-avatar">${avatarSVG()}</div>
      <div class="stage-floor" aria-hidden="true"></div>
    </section>
    <div class="quick-row">
      <button class="btn btn-pink" type="button" data-action="go-wardrobe">Wardrobe</button>
      <button class="btn btn-ghost" type="button" data-action="go-practice">Practice Room</button>
    </div>
    <h2>Choose your gig <span aria-hidden="true">·</span> 60 seconds each</h2>
    <div class="gig-list">
      ${GIGS.map((gig, i) => {
        const record = state.gigs[gig.id] || { stars: 0, best: 0 };
        return `
        <button class="gig-card" type="button" data-action="start-gig" data-gig="${gig.id}"
          aria-label="Play ${esc(gig.name)}, tables ${gig.tables.join(", ")}">
          <span class="gig-num" style="background:${gig.color}">${i + 1}</span>
          <span class="gig-meta">
            <span class="gig-name">${esc(gig.name)}</span>
            <span class="gig-tables" style="display:block">Tables: ${gig.tables.join(" · ")}</span>
            <span class="gig-tables" style="display:block">${esc(gig.blurb)}</span>
          </span>
          <span class="gig-side">
            <span class="stars" aria-label="${record.stars} of 3 stars">${starsHTML(record.stars)}</span>
            <span class="gig-best" style="display:block">${record.best ? "Best " + record.best : "Not played yet"}</span>
            <span class="gig-play">Play ▸</span>
          </span>
        </button>`;
      }).join("")}
    </div>
    <div id="installSlot"></div>`;
  renderInstallSlot();
}

/* ---------------- Wardrobe / shop ---------------- */
function optionButton(kind, item, equippedId, swatchHTML) {
  const owned = item.cost === 0 || state.owned.includes(item.id);
  const equipped = equippedId === item.id;
  const stateText = equipped ? "Wearing" : owned ? "Tap to wear" : `★ ${item.cost}`;
  return `
    <button class="option ${equipped ? "is-equipped" : ""}" type="button"
      data-action="equip" data-kind="${kind}" data-id="${item.id}"
      aria-pressed="${equipped}"
      aria-label="${esc(item.name)}${equipped ? ", wearing" : owned ? ", owned" : `, costs ${item.cost} coins`}">
      ${swatchHTML}
      <span class="opt-name">${esc(item.name)}</span>
      <span class="opt-state ${owned && !equipped ? "owned" : ""}">${stateText}</span>
    </button>`;
}

function renderWardrobe() {
  const a = state.avatar;
  viewEl.innerHTML = `
    <h1>Wardrobe</h1>
    <p class="lede">Dress your star. Earn coins in gigs, then spend them here. You have <strong>★ ${state.coins}</strong>.</p>
    <section class="stage wardrobe-hero" aria-label="Avatar preview">
      <div class="stage-avatar">${avatarSVG()}</div>
      <div class="stage-floor" aria-hidden="true"></div>
    </section>
    <div class="card" style="margin-top:14px">
      <h3>Stage name</h3>
      <div class="name-row">
        <input id="stageNameInput" type="text" maxlength="18" value="${esc(state.stageName)}" aria-label="Stage name" autocomplete="off">
        <button class="btn btn-primary" type="button" data-action="save-name">Save</button>
      </div>
      <p style="margin-top:10px">Rank: <strong>${esc(rank())}</strong> · ${state.totalCorrect} correct answers so far</p>
    </div>

    <section class="shop-section"><h3>Skin tone</h3><div class="option-grid">
      ${SKINS.map((s) => optionButton("skin", { ...s, cost: 0 }, a.skin, `<span class="swatch" style="background:${s.color}"></span>`)).join("")}
    </div></section>

    <section class="shop-section"><h3>Hair style</h3><div class="option-grid">
      ${HAIR_STYLES.map((h) => optionButton("hairStyle", h, a.hairStyle, `<span class="swatch" style="background:#342268;color:#ffd23f">${h.glyph}</span>`)).join("")}
    </div></section>

    <section class="shop-section"><h3>Hair colour</h3><div class="option-grid">
      ${HAIR_COLORS.map((h) => optionButton("hairColor", { ...h, cost: 0 }, a.hairColor, `<span class="swatch" style="background:${h.color}"></span>`)).join("")}
    </div></section>

    <section class="shop-section"><h3>Outfit</h3><div class="option-grid">
      ${OUTFITS.map((o) => optionButton("outfit", o, a.outfit, `<span class="swatch" style="background:${o.main};color:${o.trim}">★</span>`)).join("")}
    </div></section>

    <section class="shop-section"><h3>Guitar</h3><div class="option-grid">
      ${GUITARS.map((g) => optionButton("guitar", g, a.guitar, `<span class="swatch" style="background:${g.body};color:#fff8ec">♪</span>`)).join("")}
    </div></section>

    <section class="shop-section"><h3>Accessory</h3><div class="option-grid">
      ${ACCESSORIES.map((acc) => optionButton("accessory", acc, a.accessory, `<span class="swatch" style="background:#342268;color:#ffd23f">${acc.glyph}</span>`)).join("")}
    </div></section>`;
}

function equip(kind, id) {
  const item = itemById(id);
  if (item && item.cost > 0 && !state.owned.includes(id)) {
    if (state.coins < item.cost) {
      sfx.wrong();
      toast(`You need ★ ${item.cost - state.coins} more coins for ${item.name}. Play a gig!`);
      return;
    }
    state.coins -= item.cost;
    state.owned.push(id);
    sfx.buy();
    toast(`${item.name} is yours!`);
  } else {
    sfx.click();
  }
  state.avatar[kind] = id;
  save();
  renderWardrobe();
}

/* ---------------- Practice picker ---------------- */
function renderPracticePicker() {
  viewEl.innerHTML = `
    <h1>Practice Room</h1>
    <p class="lede">No timer, no pressure. Pick the tables you want to rehearse, then play as long as you like.</p>
    <div class="card">
      <h3>Choose tables</h3>
      <div class="chip-row" role="group" aria-label="Times tables to practise">
        ${[2,3,4,5,6,7,8,9,10,11,12].map((t) => `
          <button class="chip" type="button" data-action="toggle-table" data-table="${t}"
            aria-pressed="${state.practiceTables.includes(t)}" aria-label="${t} times table">${t}×</button>`).join("")}
      </div>
      <p style="margin-top:12px">Questions mix multiplication, missing numbers and division. Facts you find tricky come back more often.</p>
      <button class="btn btn-primary btn-block" type="button" data-action="start-practice"
        ${state.practiceTables.length ? "" : "disabled"}>Start practising</button>
    </div>`;
}

/* ---------------- Progress ---------------- */
function factStats() {
  return Object.entries(state.facts).map(([key, f]) => {
    const [a, b] = key.split("x").map(Number);
    const accuracy = f.seen ? f.correct / f.seen : 0;
    const avgMs = f.correct ? f.totalMs / f.correct : 99999;
    const speed = Math.max(0, Math.min(1, (9000 - avgMs) / 6500));
    const mastery = f.seen ? Math.round(100 * (0.7 * accuracy + 0.3 * speed) * Math.min(1, f.seen / 4)) : 0;
    return { key, a, b, ...f, accuracy, avgMs, mastery };
  });
}

function renderProgress() {
  const stats = factStats();
  const accuracy = state.totalAnswered ? Math.round(100 * state.totalCorrect / state.totalAnswered) : 0;
  const totalStars = GIGS.reduce((sum, g) => sum + ((state.gigs[g.id] || {}).stars || 0), 0);
  const rehearse = stats
    .filter((f) => f.seen >= 1 && (f.wrong > 0 || f.avgMs > 6000))
    .sort((x, y) => x.mastery - y.mastery)
    .slice(0, 8);

  const tableRows = [2,3,4,5,6,7,8,9,10,11,12].map((t) => {
    const facts = stats.filter((f) => f.a === t || f.b === t);
    const pct = facts.length ? Math.round(facts.reduce((s, f) => s + f.mastery, 0) / facts.length) : 0;
    return `
      <div class="table-row">
        <span class="table-name">${t}× table</span>
        <span class="mastery-track" role="img" aria-label="${t} times table mastery ${pct} percent">
          <span class="mastery-fill" style="display:block;width:${pct}%"></span>
        </span>
        <span class="mastery-pct">${facts.length ? pct + "%" : "—"}</span>
      </div>`;
  }).join("");

  viewEl.innerHTML = `
    <h1>Progress</h1>
    <p class="lede">${esc(state.stageName)} · ${esc(rank())}</p>
    <div class="stat-grid">
      <div class="stat-box"><p class="num">${state.totalCorrect}</p><p class="lbl">Correct</p></div>
      <div class="stat-box"><p class="num">${accuracy}%</p><p class="lbl">Accuracy</p></div>
      <div class="stat-box"><p class="num">${totalStars}★</p><p class="lbl">Gig stars</p></div>
      <div class="stat-box"><p class="num">★ ${state.coins}</p><p class="lbl">Coins</p></div>
    </div>
    <div class="card">
      <h3>Table mastery</h3>
      ${state.totalAnswered ? tableRows : '<p class="empty-note">Play your first gig and your table mastery will appear here.</p>'}
    </div>
    <div class="card">
      <h3>Facts to rehearse</h3>
      ${rehearse.length
        ? `<div class="rehearse-list" style="justify-content:flex-start">${rehearse.map((f) => `<span>${f.a} × ${f.b} = ${f.a * f.b}</span>`).join("")}</div>
           <p style="margin-top:10px">These will pop up more often until they stick.</p>`
        : '<p class="empty-note">Nothing tricky yet — keep playing and anything you miss will land here.</p>'}
    </div>`;
}

/* ---------------- More / settings / install ---------------- */
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (currentView === "home" || currentView === "more") show(currentView);
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  toast("Multiply Mayhem installed. Rock on!");
  if (currentView === "home" || currentView === "more") show(currentView);
});

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function installCardHTML() {
  if (isStandalone()) {
    return `<div class="card"><h3>Installed</h3><p>You're playing the installed app. It works offline, too.</p></div>`;
  }
  if (deferredInstallPrompt) {
    return `<div class="card"><h3>Install the app</h3>
      <p>Put Multiply Mayhem on your home screen and play offline, full screen.</p>
      <button class="btn btn-primary" type="button" data-action="install-app">Install Multiply Mayhem</button></div>`;
  }
  if (isIOS()) {
    return `<div class="card"><h3>Add to your Home Screen</h3>
      <ol class="install-steps">
        <li>Tap the <strong>Share</strong> button in Safari.</li>
        <li>Choose <strong>Add to Home Screen</strong>.</li>
        <li>Tap <strong>Add</strong> — then open Multiply Mayhem from its icon.</li>
      </ol>
      <p style="margin-top:10px">It will then play full screen and offline.</p></div>`;
  }
  return `<div class="card"><h3>Install the app</h3>
    <p>On Android, open this page in Chrome and choose <strong>Install app</strong> or <strong>Add to Home screen</strong> from the browser menu. On iPhone or iPad, use Safari's Share button, then <strong>Add to Home Screen</strong>.</p></div>`;
}

function renderInstallSlot() {
  const slot = $("#installSlot");
  if (slot) slot.innerHTML = `<h2>Play anywhere</h2>${installCardHTML()}`;
}

function renderMore() {
  viewEl.innerHTML = `
    <h1>More</h1>
    <p class="lede">Settings, installing, and looking after your progress.</p>
    ${installCardHTML()}
    <div class="card">
      <div class="setting-row">
        <div class="grow"><h3>Sound effects</h3><p style="margin:0">Cheers, chimes and fanfares.</p></div>
        <label class="switch">
          <input type="checkbox" id="soundSetting" ${state.settings.sound ? "checked" : ""} aria-label="Sound effects">
          <span class="track"></span>
        </label>
      </div>
    </div>
    <div class="card">
      <h3>Back up progress</h3>
      <p>Progress lives on this device and browser. Export a backup file to keep it safe or move it to another phone.</p>
      <div class="quick-row" style="margin:0">
        <button class="btn btn-ghost" type="button" data-action="export-progress">Export backup</button>
        <button class="btn btn-ghost" type="button" data-action="import-progress">Import backup</button>
      </div>
      <input type="file" id="importFile" accept="application/json,.json" hidden aria-label="Choose a Multiply Mayhem backup file">
    </div>
    <div class="card danger-card">
      <h3>Reset progress</h3>
      <p>Start again from scratch: coins, wardrobe, stars and table mastery all cleared. This cannot be undone.</p>
      <button class="btn btn-danger" type="button" data-action="reset-progress">Reset everything</button>
    </div>
    <div class="card">
      <h3>About</h3>
      <p>Multiply Mayhem is an original times-tables game. Works offline after the first visit. No accounts, no adverts, nothing leaves this device.</p>
    </div>`;
  $("#soundSetting").addEventListener("change", (e) => setSound(e.target.checked));
}

function setSound(on) {
  state.settings.sound = on;
  save();
  const btn = $("#soundToggle");
  btn.setAttribute("aria-pressed", String(on));
  btn.setAttribute("aria-label", on ? "Sound on. Tap to mute." : "Sound off. Tap to unmute.");
  if (on) sfx.correct();
}
$("#soundToggle").addEventListener("click", () => {
  setSound(!state.settings.sound);
  if (currentView === "more") renderMore();
});

/* ---------------- Questions ---------------- */
function factWeight(a, b) {
  const f = state.facts[`${a}x${b}`];
  if (!f || !f.seen) return 3;
  const accuracy = f.correct / f.seen;
  const avgMs = f.correct ? f.totalMs / f.correct : 12000;
  let w = 1 + (1 - accuracy) * 6 + Math.max(0, (avgMs - 3500) / 1800);
  if (f.wrong > 0 && f.lastWrongAt && Date.now() - f.lastWrongAt < 10 * 60 * 1000) w += 2;
  return Math.min(w, 14);
}

function nextQuestion(tables, avoidKey) {
  let a, b, key, guard = 0;
  do {
    a = pick(tables);
    b = 2 + rand(11); // 2..12
    key = `${a}x${b}`;
    guard++;
  } while (key === avoidKey && guard < 12);

  // Weighted re-pick: sometimes swap in a weaker fact from the same tables.
  if (Math.random() < 0.55) {
    const candidates = [];
    for (const t of tables) for (let m = 2; m <= 12; m++) candidates.push([t, m]);
    const total = candidates.reduce((s, [x, y]) => s + factWeight(x, y), 0);
    let roll = Math.random() * total;
    for (const [x, y] of candidates) {
      roll -= factWeight(x, y);
      if (roll <= 0) { if (`${x}x${y}` !== avoidKey) { a = x; b = y; key = `${a}x${b}`; } break; }
    }
  }

  const product = a * b;
  const typeRoll = Math.random();
  if (typeRoll < 0.55) return { a, b, key, text: `${a} × ${b}`, answer: product };
  if (typeRoll < 0.8) {
    return Math.random() < 0.5
      ? { a, b, key, text: `? × ${b} = ${product}`, answer: a }
      : { a, b, key, text: `${a} × ? = ${product}`, answer: b };
  }
  return Math.random() < 0.5
    ? { a, b, key, text: `${product} ÷ ${a}`, answer: b }
    : { a, b, key, text: `${product} ÷ ${b}`, answer: a };
}

function recordFact(q, correct, ms) {
  const f = state.facts[q.key] || { seen: 0, correct: 0, wrong: 0, totalMs: 0, bestMs: null, lastWrongAt: null };
  f.seen++;
  if (correct) {
    f.correct++;
    f.totalMs += ms;
    f.bestMs = f.bestMs === null ? ms : Math.min(f.bestMs, ms);
  } else {
    f.wrong++;
    f.lastWrongAt = Date.now();
  }
  state.facts[q.key] = f;
  state.totalAnswered++;
  if (correct) state.totalCorrect++;
}

/* ---------------- Play session ---------------- */
let session = null;

function startSession(mode, gig) {
  session = {
    mode, // "gig" | "practice"
    gig: gig || null,
    tables: mode === "gig" ? gig.tables : [...state.practiceTables],
    title: mode === "gig" ? gig.name : "Practice Room",
    score: 0,
    correct: 0,
    answered: 0,
    streak: 0,
    bestStreak: 0,
    crowd: 30,
    input: "",
    question: null,
    questionStartedAt: 0,
    locked: false,
    wrongFacts: [],
    endsAt: mode === "gig" ? Date.now() + 60000 : null,
    timerId: null
  };
  currentView = "play";
  document.body.classList.add("playing");
  $("#tabbar").hidden = true;
  renderPlay();
  askQuestion();
  if (mode === "gig") {
    session.timerId = setInterval(tickTimer, 200);
    tickTimer();
  }
  window.scrollTo({ top: 0 });
}

function renderPlay() {
  const isGig = session.mode === "gig";
  viewEl.innerHTML = `
    <div class="play-head">
      <h1 class="play-title">${esc(session.title)}</h1>
      <button class="quit-btn" type="button" data-action="quit-session">${isGig ? "Quit gig" : "Finish"}</button>
    </div>
    ${isGig ? `<div class="timer-track" role="img" aria-label="Time remaining"><div class="timer-fill" id="timerFill"></div></div>` : ""}
    <div class="hud">
      <div class="hud-box"><p class="hud-label">${isGig ? "Time" : "Answered"}</p><p class="hud-value" id="hudTime">${isGig ? "60" : "0"}</p></div>
      <div class="hud-box"><p class="hud-label">Score</p><p class="hud-value" id="hudScore">0</p></div>
      <div class="hud-box"><p class="hud-label">Streak</p><p class="hud-value" id="hudStreak">0</p></div>
    </div>
    <div class="crowd-row">
      <span class="crowd-label">Crowd</span>
      <div class="crowd-track" role="img" aria-label="Crowd excitement"><div class="crowd-fill" id="crowdFill"></div></div>
    </div>
    <section class="question-card" aria-label="Question">
      <p class="question" id="questionText">Ready?</p>
      <div class="answer-box" id="answerBox" aria-label="Your answer"></div>
      <p class="feedback" id="feedback" aria-live="polite"></p>
    </section>
    <div class="pad" role="group" aria-label="Number pad">
      ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" data-action="digit" data-digit="${n}" aria-label="${n}">${n}</button>`).join("")}
      <button type="button" class="pad-util" data-action="clear" aria-label="Clear answer">Clear</button>
      <button type="button" data-action="digit" data-digit="0" aria-label="0">0</button>
      <button type="button" class="pad-util" data-action="backspace" aria-label="Delete last digit">Del</button>
    </div>
    <p class="lede play-note" style="text-align:center;margin-top:14px">Answers check themselves — just type the number.</p>`;
}

function askQuestion() {
  session.question = nextQuestion(session.tables, session.question ? session.question.key : null);
  session.input = "";
  session.locked = false;
  session.questionStartedAt = Date.now();
  const q = session.question;
  $("#questionText").innerHTML = esc(q.text).replace("?", '<span class="q-mark">?</span>');
  updateAnswerBox("");
  setFeedback("", "");
}

function updateAnswerBox(cls) {
  const box = $("#answerBox");
  if (!box) return;
  box.textContent = session.input || " ";
  box.className = "answer-box" + (cls ? " " + cls : "");
}
function setFeedback(text, cls) {
  const fb = $("#feedback");
  if (!fb) return;
  fb.textContent = text;
  fb.className = "feedback" + (cls ? " " + cls : "");
}
function updateHud() {
  $("#hudScore").textContent = session.score;
  const streakEl = $("#hudStreak");
  streakEl.textContent = session.streak;
  streakEl.classList.toggle("hot", session.streak >= 5);
  $("#crowdFill").style.width = `${Math.max(4, Math.min(100, session.crowd))}%`;
  if (session.mode === "practice") $("#hudTime").textContent = session.answered;
}

function pressDigit(d) {
  if (!session || session.locked) return;
  if (session.input.length >= 3) return;
  session.input += d;
  tone(520 + Number(d) * 30, 0, 0.06, "triangle", 0.05);
  updateAnswerBox("");
  if (session.input.length === String(session.question.answer).length) checkAnswer();
}

function checkAnswer() {
  if (!session || session.locked || session.input === "") return;
  session.locked = true;
  const q = session.question;
  const given = Number(session.input);
  const correct = given === q.answer;
  const ms = Date.now() - session.questionStartedAt;
  session.answered++;
  recordFact(q, correct, ms);

  if (correct) {
    session.correct++;
    session.streak++;
    session.bestStreak = Math.max(session.bestStreak, session.streak);
    const points = 10 + Math.min(20, session.streak * 2) + (ms < 3000 ? 5 : 0);
    session.score += points;
    session.crowd = Math.min(100, session.crowd + 7);
    updateAnswerBox("is-correct");
    setFeedback(pick(["Yes! The crowd goes wild!", "Nailed it!", "Superstar answer!", "That's the one!", "Encore energy!"]) + ` +${points}`, "good");
    sfx.correct();
  } else {
    session.streak = 0;
    session.crowd = Math.max(4, session.crowd - 9);
    if (!session.wrongFacts.some((f) => f.key === q.key)) session.wrongFacts.push(q);
    updateAnswerBox("is-wrong");
    setFeedback(`Not quite — ${q.a} × ${q.b} = ${q.a * q.b}. You've got the next one!`, "bad");
    sfx.wrong();
  }
  save();
  updateHud();
  setTimeout(() => { if (session) askQuestion(); }, correct ? 650 : 1500);
}

function tickTimer() {
  if (!session || session.mode !== "gig") return;
  const remaining = Math.max(0, session.endsAt - Date.now());
  const secs = Math.ceil(remaining / 1000);
  const timeEl = $("#hudTime");
  const fill = $("#timerFill");
  if (timeEl) timeEl.textContent = secs;
  if (fill) {
    fill.style.width = `${(remaining / 60000) * 100}%`;
    fill.classList.toggle("low", secs <= 10);
  }
  if (remaining <= 0) finishSession();
}

function finishSession() {
  if (!session) return;
  clearInterval(session.timerId);
  const s = session;
  session = null;

  let stars = 0;
  let coinsEarned = s.correct * 2;
  if (s.mode === "gig") {
    stars = s.correct >= 24 ? 3 : s.correct >= 15 ? 2 : s.correct >= 8 ? 1 : 0;
    coinsEarned += stars * 15;
    const record = state.gigs[s.gig.id] || { stars: 0, best: 0 };
    record.stars = Math.max(record.stars, stars);
    record.best = Math.max(record.best, s.score);
    state.gigs[s.gig.id] = record;
  }
  state.coins += coinsEarned;
  save();
  if (stars >= 2 || (s.mode === "practice" && s.correct >= 10)) sfx.fanfare();
  renderResults(s, stars, coinsEarned);
}

function renderResults(s, stars, coinsEarned) {
  currentView = "results";
  document.body.classList.remove("playing");
  $("#tabbar").hidden = true;
  const accuracy = s.answered ? Math.round(100 * s.correct / s.answered) : 0;
  const headline = s.mode === "practice"
    ? "Great rehearsal!"
    : stars === 3 ? "Legendary gig!" : stars === 2 ? "The crowd loved it!" : stars === 1 ? "Solid set!" : "Every star starts somewhere!";
  viewEl.innerHTML = `
    <section class="results">
      ${s.mode === "gig" ? `<p class="results-stars" aria-label="${stars} of 3 stars">${starsHTML(stars)}</p>` : ""}
      <h1>${headline}</h1>
      <p class="lede">${esc(s.title)} · ${esc(state.stageName)} · ${esc(rank())}</p>
      <div class="stat-grid">
        <div class="stat-box"><p class="num">${s.score}</p><p class="lbl">Score</p></div>
        <div class="stat-box"><p class="num">${s.correct}/${s.answered}</p><p class="lbl">Correct</p></div>
        <div class="stat-box"><p class="num">${accuracy}%</p><p class="lbl">Accuracy</p></div>
        <div class="stat-box"><p class="num">★ ${coinsEarned}</p><p class="lbl">Coins earned</p></div>
      </div>
      <p class="lede">Best streak: <strong>${s.bestStreak}</strong> · Coins now: <strong>★ ${state.coins}</strong></p>
      ${s.wrongFacts.length ? `
        <div class="card">
          <h3>Facts to rehearse</h3>
          <div class="rehearse-list">${s.wrongFacts.map((f) => `<span>${f.a} × ${f.b} = ${f.a * f.b}</span>`).join("")}</div>
        </div>` : `<div class="card"><h3>Flawless set</h3><p>No facts to rehearse from that one. Superb.</p></div>`}
      <div class="results-actions">
        <button class="btn btn-primary" type="button" data-action="play-again" data-mode="${s.mode}" data-gig="${s.gig ? s.gig.id : ""}">Play again</button>
        <button class="btn btn-pink" type="button" data-action="go-wardrobe">Spend coins</button>
        <button class="btn btn-ghost" type="button" data-action="go-home">Back to stage</button>
      </div>
    </section>`;
  window.scrollTo({ top: 0 });
  if (stars >= 2) confetti();
}

function confetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const wrap = document.createElement("div");
  wrap.className = "confetti";
  wrap.setAttribute("aria-hidden", "true");
  const colors = ["#ffd23f", "#ff5d8f", "#2ee6a8", "#4cc9f0", "#ff7a59"];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("i");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = pick(colors);
    piece.style.animationDuration = `${1.8 + Math.random() * 1.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    piece.style.transform = `rotate(${rand(360)}deg)`;
    wrap.appendChild(piece);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 4600);
}

/* ---------------- Global actions ---------------- */
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === "go-wardrobe") { sfx.click(); show("wardrobe"); }
  else if (action === "go-practice") { sfx.click(); show("practice"); }
  else if (action === "go-home") { sfx.click(); show("home"); }
  else if (action === "start-gig") {
    const gig = GIGS.find((g) => g.id === btn.dataset.gig);
    if (gig) { sfx.click(); startSession("gig", gig); }
  }
  else if (action === "start-practice") { sfx.click(); startSession("practice", null); }
  else if (action === "play-again") {
    sfx.click();
    if (btn.dataset.mode === "gig") startSession("gig", GIGS.find((g) => g.id === btn.dataset.gig));
    else startSession("practice", null);
  }
  else if (action === "quit-session") {
    if (session && session.answered > 0) finishSession();
    else { if (session) clearInterval(session.timerId); session = null; show("home"); }
  }
  else if (action === "digit") pressDigit(btn.dataset.digit);
  else if (action === "clear") { if (session && !session.locked) { session.input = ""; updateAnswerBox(""); } }
  else if (action === "backspace") { if (session && !session.locked) { session.input = session.input.slice(0, -1); updateAnswerBox(""); } }
  else if (action === "equip") equip(btn.dataset.kind, btn.dataset.id);
  else if (action === "save-name") {
    const input = $("#stageNameInput");
    const name = input.value.trim().slice(0, 18);
    if (name) { state.stageName = name; save(); sfx.correct(); toast(`Stage name saved: ${name}`); renderWardrobe(); }
    else toast("Type a stage name first.");
  }
  else if (action === "toggle-table") {
    const t = Number(btn.dataset.table);
    if (state.practiceTables.includes(t)) state.practiceTables = state.practiceTables.filter((x) => x !== t);
    else state.practiceTables = [...state.practiceTables, t].sort((x, y) => x - y);
    save(); sfx.click(); renderPracticePicker();
  }
  else if (action === "install-app") {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(() => { deferredInstallPrompt = null; show(currentView); });
    }
  }
  else if (action === "export-progress") exportProgress();
  else if (action === "import-progress") $("#importFile").click();
  else if (action === "reset-progress") {
    if (window.confirm("Reset Multiply Mayhem? Coins, wardrobe, stars and mastery will all be cleared. This cannot be undone.")) {
      state = defaultState();
      save();
      setSound(state.settings.sound);
      toast("Fresh start. Your stage awaits!");
      show("home");
    }
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "importFile" && e.target.files && e.target.files[0]) {
    importProgress(e.target.files[0]);
    e.target.value = "";
  }
});

document.addEventListener("keydown", (e) => {
  if (!session) return;
  if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
  else if (e.key === "Backspace") { e.preventDefault(); if (!session.locked) { session.input = session.input.slice(0, -1); updateAnswerBox(""); } }
  else if (e.key === "Enter") checkAnswer();
  else if (e.key === "Escape") { if (session.answered > 0) finishSession(); else { clearInterval(session.timerId); session = null; show("home"); } }
});

/* ---------------- Export / import ---------------- */
function exportProgress() {
  const blob = new Blob([JSON.stringify({ app: "multiply-mayhem", exportedAt: new Date().toISOString(), state }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "multiply-mayhem-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast("Backup downloaded.");
}

function importProgress(file) {
  file.text().then((text) => {
    const parsed = JSON.parse(text);
    const incoming = parsed && parsed.state ? parsed.state : parsed;
    if (!incoming || typeof incoming !== "object" || !incoming.avatar || typeof incoming.coins !== "number") {
      throw new Error("not a backup");
    }
    if (!window.confirm("Import this backup? It will replace the progress on this device.")) return;
    const base = defaultState();
    state = {
      ...base, ...incoming,
      avatar: { ...base.avatar, ...incoming.avatar },
      settings: { ...base.settings, ...(incoming.settings || {}) }
    };
    save();
    setSound(state.settings.sound);
    toast("Backup imported. Welcome back, superstar!");
    show("home");
  }).catch(() => toast("That file isn't a Multiply Mayhem backup."));
}

/* ---------------- Service worker ---------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && hadController) {
            $("#updateBanner").hidden = false;
            $("#updateReload").onclick = () => worker.postMessage({ type: "SKIP_WAITING" });
          }
        });
      });
    }).catch(() => { /* offline support unavailable; game still plays */ });

    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    });
  });
}

/* ---------------- Init ---------------- */
save();
setSound(state.settings.sound);
show("home");

/* Test hooks, only with ?test=1 — used for automated verification. */
if (new URLSearchParams(location.search).has("test")) {
  window.__mmTest = {
    getState: () => JSON.parse(JSON.stringify(state)),
    getSession: () => session && { mode: session.mode, correct: session.correct, answered: session.answered, score: session.score, question: session.question },
    finish: () => finishSession(),
    startGig: (id) => startSession("gig", GIGS.find((g) => g.id === id)),
    startPractice: () => startSession("practice", null)
  };
}
