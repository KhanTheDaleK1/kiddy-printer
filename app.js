/**
 * Kiddy3D - Kid's 3D Printer Dashboard & Reading Companion
 * Built for 6-Year-Old Early Readers & Young Makers on iPad
 * Connected to Live Telemetry & Hardware Control via Moonraker / Cloudflare Proxy
 */

class Kiddy3DApp {
  constructor() {
    this.appConfig = this.loadAppConfig();
    this.speechRate = this.appConfig.voiceRate;
    this.audioCtx = null;
    this.isSpeaking = false;
    this.activeUtterance = null;
    this.activeManualIndex = 0;
    this.parentPin = "1234";
    this.activeCameraLens = 'main';

    // Live Evan Beechem Printer Fleet
    this.defaultPrinters = [
      {
        id: "ender3",
        typeKey: "octo",
        name: "Ender 3",
        color: "#EF4444",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%23EF4444'/><rect x='16' y='18' width='68' height='64' rx='8' fill='%23450A0A'/><rect x='24' y='64' width='52' height='8' fill='%23F87171'/><rect x='44' y='32' width='12' height='16' fill='%23FCA5A5'/><polygon points='46,48 54,48 50,56' fill='%23FBBF24'/><circle cx='80' cy='24' r='8' fill='%23FCA5A5'/></svg>",
        status: "ready",
        jobName: "Ready for Print",
        progress: 0,
        nozzleTemp: 29,
        targetNozzle: 0,
        bedTemp: 27,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "https://maxprint.beechem.dev/webcam_ender3/?action=stream",
        nozzleStreamUrl: "https://maxprint.beechem.dev/nozzle_ender3/?action=stream",
        apiBase: "https://maxprint.beechem.dev/Ender3",
        hasDualCam: true,
        hasLight: false,
        flipped: false,
        lightOn: false
      },
      {
        id: "maxneo",
        typeKey: "max",
        name: "Ender 3 Max Neo",
        color: "#F97316",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%23F97316'/><rect x='14' y='14' width='72' height='72' rx='10' fill='%23431407'/><rect x='20' y='68' width='60' height='8' fill='%23FB923C'/><rect x='42' y='28' width='16' height='20' fill='%23FDBA74'/><polygon points='46,48 54,48 50,58' fill='%23EF4444'/><circle cx='82' cy='20' r='10' fill='%23FDBA74'/></svg>",
        status: "ready",
        jobName: "Ready for Print",
        progress: 0,
        nozzleTemp: 29,
        targetNozzle: 0,
        bedTemp: 28,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "https://maxprint.beechem.dev/webcam_maxneo/?action=stream",
        nozzleStreamUrl: "https://maxprint.beechem.dev/nozzle_maxneo/?action=stream",
        apiBase: "https://maxprint.beechem.dev/MaxNeo",
        hasDualCam: true,
        hasLight: false,
        flipped: false,
        nozzleFlipped: true,
        lightOn: false
      },
      {
        id: "neptune",
        typeKey: "neptune",
        name: "Neptune 4 Max",
        color: "#EAB308",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%23EAB308'/><rect x='12' y='16' width='76' height='68' rx='8' fill='%23422006'/><rect x='18' y='68' width='64' height='10' fill='%23FACC15'/><path d='M 30 78 Q 50 68 70 78' stroke='%23FEF08A' stroke-width='4' fill='none'/><rect x='44' y='30' width='12' height='18' fill='%23FEF9C3'/></svg>",
        status: "ready",
        jobName: "Ready for Print",
        progress: 0,
        nozzleTemp: 26,
        targetNozzle: 0,
        bedTemp: 22,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "https://neptune.beechem.dev/webcam/?action=stream",
        apiBase: "https://neptune.beechem.dev",
        hasDualCam: false,
        hasLight: true,
        lightMode: "neptune",
        flipped: true,
        lightOn: false
      },
      {
        id: "ad5x",
        typeKey: "ad5x",
        name: "AD5X",
        color: "#10B981",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%2310B981'/><rect x='18' y='18' width='64' height='64' rx='12' fill='%23064E3B'/><rect x='28' y='28' width='44' height='44' rx='8' fill='%23047857'/><circle cx='50' cy='50' r='14' fill='%2334D399'/><polygon points='46,42 58,50 46,58' fill='%23064E3B'/></svg>",
        status: "ready",
        jobName: "Ready for Print",
        progress: 0,
        nozzleTemp: 24,
        targetNozzle: 0,
        bedTemp: 22,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "https://ad5x.beechem.dev/webcam/?action=stream",
        apiBase: "https://ad5x.beechem.dev",
        hasDualCam: false,
        hasLight: true,
        lightMode: "ad5x",
        flipped: false,
        lightOn: true
      },
      {
        id: "mars",
        typeKey: "mars",
        name: "Mars 2 Pro",
        color: "#0284C7",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%230284C7'/><rect x='22' y='52' width='56' height='34' rx='6' fill='%230C4A6E'/><path d='M 24 52 Q 50 14 76 52 Z' fill='%2338BDF8' opacity='0.85'/><circle cx='50' cy='42' r='8' fill='%237DD3FC'/></svg>",
        status: "ready",
        jobName: "Resin Vat Ready",
        progress: 0,
        nozzleTemp: 24,
        targetNozzle: 0,
        bedTemp: 24,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "https://mars.beechem.dev/stream.html?src=mars&mode=webrtc",
        apiBase: "https://mars.beechem.dev",
        streamType: "iframe",
        isResin: true,
        hasDualCam: false,
        flipped: false,
        lightOn: false
      }
    ];

    this.printers = this.loadPrinters();
    this.activePrinterId = this.printers[0].id;

    // Reading Manuals Curriculum
    this.manuals = [
      {
        title: "The Golden Safety Rules",
        desc: "Read these rules to keep your fingers safe and have fun!",
        steps: [
          {
            title: "Rule 1: Never Touch the Hot Nozzle",
            text: "The nozzle tip gets as hot as a baking oven! Only grown-ups may touch near the nozzle.",
            safety: "hot"
          },
          {
            title: "Rule 2: Keep Hands Clear of Belts",
            text: "When the printer moves, motors pull the belts fast. Watch with your eyes, not your hands!",
            safety: "move"
          },
          {
            title: "Rule 3: Wait for the Bed to Cool",
            text: "Wait until the bed temperature is cool blue before taking your fresh toy off the plate.",
            safety: "cool"
          },
          {
            title: "Rule 4: Resin is for Grown-ups Only",
            text: "The Mars 2 Pro uses magic liquid resin. Dad wears safety gloves to touch the resin!",
            safety: "resin"
          },
          {
            title: "Rule 5: Wash Hands After Making",
            text: "Always wash your hands with soap after playing with 3D prints, tools, and build plates.",
            safety: "clean"
          }
        ]
      },
      {
        title: "Pre-Flight Checklist",
        desc: "Check these 4 items before you start any print!",
        steps: [
          {
            title: "Step 1: Check the Print Bed",
            text: "Look closely at the flat bed. Is it clean, smooth, and empty of old plastic?",
            safety: "check"
          },
          {
            title: "Step 2: Check the Plastic Spool",
            text: "Look at the wheel of filament. Is there plenty of colorful string left for your toy?",
            safety: "check"
          },
          {
            title: "Step 3: Pick Your File",
            text: "Choose the toy file on the screen and tap Start Print with Dad.",
            safety: "check"
          },
          {
            title: "Step 4: Watch the First Layer",
            text: "Always stand by and watch the very first layer. If it sticks flat, you are ready to fly!",
            safety: "check"
          }
        ]
      },
      {
        title: "Loading the Filament",
        desc: "How plastic string goes into the printer machine.",
        steps: [
          {
            title: "Step 1: Preheat the Hotend",
            text: "Turn on the nozzle heater so the metal tip gets warm enough to melt plastic smoothly.",
            safety: "hot"
          },
          {
            title: "Step 2: Snip the Tip Like a Pencil",
            text: "Cut the end of the filament plastic at a sharp angle so it slides into the hole easily.",
            safety: "tool"
          },
          {
            title: "Step 3: Push into Extruder Gears",
            text: "Squeeze the little arm lever and gently push the filament line down toward the hotend.",
            safety: "move"
          },
          {
            title: "Step 4: Watch the Plastic Noodle",
            text: "Cheer when you see a squiggly noodle of melted color curl out of the bottom tip!",
            safety: "fun"
          }
        ]
      },
      {
        title: "Removing Finished Prints",
        desc: "How to safely celebrate and unbox your 3D toy!",
        steps: [
          {
            title: "Step 1: Wait for the Chime",
            text: "Wait until the printer says 100 percent and the bed cools down to room temperature.",
            safety: "cool"
          },
          {
            title: "Step 2: Lift the Magnetic Plate",
            text: "Carefully pick up the spring steel sheet from the front corners.",
            safety: "gentle"
          },
          {
            title: "Step 3: Gently Flex the Plate",
            text: "Give the flexible sheet a small bend and listen for the satisfying pop sound!",
            safety: "pop"
          },
          {
            title: "Step 4: Show Off Your Creation",
            text: "Hold up your brand new toy, admire every tiny layer line, and give Dad a high five!",
            safety: "celebrate"
          }
        ]
      }
    ];

    // Word Bank
    this.words = [
      {
        word: "NOZZLE",
        syllables: "NOZ - ZLE",
        definition: "The tiny metal tip that gets very hot and squirts out melted plastic.",
        emoji: "🔥"
      },
      {
        word: "FILAMENT",
        syllables: "FIL - A - MENT",
        definition: "The colorful plastic string rolled around a wheel that builds your toy.",
        emoji: "🧵"
      },
      {
        word: "BED",
        syllables: "BED",
        definition: "The flat metal plate where the printer draws and stacks the plastic.",
        emoji: "🛏️"
      },
      {
        word: "EXTRUDER",
        syllables: "EX - TRU - DER",
        definition: "The motor with little gears that pushes the plastic string forward.",
        emoji: "⚙️"
      },
      {
        word: "RESIN",
        syllables: "RES - IN",
        definition: "Special liquid honey used in the Mars printer that turns solid under blue UV light!",
        emoji: "🧪"
      },
      {
        word: "LAYER",
        syllables: "LAY - ER",
        definition: "One thin slice of plastic. Thousands of layers stack together to make a toy!",
        emoji: "🥞"
      },
      {
        word: "LEVELING",
        syllables: "LEV - EL - ING",
        definition: "Making sure the bed is perfectly straight and even like a table.",
        emoji: "📏"
      },
      {
        word: "SPOOL",
        syllables: "SPOOL",
        definition: "The big round wheel that holds all your rolled-up plastic string.",
        emoji: "🎡"
      }
    ];

    // Videos
    this.videos = [
      {
        title: "How Does a 3D Printer Work?",
        desc: "Watch how plastic noodles stack up to build awesome toys!",
        youtubeId: "Vx0Z6LplaMU",
        emoji: "🤖"
      },
      {
        title: "3D Printers Explained for Kids!",
        desc: "Join Nat Geo Kids to see how 3D printers turn ideas into real toys!",
        youtubeId: "HlvK6DLwCz4",
        emoji: "🛡️"
      },
      {
        title: "The Magic First Layer & Extruder",
        desc: "See up close how gears push plastic filament and squish the first layer!",
        youtubeId: "iDiosCK4IFg",
        emoji: "👀"
      },
      {
        title: "How 3D Printing Layers Stack Up",
        desc: "Learn how 3D printers stack layers just like delicious pancakes!",
        youtubeId: "Jfoc_-DJMm4",
        emoji: "🥞"
      }
    ];

    const parsedStars = parseInt(localStorage.getItem("kiddy3d_stars") || "0", 10);
    this.stars = Number.isFinite(parsedStars) && parsedStars >= 0 ? parsedStars : 0;
    this.init();
  }

  loadAppConfig() {
    const defaults = { simMode: true, allowStop: true, voiceRate: 1.0 };
    try {
      const saved = JSON.parse(localStorage.getItem("kiddy3d_app_config_v1") || "null");
      if (saved && typeof saved === "object") {
        const rate = parseFloat(saved.voiceRate);
        return {
          simMode: saved.simMode !== false,
          allowStop: saved.allowStop !== false,
          voiceRate: [0.8, 1.0, 1.2].includes(rate) ? rate : 1.0,
        };
      }
    } catch (_) {}
    return { ...defaults };
  }

  saveAppConfigData() {
    try {
      localStorage.setItem("kiddy3d_app_config_v1", JSON.stringify(this.appConfig));
    } catch (_) {}
  }

  escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  escapeJsString(value) {
    return String(value ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r")
      .replace(/</g, "\\x3c");
  }

  getAuthToken() {
    // Cache per calendar day so a long-lived kiosk tab does not keep
    // sending yesterday's (expired) Bearer token after midnight UTC.
    const today = new Date().toISOString().split('T')[0];
    if (this._authTokenDay !== today) {
      this._authTokenDay = today;
      this._authToken = btoa("Apollo2020" + today);
    }
    return this._authToken;
  }

  init() {
    this.renderStars();
    this.renderPrinterTabs();
    this.updateActivePrinterUI();
    this.renderManual(this.activeManualIndex);
    this.renderWordBank();
    this.renderVideos();
    this.syncAppConfigControls();
    this.initVoices();
    this.initPWA();
    this.initEventListeners();
    this.initAccessibility();
    this.tryFetchLiveTelemetry();
    this.startLiveTelemetryLoop();
  }

  syncAppConfigControls() {
    const sim = document.getElementById('cfg-sim-mode');
    const stop = document.getElementById('cfg-allow-stop');
    const rate = document.getElementById('cfg-voice-rate');
    if (sim) sim.checked = this.appConfig.simMode;
    if (stop) stop.checked = this.appConfig.allowStop;
    if (rate) {
      // Option values are "0.8" / "1.0" / "1.2"; String(1.0) === "1" would
      // select nothing, so match numerically instead.
      const target = Number(this.appConfig.voiceRate);
      const match = [...rate.options].find(o => Math.abs(parseFloat(o.value) - target) < 1e-9);
      if (match) rate.value = match.value;
    }
  }

  // ==================== EVENT LISTENERS & INTERACTION ====================
  initEventListeners() {
    // Brand logo chime
    const brandLogo = document.getElementById('brand-logo-btn');
    if (brandLogo) {
      brandLogo.addEventListener('click', () => this.playChime());
    }

    // Header speak buttons
    const speakBrandTitle = document.getElementById('speak-brand-title-btn');
    if (speakBrandTitle) {
      speakBrandTitle.addEventListener('click', () => this.speak('Welcome to Kiddy 3D! Let us make something awesome!'));
    }

    // Stars counter celebration
    const starsCounter = document.getElementById('stars-counter-btn');
    if (starsCounter) {
      starsCounter.addEventListener('click', () => this.celebrateStars());
    }

    // Speed toggle
    const speedBtn = document.getElementById('speed-toggle-btn');
    if (speedBtn) {
      speedBtn.addEventListener('click', () => this.toggleSpeed());
    }

    // Parent mode open
    const parentLockBtn = document.getElementById('parent-lock-btn');
    if (parentLockBtn) {
      parentLockBtn.addEventListener('click', () => this.openParentModal());
    }

    // Nav tabs
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        if (tab) this.switchTab(tab);
      });
    });

    // Printer strip speak button
    const speakPrintersIntro = document.getElementById('speak-printers-intro-btn');
    if (speakPrintersIntro) {
      speakPrintersIntro.addEventListener('click', () => this.speak('Choose which printer you want to see!'));
    }

    // Camera actions
    const camLensBtn = document.getElementById('cam-lens-toggle-btn');
    if (camLensBtn) {
      camLensBtn.addEventListener('click', () => this.toggleCameraLens());
    }

    const camRefreshBtn = document.getElementById('cam-refresh-btn');
    if (camRefreshBtn) {
      camRefreshBtn.addEventListener('click', () => this.refreshCamera());
    }

    const camFullscreenBtn = document.getElementById('cam-fullscreen-btn');
    if (camFullscreenBtn) {
      camFullscreenBtn.addEventListener('click', () => this.toggleCameraFullscreen());
    }

    const speakCamIntro = document.getElementById('speak-camera-intro-btn');
    if (speakCamIntro) {
      speakCamIntro.addEventListener('click', () => this.speak('This is the live camera looking inside your 3D printer!'));
    }

    const liveImg = document.getElementById('live-camera-img');
    if (liveImg) {
      liveImg.addEventListener('error', () => this.onCameraError());
    }

    // Kid time chip speak
    const kidTimeChip = document.getElementById('kid-time-chip');
    if (kidTimeChip) {
      kidTimeChip.addEventListener('click', () => this.speakKidTime());
    }

    // Read printer status button
    const readPrinterStatusBtn = document.getElementById('read-printer-status-btn');
    if (readPrinterStatusBtn) {
      readPrinterStatusBtn.addEventListener('click', () => this.readPrinterStatus());
    }

    // Temperature section intros and readouts
    const speakTempsIntro = document.getElementById('speak-temps-intro-btn');
    if (speakTempsIntro) {
      speakTempsIntro.addEventListener('click', () => this.speak('Look at the temperatures! Red means hot, do not touch! Blue means safe to touch!'));
    }

    const speakNozzleStatusBtn = document.getElementById('speak-nozzle-status-btn');
    if (speakNozzleStatusBtn) {
      speakNozzleStatusBtn.addEventListener('click', () => this.speakNozzleStatus());
    }

    const speakBedStatusBtn = document.getElementById('speak-bed-status-btn');
    if (speakBedStatusBtn) {
      speakBedStatusBtn.addEventListener('click', () => this.speakBedStatus());
    }

    // Controls section buttons
    const speakControlsIntro = document.getElementById('speak-controls-intro-btn');
    if (speakControlsIntro) {
      speakControlsIntro.addEventListener('click', () => this.speak('Here are your printer buttons. You can pause, turn on the light, or cool it down!'));
    }

    const btnPause = document.getElementById('btn-pause-resume');
    if (btnPause) {
      btnPause.addEventListener('click', () => this.togglePause());
    }

    const btnHome = document.getElementById('btn-home-printer');
    if (btnHome) {
      btnHome.addEventListener('click', () => this.actionHomePrinter());
    }

    const btnLight = document.getElementById('btn-toggle-light');
    if (btnLight) {
      btnLight.addEventListener('click', () => this.toggleChamberLight());
    }

    const btnWarm = document.getElementById('btn-action-preheat');
    if (btnWarm) {
      btnWarm.addEventListener('click', () => this.actionPreheat());
    }

    const btnCool = document.getElementById('btn-action-cooldown');
    if (btnCool) {
      btnCool.addEventListener('click', () => this.actionCoolDown());
    }

    const btnRequestStop = document.getElementById('btn-request-stop-print');
    if (btnRequestStop) {
      btnRequestStop.addEventListener('click', () => this.requestStopPrint());
    }

    // Manual tab
    const speakCurrentManualBtn = document.getElementById('speak-current-manual-btn');
    if (speakCurrentManualBtn) {
      speakCurrentManualBtn.addEventListener('click', () => this.speakCurrentManual());
    }

    document.querySelectorAll('.manual-picker-strip .manual-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.manualIdx, 10);
        if (!isNaN(idx)) this.loadManual(idx);
      });
    });

    // Word bank tab
    const speakWordBankIntro = document.getElementById('speak-wordbank-intro-btn');
    if (speakWordBankIntro) {
      speakWordBankIntro.addEventListener('click', () => this.speak('Welcome to the 3D printer word bank! Tap any word card to learn how to say it and read it!'));
    }

    // Videos tab
    const speakVideosIntro = document.getElementById('speak-videos-intro-btn');
    if (speakVideosIntro) {
      speakVideosIntro.addEventListener('click', () => this.speak('Here are awesome videos about 3D printing! Tap one to watch!'));
    }

    // Stop modal buttons
    const btnCloseStopModal = document.getElementById('btn-close-stop-modal');
    if (btnCloseStopModal) {
      btnCloseStopModal.addEventListener('click', () => this.closeStopModal());
    }

    const btnConfirmStopPrint = document.getElementById('btn-confirm-stop-print');
    if (btnConfirmStopPrint) {
      btnConfirmStopPrint.addEventListener('click', () => this.confirmStopPrint());
    }

    // Parent modal buttons
    const btnCloseParentModal = document.getElementById('btn-close-parent-modal');
    if (btnCloseParentModal) {
      btnCloseParentModal.addEventListener('click', () => this.closeParentModal());
    }

    const btnVerifyParentPin = document.getElementById('btn-verify-parent-pin');
    if (btnVerifyParentPin) {
      btnVerifyParentPin.addEventListener('click', () => this.verifyParentPin());
    }

    const parentPinInput = document.getElementById('parent-pin-input');
    if (parentPinInput) {
      parentPinInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.verifyParentPin();
      });
    }

    const tabBtnPrinters = document.getElementById('settings-tab-btn-printers');
    if (tabBtnPrinters) {
      tabBtnPrinters.addEventListener('click', () => this.switchSettingsTab('printers'));
    }

    const tabBtnApp = document.getElementById('settings-tab-btn-app');
    if (tabBtnApp) {
      tabBtnApp.addEventListener('click', () => this.switchSettingsTab('app'));
    }

    const btnAddNewPrinter = document.getElementById('btn-add-new-printer');
    if (btnAddNewPrinter) {
      btnAddNewPrinter.addEventListener('click', () => this.addNewPrinterPrompt());
    }

    const btnResetDefaultPrinters = document.getElementById('btn-reset-default-printers');
    if (btnResetDefaultPrinters) {
      btnResetDefaultPrinters.addEventListener('click', () => this.resetDefaultPrinters());
    }

    // Config form inputs
    const cfgSim = document.getElementById('cfg-sim-mode');
    if (cfgSim) {
      cfgSim.addEventListener('change', () => this.saveAppConfig());
    }

    const cfgStop = document.getElementById('cfg-allow-stop');
    if (cfgStop) {
      cfgStop.addEventListener('change', () => this.saveAppConfig());
    }

    const cfgRate = document.getElementById('cfg-voice-rate');
    if (cfgRate) {
      cfgRate.addEventListener('change', () => this.saveAppConfig());
    }

    // Video modal close
    const btnCloseVideoModal = document.getElementById('btn-close-video-modal');
    if (btnCloseVideoModal) {
      btnCloseVideoModal.addEventListener('click', () => this.closeVideoModal());
    }
  }

  // ==================== ACCESSIBILITY & KEYBOARD NAVIGATION ====================
  initAccessibility() {
    // Add ARIA attributes and keyboard listeners for interactive elements
    document.addEventListener('keydown', (e) => {
      // Escape closes modals
      if (e.key === 'Escape') {
        this.closeParentModal();
        this.closeStopModal();
        this.closeVideoModal();
      }
      // Arrow keys for switching tabs when focus is on nav tabs
      if (e.target.classList.contains('nav-tab')) {
        const tabs = Array.from(document.querySelectorAll('.nav-tab'));
        const idx = tabs.indexOf(e.target);
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const nextTab = tabs[(idx + 1) % tabs.length];
          nextTab.focus();
          nextTab.click();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prevTab = tabs[(idx - 1 + tabs.length) % tabs.length];
          prevTab.focus();
          prevTab.click();
        }
      }
    });

    // Make printer cards, word cards, manual cards, and action buttons fully accessible with ARIA attributes and keyboard support
    setTimeout(() => {
      document.querySelectorAll('.printer-tab-card, .word-card, .manual-step-card, .video-card, .kid-action-btn, .tts-pill-btn, .speak-inline-btn').forEach(el => {
        if (!el.hasAttribute('tabindex')) {
          el.setAttribute('tabindex', '0');
        }
        if (!el.hasAttribute('role') && !['INPUT', 'SELECT', 'BUTTON'].includes(el.tagName)) {
          el.setAttribute('role', 'button');
        }
        
        // Ensure aria-label exists if text content is missing or emoji-only
        if (!el.hasAttribute('aria-label') && el.textContent.trim().length === 0) {
          el.setAttribute('aria-label', 'Interactive action button');
        }

        // Prevent multiple keydown listeners
        if (!el._hasA11yListener) {
          el._hasA11yListener = true;
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              el.click();
            }
          });
        }
      });
    }, 500);
  }

  // ==================== AUDIO SYNTHESIS & TTS ====================
  initAudio() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.2, gainLevel = 0.15) {
    try {
      this.initAudio();
      if (!this.audioCtx) return;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(gainLevel, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error", e);
    }
  }

  playChime() {
    this.playTone(523.25, 'triangle', 0.2, 0.2); // C5
    setTimeout(() => this.playTone(659.25, 'triangle', 0.25, 0.2), 120); // E5
  }

  playClick() {
    this.playTone(800, 'sine', 0.08, 0.1);
  }

  playSuccess() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'triangle', 0.3, 0.25), idx * 110);
    });
  }

  playAlert() {
    this.playTone(400, 'sawtooth', 0.18, 0.15);
    setTimeout(() => this.playTone(300, 'sawtooth', 0.25, 0.15), 180);
  }

  // Resolve the preferred kid-friendly voice. Many browsers (Chrome, Safari)
  // return an empty voice list on first load and only populate it later via
  // the `voiceschanged` event, so cache the pick and refresh it whenever the
  // list changes instead of re-scanning on every utterance.
  _refreshKidVoice() {
    try {
      const voices = window.speechSynthesis.getVoices();
      this._kidVoice = voices.find(v => v.lang && v.lang.startsWith('en') && (v.name.includes('Samantha') || v.name.includes('Victoria') || v.name.includes('Karen') || v.name.includes('Natural')))
        || voices.find(v => v.lang && v.lang.startsWith('en')) || null;
    } catch (_) {
      this._kidVoice = null;
    }
    return this._kidVoice;
  }

  prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  speak(text, onWordCallback, onEndCallback) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    this.isSpeaking = true;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.speechRate;
    utterance.pitch = 1.15;

    const kidVoice = this._kidVoice || this._refreshKidVoice();
    if (kidVoice) {
      utterance.voice = kidVoice;
    }

    if (onWordCallback) {
      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          onWordCallback(event.charIndex, event.charLength);
        }
      };
    }

    utterance.onend = () => {
      this.isSpeaking = false;
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (onEndCallback) onEndCallback();
    };

    this.activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  toggleSpeed() {
    this.playClick();
    const icon = document.getElementById('speed-icon');
    const label = document.getElementById('speed-label');
    if (this.speechRate >= 1.0) {
      this.speechRate = 0.75;
      this.appConfig.voiceRate = this.speechRate;
      this.saveAppConfigData();
      if (icon) icon.textContent = '🐢';
      if (label) label.textContent = 'Slow';
      this.speak("Slow reading mode. Words are spoken nice and slow.");
    } else {
      this.speechRate = 1.0;
      this.appConfig.voiceRate = this.speechRate;
      this.saveAppConfigData();
      if (icon) icon.textContent = '🐰';
      if (label) label.textContent = 'Normal';
      this.speak("Normal reading speed!");
    }
  }

  // ==================== TABS & PRINTER NAVIGATION ====================
  switchTab(tabName) {
    this.playClick();
    document.querySelectorAll('.nav-tab').forEach(b => {
      const isActive = b.dataset.tab === tabName;
      b.classList.toggle('active', isActive);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(isActive));
      b.setAttribute('aria-controls', `tab-${b.dataset.tab}`);
      b.tabIndex = isActive ? 0 : -1;
    });
    document.querySelectorAll('.tab-pane').forEach(p => {
      const isActive = p.id === `tab-${tabName}`;
      p.classList.toggle('active', isActive);
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-hidden', String(!isActive));
    });
    window.scrollTo({ top: 0, behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  loadPrinters() {
    try {
      const saved = localStorage.getItem("kiddy3d_printers_v9");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Strip transient telemetry state persisted by earlier telemetry
          // polls (backoff/warmup bookkeeping must never survive a reload).
          return parsed.map(p => {
            const clean = { ...p };
            delete clean._failCount;
            delete clean._backoffUntil;
            delete clean._warmupAnnounced;
            return clean;
          });
        }
      }
    } catch (e) {
      console.warn(e);
    }
    return JSON.parse(JSON.stringify(this.defaultPrinters));
  }

  savePrinters() {
    // Persist only durable config; live/derived fields are re-fetched each
    // poll, and transient flags (_failCount/_backoffUntil/_warmupAnnounced)
    // must not poison storage across reloads.
    const durable = this.printers.map(p => {
      const { _failCount, _backoffUntil, _warmupAnnounced, ...rest } = p;
      return rest;
    });
    try {
      localStorage.setItem("kiddy3d_printers_v9", JSON.stringify(durable));
    } catch (_) {}
  }

  getActivePrinter() {
    return this.printers.find(p => p.id === this.activePrinterId) || this.printers[0];
  }

  renderPrinterTabs() {
    const container = document.getElementById('printer-tabs-container');
    if (!container) return;
    container.innerHTML = '';

    this.printers.forEach(printer => {
      const card = document.createElement('div');
      const isActive = printer.id === this.activePrinterId;
      card.className = `printer-tab-card ${isActive ? 'active' : ''}`;
      if (printer.color) {
        card.style.borderColor = printer.color;
        if (isActive) {
          card.style.boxShadow = `0 8px 18px ${printer.color}40`;
        }
      }
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `Select ${printer.name}`);
      card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') this.selectPrinter(printer.id); };
      card.onclick = () => this.selectPrinter(printer.id);

      const statusClass = `status-${printer.status}`;
      const statusLabel = printer.isResin ? 'CAMERA VIEW' : printer.status.toUpperCase();

      card.innerHTML = `
        <img src="${this.escapeHtml(printer.avatar || '')}" alt="${this.escapeHtml(printer.name || '')}" class="printer-tab-photo">
        <div class="printer-tab-info">
          <span class="printer-tab-title">${this.escapeHtml(printer.name || '')}</span>
          <span class="printer-tab-status ${statusClass}">
            <span class="status-dot"></span>
            ${this.escapeHtml(statusLabel)} ${!printer.isResin && printer.status === 'printing' ? `(${printer.progress}%)` : ''}
          </span>
        </div>
      `;
      container.appendChild(card);
    });
  }

  selectPrinter(id) {
    this.playChime();
    this.activePrinterId = id;
    this.activeCameraLens = 'main';
    this.renderPrinterTabs();
    this.updateActivePrinterUI();
    const p = this.getActivePrinter();
    this.speak(`Switched to ${p.name}!`);
    this.tryFetchLiveTelemetry();
  }

  toggleCameraLens() {
    this.playClick();
    this.activeCameraLens = (this.activeCameraLens === 'main') ? 'nozzle' : 'main';
    this.updateActivePrinterUI();
    this.speak(this.activeCameraLens === 'nozzle' ? "Zoomed in to nozzle camera!" : "Switched to bed camera!");
  }

  updateActivePrinterUI() {
    const p = this.getActivePrinter();
    if (!p) return;

    // Header info
    document.getElementById('active-printer-name').textContent = p.name;
    document.getElementById('active-printer-avatar').src = p.avatar;
    const heroCard = document.querySelector('.printer-hero-card');
    if (heroCard && p.color) {
      heroCard.style.borderColor = p.color;
    }

    const stageGrid = document.querySelector('.printer-stage-grid');
    const rightCard = document.querySelector('.stage-right-card');
    const progressBox = document.querySelector('.progress-box');
    const camTitle = document.getElementById('cam-card-title');

    if (p.isResin) {
      if (rightCard) rightCard.classList.add('hidden');
      if (progressBox) progressBox.classList.add('hidden');
      if (stageGrid) stageGrid.style.gridTemplateColumns = '1fr';
      if (camTitle) camTitle.textContent = `${p.name} - Live Camera View`;
    } else {
      if (rightCard) rightCard.classList.remove('hidden');
      if (progressBox) progressBox.classList.remove('hidden');
      if (stageGrid) stageGrid.style.gridTemplateColumns = '';
      if (camTitle) camTitle.textContent = 'Live Camera View';
    }

    const statusPill = document.getElementById('active-printer-status-pill');
    const statusText = document.getElementById('active-printer-status-text');
    statusText.textContent = p.status.toUpperCase();
    statusPill.className = `status-pill status-${p.status}`;

    // Job and Progress
    document.getElementById('current-job-name').textContent = p.jobName;
    document.getElementById('job-percent-badge').textContent = `${p.progress}%`;
    document.getElementById('meter-fill').style.width = `${p.progress}%`;

    const timeLeftEl = document.getElementById('time-left-text');
    if (p.status === 'printing') {
      timeLeftEl.textContent = `${p.timeLeftMins} minutes`;
    } else if (p.status === 'paused') {
      timeLeftEl.textContent = "Paused";
    } else {
      timeLeftEl.textContent = "Ready";
    }

    // Kid Time readout
    const kidTimeEl = document.getElementById('kid-time-chip');
    if (p.status === 'printing') {
      if (p.timeLeftMins <= 10) {
        kidTimeEl.innerHTML = `<span>⚡ Super quick! 1 song left!</span> <button class="speak-inline-btn">🔊</button>`;
      } else if (p.timeLeftMins <= 30) {
        kidTimeEl.innerHTML = `<span>🍿 About 1 cartoon show!</span> <button class="speak-inline-btn">🔊</button>`;
      } else {
        kidTimeEl.innerHTML = `<span>🎬 About 1 movie show!</span> <button class="speak-inline-btn">🔊</button>`;
      }
    } else if (p.status === 'ready') {
      kidTimeEl.innerHTML = `<span>✨ Ready for a new toy!</span> <button class="speak-inline-btn">🔊</button>`;
    } else {
      kidTimeEl.innerHTML = `<span>⏸️ Paused right now</span> <button class="speak-inline-btn">🔊</button>`;
    }

    // Dual lens toggle button
    const lensBtn = document.getElementById('cam-lens-toggle-btn');
    if (lensBtn) {
      if (p.hasDualCam) {
        lensBtn.classList.remove('hidden');
        lensBtn.textContent = (this.activeCameraLens === 'nozzle') ? "🔍 Nozzle Cam" : "🎥 Bed Cam";
      } else {
        lensBtn.classList.add('hidden');
      }
    }

    // Camera feed vs Simulation vs Iframe
    const liveImg = document.getElementById('live-camera-img');
    const liveIframe = document.getElementById('live-camera-iframe');
    const simBox = document.getElementById('camera-simulation');

    const isNozzleLens = p.hasDualCam && this.activeCameraLens === 'nozzle' && p.nozzleStreamUrl;
    const streamToLoad = isNozzleLens ? p.nozzleStreamUrl : p.streamUrl;
    const shouldFlip = isNozzleLens ? Boolean(p.nozzleFlipped) : Boolean(p.flipped);

    const camBadge = document.getElementById('cam-offline-banner');
    if (p.streamType === 'iframe' && p.streamUrl) {
      liveImg.style.display = 'none';
      liveIframe.classList.remove('hidden');
      if (liveIframe.src !== p.streamUrl) {
        liveIframe.src = p.streamUrl;
      }
      simBox.classList.add('hidden');
      if (camBadge) camBadge.textContent = 'LIVE FEED';
    } else if (streamToLoad && streamToLoad.trim().length > 0) {
      liveIframe.classList.add('hidden');
      liveImg.style.display = 'block';
      liveImg.dataset.streamUrl = streamToLoad;
      if (liveImg.getAttribute('src') !== streamToLoad) {
        liveImg.src = streamToLoad;
      }
      if (shouldFlip) {
        liveImg.style.transform = 'scale(-1, -1)';
      } else {
        liveImg.style.transform = 'none';
      }
      simBox.classList.add('hidden');
      if (camBadge) camBadge.textContent = 'LIVE FEED';
    } else {
      liveIframe.classList.add('hidden');
      liveImg.style.display = 'none';
      liveImg.removeAttribute('src');
      if (this.appConfig.simMode) {
        simBox.classList.remove('hidden');
        if (camBadge) camBadge.textContent = 'SIMULATION';
      } else {
        simBox.classList.add('hidden');
        if (camBadge) camBadge.textContent = 'CAMERA OFFLINE';
      }
    }

    // Actual Nozzle Temp
    const nozzVal = document.getElementById('nozzle-temp-display');
    const nozzBadge = document.getElementById('nozzle-safety-badge');
    const nozzCard = document.getElementById('nozzle-gauge-card');
    nozzVal.textContent = `${p.nozzleTemp}°C${p.targetNozzle > 0 ? ` / ${p.targetNozzle}°C` : ''}`;

    if (p.isResin) {
      nozzBadge.className = "gauge-safety-badge safe";
      nozzBadge.textContent = "🧪 RESIN VAT: ROOM TEMP";
      nozzCard.className = "temp-gauge-card";
    } else if (p.nozzleTemp > 50) {
      nozzBadge.className = "gauge-safety-badge danger";
      nozzBadge.textContent = "⚠️ VERY HOT! NO TOUCH!";
      nozzCard.className = "temp-gauge-card hot";
    } else {
      nozzBadge.className = "gauge-safety-badge safe";
      nozzBadge.textContent = "❄️ SAFE & COOL TO TOUCH";
      nozzCard.className = "temp-gauge-card";
    }

    // Actual Bed Temp
    const bedVal = document.getElementById('bed-temp-display');
    const bedBadge = document.getElementById('bed-safety-badge');
    const bedCard = document.getElementById('bed-gauge-card');
    bedVal.textContent = `${p.bedTemp}°C${p.targetBed > 0 ? ` / ${p.targetBed}°C` : ''}`;

    if (p.isResin) {
      bedBadge.className = "gauge-safety-badge safe";
      bedBadge.textContent = "✨ UV LIGHT SHIELDED";
      bedCard.className = "temp-gauge-card";
    } else if (p.bedTemp > 45) {
      bedBadge.className = "gauge-safety-badge warm";
      bedBadge.textContent = "♨️ WARM BED - BE CAREFUL";
      bedCard.className = "temp-gauge-card warm";
    } else {
      bedBadge.className = "gauge-safety-badge safe";
      bedBadge.textContent = "❄️ COOL & SAFE";
      bedCard.className = "temp-gauge-card";
    }

    // Controls label & per-printer visibility
    const pauseBtnText = document.getElementById('pause-btn-text');
    if (p.status === 'paused') {
      pauseBtnText.textContent = "RESUME ▶️";
    } else {
      pauseBtnText.textContent = "PAUSE ⏸️";
    }

    const lightBtn = document.getElementById('btn-toggle-light');
    const lightBtnText = document.getElementById('light-btn-text');
    if (lightBtn) {
      if (p.hasLight) {
        lightBtn.classList.remove('hidden');
        if (p.lightMode === 'neptune') {
          lightBtnText.textContent = "TOGGLE LIGHTS";
        } else {
          lightBtnText.textContent = p.lightOn ? "LIGHT: ON" : "LIGHT: OFF";
        }
      } else {
        lightBtn.classList.add('hidden');
      }
    }
  }

  // ==================== ACTUAL HARDWARE CONTROLS ====================
  async sendGcode(printer, script) {
    const token = this.getAuthToken();
    try {
      const res = await fetch(`https://beechem.dev/octoprint-api/gcode?printer=${printer.typeKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ script })
      });
      if (res.ok) return true;
    } catch (_) {}

    if (printer.apiBase) {
      try {
        const res = await fetch(`${printer.apiBase}/printer/gcode/script`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ script })
        });
        if (res.ok) return true;
      } catch (_) {}
    }
    return false;
  }

  async sendHome(printer) {
    const token = this.getAuthToken();
    try {
      const res = await fetch(`https://beechem.dev/octoprint-api/home?printer=${printer.typeKey}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) return true;
    } catch (_) {}

    return await this.sendGcode(printer, "G28");
  }

  async sendPause(printer) {
    const token = this.getAuthToken();
    try {
      const res = await fetch(`https://beechem.dev/octoprint-api/pause?printer=${printer.typeKey}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) return true;
    } catch (_) {}

    if (printer.apiBase) {
      try {
        const res = await fetch(`${printer.apiBase}/printer/print/pause`, { method: 'POST' });
        if (res.ok) return true;
      } catch (_) {}
    }
    return false;
  }

  async sendResume(printer) {
    const token = this.getAuthToken();
    try {
      const res = await fetch(`https://beechem.dev/octoprint-api/resume?printer=${printer.typeKey}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) return true;
    } catch (_) {}

    if (printer.apiBase) {
      try {
        const res = await fetch(`${printer.apiBase}/printer/print/resume`, { method: 'POST' });
        if (res.ok) return true;
      } catch (_) {}
    }
    return false;
  }

  async sendCancel(printer) {
    const token = this.getAuthToken();
    try {
      const res = await fetch(`https://beechem.dev/octoprint-api/abort?printer=${printer.typeKey}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) return true;
    } catch (_) {}

    if (printer.apiBase) {
      try {
        const res = await fetch(`${printer.apiBase}/printer/print/cancel`, { method: 'POST' });
        if (res.ok) return true;
      } catch (_) {}
    }
    return false;
  }

  async togglePause() {
    this.playClick();
    const p = this.getActivePrinter();
    if (p.status === 'printing') {
      await this.sendPause(p);
      p.status = 'paused';
      this.speak("Sent pause command! Printer took a break.");
    } else if (p.status === 'paused') {
      await this.sendResume(p);
      p.status = 'printing';
      this.speak("Sent resume command! Printer is moving again!");
    } else {
      this.speak("Printer is ready!");
    }
    this.updateActivePrinterUI();
    setTimeout(() => this.tryFetchLiveTelemetry(), 1000);
  }

  async actionHomePrinter() {
    this.playClick();
    const p = this.getActivePrinter();
    if (p.status === 'printing') {
      this.playAlert();
      this.speak("Cannot home while the printer is busy printing!");
      return;
    }
    this.speak(`Homing ${p.name}! Watch the nozzle move to its home corner. Keep hands clear!`);
    await this.sendHome(p);
    setTimeout(() => this.tryFetchLiveTelemetry(), 1500);
  }

  async toggleChamberLight() {
    this.playClick();
    const p = this.getActivePrinter();
    if (!p.hasLight) return;

    p.lightOn = !p.lightOn;
    let gcode = "";
    if (p.lightMode === "ad5x") {
      gcode = p.lightOn ? "LED_ON" : "LED_OFF";
    } else if (p.lightMode === "neptune") {
      gcode = "FLASHLIGHT_SWITCH\nMODLELIGHT_SWITCH";
    } else {
      gcode = p.lightOn
        ? "SET_PIN PIN=caselight VALUE=1\nSET_LED LED=chamber VALUE=1\nM355 S1"
        : "SET_PIN PIN=caselight VALUE=0\nSET_LED LED=chamber VALUE=0\nM355 S0";
    }
    await this.sendGcode(p, gcode);
    this.updateActivePrinterUI();
    if (p.lightMode === "neptune") {
      this.speak(`Switched ${p.name} lights!`);
    } else {
      this.speak(p.lightOn ? "Turning printer light ON!" : "Turning printer light OFF!");
    }
  }

  async actionPreheat() {
    const p = this.getActivePrinter();
    p.targetNozzle = 205;
    p.targetBed = 60;
    p._warmupAnnounced = true;
    this.announcePrinterWarmup(p, 205);
    await this.sendGcode(p, "M104 S205\nM140 S60");
    this.updateActivePrinterUI();
    setTimeout(() => this.tryFetchLiveTelemetry(), 1500);
  }

  async actionCoolDown() {
    this.playClick();
    const p = this.getActivePrinter();
    p.targetNozzle = 0;
    p.targetBed = 0;
    p._warmupAnnounced = false;
    this.speak("Cooling down! Turning off heaters to make it safe to touch!");
    await this.sendGcode(p, "M104 S0\nM140 S0");
    this.updateActivePrinterUI();
    setTimeout(() => this.tryFetchLiveTelemetry(), 1500);
  }

  requestStopPrint() {
    this.playAlert();
    if (!this.appConfig.allowStop) {
      this.speak("Stopping prints is turned off by a grown-up. Ask Dad first!");
      return;
    }
    document.getElementById('stop-confirm-modal').classList.remove('hidden');
    this.speak("Warning! Do you want to stop this print? Ask a grown-up before tapping stop!");
  }

  closeStopModal() {
    this.playClick();
    document.getElementById('stop-confirm-modal').classList.add('hidden');
  }

  async confirmStopPrint() {
    this.playAlert();
    this.closeStopModal();
    const p = this.getActivePrinter();
    this._manualStopPending = this._manualStopPending || {};
    this._manualStopPending[p.id] = true;
    await this.sendCancel(p);
    p.status = 'ready';
    p.progress = 0;
    p.timeLeftMins = 0;
    p._warmupAnnounced = false;
    this.updateActivePrinterUI();
    this.speak("Print canceled. The printer is resting now.");
    setTimeout(() => this.tryFetchLiveTelemetry(), 1500);
  }

  readPrinterStatus() {
    const p = this.getActivePrinter();
    const text = `${p.name} is currently ${p.status}. The nozzle tip is ${p.nozzleTemp} degrees and the bed is ${p.bedTemp} degrees!`;
    this.speak(text);
  }

  speakNozzleStatus() {
    const p = this.getActivePrinter();
    if (p.isResin) {
      this.speak("Mars 2 Pro uses a cool resin tank. UV light hardens the plastic.");
    } else if (p.nozzleTemp > 50) {
      this.speak(`Actual nozzle tip is ${p.nozzleTemp} degrees Celsius. Warning! Very hot! Do not touch!`);
    } else {
      this.speak(`Actual nozzle tip is ${p.nozzleTemp} degrees Celsius. Cool and safe!`);
    }
  }

  speakBedStatus() {
    const p = this.getActivePrinter();
    this.speak(`Actual build bed temperature is ${p.bedTemp} degrees Celsius.`);
  }

  speakKidTime() {
    const p = this.getActivePrinter();
    if (p.status === 'printing') {
      this.speak(`Time left is ${p.timeLeftMins} minutes. That is about as long as one cartoon show!`);
    } else {
      this.speak("Printer is not printing right now.");
    }
  }

  refreshCamera() {
    this.playClick();
    const liveImg = document.getElementById('live-camera-img');
    const liveIframe = document.getElementById('live-camera-iframe');
    const simBox = document.getElementById('camera-simulation');
    const p = this.getActivePrinter();
    const streamToLoad = (p.hasDualCam && this.activeCameraLens === 'nozzle' && p.nozzleStreamUrl)
      ? p.nozzleStreamUrl
      : p.streamUrl;

    if (p.streamType === 'iframe' && p.streamUrl) {
      const sep = p.streamUrl.includes('?') ? '&' : '?';
      liveIframe.src = `${p.streamUrl}${sep}_t=${Date.now()}`;
      this.speak("Camera refreshed!");
    } else if (streamToLoad) {
      const sep = streamToLoad.includes('?') ? '&' : '?';
      simBox.classList.add('hidden');
      liveImg.style.display = 'block';
      liveImg.src = `${streamToLoad}${sep}_t=${Date.now()}`;
      this.speak("Camera refreshed!");
    } else {
      this.speak("Camera simulation refreshed!");
    }
    this.tryFetchLiveTelemetry();
  }

  toggleCameraFullscreen() {
    this.playClick();
    const elem = document.getElementById('camera-viewport');
    if (!document.fullscreenElement) {
      if (elem.requestFullscreen) elem.requestFullscreen();
      else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }

  onCameraError() {
    const img = document.getElementById('live-camera-img');
    const simBox = document.getElementById('camera-simulation');
    const camBadge = document.getElementById('cam-offline-banner');
    if (img) img.style.display = 'none';
    if (this.appConfig.simMode) {
      if (simBox) simBox.classList.remove('hidden');
      if (camBadge) camBadge.textContent = 'SIMULATION';
    } else {
      if (simBox) simBox.classList.add('hidden');
      if (camBadge) camBadge.textContent = 'CAMERA OFFLINE';
    }
  }

  // ==================== LIVE HARDWARE TELEMETRY ====================
  cleanSpokenText(str) {
    return (str || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  playWarmupAlert() {
    // Gentle, non-alarming two-tone warm marimba-like chime (G4 -> B4)
    this.playTone(392.00, 'sine', 0.22, 0.16);
    setTimeout(() => this.playTone(493.88, 'sine', 0.28, 0.16), 160);
  }

  announcePrinterWarmup(printer, setTemp) {
    this.playWarmupAlert();
    const cleanPrinter = this.cleanSpokenText(printer.name);
    setTimeout(() => {
      this.speak(`Caution, ${cleanPrinter} is warming up to ${setTemp} degrees!`);
    }, 500);
  }

  announcePrintFinished(printer, jobName) {
    this.playChime();
    setTimeout(() => this.playSuccess(), 250);
    this.launchConfetti();
    const cleanJob = this.cleanSpokenText(jobName) || "Print job";
    const cleanPrinter = this.cleanSpokenText(printer.name.replace(/\(.*?\)/g, '')) || this.cleanSpokenText(printer.name);
    setTimeout(() => {
      this.speak(`${cleanJob} finished on ${cleanPrinter}!`);
    }, 650);
  }

  async tryFetchLiveTelemetry() {
    if (document.hidden) return;
    let updatedAny = false;
    const now = Date.now();

    for (const p of this.printers) {
      if (p.isResin) continue;
      if (p._backoffUntil && now < p._backoffUntil) continue;
      let gotData = false;
      const prevStatus = p.status;
      const prevProgress = p.progress || 0;
      const prevJobName = p.jobName;
      let rawState = '';

      // 1. Direct Moonraker objects query (primary source of truth for Klipper state)
      if (p.apiBase) {
        try {
          const extraQuery = p.lightMode === 'ad5x' ? '&led%20chamber_led' : '';
          const mRes = await fetch(`${p.apiBase}/printer/objects/query?display_status&heater_bed&extruder&print_stats&webhooks${extraQuery}`);
          if (mRes.ok) {
            const mData = await mRes.json();
            const status = mData.result?.status;
            if (status) {
              if (status.extruder) {
                p.nozzleTemp = Math.round(status.extruder.temperature);
                p.targetNozzle = Math.round(status.extruder.target);
              }
              if (status.heater_bed) {
                p.bedTemp = Math.round(status.heater_bed.temperature);
                p.targetBed = Math.round(status.heater_bed.target);
              }
              if (status['led chamber_led']?.color_data?.[0]) {
                const c = status['led chamber_led'].color_data[0];
                p.lightOn = c.some(v => v > 0);
              }
              if (status.print_stats) {
                rawState = (status.print_stats.state || 'standby').toLowerCase();
                let st = rawState;
                if (
                  st === 'operational' ||
                  st === 'standby' ||
                  st === 'complete' ||
                  st === 'cancelled' ||
                  st === 'canceled' ||
                  st === 'cancelling'
                ) {
                  st = 'ready';
                } else if (st === 'error' && status.webhooks?.state === 'ready') {
                  st = 'ready';
                }
                p.status = st;
                if (status.print_stats.filename && p.status === 'printing') {
                  p.jobName = status.print_stats.filename.replace(/\.gcode$/i, '');
                } else if (p.status === 'ready') {
                  p.jobName = "Ready for Print";
                }
              }
              if (status.display_status?.progress !== undefined && status.display_status?.progress !== null) {
                p.progress = p.status === 'ready' ? 0 : Math.round(status.display_status.progress * 100);
              }
              // Estimate time-left from Moonraker print_stats: remaining =
              // elapsed * (1 - progress) / progress. Only while printing;
              // guard tiny/zero progress and implausible values.
              if (p.status === 'printing') {
                const prog = status.display_status?.progress;
                const elapsed = status.print_stats?.print_duration;
                if (prog > 0.01 && elapsed > 0) {
                  const remainMins = Math.round(elapsed * (1 - prog) / prog / 60);
                  if (Number.isFinite(remainMins) && remainMins >= 0 && remainMins < 10080) {
                    p.timeLeftMins = remainMins;
                  }
                }
              } else if (p.status === 'ready') {
                p.timeLeftMins = 0;
              }
              gotData = true;
              updatedAny = true;
              p._failCount = 0;
              p._backoffUntil = 0;
            }
          }
        } catch (_) {}
      }

      // 2. Fallback to OctoPrint Proxy (simple GET without custom headers to avoid CORS preflight)
      if (!gotData) {
        try {
          const pRes = await fetch(`https://beechem.dev/octoprint-api/printer?printer=${p.typeKey}`);
          if (pRes.ok) {
            const pData = await pRes.json();
            if (pData.temperature) {
              if (pData.temperature.tool0) {
                p.nozzleTemp = Math.round(pData.temperature.tool0.actual);
                p.targetNozzle = Math.round(pData.temperature.tool0.target);
              }
              if (pData.temperature.bed) {
                p.bedTemp = Math.round(pData.temperature.bed.actual);
                p.targetBed = Math.round(pData.temperature.bed.target);
              }
              gotData = true;
              updatedAny = true;
            }
          }

          if (gotData) {
            const jRes = await fetch(`https://beechem.dev/octoprint-api/job?printer=${p.typeKey}`);
            if (jRes.ok) {
              const jData = await jRes.json();
              if (jData.state) {
                rawState = jData.state.toLowerCase();
                let st = rawState;
                if (
                  st === 'operational' ||
                  st === 'standby' ||
                  st === 'complete' ||
                  st === 'cancelled' ||
                  st === 'canceled' ||
                  st === 'cancelling' ||
                  st === 'error'
                ) {
                  st = 'ready';
                }
                p.status = st;
              }
              if (jData.job?.file?.name) {
                p.jobName = jData.job.file.name.replace(/\.gcode$/i, '');
              }
              if (jData.progress?.completion !== null && jData.progress?.completion !== undefined) {
                p.progress = Math.round(jData.progress.completion);
              }
              if (jData.progress?.printTimeLeft) {
                p.timeLeftMins = Math.round(jData.progress.printTimeLeft / 60);
              }
              updatedAny = true;
            }
            p._failCount = 0;
            p._backoffUntil = 0;
          } else {
            p._failCount = (p._failCount || 0) + 1;
            p._backoffUntil = Date.now() + Math.min(60000, p._failCount * 15000);
          }
        } catch (err) {
          p._failCount = (p._failCount || 0) + 1;
          p._backoffUntil = Date.now() + Math.min(60000, p._failCount * 15000);
          console.warn(`[Kiddy3D] Proxy fetch warning for ${p.id}:`, err);
        }
      }

      // Detect warm-up start (once per print / heating cycle)
      const nozzleHeating = p.targetNozzle > 0 && p.nozzleTemp < p.targetNozzle - 5;
      const bedHeating = p.targetBed > 0 && p.bedTemp < p.targetBed - 5;
      const isAtOperatingTemp =
        (p.targetNozzle > 0 && p.nozzleTemp >= p.targetNozzle - 5) ||
        (p.targetNozzle === 0 && p.targetBed > 0 && p.bedTemp >= p.targetBed - 5);

      if (!p._warmupAnnounced && (nozzleHeating || bedHeating)) {
        const setTemp = p.targetNozzle > 0 ? p.targetNozzle : p.targetBed;
        p._warmupAnnounced = true;
        this.announcePrinterWarmup(p, setTemp);
      } else if (!p._warmupAnnounced && isAtOperatingTemp) {
        // Already at operating temperature (e.g. app opened mid-print); mark as announced silently
        p._warmupAnnounced = true;
      }

      // Detect print completion transition
      const finishedTransition =
        prevStatus === 'printing' &&
        p.status === 'ready' &&
        !this._manualStopPending?.[p.id] &&
        (rawState === 'complete' || p.progress >= 99 || prevProgress >= 95);

      if (finishedTransition) {
        p._warmupAnnounced = false;
        this.announcePrintFinished(p, p.jobName || prevJobName);
      } else if (p.status !== 'printing' && p.status !== 'paused' && p.targetNozzle === 0 && p.targetBed === 0) {
        // Reset warm-up flag once heaters are off and printer is idle
        p._warmupAnnounced = false;
      }

      if (this._manualStopPending?.[p.id] && p.status !== 'printing') {
        delete this._manualStopPending[p.id];
      }
    }

    if (updatedAny) {
      this.savePrinters();
    }
    this.renderPrinterTabs();
    this.updateActivePrinterUI();
  }

  startLiveTelemetryLoop() {
    const scheduleNext = () => {
      const anyActive = this.printers.some(p => !p.isResin && (p.status === 'printing' || p.status === 'paused' || p.targetNozzle > 0 || p.targetBed > 0));
      const delay = anyActive ? 5000 : 15000;
      this._telemetryTimer = setTimeout(async () => {
        await this.tryFetchLiveTelemetry();
        scheduleNext();
      }, delay);
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.tryFetchLiveTelemetry();
      }
    });
    scheduleNext();
  }

  // ==================== TAB 2: MANUALS & EARLY READING ====================
  loadManual(index) {
    this.playClick();
    this.activeManualIndex = index;
    document.querySelectorAll('.manual-chip').forEach((chip, i) => {
      chip.classList.toggle('active', i === index);
    });
    this.renderManual(index);
    const man = this.manuals[index];
    this.speak(`Opened manual: ${man.title}. ${man.desc}`);
  }

  renderManual(index) {
    const container = document.getElementById('manual-viewer-card');
    const manual = this.manuals[index];
    if (!container || !manual) return;

    let html = `
      <div class="manual-heading-row mb-3">
        <h3 style="font-size: 26px; color: #0369A1; font-weight: 800;">${this.escapeHtml(manual.title)}</h3>
        <p style="font-size: 16px; color: #64748B; margin-top: 4px;">${this.escapeHtml(manual.desc)}</p>
      </div>
      <div class="manual-steps-list">
    `;

    manual.steps.forEach((step, sIdx) => {
      const stepId = `m-${index}-s-${sIdx}`;
      const isChecked = localStorage.getItem(`kiddy3d_step_${stepId}`) === "true";

      const words = step.text.split(" ");
      const wordsHtml = words.map((w, wIdx) => {
        return `<span class="word-span" id="${stepId}-w-${wIdx}" onclick="app.speakWord(this, '${this.escapeJsString(w)}')">${this.escapeHtml(w)}</span>`;
      }).join(" ");

      html += `
        <div class="manual-step-card" id="step-card-${stepId}">
          <div class="step-num-badge">${sIdx + 1}</div>
          <div class="step-body">
            <div class="step-title">
              <span>${this.escapeHtml(step.title)}</span>
              <button class="speak-inline-btn" onclick="app.speakStepText('${stepId}', '${this.escapeJsString(step.title)}. ${this.escapeJsString(step.text)}')">🔊 Read Step</button>
            </div>
            <div class="step-text" id="step-text-${stepId}">
              ${wordsHtml}
            </div>
            <div class="step-action-row">
              <button class="check-task-btn ${isChecked ? 'checked' : ''}" onclick="app.toggleStepCheck('${stepId}')">
                <span>${isChecked ? '✅ Checked & Done!' : '⬜ I Did This!'}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;
  }

  speakStepText(stepId, fullText) {
    const card = document.getElementById(`step-card-${stepId}`);
    if (card) card.classList.add('active-reading');

    const stepTextEl = document.getElementById(`step-text-${stepId}`);
    const wordSpans = stepTextEl ? Array.from(stepTextEl.querySelectorAll('.word-span')) : [];

    let currentWordIndex = 0;

    this.speak(
      fullText,
      () => {
        wordSpans.forEach(w => w.classList.remove('speaking-word'));
        if (wordSpans[currentWordIndex]) {
          wordSpans[currentWordIndex].classList.add('speaking-word');
          currentWordIndex++;
        }
      },
      () => {
        if (card) card.classList.remove('active-reading');
        wordSpans.forEach(w => w.classList.remove('speaking-word'));
      }
    );
  }

  speakWord(element, word) {
    this.playClick();
    element.classList.add('speaking-word');
    const cleanWord = word.replace(/[.,!?:;]/g, '');
    this.speak(cleanWord, null, () => {
      setTimeout(() => element.classList.remove('speaking-word'), 300);
    });
  }

  speakCurrentManual() {
    const manual = this.manuals[this.activeManualIndex];
    let full = `${manual.title}. ${manual.desc}. `;
    manual.steps.forEach((s, idx) => {
      full += `Step ${idx + 1}: ${s.title}. ${s.text}. `;
    });
    this.speak(full);
  }

  toggleStepCheck(stepId) {
    const key = `kiddy3d_step_${stepId}`;
    const currentlyChecked = localStorage.getItem(key) === "true";
    const newChecked = !currentlyChecked;
    localStorage.setItem(key, newChecked ? "true" : "false");

    if (newChecked) {
      this.playSuccess();
      this.addStars(1);
      this.launchConfetti();
      this.speak("Awesome job! You earned a maker star! Keep reading!");
    } else {
      this.playClick();
    }

    this.renderManual(this.activeManualIndex);
  }

  // ==================== TAB 3: WORD BANK & PHONICS ====================
  renderWordBank() {
    const container = document.getElementById('word-cards-grid');
    if (!container) return;
    container.innerHTML = '';

    this.words.forEach(w => {
      const card = document.createElement('div');
      card.className = "word-card";
      card.onclick = () => this.speakWordCard(w);

      card.innerHTML = `
        <div class="word-header-row">
          <span class="word-main-text">${this.escapeHtml(w.word)}</span>
          <span class="syllable-badge">${this.escapeHtml(w.syllables)}</span>
        </div>
        <div class="word-illustration">${this.escapeHtml(w.emoji)}</div>
        <div class="word-definition">${this.escapeHtml(w.definition)}</div>
        <button class="tts-pill-btn small mt-1">🔊 Pronounce & Learn</button>
      `;
      container.appendChild(card);
    });
  }

  speakWordCard(w) {
    this.playClick();
    const explanation = `${w.word}! Sounds like: ${w.syllables}. ${w.definition}`;
    this.speak(explanation);
  }

  // ==================== TAB 4: VIDEOS ====================
  renderVideos() {
    const container = document.getElementById('video-cards-grid');
    if (!container) return;
    container.innerHTML = '';

    this.videos.forEach(v => {
      const card = document.createElement('div');
      card.className = 'video-card';
      card.onclick = () => this.openVideoModal(v);

      const thumbUrl = `https://img.youtube.com/vi/${this.escapeHtml(v.youtubeId)}/hqdefault.jpg`;

      card.innerHTML = `
        <div class="video-thumb-box">
          <img src="${thumbUrl}" alt="${this.escapeHtml(v.title)}" class="video-thumb-img" onerror="this.src='icons/icon.svg'">
          <div class="video-play-overlay">▶</div>
        </div>
        <div class="video-card-body">
          <h4 class="video-title">${this.escapeHtml(v.emoji)} ${this.escapeHtml(v.title)}</h4>
          <p class="video-desc">${this.escapeHtml(v.desc)}</p>
        </div>
      `;
      container.appendChild(card);
    });
  }

  openVideoModal(video) {
    this.playClick();
    document.getElementById('video-modal-title').textContent = `${video.emoji} ${video.title}`;
    const frameBox = document.getElementById('video-frame-container');
    frameBox.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`;
    iframe.title = video.title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';
    frameBox.appendChild(iframe);
    document.getElementById('video-player-modal').classList.remove('hidden');
    this.speak(`Playing video: ${video.title}`);
  }

  closeVideoModal() {
    this.playClick();
    const frameBox = document.getElementById('video-frame-container');
    frameBox.innerHTML = '';
    document.getElementById('video-player-modal').classList.add('hidden');
  }

  // ==================== STARS & REWARDS ====================
  renderStars() {
    const el = document.getElementById('star-count');
    if (el) el.textContent = this.stars;
  }

  addStars(num = 1) {
    this.stars += num;
    localStorage.setItem("kiddy3d_stars", this.stars.toString());
    this.renderStars();
  }

  celebrateStars() {
    this.playSuccess();
    this.launchConfetti();
    this.speak(`You have collected ${this.stars} maker stars! You are an amazing 3D printing engineer!`);
  }

  launchConfetti() {
    if (this.prefersReducedMotion()) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#0284C7', '#38BDF8', '#F59E0B', '#10B981', '#EC4899', '#A855F7'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.8) * 16,
        size: Math.random() * 9 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        alpha: 1.0
      });
    }

    let frame = 0;
    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.vr;
        p.alpha -= 0.015;

        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      if (alive && frame < 100) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    animate();
  }

  // ==================== PARENT ZONE & CONFIG ====================
  openParentModal() {
    this.playClick();
    document.getElementById('parent-modal').classList.remove('hidden');
    document.getElementById('parent-pin-gate').classList.remove('hidden');
    document.getElementById('parent-settings-content').classList.add('hidden');
    document.getElementById('parent-pin-input').value = '';
    
    const a = Math.floor(Math.random() * 4) + 4;
    const b = Math.floor(Math.random() * 5) + 2;
    this.expectedAnswer = (a + b).toString();
    document.getElementById('math-challenge').textContent = `${a} + ${b} = ?`;
  }

  closeParentModal() {
    this.playClick();
    document.getElementById('parent-modal').classList.add('hidden');
  }

  verifyParentPin() {
    const input = document.getElementById('parent-pin-input').value.trim();
    if (input === this.parentPin || input === this.expectedAnswer) {
      this.playSuccess();
      document.getElementById('parent-pin-gate').classList.add('hidden');
      document.getElementById('parent-settings-content').classList.remove('hidden');
      this.renderParentPrinterList();
    } else {
      this.playAlert();
      alert("Incorrect PIN or math answer. Please try again.");
    }
  }

  switchSettingsTab(tab) {
    this.playClick();
    document.querySelectorAll('.settings-tabs-row .chip-tab').forEach(b => {
      const isActive = tab === 'printers'
        ? b.textContent.toLowerCase().includes('printer')
        : b.textContent.toLowerCase().includes('app');
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    document.getElementById('settings-tab-printers').classList.toggle('hidden', tab !== 'printers');
    document.getElementById('settings-tab-app').classList.toggle('hidden', tab !== 'app');
  }

  renderParentPrinterList() {
    const container = document.getElementById('parent-printer-list');
    if (!container) return;
    container.innerHTML = '';

    this.printers.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'printer-edit-card';
      const fields = [
        { label: 'Printer Name:', field: 'name', value: p.name || '', placeholder: '' },
        { label: 'Webcam URL:', field: 'streamUrl', value: p.streamUrl || '', placeholder: 'http://192.168.1.x/webcam/?action=stream' },
        { label: 'Nozzle Cam URL:', field: 'nozzleStreamUrl', value: p.nozzleStreamUrl || '', placeholder: 'http://192.168.1.x/nozzle/?action=stream' },
        { label: 'Moonraker Base:', field: 'apiBase', value: p.apiBase || '', placeholder: 'https://maxprint.beechem.dev/Ender3' },
      ];
      // Build inputs via DOM APIs so values containing quotes can never
      // break out of the attribute context (stored-XSS via printer name).
      fields.forEach(({ label, field, value, placeholder }) => {
        const row = document.createElement('div');
        row.className = 'edit-row';
        const lbl = document.createElement('label');
        lbl.textContent = label;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = value;
        if (placeholder) input.placeholder = placeholder;
        input.addEventListener('change', () => this.updatePrinterField(idx, field, input.value));
        row.appendChild(lbl);
        row.appendChild(input);
        card.appendChild(row);
      });
      const delRow = document.createElement('div');
      delRow.className = 'edit-row';
      const delLabel = document.createElement('label');
      delLabel.textContent = 'Delete:';
      const delBtn = document.createElement('button');
      delBtn.className = 'btn-cancel';
      delBtn.style.cssText = 'padding: 6px 12px; font-size: 13px;';
      delBtn.textContent = '🗑️ Remove Printer';
      delBtn.addEventListener('click', () => this.deletePrinter(idx));
      delRow.appendChild(delLabel);
      delRow.appendChild(delBtn);
      card.appendChild(delRow);
      container.appendChild(card);
    });
  }

  updatePrinterField(idx, field, value) {
    if (this.printers[idx]) {
      this.printers[idx][field] = value;
      this.savePrinters();
      this.renderPrinterTabs();
      this.updateActivePrinterUI();
    }
  }

  deletePrinter(idx) {
    if (this.printers.length <= 1) {
      alert("You need at least one printer configured!");
      return;
    }
    if (confirm("Delete this printer from the dashboard?")) {
      this.printers.splice(idx, 1);
      this.activePrinterId = this.printers[0].id;
      this.savePrinters();
      this.renderParentPrinterList();
      this.renderPrinterTabs();
      this.updateActivePrinterUI();
    }
  }

  addNewPrinterPrompt() {
    const name = prompt("Enter new printer name:");
    if (name && name.trim()) {
      const newP = {
        id: `printer-${Date.now()}`,
        typeKey: "custom",
        name: name.trim(),
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%2310B981'/><rect x='25' y='25' width='50' height='50' rx='10' fill='%23FFFFFF'/><circle cx='50' cy='50' r='14' fill='%23059669'/></svg>",
        status: "ready",
        jobName: "New Print Job",
        progress: 0,
        nozzleTemp: 24,
        targetNozzle: 0,
        bedTemp: 23,
        targetBed: 0,
        timeLeftMins: 0,
        streamUrl: "",
        apiBase: "",
        lightOn: false
      };
      this.printers.push(newP);
      this.savePrinters();
      this.renderParentPrinterList();
      this.renderPrinterTabs();
      this.selectPrinter(newP.id);
    }
  }

  resetDefaultPrinters() {
    if (confirm("Reset printers to Evan Beechem live printer fleet?")) {
      this.printers = JSON.parse(JSON.stringify(this.defaultPrinters));
      this.savePrinters();
      this.renderParentPrinterList();
      this.renderPrinterTabs();
      this.selectPrinter(this.printers[0].id);
      this.tryFetchLiveTelemetry();
    }
  }

  saveAppConfig() {
    this.playClick();
    const simEl = document.getElementById('cfg-sim-mode');
    const stopEl = document.getElementById('cfg-allow-stop');
    const rateEl = document.getElementById('cfg-voice-rate');
    if (simEl) this.appConfig.simMode = simEl.checked;
    if (stopEl) this.appConfig.allowStop = stopEl.checked;
    const rate = rateEl ? parseFloat(rateEl.value) : NaN;
    if (Number.isFinite(rate)) {
      this.appConfig.voiceRate = rate;
      this.speechRate = rate;
    }
    this.saveAppConfigData();
    this.updateActivePrinterUI();
  }

  // ==================== PWA SERVICE WORKER ====================
  initVoices() {
    if (!('speechSynthesis' in window)) return;
    this._refreshKidVoice();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => this._refreshKidVoice());
    } else if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => this._refreshKidVoice();
    }
  }

  initPWA() {
    this.initConnectivityBanner();
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then(reg => console.log('Kiddy3D ServiceWorker registered', reg.scope))
          .catch(err => console.log('ServiceWorker error', err));
      });
    }
  }

  initConnectivityBanner() {
    const banner = document.getElementById('global-offline-banner');
    const dismissBtn = document.getElementById('dismiss-offline-banner');
    if (!banner) return;

    const updateStatus = () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    };

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        banner.classList.add('hidden');
      });
    }

    updateStatus();
  }
}

// Global instance initiation
const app = new Kiddy3DApp();
window.app = app;
