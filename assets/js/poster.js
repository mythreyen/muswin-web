(function () {
  "use strict";

  var FORMATS = {
    landscape: {
      w: 1680,
      h: 1200,
      meta: "[ POSTER · 1680×1200 ISO 7:5 · PRINT READY ]",
      stageTiles: { width: 867, height: 1200, cellPx: 22, phase: 1.2 },
      accentTiles: { width: 48, height: 1200, cellPx: 16, phase: 2.3 }
    },
    portrait: {
      w: 1200,
      h: 1680,
      meta: "[ POSTER · 1200×1680 ISO 5:7 · PRINT READY ]",
      stageTiles: { width: 1200, height: 835, cellPx: 24, phase: 1.2 },
      accentTiles: { width: 1200, height: 48, cellPx: 16, phase: 2.3 }
    }
  };

  var currentFormat = "landscape";
  var params = new URLSearchParams(window.location.search);
  if (params.get("format") === "portrait") {
    currentFormat = "portrait";
  }
  document.documentElement.classList.toggle("is-landscape", currentFormat === "landscape");

  var TRACKS = {
    nitrous: {
      title: "Party With The Boys",
      artist: "Don Toliver",
      art: "assets/images/art-nitrous.jpg",
      pos: "50% 54%",
      elapsed: "0:39",
      duration: "2:35",
      progress: "26%",
      source: "SMTC · Spotify",
      lyrics: [
        { cls: "is-past", txt: "Pull up on the strip when the night call" },
        { cls: "is-active", txt: "She just wanna party, wanna party with the boys" },
        { cls: "", txt: "Windows all tinted while the bass drop low" },
        { cls: "", txt: "Midnight chrome underneath the city glow" }
      ]
    },
    gnx: {
      title: "luther",
      artist: "Kendrick Lamar & SZA",
      art: "assets/images/art-gnx.jpg",
      pos: "50% 42%",
      elapsed: "1:01",
      duration: "2:58",
      progress: "34%",
      source: "SMTC · Apple Music",
      lyrics: [
        { cls: "is-past", txt: "If this world were mine" },
        { cls: "is-active", txt: "In this world, concrete flowers grow" },
        { cls: "", txt: "Heartache, she only doin' what she know" },
        { cls: "", txt: "Weekends, get it poppin' on the low" }
      ]
    },
    music: {
      title: "RATHER LIE",
      artist: "Playboi Carti & The Weeknd",
      art: "assets/images/art-music.jpg",
      pos: "50% 50%",
      elapsed: "0:58",
      duration: "3:30",
      progress: "28%",
      source: "SMTC · Browser",
      lyrics: [
        { cls: "is-past", txt: "You don't gotta say too much" },
        { cls: "is-active", txt: "I'd rather lie than to lose you, girl" },
        { cls: "", txt: "Every time I step inside the room" },
        { cls: "", txt: "Caught between the shadow and the truth" }
      ]
    }
  };

  var STOPS = [
    [10, 14, 24],
    [19, 32, 74],
    [35, 62, 162],
    [59, 91, 219],
    [130, 162, 246],
    [232, 236, 248]
  ];

  function mixStop(t) {
    var v = Math.max(0, Math.min(1, t)) * (STOPS.length - 1);
    var idx = Math.floor(v);
    var frac = v - idx;
    var a = STOPS[idx];
    var b = STOPS[Math.min(idx + 1, STOPS.length - 1)];
    return [
      Math.round(a[0] + (b[0] - a[0]) * frac),
      Math.round(a[1] + (b[1] - a[1]) * frac),
      Math.round(a[2] + (b[2] - a[2]) * frac)
    ];
  }

  function hash2(c, r) {
    var n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function mountPosterTiles(canvas, opts) {
    if (!canvas) return null;
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var w = opts.width;
    var h = opts.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    var cellPx = opts.cellPx || 18;
    var cols = Math.ceil(w / cellPx);
    var rows = Math.ceil(h / cellPx);
    var pointerX = -9999;
    var pointerY = -9999;
    var hovering = false;

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#090b10";
      ctx.fillRect(0, 0, w, h);

      var pad = 1.6;
      var rad = 2.6;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var cx = c * cellPx + cellPx * 0.5;
          var cy = r * cellPx + cellPx * 0.5;
          var nx = c / Math.max(1, cols - 1);
          var ny = r / Math.max(1, rows - 1);

          var wave =
            0.46 * Math.sin(nx * Math.PI * 2.4 + opts.phase) +
            0.28 * Math.cos((nx * 5.2 - ny * 2.1) + opts.phase * 1.4) +
            (hash2(c, r) - 0.5) * 0.34;
          var level = Math.max(0.05, Math.min(0.98, 0.42 + wave * 0.52));

          var scale = 1;
          var ox = 0;
          var oy = 0;

          if (hovering) {
            var dx = cx - pointerX;
            var dy = cy - pointerY;
            var dist = Math.hypot(dx, dy);
            var radPx = cellPx * 4.4;
            if (dist < radPx) {
              var fall = 1 - dist / radPx;
              fall = fall * fall * (3 - 2 * fall);
              level = Math.min(1, level + fall * 0.46);
              scale = 1 - fall * 0.24;
              var push = dist > 0.1 ? (fall * 3.8) / dist : 0;
              ox = dx * push;
              oy = dy * push;
            }
          }

          var size = (cellPx - pad * 2) * scale;
          var x = cx - size * 0.5 + ox;
          var y = cy - size * 0.5 + oy;
          var col = mixStop(level);

          ctx.fillStyle = "rgb(" + col[0] + "," + col[1] + "," + col[2] + ")";
          ctx.beginPath();
          ctx.roundRect(x, y, size, size, rad);
          ctx.fill();

          ctx.fillStyle = "rgba(" + Math.min(255, col[0] + 22) + "," + Math.min(255, col[1] + 26) + "," + Math.min(255, col[2] + 34) + ",0.72)";
          ctx.beginPath();
          ctx.arc(x + size * 0.5, y + size * 0.5, size * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    draw();

    canvas.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - r.left) * w) / r.width;
      pointerY = ((e.clientY - r.top) * h) / r.height;
      hovering = true;
      draw();
    });
    canvas.addEventListener("pointerleave", function () {
      hovering = false;
      draw();
    });
  }

  function applyTrack(key) {
    var tr = TRACKS[key] || TRACKS.nitrous;
    var art = document.getElementById("poster-win-art");
    var title = document.getElementById("poster-win-title");
    var artist = document.getElementById("poster-win-artist");
    var elapsed = document.getElementById("poster-win-elapsed");
    var duration = document.getElementById("poster-win-duration");
    var bar = document.getElementById("poster-win-bar");
    var mbTrack = document.getElementById("poster-mb-track");
    var mbSource = document.getElementById("poster-mb-source");
    var lyrBox = document.getElementById("poster-lyrics-lines");

    if (art) {
      art.src = tr.art;
      art.style.objectPosition = tr.pos;
    }
    if (title) title.textContent = tr.title;
    if (artist) artist.textContent = tr.artist;
    if (elapsed) elapsed.textContent = tr.elapsed;
    if (duration) duration.textContent = tr.duration;
    if (bar) bar.style.width = tr.progress;
    if (mbTrack) mbTrack.textContent = "MusWin · " + tr.title;
    if (mbSource) mbSource.textContent = tr.source;
    if (lyrBox) {
      lyrBox.innerHTML = tr.lyrics
        .map(function (line) {
          return '<div class="p-lyr ' + line.cls + '">' + line.txt + "</div>";
        })
        .join("");
    }

    document.querySelectorAll("[data-poster-track]").forEach(function (btn) {
      btn.classList.toggle("pt-btn--cobalt", btn.dataset.posterTrack === key);
    });
  }

  function fitScaleBox() {
    var stage = document.getElementById("poster-scale-stage");
    var box = document.getElementById("poster-scale-box");
    var toolbar = document.querySelector(".poster-toolbar");
    if (!stage || !box) return;
    var cfg = FORMATS[currentFormat];
    var padX = window.innerWidth <= 760 ? 24 : 48;
    var toolbarH = toolbar ? toolbar.offsetHeight : 56;
    var availW = Math.max(280, window.innerWidth - padX);
    var availH = Math.max(280, window.innerHeight - toolbarH - 56);
    var scale = currentFormat === "landscape"
      ? Math.min(1, availW / cfg.w, availH / cfg.h)
      : Math.min(1, availW / cfg.w);
    stage.style.width = Math.floor(cfg.w * scale) + "px";
    stage.style.height = Math.floor(cfg.h * scale) + "px";
    box.style.transform = "scale(" + scale.toFixed(5) + ")";
  }

  function applyFormat(fmt) {
    currentFormat = fmt === "portrait" ? "portrait" : "landscape";
    var isLand = currentFormat === "landscape";
    var cfg = FORMATS[currentFormat];

    document.documentElement.classList.toggle("is-landscape", isLand);
    var box = document.getElementById("poster-scale-box");
    var sheet = document.getElementById("poster-sheet");
    if (box) box.classList.toggle("is-landscape", isLand);
    if (sheet) sheet.classList.toggle("is-landscape", isLand);

    var metaEl = document.getElementById("poster-meta-spec");
    if (metaEl) metaEl.textContent = cfg.meta;

    var pageStyle = document.getElementById("poster-print-page-style");
    if (pageStyle) {
      pageStyle.textContent = "@page { size: " + cfg.w + "px " + cfg.h + "px; margin: 0; }";
    }

    document.querySelectorAll("[data-poster-format]").forEach(function (btn) {
      btn.classList.toggle("pt-btn--cobalt", btn.dataset.posterFormat === currentFormat);
    });

    mountPosterTiles(document.getElementById("poster-tiles-backdrop"), cfg.stageTiles);
    mountPosterTiles(document.getElementById("poster-tiles-bot"), cfg.accentTiles);
    fitScaleBox();
  }

  function init() {
    applyFormat(currentFormat);
    applyTrack(params.get("track") || "nitrous");
    window.addEventListener("resize", fitScaleBox, { passive: true });

    document.querySelectorAll("[data-poster-format]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyFormat(btn.dataset.posterFormat); });
    });
    document.querySelectorAll("[data-poster-track]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyTrack(btn.dataset.posterTrack); });
    });

    var printBtn = document.getElementById("poster-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () { window.print(); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
