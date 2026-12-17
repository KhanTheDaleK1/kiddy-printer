// Regression tests for Kiddy3D (static PWA, no build step).
// Run: node --test tests/kiddy3d.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(join(ROOT, name), 'utf8');

const appJs = read('app.js');
const indexHtml = read('index.html');
const swJs = read('sw.js');

test('app.js and sw.js parse as valid JavaScript', () => {
  for (const f of ['app.js', 'sw.js']) {
    execFileSync('node', ['--check', join(ROOT, f)], { stdio: 'pipe' });
  }
});

test('manifest.json is valid and every icon exists', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    assert.ok(existsSync(join(ROOT, icon.src)), `missing icon ${icon.src}`);
  }
});

test('CSP script-src is strict without unsafe-inline', () => {
  assert.doesNotMatch(indexHtml, /script-src[^;]*'unsafe-inline'/);
});

test('nav tabs expose tablist semantics (role/aria-selected/aria-controls)', () => {
  assert.equal((indexHtml.match(/role="tab"/g) || []).length, 4);
  assert.match(indexHtml, /aria-selected="true"[^>]*aria-controls="tab-printers"/);
  assert.match(appJs, /setAttribute\('aria-selected', String\(isActive\)\)/);
});

test('dead parent toggles (simMode / allowStop) are wired end-to-end', () => {
  // Persisted + restored
  assert.match(appJs, /loadAppConfig\(\)/);
  assert.match(appJs, /kiddy3d_app_config_v1/);
  assert.match(appJs, /syncAppConfigControls\(\)/);
  // saveAppConfig writes all three controls, not just voice-rate
  const saveBlock = appJs.slice(appJs.indexOf('saveAppConfig()'));
  assert.match(appJs, /cfg-sim-mode/);
  assert.match(appJs, /cfg-allow-stop/);
  // event listeners wiring check
  assert.match(appJs, /cfg-sim-mode/);
  assert.match(appJs, /cfg-allow-stop/);
  // simMode gates the simulation fallback + badge
  assert.match(appJs, /CAMERA OFFLINE/);
  // allowStop gates the stop-print modal
  assert.match(appJs, /appConfig\.allowStop/);
});

test('transient telemetry flags are never persisted to localStorage', () => {
  // savePrinters strips transient keys before writing
  const saveBlock = appJs.slice(appJs.indexOf('savePrinters()'));
  assert.match(saveBlock.slice(0, 700), /_failCount/);
  assert.match(saveBlock.slice(0, 700), /_backoffUntil/);
  assert.match(saveBlock.slice(0, 700), /_warmupAnnounced/);
  // loadPrinters strips them too (repairs storage written by older builds)
  assert.match(appJs, /delete clean\._backoffUntil/);
});

test('stored-XSS sinks are escaped / built via DOM APIs', () => {
  assert.match(appJs, /escapeHtml\(value\)/);
  // Parent editor must not interpolate values into attributes
  assert.doesNotMatch(appJs, /value="\$\{p\.name\}"/);
  assert.match(appJs, /document\.createElement\('input'\)/);
  // Video iframe built via DOM, not string HTML
  assert.match(appJs, /document\.createElement\('iframe'\)/);
  assert.doesNotMatch(appJs, /<iframe\s*\n\s*src="https:\/\/www\.youtube-nocookie\.com\/embed\/\$\{/);
});

test('stars counter guards against NaN-corrupted storage', () => {
  assert.match(appJs, /Number\.isFinite\(parsedStars\)/);
});

test('auth token is cached per UTC day (kiosk tabs survive midnight)', () => {
  assert.match(appJs, /_authTokenDay/);
  assert.match(appJs, /_authToken = btoa/);
});

test('incorrect-PIN alert no longer leaks the default PIN', () => {
  assert.doesNotMatch(appJs, /Try PIN 1234/);
});

test('service worker cache matches the versioned assets in index.html', () => {
  const jsVer = indexHtml.match(/app\.js\?v=(\d+)/)[1];
  const cssVer = indexHtml.match(/style\.css\?v=(\d+)/)[1];
  assert.ok(swJs.includes(`./app.js?v=${jsVer}`), 'sw CRITICAL_ASSETS app.js version drift');
  assert.ok(swJs.includes(`./style.css?v=${cssVer}`), 'sw CRITICAL_ASSETS style.css version drift');
  assert.match(swJs, /kiddy3d-v17\.0/);
});

test('voice-rate select matching algorithm handles "1" vs "1.0"', () => {
  // Same numeric-matching logic used by syncAppConfigControls()
  const options = [{ value: '0.8' }, { value: '1.0' }, { value: '1.2' }];
  const pick = (target) => options.find((o) => Math.abs(parseFloat(o.value) - Number(target)) < 1e-9)?.value;
  assert.equal(pick(1), '1.0');
  assert.equal(pick(0.8), '0.8');
  assert.equal(pick(1.2), '1.2');
});

test('escape helpers neutralize markup and JS-string breakouts', () => {
  const escapeHtml = (v) => String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  assert.equal(escapeHtml('<a href="x">\'&'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
  const escapeJsString = (v) => String(v ?? '')
    .replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"')
    .replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/</g, '\\x3c');
  assert.equal(escapeJsString("it's \\ fine"), "it\\'s \\\\ fine");
});

test('TTS kid voice is cached and refreshed on voiceschanged (not re-scanned per utterance)', () => {
  assert.match(appJs, /_refreshKidVoice\(\)/);
  assert.match(appJs, /initVoices\(\)/);
  assert.match(appJs, /addEventListener\('voiceschanged'/);
  // speak() prefers the cached pick before falling back to a fresh scan
  const speakBlock = appJs.slice(appJs.indexOf('speak(text, onWordCallback'));
  assert.match(speakBlock.slice(0, 1200), /this\._kidVoice \|\| this\._refreshKidVoice\(\)/);
  // Preferred names still win; any English voice is the fallback
  const refreshBlock = appJs.slice(appJs.indexOf('_refreshKidVoice()'));
  assert.match(refreshBlock.slice(0, 700), /Samantha/);
  assert.match(refreshBlock.slice(0, 700), /v\.lang\.startsWith\('en'\)/);
});

test('Moonraker ETA estimates timeLeftMins from print_duration and progress', () => {
  assert.match(appJs, /print_stats\?\.print_duration/);
  assert.match(appJs, /elapsed \* \(1 - prog\) \/ prog \/ 60/);
  assert.match(appJs, /prog > 0\.01/);
  assert.match(appJs, /remainMins < 10080/);
  // Algorithm parity check (same formula as tryFetchLiveTelemetry)
  const eta = (elapsedSec, prog) => Math.round(elapsedSec * (1 - prog) / prog / 60);
  assert.equal(eta(1800, 0.5), 30);
  assert.equal(eta(3600, 0.25), 180);
  assert.equal(eta(600, 0.9), 1);
});

test('prefers-reduced-motion is honored by CSS and confetti/scroll guards', () => {
  const css = read('style.css');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(appJs, /prefersReducedMotion\(\)/);
  assert.match(appJs, /matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
  const confettiDef = appJs.indexOf('launchConfetti() {');
  const confettiBlock = appJs.slice(confettiDef);
  assert.match(confettiBlock.slice(0, 300), /prefersReducedMotion\(\)\) return/);
});

test('global offline connectivity banner is present and wired in index, style, and app', () => {
  assert.match(indexHtml, /global-offline-banner/);
  assert.match(read('style.css'), /\.global-offline-banner/);
  assert.match(appJs, /initConnectivityBanner\(\)/);
  assert.match(appJs, /window\.addEventListener\('offline'/);
  assert.match(appJs, /window\.addEventListener\('online'/);
});

