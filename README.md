# Multiply Mayhem

An original, studio-grade times-tables fluency app for ages 11–13. Build a
performer from a premium six-character roster, race rival performers in the
Arena, train in timed Studio Sessions, diagnose weak facts with a
Soundcheck, take on the three-round Festival, or drill untimed in Garage
Practice. Questions mix multiplication, division and missing numbers across
the 2–12 tables and adapt toward facts that are missed or answered slowly.
Three performers (Kade, Lyra, Zola) are included from the start; coins unlock
Dante, Mira and Soren plus stage lighting themes and performer frames in the
Studio. Rank, achievements, daily goal, per-table mastery and a fact
heatmap track progress.

It is a Progressive Web App (PWA): one static website that installs to the
home screen on Android and iOS, plays full screen, and works offline after
the first visit. No accounts, no adverts, no tracking, no external
dependencies — progress is stored only on the device (localStorage), with
export/import backup in **Settings**. Existing v1/v2 progress (coins, stage name, mastery, best scores, history)
migrates automatically; previously owned wardrobe gear is refunded in coins
at its original price and a starting performer is assigned.

## Modes

- **Arena** — 60-second race against three AI rivals with live standings (Rookie level until your first win).
- **Studio Session** — 60-second timed fluency run, score from speed + accuracy.
- **Soundcheck** — 22-question diagnostic, two questions from every table.
- **Festival** — three escalating 30-second rounds.
- **Garage Practice** — untimed, selectable tables or weakest-fact focus.

## Run it locally

Any static file server works. From this folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk (`file://`) shows the game, but
service workers and install prompts require `http://localhost` or HTTPS, so
use a local server for a faithful test.

## Hosting

Plain static files with relative paths, so it works from a domain root **or**
a GitHub Pages project subpath. Live version:
<https://enterthevortex90.github.io/multiply-mayhem/> (repo
`EnterTheVortex90/multiply-mayhem`, Pages from `main` / root).

When releasing an update, bump `CACHE_VERSION` in `sw.js`. Visitors get an
in-app "Update ready — Reload" banner, and page loads are network-first, so
nobody is trapped on an old version.

## Install on a phone

**Android (Chrome):** open the hosted link, tap **Install app** in Settings
(or Chrome menu → **Install app** / **Add to Home screen**).

**iPhone / iPad (Safari):** open the hosted link in Safari, tap **Share**,
choose **Add to Home Screen**, then **Add**. Apple does not allow websites
to show an automatic install prompt, so this manual step is required.
The layout respects iOS safe-area insets, so the header clears the
status bar / Dynamic Island and the bottom nav clears the home indicator
in full-screen standalone mode.

## Honest limits

- **Not in the App Store / Play Store.** It installs from the browser,
  which keeps it free, but there is no store listing or store updates.
- **Progress is per device and browser.** Use **Settings → Export backup**
  to move progress to another phone; import it there.
- **iOS can evict website storage** if the installed app is unused for a
  long time. Installing to the Home Screen and the export backup mitigate it.
- **Arena rivals are AI**, not online multiplayer — no accounts or servers.
- Sound is generated with Web Audio (no audio files) and can be muted;
  haptics use `navigator.vibrate` where supported.
- One player profile per browser.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell |
| `styles.css` | Mature studio design system, portrait-first, reduced-motion aware |
| `app.js` | App screens, modes, adaptive engine, roster, stats, install handling |
| `characters/` | Six optimised performer artworks (720px WebP, ~544KB total), cached offline |
| `manifest.webmanifest` | PWA manifest (relative `start_url`/`scope`, maskable icon) |
| `sw.js` | Service worker: versioned offline cache (`mm-v9`), network-first pages |
| `offline.html` | Fallback page if the very first load has no connection |
| `icons/` | Original generated PNG icons (192, 512, maskable 512, Apple 180, favicons) |
| `proof/`, `proof-v2/`, `proof-v3/` | Verification screenshots (not needed to run the game) |

Everything is original: generated performer artwork in full age-appropriate
stage outfits, programmatically generated icon artwork, system fonts, no
copied branding, names, artwork or layout.

## Audit must-fix bundle (2026-12-19, cache `mm-v6`)

Early-quit rewards scale with completion (placing/achievements only on
genuine completion, daily streak needs 5+ answers that day); weak-fact
drill targets the actual weak facts; Soundcheck checks every table twice;
first run goes straight to a Rookie Arena race; Studio purchases ask for
confirmation; wrong answers hold ~1.6s with the clock paused and the missed
fact re-asked a few questions later; backgrounding auto-pauses fairly;
Arena layout works in landscape/tablet/desktop; service-worker updates
precache with HTTP-cache bypass and only clear this app's own caches.

## Playtest fix bundle (2026-12-19, cache `mm-v7`)

Studio Stage themes/Frames tabs reachable on phones (identity-card grid
overlap fixed); onboarding stage name is an empty field with Nova as the
placeholder/default and name/goal sit above the roster; a ~350ms
tap-through guard stops double-taps falling through modals and screen
changes; Arena rival pace scales to the player's own speed (Rookie
genuinely winnable, Legend challenges fast players) with stars tracking
accuracy at the volume answered; rank-up, daily-goal and unlock
celebrations plus "◉X to next unlock" progress on Home, Studio and
results.

## Validation bundle (2026-12-19, cache `mm-v8`)

Performer on stage in every mode, reacting to correct/wrong/streak with
crowd energy explained; next-unlock always points at the next performer;
idle-finish, wrong-spam and quit-early coin farms closed by volume and
accuracy scaling; all session timing is monotonic so device-clock
changes cannot win races; first-race rivals scale down for slower
players, Pro/Legend account for feedback time, and placing coins no
longer punish stepping up; "facts to level up" mercy framing with
accuracy-dominant mastery (perfect-but-slow is never weak) and rotating
recommendations; honest Soundcheck counter and quit-early headlines;
small-phone (360×640) Arena fits; backup import is normalised,
confirmed and save-verified, with a two-tab merge guard; original
WebAudio guitar-stab/crowd-cheer sound identity with a streak pitch
ladder, plus longer-tail achievements.
