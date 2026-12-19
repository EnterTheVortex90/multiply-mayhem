# Multiply Mayhem

An original rock-band times-tables game for kids who love maths. Customise a
rock-star avatar, play five 60-second gigs (Garage Warm-Up to Encore Mix) or
rehearse in the untimed Practice Room, earn coins, buy outfits, guitars and
accessories, and watch per-table mastery grow. Questions mix multiplication,
missing numbers and division, and facts that are missed or answered slowly
come back more often.

It is a Progressive Web App (PWA): one static website that installs to the
home screen on Android and iOS, plays full screen, and works offline after
the first visit. No accounts, no adverts, no tracking, no external
dependencies — progress is stored only on the device (localStorage), with
export/import backup in the app's **More** tab.

## Run it locally

Any static file server works. From this folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk (`file://`) shows the game, but
service workers and install prompts require `http://localhost` or HTTPS, so
use a local server for a faithful test.

## Host it free (needs the owner's approval first)

The game is plain static files with relative paths, so it works from a
domain root **or** a project subpath. Free options:

- **GitHub Pages** (recommended): create a repository, push these files,
  then in the repo go to **Settings → Pages → Deploy from a branch** and
  pick the branch/root. The game appears at
  `https://<username>.github.io/<repo>/`. HTTPS is included, which PWAs
  require.
- **Netlify / Cloudflare Pages / Vercel** free tiers: drag-and-drop or
  connect the folder; all serve HTTPS.

When releasing an update, bump `CACHE_VERSION` in `sw.js` (e.g. `mm-v2`).
Visitors get an in-app "new version ready — Reload" banner, and page loads
are network-first, so nobody is trapped on an old version.

## Install on a phone

**Android (Chrome):** open the hosted link, tap **Install Multiply Mayhem**
in the game (or Chrome menu → **Install app** / **Add to Home screen**).
It installs like a normal app and works offline.

**iPhone / iPad (Safari):** open the hosted link in Safari, tap **Share**,
choose **Add to Home Screen**, then **Add**. Open it from the new icon for
full-screen, offline play. (Apple does not allow websites to show an
automatic install prompt, so this manual step is required.)

## Honest limits

- **Not in the App Store / Play Store.** It installs from the browser
  instead. That keeps it free, but there is no store listing, ratings, or
  automatic store updates.
- **Progress is per device and browser.** Coins, wardrobe, stars and
  mastery live in that browser's localStorage. Use **More → Export backup**
  to move progress to another phone; import it there.
- **iOS can evict website storage** if the installed app is unused for a
  long time or the device is very low on storage. Installing to the Home
  Screen and playing regularly makes this unlikely; the export backup is
  the safety net.
- **Sound** uses Web Audio beeps generated in code (no audio files) and can
  be muted with the speaker button or in **More**.
- One player profile per browser. Siblings sharing a device would share
  the avatar and progress unless they use separate browsers/devices or swap
  backup files.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell |
| `styles.css` | All styling (portrait-first, responsive, reduced-motion aware) |
| `app.js` | Game logic, avatar SVG, shop, adaptive questions, sounds, install handling |
| `manifest.webmanifest` | PWA manifest (relative `start_url`/`scope`, maskable icon) |
| `sw.js` | Service worker: versioned offline cache, network-first pages |
| `offline.html` | Fallback page if the very first load has no connection |
| `icons/` | Original generated PNG icons (192, 512, maskable 512, Apple 180, favicons) |
| `proof/` | Verification screenshots (not needed to run the game) |

Everything is original: code-drawn SVG avatar, programmatically generated
icon artwork, system fonts, no copied branding, names or assets.
