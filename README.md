# Kiddy3D — My 3D Printer Companion

A kid-friendly, installable PWA dashboard that lets early readers (ages 6+)
safely watch and interact with a home 3D-printer fleet on an iPad. It is a
**vanilla-JS static PWA** (no framework, no build step) designed as a kiosk
app: large touch targets, text-to-speech reading support, and friendly safety
language turn printer telemetry into a reading lesson.

**Live site:** <http://kiddy3d.beechem.site/> (GitHub Pages, custom domain in
[`CNAME`](CNAME)) — see [Deployment](#deployment) for the current HTTPS /
DNS blocker on that domain.

## Features

- **Printer fleet dashboard** — five printers (Ender 3, Ender 3 Max Neo,
  Neptune 4 Max, AD5X, Mars 2 Pro resin) with live camera streams (dual-lens
  bed/nozzle cams where available), temperatures, progress, and kid-safe
  controls (pause/resume, home, chamber light, warm-up, cool-down, guarded
  stop).
- **Reading companion** — four illustrated manuals (safety rules, pre-flight
  checklist, loading filament, removing prints) with tap-to-hear-sentences,
  per-word highlighting, and check-off stars.
- **Word bank** — phonics-style cards (nozzle, filament, extruder, resin…)
  with syllable breakdowns and spoken definitions.
- **Videos** — curated kid-safe YouTube tutorials in a modal player.
- **Text-to-speech everywhere** — every panel has a 🔊 button; a bunny/turtle
  speed toggle switches between normal and slow reading pace.
- **Offline PWA** — service worker (`sw.js`, cache `kiddy3d-v17.0` /
  version 17) caches the app shell stale-while-revalidate (`app.js?v=15`,
  `style.css?v=13`) so manuals still work with no network; live streams are
  never cached.
- **Accessibility** — tablist ARIA semantics, keyboard navigation, and
  `prefers-reduced-motion` support (confetti, smooth scrolling, and ambient
  animations are disabled for motion-sensitive users). The preferred TTS
  voice is picked once and cached (`_kidVoice`), refreshed on the
  `voiceschanged` event (Samantha/Victoria/Karen/Natural preferred, any
  English voice as fallback), so early utterances don't race an empty
  `getVoices()` list. Time-left is estimated from Moonraker
  `print_duration` when the proxy has no ETA (see Telemetry below).
- **Security** — strict CSP (no `unsafe-inline`), DOM-based XSS mitigation, and
  programmatically attached event listeners.
- **Parent zone** — PIN-gated settings (default PIN `1234`, or a math
  challenge) to add/remove printers, edit camera/Moonraker URLs, toggle the
  offline simulation, allow/block child stop-prints, and set voice rate.

## How it works

There is **no build step and no backend in this repo** — it is a static site
(`index.html` + `app.js` + `style.css` + `sw.js`) deployed by GitHub Pages.

```
index.html ──► app.js ──► Moonraker (direct, per-printer apiBase)
                    └────► OctoPrint-compatible proxy (https://beechem.dev/octoprint-api/…)
style.css       sw.js ──► Cache Storage (app shell only)
manifest.json   icons/  ──► PWA install assets
```

- **Telemetry:** `app.js` polls each printer's Moonraker
  `/printer/objects/query` endpoint (5 s while printing/heating, 15 s idle,
  paused while the tab is hidden, exponential backoff up to 60 s on failures).
  If Moonraker is unreachable it falls back to the `beechem.dev`
  OctoPrint-proxy (`/printer`, `/job`). The Mars 2 Pro is camera-only (iframe
  WebRTC stream, no temps/controls).
  - **Live endpoints (defaults in `app.js`):**
    - Ender 3 / Max Neo — `https://maxprint.beechem.dev/{Ender3,MaxNeo}`
      (Moonraker) + `webcam_ender3`/`webcam_maxneo` and
      `nozzle_ender3`/`nozzle_maxneo` MJPEG streams
    - Neptune 4 Max — `https://neptune.beechem.dev` (+ `/webcam/`)
    - AD5X — `https://ad5x.beechem.dev` (+ `/webcam/`)
    - Mars 2 Pro — `https://mars.beechem.dev/stream.html?src=mars&mode=webrtc`
      (iframe only)
    - Controls/proxy fallback — `https://beechem.dev/octoprint-api/…`
  - **ETA formula:** while printing, `timeLeftMins` is estimated from
    Moonraker `print_stats.print_duration` as
    `elapsed * (1 − progress) / progress / 60`, guarded to progress > 0.01,
    elapsed > 0, finite, and < 10080 min (7 days); reset to 0 when ready.
- **Controls:** pause/resume/home/cancel/G-code POST to the proxy first
  (daily-rotating Bearer token), then fall back to direct Moonraker calls.
- **Cameras:** MJPEG `<img>` streams (flipped per-printer where needed) or the
  Mars iframe. When a feed errors the UI falls back to an animated simulation
  (unless a parent disabled it) and the badge reads `SIMULATION` /
  `CAMERA OFFLINE` instead of the misleading `LIVE FEED`.
- **Storage keys (localStorage):** `kiddy3d_printers_v9` (durable printer
  config only — transient backoff/warm-up flags are stripped),
  `kiddy3d_app_config_v1` (simMode / allowStop / voiceRate),
  `kiddy3d_stars`, `kiddy3d_step_*` (manual check-offs).

## Running locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1   # or: npx serve .
# open http://127.0.0.1:8765/
```

No dependencies to install. Node ≥ 18 is only needed for the tests.

## Tests

```bash
node --test tests/kiddy3d.test.mjs   # 16 tests, no browser required
node --check app.js && node --check sw.js
python3 -m json.tool manifest.json >/dev/null   # manifest validity
```

The suite guards the service-worker asset versions against `index.html`
(`app.js?v=15`, `style.css?v=13`, SW cache v17), the parent-toggle wiring,
transient-state persistence, XSS escaping, tab ARIA semantics, the
CSP/sandbox shell, TTS `voiceschanged` voice caching, the Moonraker ETA
formula/guards, and `prefers-reduced-motion` handling.

## Security notes

- A restrictive **Content-Security-Policy** meta tag (allows
  `*.beechem.dev` and `beechem.dev` for printer/proxy calls, plus
  `*.beechem.site` allowances kept for the legacy custom domain) and a
  `sandbox`ed camera iframe (`allow-scripts allow-same-origin allow-popups`)
  are shipped in `index.html`. All event listeners are now wired
  programmatically.
- All dynamic HTML is escaped (`escapeHtml`) or built with DOM APIs; in
  particular, parent-entered printer names/URLs can no longer break out of
  attribute context (stored-XSS), and the YouTube modal iframe is created
  programmatically.
- The parent PIN and the daily proxy token (`btoa("Apollo2020" + date)`)
  are **client-visible by design** — this is a read-mostly home dashboard,
  not a security boundary. Treat the PIN gate as a "grown-up speed bump",
  and keep the printer network on a trusted LAN behind the
  `*.beechem.dev` proxy. Change the default PIN before exposing the site.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | App shell: header, Printer/Manual/Word Bank/Videos tabs, modals |
| `app.js` | All application logic (telemetry, TTS, rendering, PWA) |
| `style.css` | Kid-friendly iPad-first styling |
| `sw.js` | Service worker (cache `kiddy3d-v17.0`, version 17) — offline app-shell cache, stale-while-revalidate |
| `manifest.json` | PWA manifest (standalone, landscape) |
| `icons/` | 192/512 PNG + SVG app icons |
| `tests/kiddy3d.test.mjs` | Node regression tests |
| `CNAME` | GitHub Pages custom domain (`kiddy3d.beechem.site`) |

## Deployment

Push to `main`; GitHub Pages rebuilds automatically (see the
`pages-build-deployment` workflow). The printer/camera endpoints live on
`*.beechem.dev` (Cloudflare-proxied Moonraker), **not** `beechem.site` —
that domain migration is already reflected in `app.js`. If you rename the
site's own domain, update `CNAME`, the DNS record for the new host pointing
at GitHub Pages, and the CSP `frame-src`/`connect-src` allowances.

### HTTPS enforcement — current blocker (verified 2026-12-16)

GitHub Pages reports `https_enforced:false` for this repo and
`gh api repos/KhanTheDaleK1/kiddy-printer/pages` returns `html_url:
http://kiddy3d.beechem.site/`. Enabling HTTPS was attempted
(`PUT /pages {"https_enforced":true}`) and GitHub rejected it with
**404 "The certificate does not exist yet"** — GitHub has no certificate for
the custom domain because DNS for `kiddy3d.beechem.site` does not point to
GitHub Pages:

- `kiddy3d.beechem.site` A records are `104.219.250.37` / `203.161.32.252`
  (Namecheap web-hosting; `beechem.site` NS is `lander.parity.domains`, a
  parking provider), **not** the GitHub Pages IPs
  (`185.199.108.153`–`185.199.111.153`).
- Over HTTP the domain currently serves a parked-domain page, not this app;
  the HTTPS handshake fails (no peer certificate). The site itself is
  healthy — `https://khanthedalek1.github.io/kiddy-printer/` redirects to
  the custom domain and the Pages build is `built`.
- `kiddy3d.beechem.dev` is NXDOMAIN, so it cannot be used as the live
  domain until a record is created.

**To fix (outside this repo):** point `kiddy3d.beechem.site` A records at
the four GitHub Pages IPs above (or add a `CNAME` record to
`khanthedalek1.github.io`), wait for Pages DNS verification + certificate
issuance, then set "Enforce HTTPS" in repo Settings → Pages (or re-run the
API call). Do not remove `CNAME` before DNS is corrected — that would drop
the custom domain entirely.

## Known limitations

- `https_enforced` is currently `false` because DNS for
  `kiddy3d.beechem.site` points at Namecheap parking, not GitHub Pages — see
  [HTTPS enforcement](#https-enforcement--current-blocker-verified-2026-12-16).
- TTS word highlighting uses `onboundary` events, which are best-effort
  across browsers.
- The Mars 2 Pro exposes no telemetry API to this dashboard (camera only).
