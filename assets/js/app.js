(function () {
  "use strict";

  var TRACKS = [
    {
      title: "Party With The Boys",
      artist: "Don Toliver",
      duration: 155,
      startTime: 37,
      art: "assets/images/art-nitrous.jpg",
      artPos: "50% 54%",
      lyrics: [
        { t: 10.2, text: "Yeah, roll the doors up slow" },
        { t: 13.5, text: "I just wanna hit the hangar" },
        { t: 15.3, text: "She just wanna shop Topanga" },
        { t: 17.1, text: "She keep on twistin' fingers" },
        { t: 18.9, text: "I keep on kickin' bangers" },
        { t: 20.2, text: "I never talk to strangers" },
        { t: 23.4, text: "Windows up, city lights faded" },
        { t: 26.8, text: "She wanna party with the boys (Yeah)" },
        { t: 30.3, text: "She just wanna party, wanna party (Bae)" },
        { t: 33.8, text: "Run it back again with the boys (Uh-huh)" },
        { t: 36.9, text: "She just wanna party, wanna party with the boys" },
        { t: 40.7, text: "I just wanna hit the hangar" },
        { t: 42.4, text: "She just wanna shop Topanga" },
        { t: 44.1, text: "Ease up wit' it, freeze up wit' it" },
        { t: 47.3, text: "She hopin' that I'ma save her" },
        { t: 54.0, text: "Two blicks in the Rolls Royce truck" },
        { t: 60.8, text: "Oh my, you wanna play rough?" },
        { t: 74.0, text: "She just wanna party with the boys" },
        { t: 92.0, text: "Put your hands up high to the spotlight" },
        { t: 118.0, text: "Midnight chrome underneath the glow" }
      ]
    },
    {
      title: "luther",
      artist: "Kendrick Lamar",
      duration: 178,
      startTime: 54,
      art: "assets/images/art-gnx.jpg",
      artPos: "50% 42%",
      lyrics: [
        { t: 9.0, text: "If this world were mine" },
        { t: 12.4, text: "Hey, Roman numeral seven, bae, drop it like it's hot" },
        { t: 16.0, text: "If this world was mine, I'd take your dreams and make 'em multiply" },
        { t: 19.3, text: "I'd take all your worries in front of the light" },
        { t: 22.7, text: "Introduce 'em to that flame, hit them strictly with that vibe" },
        { t: 36.0, text: "She a star, she don't need nobody tellin' her to shine" },
        { t: 47.2, text: "It's a vibe, do your dance, let 'em watch" },
        { t: 49.8, text: "Keep it movin' steady while the needle drops" },
        { t: 53.7, text: "In this world, concrete flowers grow" },
        { t: 57.2, text: "Heartache, she only doin' what she know" },
        { t: 60.6, text: "Weekends, get it poppin' on the low" },
        { t: 64.0, text: "Better days comin' for sure" },
        { t: 74.8, text: "I'd take away the pain, I'd give you everything" },
        { t: 88.0, text: "If this world were mine, I'd give you time" },
        { t: 112.0, text: "Heartache, she only doin' what she know" },
        { t: 142.0, text: "Roman numeral seven, bae, drop it like it's hot" }
      ]
    },
    {
      title: "RATHER LIE",
      artist: "Playboi Carti",
      duration: 210,
      startTime: 28,
      art: "assets/images/art-music.jpg",
      artPos: "50% 50%",
      lyrics: [
        { t: 5.9, text: "I'd rather lie than to lose you, girl" },
        { t: 8.9, text: "I'd rather lie than confuse you, girl" },
        { t: 12.6, text: "Truth is, we lapped them, they want us gone" },
        { t: 16.0, text: "Truth is, they can't handle me at the top" },
        { t: 19.7, text: "I'd rather spare you the details, my love" },
        { t: 23.2, text: "Caught between the shadow and the spotlight" },
        { t: 26.7, text: "I'd rather lie than lose you, I'd rather lie" },
        { t: 33.8, text: "Every time I step inside the room" },
        { t: 38.4, text: "She wanna pull up right now, let's make up" },
        { t: 45.7, text: "House in the hills, we'll lay up" },
        { t: 51.1, text: "Anything she want, I can get it done" },
        { t: 62.0, text: "In the penthouse, rockin' with you" },
        { t: 82.0, text: "Baby, know that you rock with a star" },
        { t: 118.0, text: "Truth is, they can't handle me at the top" }
      ]
    }
  ];

  var GALLERY_SHOTS = {
    left: {
      flipped: false,
      offset: "+0ms",
      caption: "250 × 260px Lyrics Panel docked left with 12px magnetic gap",
      spec: "12px Edge-Aware"
    },
    right: {
      flipped: true,
      offset: "+0ms",
      caption: "Auto-flips right when MusWin sits near the left monitor edge",
      spec: "Auto-Flip Right"
    },
    nudge: {
      flipped: false,
      offset: "+150ms",
      caption: "Hover top-right of Lyrics Card to shift timing in ±50ms increments",
      spec: "±2500ms Range"
    }
  };

  var SOURCES = {
    Spotify: { label: "SMTC · SPOTIFY", status: "Playing on Spotify (SMTC)" },
    AppleMusic: { label: "SMTC · APPLE MUSIC", status: "Playing on Apple Music (+750ms Lead)" },
    Browser: { label: "SMTC · CHROME / EDGE", status: "Playing via Browser SMTC" }
  };

  var state = {
    trackIdx: 0,
    elapsed: TRACKS[0].startTime,
    isPlaying: true,
    showLyrics: true,
    lyricsOnRight: false,
    isPanelVisible: true,
    source: "Spotify",
    hideControls: false,
    enableGestures: true,
    alwaysOnTop: true,
    lyricsOffsetMs: 0,
    sleepMinutes: 0,
    volume: 80,
    prefsLight: false
  };

  var toastTimers = {};
  var volHudHideTimer = null;
  var volHudUnmountTimer = null;
  var isVolHudHovered = false;
  var isScrubbing = false;

  function formatTime(sec) {
    var whole = Math.max(0, Math.floor(sec));
    var m = Math.floor(whole / 60);
    var s = whole % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function formatOffset(ms) {
    if (ms === 0) return "0ms";
    return (ms > 0 ? "+" : "") + ms + "ms";
  }

  function syncRangeVars(el) {
    if (!el) return;
    el.style.setProperty("--attr-min", el.min || "0");
    el.style.setProperty("--attr-max", el.max || "100");
    el.style.setProperty("--control-value", el.value);
  }

  function getPlayIconSvg() {
    if (state.isPlaying) {
      return '<rect x="5.5" y="4.5" width="4.6" height="15" rx="1.6"/><rect x="13.9" y="4.5" width="4.6" height="15" rx="1.6"/>';
    }
    return '<polygon points="7 4.5 19.5 12 7 19.5 7 4.5"/>';
  }

  var TOAST_ICONS = {
    play: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.4"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.4"/></svg>',
    forward: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 12L4 6v12l8.5-6zM20.5 12L12 6v12l8.5-6z"/></svg>',
    backward: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M11.5 12L20 18V6l-8.5 6zM3.5 12L12 18V6L3.5 12z"/></svg>',
    note: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>',
    moon: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18.5 14.2A7.5 7.5 0 0 1 9.8 5.5a7.5 7.5 0 1 0 8.7 8.7z"/></svg>',
    info: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="1" fill="currentColor" stroke="none"/></svg>'
  };

  function showPillToast(id, msg, iconKey, durationMs, subMsg) {
    var el = document.getElementById(id);
    if (!el) return;
    var iconEl = document.getElementById(id + "-icon");
    var msgEl = document.getElementById(id + "-msg");
    var subEl = document.getElementById(id + "-sub");
    if (iconEl) iconEl.innerHTML = TOAST_ICONS[iconKey] || TOAST_ICONS.info;
    if (msgEl) msgEl.textContent = msg;
    if (subEl) subEl.textContent = subMsg || "";

    clearTimeout(toastTimers[id + "_hide"]);
    clearTimeout(toastTimers[id + "_unmount"]);
    el.classList.add("is-mounted");
    void el.offsetWidth;
    el.classList.add("is-visible");

    toastTimers[id + "_hide"] = setTimeout(function () {
      el.classList.remove("is-visible");
      toastTimers[id + "_unmount"] = setTimeout(function () {
        el.classList.remove("is-mounted");
      }, 260);
    }, durationMs || 1500);
  }

  function showToast(msg, iconKey) {
    showPillToast("hero-toast", msg, iconKey || "info", 1400);
  }

  function showSongToast(track) {
    showPillToast("hero-track-toast", track.title, "note", 2800, track.artist);
  }

  function updateVolumeReadouts() {
    var heroSlider = document.getElementById("hero-vol-slider");
    var heroFill = document.getElementById("hero-vol-fill");
    var prefSlider = document.getElementById("pref-volume-range");
    var prefVal = document.getElementById("pref-volume-val");
    var toolbarVal = document.getElementById("toolbar-vol-val");
    var trackpadPill = document.getElementById("trackpad-gesture-pill");
    if (heroSlider) {
      heroSlider.value = String(state.volume);
      syncRangeVars(heroSlider);
    }
    if (heroFill) {
      heroFill.style.width = state.volume + "%";
    }
    if (prefSlider) {
      prefSlider.value = String(state.volume);
      syncRangeVars(prefSlider);
    }
    if (prefVal) prefVal.textContent = state.volume + "%";
    if (toolbarVal) toolbarVal.textContent = state.volume + "%";
    if (trackpadPill) trackpadPill.textContent = "Vol " + state.volume + "%";
  }

  function scheduleVolHudHide() {
    var hud = document.getElementById("hero-vol-hud");
    if (!hud) return;
    clearTimeout(volHudHideTimer);
    clearTimeout(volHudUnmountTimer);
    if (isVolHudHovered) return;
    volHudHideTimer = setTimeout(function () {
      if (isVolHudHovered) return;
      hud.classList.remove("is-visible");
      hud.setAttribute("aria-hidden", "true");
      volHudUnmountTimer = setTimeout(function () {
        hud.classList.remove("is-mounted");
      }, 260);
    }, 1500);
  }

  function showVolumeHud() {
    var hud = document.getElementById("hero-vol-hud");
    updateVolumeReadouts();
    if (!hud) return;
    clearTimeout(volHudHideTimer);
    clearTimeout(volHudUnmountTimer);
    hud.classList.add("is-mounted");
    void hud.offsetWidth;
    hud.classList.add("is-visible");
    hud.setAttribute("aria-hidden", "false");
    scheduleVolHudHide();
  }

  function renderLyricsLines() {
    var container = document.getElementById("hero-lyrics-scroll");
    if (!container) return;
    var track = TRACKS[state.trackIdx];
    container.innerHTML = "";
    track.lyrics.forEach(function (line, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lyric-line";
      btn.dataset.lyricIdx = String(idx);
      btn.textContent = line.text;
      btn.addEventListener("click", function () {
        state.elapsed = line.t;
        if (!state.isPlaying) state.isPlaying = true;
        updatePlayerUI(true);
      });
      container.appendChild(btn);
    });
    syncActiveLyric(true);
  }

  function syncActiveLyric(forceScroll) {
    var container = document.getElementById("hero-lyrics-scroll");
    if (!container) return;
    var track = TRACKS[state.trackIdx];
    var syncSeconds = Math.max(0, state.elapsed + state.lyricsOffsetMs / 1000);
    var activeIdx = 0;
    for (var i = 0; i < track.lyrics.length; i++) {
      if (track.lyrics[i].t <= syncSeconds) {
        activeIdx = i;
      }
    }
    var buttons = container.querySelectorAll(".lyric-line");
    buttons.forEach(function (btn, idx) {
      var dist = Math.abs(idx - activeIdx);
      var active = dist === 0;
      var wasActive = btn.classList.contains("is-active");
      btn.classList.toggle("is-active", active);
      btn.classList.toggle("is-near", dist === 1);
      if (active && (!wasActive || forceScroll)) {
        var maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
        var desired = Math.min(maxScroll, Math.max(0, btn.offsetTop - container.clientHeight * 0.42 + btn.clientHeight * 0.5));
        if (forceScroll) {
          container.style.scrollBehavior = "auto";
          container.scrollTop = desired;
          requestAnimationFrame(function () {
            container.style.scrollBehavior = "";
          });
        } else {
          container.scrollTop = desired;
        }
      }
    });
  }

  function updateOffsetDisplays() {
    var label = formatOffset(state.lyricsOffsetMs);
    var nonzero = state.lyricsOffsetMs !== 0;
    ["hero-offset-reset", "card-offset-reset", "pref-offset-reset"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.textContent = label;
        el.classList.toggle("is-nonzero", nonzero);
      }
    });
  }

  function nudgeLyricsOffset(deltaMs) {
    if (deltaMs === 0) {
      state.lyricsOffsetMs = 0;
    } else {
      state.lyricsOffsetMs = Math.max(-2500, Math.min(2500, state.lyricsOffsetMs + deltaMs));
    }
    updateOffsetDisplays();
    syncActiveLyric(true);
  }

  function updateSleepDisplays() {
    var btnSleep = document.getElementById("btn-tool-sleep");
    if (btnSleep) btnSleep.classList.toggle("is-active", state.sleepMinutes > 0);
    document.querySelectorAll("[data-sleep-opt]").forEach(function (opt) {
      opt.classList.toggle("is-selected", Number(opt.dataset.sleepOpt) === state.sleepMinutes);
    });
    document.querySelectorAll("[data-pref-sleep]").forEach(function (opt) {
      opt.classList.toggle("is-selected", Number(opt.dataset.prefSleep) === state.sleepMinutes);
    });
  }

  function setSleepTimer(mins) {
    state.sleepMinutes = mins;
    updateSleepDisplays();
    showToast(mins > 0 ? "Sleep Timer: " + mins + "m" : "Sleep Timer Off", "moon");
  }

  function updatePlayerUI(forceLyricScroll) {
    var track = TRACKS[state.trackIdx];
    var card = document.getElementById("hero-player-card");
    var stage = document.getElementById("hero-stage");
    var dockGroup = document.getElementById("player-dock-group");
    var lyricsCard = document.getElementById("hero-lyrics-card");
    var artImg = document.getElementById("hero-art-img");
    var lyricsAmbient = document.getElementById("hero-lyrics-ambient-img");

    if (artImg) {
      if (artImg.getAttribute("src") !== track.art) {
        artImg.setAttribute("src", track.art);
        artImg.setAttribute("alt", track.title + " album artwork");
      }
      artImg.style.objectPosition = track.artPos || "50% 50%";
    }
    if (lyricsAmbient && lyricsAmbient.getAttribute("src") !== track.art) {
      lyricsAmbient.setAttribute("src", track.art);
    }

    document.querySelectorAll('[data-bind="artist"]').forEach(function (el) {
      el.textContent = track.artist;
    });
    document.querySelectorAll('[data-bind="duration"]').forEach(function (el) {
      el.textContent = formatTime(track.duration);
    });
    document.querySelectorAll('[data-bind="elapsed"]').forEach(function (el) {
      el.textContent = formatTime(state.elapsed);
    });

    var seekSlider = document.getElementById("hero-seek-slider");
    if (seekSlider && !isScrubbing) {
      seekSlider.max = String(track.duration);
      seekSlider.value = String(Math.round(state.elapsed));
      seekSlider.setAttribute("aria-valuetext", formatTime(state.elapsed) + " of " + formatTime(track.duration) + " — " + track.title + " by " + track.artist);
      syncRangeVars(seekSlider);
    }

    document.querySelectorAll("[data-play-icon]").forEach(function (svg) {
      svg.innerHTML = getPlayIconSvg();
    });

    var tbBars = document.getElementById("taskbar-bars");
    if (tbBars) tbBars.classList.toggle("is-playing", state.isPlaying);

    var tbLabel = document.getElementById("taskbar-track-label");
    if (tbLabel) tbLabel.textContent = state.isPlaying ? track.title : "Paused · " + track.title;

    var navTrackStatus = document.getElementById("nav-track-status");
    if (navTrackStatus) navTrackStatus.textContent = (state.isPlaying ? track.title : "Paused").toUpperCase();

    var trayBtn = document.getElementById("tray-toggle-btn");
    if (trayBtn) trayBtn.classList.toggle("is-panel-hidden", !state.isPanelVisible);
    if (stage) stage.classList.toggle("is-panel-hidden", !state.isPanelVisible);

    if (dockGroup) dockGroup.classList.toggle("is-dock-right", state.lyricsOnRight);
    if (card) card.classList.toggle("hide-transport", state.hideControls);
    if (lyricsCard) lyricsCard.classList.toggle("is-hidden", !state.showLyrics);

    var btnLyrics = document.getElementById("btn-tool-lyrics");
    var toolbarLyrics = document.getElementById("toolbar-lyrics-btn");
    if (btnLyrics) btnLyrics.classList.toggle("is-active", state.showLyrics);
    if (toolbarLyrics) toolbarLyrics.classList.toggle("is-active", state.showLyrics);

    var btnPin = document.getElementById("btn-tool-pin");
    if (btnPin) btnPin.classList.toggle("is-active", state.alwaysOnTop);

    var dockBtn = document.getElementById("toolbar-dockside-btn");
    var prefDockBtn = document.getElementById("pref-flip-dock-btn");
    if (dockBtn) dockBtn.classList.toggle("is-active", state.lyricsOnRight);
    if (prefDockBtn) prefDockBtn.textContent = state.lyricsOnRight ? "Right Dock" : "Left Dock";

    var hideCtrlBtn = document.getElementById("toolbar-hide-ctrl-btn");
    if (hideCtrlBtn) hideCtrlBtn.classList.toggle("is-active", state.hideControls);

    var swHide = document.getElementById("sw-hide-controls");
    var swGest = document.getElementById("sw-enable-gestures");
    var swTop = document.getElementById("sw-always-on-top");
    var cardSwHide = document.getElementById("card-sw-hide-controls");
    var cardSwGest = document.getElementById("card-sw-enable-gestures");
    var cardSwTop = document.getElementById("card-sw-always-on-top");
    if (swHide) swHide.checked = state.hideControls;
    if (swGest) swGest.checked = state.enableGestures;
    if (swTop) swTop.checked = state.alwaysOnTop;
    if (cardSwHide) cardSwHide.checked = state.hideControls;
    if (cardSwGest) cardSwGest.checked = state.enableGestures;
    if (cardSwTop) cardSwTop.checked = state.alwaysOnTop;

    document.querySelectorAll(".track-chip[data-track-index]").forEach(function (chip) {
      chip.classList.toggle("is-active", Number(chip.dataset.trackIndex) === state.trackIdx);
    });

    document.querySelectorAll("[data-set-source]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.setSource === state.source);
    });
    document.querySelectorAll("[data-pref-source]").forEach(function (btn) {
      var selected = btn.dataset.prefSource === state.source;
      btn.classList.toggle("is-selected", selected);
      var statusEl = btn.querySelector("[data-provider-status]");
      if (statusEl) {
        if (selected) statusEl.textContent = "Active Session";
        else if (btn.dataset.prefSource === "AppleMusic") statusEl.textContent = "UIA Seek Ready";
        else if (btn.dataset.prefSource === "Browser") statusEl.textContent = "SMTC Compatible";
        else statusEl.textContent = "Available";
      }
    });

    var tbSrcPill = document.getElementById("taskbar-source-pill");
    var prefsStatus = document.getElementById("prefs-status-text");
    var prefsDot = document.getElementById("prefs-status-dot");
    var appleLeadPill = document.getElementById("pref-apple-lead-pill");
    var srcMeta = SOURCES[state.source] || SOURCES.Spotify;
    if (tbSrcPill) tbSrcPill.textContent = srcMeta.label;
    if (prefsStatus) prefsStatus.textContent = srcMeta.status;
    if (prefsDot) prefsDot.style.background = state.isPlaying ? "#16a34a" : "rgba(128,128,128,0.5)";
    if (appleLeadPill) {
      appleLeadPill.textContent = state.source === "AppleMusic" ? "Active (+750ms)" : "Auto (+750ms)";
    }

    syncActiveLyric(Boolean(forceLyricScroll));
  }

  function selectTrack(index, resetToZero, announce) {
    state.trackIdx = (index + TRACKS.length) % TRACKS.length;
    state.elapsed = resetToZero ? 0 : TRACKS[state.trackIdx].startTime;
    state.isPlaying = true;
    renderLyricsLines();
    updatePlayerUI(true);
    if (announce !== false) {
      showSongToast(TRACKS[state.trackIdx]);
    }
  }

  function setSource(nextSource) {
    state.source = nextSource;
    updatePlayerUI(false);
    var label = nextSource === "AppleMusic" ? "Apple Music" : nextSource === "Browser" ? "Browser SMTC" : "Spotify";
    showToast("Session: " + label);
  }

  function togglePanel() {
    state.isPanelVisible = !state.isPanelVisible;
    updatePlayerUI(false);
  }

  function setupCardInteractions() {
    var card = document.getElementById("hero-player-card");
    var lyricsCardEl = document.getElementById("hero-lyrics-card");
    var gest = document.getElementById("hero-gesture-surface");
    var seekSlider = document.getElementById("hero-seek-slider");
    var volSlider = document.getElementById("hero-vol-slider");
    var volHud = document.getElementById("hero-vol-hud");
    var downBtn = document.getElementById("vol-down-btn");
    var upBtn = document.getElementById("vol-up-btn");

    if (lyricsCardEl) {
      lyricsCardEl.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var rect = lyricsCardEl.getBoundingClientRect();
        lyricsCardEl.classList.toggle("is-lyrics-near-top", e.clientY - rect.top <= 44);
      });
      lyricsCardEl.addEventListener("pointerleave", function () {
        lyricsCardEl.classList.remove("is-lyrics-near-top");
      });
    }

    if (card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var rect = card.getBoundingClientRect();
        var relY = e.clientY - rect.top;
        card.classList.toggle("is-near-top", relY <= 50);
      });

      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-near-top");
      });

      card.addEventListener("wheel", function (e) {
        if (!state.enableGestures) return;
        if (e.target.closest("#hero-sleep-modal")) return;
        e.preventDefault();
        if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          var next = e.deltaX > 0;
          selectTrack(state.trackIdx + (next ? 1 : -1), false, true);
          showToast(next ? "Next Track" : "Previous Track", next ? "forward" : "backward");
        } else if (Math.abs(e.deltaY) > 0) {
          var delta = e.deltaY < 0 ? 4 : -4;
          state.volume = Math.max(0, Math.min(100, state.volume + delta));
          showVolumeHud();
        }
      }, { passive: false });

      card.addEventListener("click", function (e) {
        if (window.matchMedia && window.matchMedia("(hover: none)").matches) {
          if (!e.target.closest("button, input, .card-modal-box")) {
            card.classList.toggle("is-touch-open");
          }
        }
      });
    }

    if (gest) {
      var dragStart = null;
      var moved = false;

      gest.addEventListener("pointerdown", function (e) {
        dragStart = { x: e.clientX, y: e.clientY, time: performance.now(), vol: state.volume };
        moved = false;
        gest.setPointerCapture(e.pointerId);
      });

      gest.addEventListener("pointermove", function (e) {
        if (!dragStart) return;
        var dx = e.clientX - dragStart.x;
        var dy = e.clientY - dragStart.y;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
      });

      function finishGesture(e) {
        if (!dragStart) return;
        var dx = e.clientX - dragStart.x;
        var dy = e.clientY - dragStart.y;
        var elapsed = performance.now() - dragStart.time;
        var startInfo = dragStart;
        dragStart = null;

        if (state.enableGestures && moved && elapsed < 800) {
          if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
            var next = dx < 0;
            selectTrack(state.trackIdx + (next ? 1 : -1), false, true);
            showToast(next ? "Next Track" : "Previous Track", next ? "forward" : "backward");
            return;
          }
          if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx)) {
            var step = dy < 0 ? 6 : -6;
            state.volume = Math.max(0, Math.min(100, startInfo.vol + step));
            showVolumeHud();
            return;
          }
        } else if (!moved && state.hideControls) {
          state.isPlaying = !state.isPlaying;
          updatePlayerUI(false);
          showToast(state.isPlaying ? "Playing" : "Paused", state.isPlaying ? "play" : "pause");
        }
      }

      gest.addEventListener("pointerup", finishGesture);
      gest.addEventListener("pointercancel", function () { dragStart = null; });
    }

    if (seekSlider) {
      syncRangeVars(seekSlider);
      seekSlider.addEventListener("pointerdown", function () {
        isScrubbing = true;
        if (card) card.classList.add("is-scrubbing");
      });
      seekSlider.addEventListener("input", function () {
        state.elapsed = Number(seekSlider.value);
        syncRangeVars(seekSlider);
        updatePlayerUI(true);
      });
      function endScrub() {
        isScrubbing = false;
        if (card) card.classList.remove("is-scrubbing");
      }
      seekSlider.addEventListener("pointerup", endScrub);
      seekSlider.addEventListener("change", endScrub);
    }

    if (volSlider) {
      syncRangeVars(volSlider);
      volSlider.addEventListener("input", function () {
        state.volume = Number(volSlider.value);
        showVolumeHud();
      });
    }

    if (volHud) {
      volHud.addEventListener("pointerenter", function () {
        isVolHudHovered = true;
        clearTimeout(volHudHideTimer);
      });
      volHud.addEventListener("pointerleave", function () {
        isVolHudHovered = false;
        scheduleVolHudHide();
      });
    }

    if (downBtn) {
      downBtn.addEventListener("click", function () {
        state.volume = Math.max(0, state.volume - 10);
        showVolumeHud();
      });
    }
    if (upBtn) {
      upBtn.addEventListener("click", function () {
        state.volume = Math.min(100, state.volume + 10);
        showVolumeHud();
      });
    }
  }

  /* Accessible Roving-Tabindex + hidden="until-found" Tab Controller */
  function setupTabGroup(tablistSelector, onSelect) {
    var tablist = document.querySelector(tablistSelector);
    if (!tablist) return null;
    var tabs = [].slice.call(tablist.querySelectorAll('[role="tab"]'));

    function activateTab(tab, shouldFocus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      if (shouldFocus) tab.focus();
      onSelect(tab);
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });

    return { activateTab: activateTab, tabs: tabs };
  }

  function setupPreferencesWindow() {
    var prefsWin = document.getElementById("prefs-window");
    var prefsStage = document.getElementById("prefs-stage");
    var themeBtn = document.getElementById("prefs-theme-btn");
    var themeIcon = document.getElementById("prefs-theme-icon");
    var closeBtn = document.getElementById("prefs-close-btn");
    var reopenBtn = document.getElementById("prefs-reopen-btn");
    var panels = [].slice.call(document.querySelectorAll("[data-prefs-pane]"));

    if (closeBtn && prefsStage) {
      closeBtn.addEventListener("click", function () { prefsStage.classList.add("is-closed"); });
    }
    if (reopenBtn && prefsStage) {
      reopenBtn.addEventListener("click", function () { prefsStage.classList.remove("is-closed"); });
    }

    var tabCtrl = setupTabGroup('#settings [role="tablist"]', function (selectedTab) {
      if (prefsStage) prefsStage.classList.remove("is-closed");
      var target = selectedTab.dataset.prefsTab;
      panels.forEach(function (panel) {
        var match = panel.dataset.prefsPane === target;
        if (match) {
          panel.removeAttribute("hidden");
          panel.tabIndex = 0;
        } else {
          panel.setAttribute("hidden", "until-found");
          panel.removeAttribute("tabindex");
        }
      });
    });

    /* Reveal matching tab if browser Find-in-Page hits content inside a hidden panel */
    panels.forEach(function (panel) {
      panel.addEventListener("beforematch", function () {
        if (!tabCtrl) return;
        var key = panel.dataset.prefsPane;
        var matchingTab = tabCtrl.tabs.find(function (t) { return t.dataset.prefsTab === key; });
        if (matchingTab) tabCtrl.activateTab(matchingTab, false);
      });
    });

    document.querySelectorAll("[data-agenda-tab]").forEach(function (rowBtn) {
      rowBtn.addEventListener("click", function () {
        if (!tabCtrl) return;
        var key = rowBtn.dataset.agendaTab;
        var matchingTab = tabCtrl.tabs.find(function (t) { return t.dataset.prefsTab === key; });
        if (matchingTab) tabCtrl.activateTab(matchingTab, false);
      });
    });

    function applyPrefsTheme(isLight) {
      state.prefsLight = isLight;
      if (prefsWin) {
        prefsWin.classList.toggle("is-light", isLight);
        prefsWin.classList.toggle("is-dark", !isLight);
      }
      if (prefsStage) prefsStage.classList.toggle("is-light-stage", isLight);
      if (themeBtn) {
        themeBtn.title = isLight ? "Switch to Dark Mode" : "Switch to Light Mode";
        themeBtn.setAttribute("aria-label", isLight ? "Switch Settings preview to Dark Mode" : "Switch Settings preview to Light Mode");
      }
      if (themeIcon) {
        themeIcon.innerHTML = isLight
          ? '<path d="M20.4 13.8A8.3 8.3 0 0 1 10.2 3.6a8.5 8.5 0 1 0 10.2 10.2z" fill="currentColor" stroke="none"/>'
          : '<circle cx="12" cy="12" r="4.3" fill="currentColor" stroke="none"/><line x1="12" y1="2.2" x2="12" y2="4.4"/><line x1="12" y1="19.6" x2="12" y2="21.8"/><line x1="5.1" y1="5.1" x2="6.6" y2="6.6"/><line x1="17.4" y1="17.4" x2="18.9" y2="18.9"/><line x1="2.2" y1="12" x2="4.4" y2="12"/><line x1="19.6" y1="12" x2="21.8" y2="12"/><line x1="5.1" y1="18.9" x2="6.6" y2="17.4"/><line x1="17.4" y1="6.6" x2="18.9" y2="5.1"/>';
      }
    }

    if (themeBtn) {
      themeBtn.addEventListener("click", function () { applyPrefsTheme(!state.prefsLight); });
    }

    document.querySelectorAll("[data-pref-source]").forEach(function (btn) {
      btn.addEventListener("click", function () { setSource(btn.dataset.prefSource); });
    });

    var swHide = document.getElementById("sw-hide-controls");
    var swGest = document.getElementById("sw-enable-gestures");
    var swTop = document.getElementById("sw-always-on-top");
    if (swHide) {
      swHide.addEventListener("change", function () {
        state.hideControls = swHide.checked;
        updatePlayerUI(false);
      });
    }
    if (swGest) {
      swGest.addEventListener("change", function () {
        state.enableGestures = swGest.checked;
        updatePlayerUI(false);
      });
    }
    if (swTop) {
      swTop.addEventListener("change", function () {
        state.alwaysOnTop = swTop.checked;
        updatePlayerUI(false);
      });
    }

    var prefVol = document.getElementById("pref-volume-range");
    if (prefVol) {
      syncRangeVars(prefVol);
      prefVol.addEventListener("input", function () {
        state.volume = Number(prefVol.value);
        showVolumeHud();
      });
    }

    document.querySelectorAll("[data-pref-sleep]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSleepTimer(Number(btn.dataset.prefSleep));
      });
    });

    var prefFlipBtn = document.getElementById("pref-flip-dock-btn");
    if (prefFlipBtn) {
      prefFlipBtn.addEventListener("click", function () {
        state.lyricsOnRight = !state.lyricsOnRight;
        updatePlayerUI(false);
      });
    }
  }

  function setupLyricsGallery() {
    var stage = document.getElementById("lyrics-gallery-stage");
    var caption = document.getElementById("lyrics-gallery-caption");
    var spec = document.getElementById("lyrics-gallery-spec");

    function renderShot(key, tabId) {
      var shot = GALLERY_SHOTS[key] || GALLERY_SHOTS.left;
      if (!stage) return;
      stage.setAttribute("aria-labelledby", tabId);
      stage.innerHTML =
        '<div class="lyrics-pair-wrap ' + (shot.flipped ? "is-flipped" : "") + '">' +
          '<div class="lyrics-pair-card">' +
            '<span class="lyrics-pair-offset-badge">' + shot.offset + '</span>' +
            '<button type="button" class="lyrics-pair-line">She keep on twistin\' fingers</button>' +
            '<button type="button" class="lyrics-pair-line">Windows up, city lights faded</button>' +
            '<button type="button" class="lyrics-pair-line is-active">She just wanna party, wanna party with the boys</button>' +
            '<button type="button" class="lyrics-pair-line">I just wanna hit the hangar</button>' +
          '</div>' +
          '<div class="mini-card-frame is-square" style="width:218px;height:226px;">' +
            '<img src="assets/images/art-nitrous.jpg" alt="NITROUS cover" style="object-position:50% 54%;">' +
            '<div class="mini-card-btm-scrim"></div>' +
            '<div class="mini-card-content">' +
              '<div class="mini-card-bar"><span style="width:26%"></span></div>' +
              '<div class="mini-card-times"><span>0:39</span><span>Don Toliver</span><span>2:35</span></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      var lines = stage.querySelectorAll(".lyrics-pair-line");
      lines.forEach(function (lineBtn) {
        lineBtn.addEventListener("click", function () {
          lines.forEach(function (other) { other.classList.toggle("is-active", other === lineBtn); });
        });
      });
      if (caption) caption.textContent = shot.caption;
      if (spec) spec.textContent = shot.spec;
    }

    renderShot("left", "gal-tab-left");
    setupTabGroup('#lyrics [role="tablist"]', function (tab) {
      renderShot(tab.dataset.lyricsShot, tab.id);
    });
  }

  function setupClock() {
    var clockEl = document.getElementById("taskbar-clock");
    var navClockEl = document.getElementById("nav-clock");
    function tickClock() {
      var now = new Date();
      var txt = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      if (clockEl) clockEl.textContent = txt;
      if (navClockEl) navClockEl.textContent = txt.toUpperCase();
    }
    tickClock();
    setInterval(tickClock, 30000);
  }

  function setupScrollProgress() {
    var fill = document.getElementById("scroll-progress-fill");
    var pctEl = document.getElementById("nav-scroll-pct");
    if (!fill && !pctEl) return;
    function syncProgress() {
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      var pct = Math.round(ratio * 100);
      if (fill) fill.style.width = Math.max(10, pct) + "%";
      if (pctEl) pctEl.textContent = pct + "%";
    }
    syncProgress();
    window.addEventListener("scroll", syncProgress, { passive: true });
    window.addEventListener("resize", syncProgress, { passive: true });
  }

  function setupNavSectionToggle() {
    var headerEl = document.querySelector(".cb-bar");
    var link = document.getElementById("nav-section-link");
    var brandLink = document.querySelector('.cb-bar__brand[href="#top"]');
    if (!link) return;

    var stages = [
      { key: "widget",   el: document.getElementById("widget"),   href: "#widget",   num: "01", lbl: "WIDGET",   aria: "Jump to Widget section",   isLanding: false },
      { key: "lyrics",   el: document.getElementById("lyrics"),   href: "#lyrics",   num: "02", lbl: "LYRICS",   aria: "Jump to Lyrics section",   isLanding: false },
      { key: "settings", el: document.getElementById("settings"), href: "#settings", num: "03", lbl: "SETTINGS", aria: "Jump to Settings section", isLanding: false },
      { key: "controls", el: document.getElementById("controls"), href: "#controls", num: "04", lbl: "GESTURES", aria: "Jump to Gestures section", isLanding: false }
    ];
    if (stages.some(function (s) { return !s.el; })) return;

    var landingStage = { key: "landing", el: null, href: "#top", num: "00 ↑", lbl: "LANDING", aria: "Back to landing section", isLanding: true };
    var numEl = link.querySelector(".cb-bar__num");
    var lblEl = link.querySelector(".cb-bar__lbl");
    var currentStage = null;

    function scrollBehaviorMode() {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    }

    function resolveNextStage() {
      var barH = headerEl ? headerEl.getBoundingClientRect().height : 64;
      var triggerY = barH + Math.min(180, Math.round(window.innerHeight * 0.22));
      var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
      if (atBottom) return landingStage;

      for (var i = 0; i < stages.length; i++) {
        if (stages[i].el.getBoundingClientRect().top > triggerY) return stages[i];
      }
      return landingStage;
    }

    function syncSectionLink() {
      var next = resolveNextStage();
      if (currentStage && currentStage.key === next.key) return;
      currentStage = next;

      link.classList.toggle("is-landing", next.isLanding);
      link.setAttribute("href", next.href);
      link.setAttribute("aria-label", next.aria);
      if (numEl) numEl.textContent = next.num;
      if (lblEl) {
        lblEl.textContent = next.lbl;
        if (window.MUSWIN_MOTION && window.MUSWIN_MOTION.scramble) {
          window.MUSWIN_MOTION.scramble(lblEl, 220, next.lbl);
        }
      }
    }

    link.addEventListener("click", function (e) {
      e.preventDefault();
      var target = currentStage || resolveNextStage();
      var behavior = scrollBehaviorMode();
      if (target.el) target.el.scrollIntoView({ behavior: behavior, block: "start" });
      else window.scrollTo({ top: 0, behavior: behavior });
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", target.href);
    });

    if (brandLink) {
      brandLink.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehaviorMode() });
        if (window.history && window.history.replaceState) window.history.replaceState(null, "", "#top");
      });
    }

    syncSectionLink();
    window.addEventListener("scroll", syncSectionLink, { passive: true });
    window.addEventListener("resize", syncSectionLink, { passive: true });
  }

  /* Native Modal <dialog> Navigation Drawer */
  function setupGridDrawer() {
    var btn = document.getElementById("menu-toggle-btn");
    var drawer = document.getElementById("cb-drawer");
    var closeBtn = document.getElementById("drawer-close-btn");
    if (!btn || !drawer) return;

    function openDrawer() {
      if (drawer.open) return;
      drawer.showModal();
      btn.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }

    function closeDrawer() {
      if (!drawer.open) return;
      drawer.close();
      btn.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", function () {
      if (drawer.open) closeDrawer();
      else openDrawer();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) closeDrawer();
    });

    drawer.addEventListener("close", function () {
      btn.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeDrawer();
      });
    });
  }

  function setupScrollReveals() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -24px 0px" });
    els.forEach(function (el) { observer.observe(el); });
  }

  function setupTrackpadDemo() {
    var pad = document.getElementById("interactive-trackpad");
    var msg = document.getElementById("trackpad-gesture-msg");
    if (!pad) return;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var startVol = state.volume;
    var swipeHandled = false;

    pad.addEventListener("pointerdown", function (e) {
      dragging = true;
      swipeHandled = false;
      startX = e.clientX;
      startY = e.clientY;
      startVol = state.volume;
      pad.setPointerCapture(e.pointerId);
    });

    pad.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;

      if (!swipeHandled && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        swipeHandled = true;
        var next = dx < 0;
        selectTrack(state.trackIdx + (next ? 1 : -1), false, true);
        var activeTrack = TRACKS[state.trackIdx];
        if (msg) msg.textContent = (next ? "NEXT TRACK → " : "← PREV TRACK: ") + activeTrack.title.toUpperCase();
        showToast(next ? "Next Track" : "Previous Track", next ? "forward" : "backward");
      } else if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
        var deltaVol = Math.round(-dy * 0.45);
        var nextVol = Math.max(0, Math.min(100, startVol + deltaVol));
        if (nextVol !== state.volume) {
          state.volume = nextVol;
          showVolumeHud();
          if (msg) msg.textContent = "APP VOLUME: " + nextVol + "%";
        }
      }
    });

    pad.addEventListener("wheel", function (e) {
      e.preventDefault();
      var delta = e.deltaY < 0 ? 4 : -4;
      state.volume = Math.max(0, Math.min(100, state.volume + delta));
      showVolumeHud();
      if (msg) msg.textContent = "WHEEL MIXER: " + state.volume + "%";
    }, { passive: false });

    function endDrag() { dragging = false; }
    pad.addEventListener("pointerup", endDrag);
    pad.addEventListener("pointercancel", endDrag);
  }

  function setupBindings() {
    document.querySelectorAll(".track-chip[data-track-index]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        selectTrack(Number(chip.dataset.trackIndex), false, true);
      });
    });

    document.querySelectorAll('[data-action="play"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.isPlaying = !state.isPlaying;
        updatePlayerUI(false);
        showToast(state.isPlaying ? "Playing" : "Paused", state.isPlaying ? "play" : "pause");
      });
    });
    document.querySelectorAll('[data-action="next"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectTrack(state.trackIdx + 1, false, true);
        showToast("Next Track", "forward");
      });
    });
    document.querySelectorAll('[data-action="prev"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectTrack(state.trackIdx - 1, false, true);
        showToast("Previous Track", "backward");
      });
    });

    var trayBtn = document.getElementById("tray-toggle-btn");
    var closeTool = document.getElementById("btn-tool-close");
    var summonBtn = document.getElementById("summon-panel-btn");
    if (trayBtn) trayBtn.addEventListener("click", togglePanel);
    if (closeTool) closeTool.addEventListener("click", togglePanel);
    if (summonBtn) summonBtn.addEventListener("click", togglePanel);

    var lyricsBtn = document.getElementById("btn-tool-lyrics");
    var toolbarLyricsBtn = document.getElementById("toolbar-lyrics-btn");
    function toggleLyrics() {
      state.showLyrics = !state.showLyrics;
      updatePlayerUI(true);
    }
    if (lyricsBtn) lyricsBtn.addEventListener("click", toggleLyrics);
    if (toolbarLyricsBtn) toolbarLyricsBtn.addEventListener("click", toggleLyrics);

    var dockSideBtn = document.getElementById("toolbar-dockside-btn");
    if (dockSideBtn) {
      dockSideBtn.addEventListener("click", function () {
        state.lyricsOnRight = !state.lyricsOnRight;
        updatePlayerUI(false);
        showToast(state.lyricsOnRight ? "Lyrics Docked Right" : "Lyrics Docked Left");
      });
    }

    var hideCtrlBtn = document.getElementById("toolbar-hide-ctrl-btn");
    if (hideCtrlBtn) {
      hideCtrlBtn.addEventListener("click", function () {
        state.hideControls = !state.hideControls;
        updatePlayerUI(false);
        showToast(state.hideControls ? "Gesture-Only Mode" : "Playback Controls Shown");
      });
    }

    var pinBtn = document.getElementById("btn-tool-pin");
    if (pinBtn) {
      pinBtn.addEventListener("click", function () {
        state.alwaysOnTop = !state.alwaysOnTop;
        updatePlayerUI(false);
        showToast(state.alwaysOnTop ? "Pinned Always on Top" : "Unpinned");
      });
    }

    var card = document.getElementById("hero-player-card");
    var sleepModal = document.getElementById("hero-sleep-modal");
    var sleepBtn = document.getElementById("btn-tool-sleep");
    var settingsModal = document.getElementById("hero-settings-modal");
    var settingsToolBtn = document.getElementById("btn-tool-settings");
    var settingsCloseBtn = document.getElementById("hero-settings-close");

    function syncCardModalState() {
      var sleepOpen = Boolean(sleepModal && !sleepModal.hidden);
      var settingsOpen = Boolean(settingsModal && !settingsModal.hidden);
      if (card) card.classList.toggle("has-modal-open", sleepOpen || settingsOpen);
    }

    function openSleepModal() {
      if (!sleepModal) return;
      if (settingsModal) settingsModal.hidden = true;
      sleepModal.hidden = false;
      syncCardModalState();
    }

    function closeSleepModal(restoreFocus) {
      if (!sleepModal || sleepModal.hidden) return;
      sleepModal.hidden = true;
      syncCardModalState();
      if (restoreFocus && sleepBtn) sleepBtn.focus();
    }

    function openCardSettingsModal(isKeyboard) {
      if (!settingsModal) return;
      if (sleepModal) sleepModal.hidden = true;
      settingsModal.hidden = false;
      syncCardModalState();
      if (isKeyboard && settingsCloseBtn) settingsCloseBtn.focus();
    }

    function closeCardSettingsModal(restoreFocus) {
      if (!settingsModal || settingsModal.hidden) return;
      settingsModal.hidden = true;
      syncCardModalState();
      if (restoreFocus && settingsToolBtn) settingsToolBtn.focus();
    }

    if (sleepBtn && sleepModal) {
      sleepBtn.addEventListener("click", openSleepModal);
    }
    if (sleepModal) {
      sleepModal.addEventListener("click", function (e) {
        if (e.target === sleepModal) closeSleepModal(e.detail === 0);
      });
    }
    document.querySelectorAll("[data-sleep-opt]").forEach(function (opt) {
      opt.addEventListener("click", function (e) {
        setSleepTimer(Number(opt.dataset.sleepOpt));
        closeSleepModal(e.detail === 0);
      });
    });

    if (settingsToolBtn && settingsModal) {
      settingsToolBtn.addEventListener("click", function (e) { openCardSettingsModal(e.detail === 0); });
    }
    if (settingsCloseBtn) {
      settingsCloseBtn.addEventListener("click", function (e) { closeCardSettingsModal(e.detail === 0); });
    }
    if (settingsModal) {
      settingsModal.addEventListener("click", function (e) {
        if (e.target === settingsModal) closeCardSettingsModal(e.detail === 0);
      });
    }

    var cardSwHide = document.getElementById("card-sw-hide-controls");
    var cardSwGest = document.getElementById("card-sw-enable-gestures");
    var cardSwTop = document.getElementById("card-sw-always-on-top");
    if (cardSwHide) {
      cardSwHide.addEventListener("change", function () {
        state.hideControls = cardSwHide.checked;
        updatePlayerUI(false);
      });
    }
    if (cardSwGest) {
      cardSwGest.addEventListener("change", function () {
        state.enableGestures = cardSwGest.checked;
        updatePlayerUI(false);
      });
    }
    if (cardSwTop) {
      cardSwTop.addEventListener("change", function () {
        state.alwaysOnTop = cardSwTop.checked;
        updatePlayerUI(false);
      });
    }

    document.querySelectorAll("[data-set-source]").forEach(function (btn) {
      btn.addEventListener("click", function () { setSource(btn.dataset.setSource); });
    });

    var volBtn = document.getElementById("toolbar-vol-btn");
    if (volBtn) {
      volBtn.addEventListener("click", function () {
        var steps = [40, 60, 80, 92, 100];
        var nextIdx = (steps.indexOf(state.volume) + 1) % steps.length;
        state.volume = steps[nextIdx];
        showVolumeHud();
      });
    }

    /* Offset steppers (Hero Lyrics Card + In-Card Settings + #settings Lyrics Sync Tab) */
    ["hero-offset-minus", "card-offset-minus", "pref-offset-minus"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", function () { nudgeLyricsOffset(-50); });
    });
    ["hero-offset-plus", "card-offset-plus", "pref-offset-plus"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", function () { nudgeLyricsOffset(50); });
    });
    ["hero-offset-reset", "card-offset-reset", "pref-offset-reset"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", function () { nudgeLyricsOffset(0); });
    });

    /* Jump from #widget 3-column showcase back to stage */
    document.querySelectorAll("[data-jump-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.dataset.jumpStage;
        state.isPanelVisible = true;
        if (mode === "lyrics") state.showLyrics = true;
        updatePlayerUI(true);
        var topEl = document.getElementById("top");
        if (topEl) topEl.scrollIntoView({ behavior: "smooth" });
        if (mode === "gestures") {
          setTimeout(function () {
            showVolumeHud();
            showToast("Drag ↔ Skip · Scroll ↕ Vol", "forward");
          }, 420);
        }
      });
    });

    /* Marquee Pause Toggle (WCAG 2.2.2 Pause, Stop, Hide) */
    var pauseBtn = document.getElementById("marquee-pause-btn");
    var marqueeTrack = document.getElementById("marquee-track");
    var dotTrack = document.querySelector(".cb-dotrun__track");
    if (pauseBtn && marqueeTrack) {
      var isPaused = false;
      pauseBtn.addEventListener("click", function () {
        isPaused = !isPaused;
        marqueeTrack.classList.toggle("is-paused", isPaused);
        if (dotTrack) dotTrack.classList.toggle("is-paused", isPaused);
        pauseBtn.textContent = isPaused ? "PLAY" : "PAUSE";
        pauseBtn.setAttribute("aria-label", isPaused ? "Resume decorative marquee motion" : "Pause decorative marquee motion");
      });
    }

    var copyBtn = document.getElementById("copy-clone-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var cmd = "cd muswin-rs\ncargo run --release\n\n# Or Tauri NSIS installer:\nnpm install\nnpm run tauri build";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cmd).then(function () {
            copyBtn.textContent = "Copied";
            setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
          });
        }
      });
    }

    document.querySelectorAll("[data-kbd-trigger]").forEach(function (row) {
      row.addEventListener("click", function () {
        var action = row.dataset.kbdTrigger;
        row.classList.add("is-lit");
        setTimeout(function () { row.classList.remove("is-lit"); }, 450);
        if (action === "summon") togglePanel();
        else if (action === "play") {
          state.isPlaying = !state.isPlaying;
          updatePlayerUI(false);
          showToast(state.isPlaying ? "Playing" : "Paused", state.isPlaying ? "play" : "pause");
        } else if (action === "next") {
          selectTrack(state.trackIdx + 1, false, true);
          showToast("Next Track", "forward");
        } else if (action === "lyrics") {
          state.showLyrics = !state.showLyrics;
          updatePlayerUI(true);
        } else if (action === "sleep") {
          if (sleepModal) sleepModal.hidden = false;
          var topEl = document.getElementById("top");
          if (topEl) topEl.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (e.key === "Escape") {
        if (sleepModal && !sleepModal.hidden) { closeSleepModal(true); return; }
        if (settingsModal && !settingsModal.hidden) { closeCardSettingsModal(true); return; }
      }
      if (tag === "input" || tag === "textarea") return;
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        togglePanel();
      }
    });
  }

  function startTicker() {
    setInterval(function () {
      if (!state.isPlaying || isScrubbing) return;
      state.elapsed += 0.5;
      var dur = TRACKS[state.trackIdx].duration;
      if (state.elapsed >= dur) {
        selectTrack(state.trackIdx + 1, true, true);
        return;
      }
      updatePlayerUI(false);
    }, 500);
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderLyricsLines();
    setupCardInteractions();
    setupClock();
    setupPreferencesWindow();
    setupLyricsGallery();
    setupScrollProgress();
    setupNavSectionToggle();
    setupGridDrawer();
    setupScrollReveals();
    setupTrackpadDemo();
    setupBindings();
    updateVolumeReadouts();
    updateOffsetDisplays();
    updateSleepDisplays();
    updatePlayerUI(true);
    showSongToast(TRACKS[state.trackIdx]);
    startTicker();
  });
})();
