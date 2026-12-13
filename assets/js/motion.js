/* ==========================================================================
   MusWin Website — Kinetic Motion System
   Hero mask reveal, scroll-velocity tilt, progressive ink sweep, blinking eye,
   3D card tilt, terminal decode scramble, KPI counters, and reticle cursor.
   ========================================================================== */
(function () {
  "use strict";

  var reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var GLYPHS = "!<>-_\\/[]{}=+*^?#%01";

  var stats = {
    reducedMotion: !!reducedMotion,
    scrollVel: 0,
  };

  function findScrambleTarget(el) {
    if (!el) return null;
    if (el.hasAttribute("data-scramble-target")) return el;
    var inner = el.querySelector("[data-scramble-target]");
    return inner || el;
  }

  function runScramble(el, durationMs, explicitText) {
    var target = findScrambleTarget(el);
    if (!target) return;

    if (typeof explicitText === "string" && explicitText.length) {
      target.dataset.scrambleOrig = explicitText;
    }

    var sourceText = target.dataset.scrambleOrig;
    if (!sourceText) {
      sourceText = target.textContent;
      target.dataset.scrambleOrig = sourceText;
    }

    if (reducedMotion || !sourceText || sourceText.length < 2) {
      target.textContent = sourceText;
      return;
    }

    if (target._scrambleRaf) {
      cancelAnimationFrame(target._scrambleRaf);
      target._scrambleRaf = 0;
    }

    var dur = durationMs || Math.min(360, Math.max(190, sourceText.length * 20));
    var start = performance.now();
    var lockedWidth = target.getBoundingClientRect().width;
    if (lockedWidth > 0 && getComputedStyle(target).display === "inline") {
      target.style.display = "inline-block";
    }
    if (lockedWidth > 0) {
      target.style.minWidth = Math.ceil(lockedWidth) + "px";
    }

    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var settled = Math.floor(p * sourceText.length);
      var out = "";

      for (var i = 0; i < sourceText.length; i++) {
        var ch = sourceText[i];
        if (ch === " " || ch === "·" || i < settled) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      target.textContent = out;

      if (p < 1) {
        target._scrambleRaf = requestAnimationFrame(step);
      } else {
        target.textContent = sourceText;
        target.style.minWidth = "";
        target._scrambleRaf = 0;
      }
    }

    target._scrambleRaf = requestAnimationFrame(step);
  }

  function mountScramble() {
    document.addEventListener("pointerenter", function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest("[data-scramble]") : null;
      if (!trigger) return;
      if (trigger._scrambleHoverCooldown && performance.now() - trigger._scrambleHoverCooldown < 180) {
        return;
      }
      trigger._scrambleHoverCooldown = performance.now();
      runScramble(trigger, 280);
    }, true);
  }

  function mountCursor() {
    if (reducedMotion) return;
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    var el = document.createElement("div");
    el.className = "cb-cursor";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);

    var targetX = -100;
    var targetY = -100;
    var curX = -100;
    var curY = -100;
    var hasPointer = false;
    var rafId = 0;

    function classifyTarget(node) {
      if (!node || !node.closest) {
        el.classList.remove("is-interactive", "is-tile", "is-dim");
        return;
      }
      var inMockup = node.closest("#hero-stage, #prefs-window, #lyrics-gallery-stage, #interactive-trackpad");
      var overTile = node.closest(".field-root, .field, .cb-pill-btn");
      var overInteractive = node.closest("a, button, [data-scramble], .shortcut-row, .prefs-tab, .cb-layout-panel");

      el.classList.toggle("is-dim", !!inMockup && !node.closest(".cb-pill-btn"));
      el.classList.toggle("is-tile", !!overTile);
      el.classList.toggle("is-interactive", !overTile && !!overInteractive && !inMockup);
    }

    function tick() {
      var dx = targetX - curX;
      var dy = targetY - curY;
      curX += dx * 0.2;
      curY += dy * 0.2;
      el.style.transform = "translate3d(" + curX.toFixed(1) + "px, " + curY.toFixed(1) + "px, 0)";
      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasPointer) {
        hasPointer = true;
        curX = targetX;
        curY = targetY;
        el.classList.add("is-visible");
      }
      classifyTarget(e.target);
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      hasPointer = false;
      el.classList.remove("is-visible");
    });
  }

  function mountStatementChips() {
    var chip = document.getElementById("stmt-eye-chip");
    var pupil = document.getElementById("stmt-eye-pupil");
    var lidTop = document.getElementById("stmt-eye-lid-top");
    var lidBot = document.getElementById("stmt-eye-lid-bot");
    var eqChip = document.getElementById("stmt-eq-chip");
    var eqBars = eqChip ? [].slice.call(eqChip.querySelectorAll(".chip-eq-bars i")) : [];
    var barBaseHeights = [10, 22, 14, 20, 9];

    if (!chip || !pupil || !lidTop || !lidBot) return;

    var eyeInView = false;
    var eyeWoken = false;
    var curPx = 0;
    var curPy = 0;
    var tgtPx = 0;
    var tgtPy = 0;
    var lastMoveTs = 0;
    var blinkTimer = 0;
    var eyeRaf = 0;

    function applyLids(openAmount) {
      var closedFraction = 1 - Math.max(0, Math.min(1, openAmount));
      var h = (closedFraction * 11.2).toFixed(2);
      lidTop.setAttribute("height", h);
      lidBot.setAttribute("y", (22 - closedFraction * 11.2).toFixed(2));
      lidBot.setAttribute("height", h);
    }

    if (reducedMotion) {
      applyLids(1);
      return;
    }

    applyLids(0);

    function triggerBlink(isDouble) {
      if (!eyeInView || reducedMotion) return;
      var t0 = performance.now();
      var singleDur = 170;

      function animBlink(now) {
        var elapsed = now - t0;
        if (elapsed < singleDur) {
          var half = singleDur * 0.5;
          var blinkScale = elapsed < half ? 1 - elapsed / half : (elapsed - half) / half;
          applyLids(blinkScale);
          requestAnimationFrame(animBlink);
        } else {
          applyLids(1);
          if (isDouble) {
            setTimeout(function () { triggerBlink(false); }, 90);
          }
        }
      }
      requestAnimationFrame(animBlink);
    }

    function scheduleNextBlink() {
      clearTimeout(blinkTimer);
      var delay = 2500 + Math.random() * 2600;
      blinkTimer = setTimeout(function () {
        triggerBlink(Math.random() < 0.24);
        scheduleNextBlink();
      }, delay);
    }

    function updatePupilStep(now) {
      if (!eyeInView) {
        eyeRaf = 0;
        return;
      }

      if (now - lastMoveTs > 2300) {
        tgtPx = Math.sin(now * 0.0014) * 5.2;
        tgtPy = Math.cos(now * 0.0019) * 1.4;
      }

      curPx += (tgtPx - curPx) * 0.16;
      curPy += (tgtPy - curPy) * 0.16;
      pupil.setAttribute("transform", "translate(" + curPx.toFixed(2) + " " + curPy.toFixed(2) + ")");

      if (eqBars.length) {
        var surge = Math.min(0.65, Math.abs(stats.scrollVel || 0) * 0.00055);
        for (var i = 0; i < eqBars.length; i++) {
          var wave = 0.72 + 0.48 * Math.sin(now * 0.0072 + i * 1.15) + surge;
          eqBars[i].style.height = Math.max(5, Math.min(24, barBaseHeights[i] * wave)).toFixed(1) + "px";
        }
      }

      eyeRaf = requestAnimationFrame(updatePupilStep);
    }

    function wakeEye() {
      if (eyeWoken) return;
      eyeWoken = true;
      var t0 = performance.now();
      function openStep(now) {
        var p = Math.min(1, (now - t0) / 380);
        var eased = 1 - Math.pow(1 - p, 3);
        applyLids(eased);
        if (p < 1) requestAnimationFrame(openStep);
        else {
          applyLids(1);
          scheduleNextBlink();
        }
      }
      requestAnimationFrame(openStep);
    }

    window.addEventListener("pointermove", function (e) {
      if (!eyeInView) return;
      lastMoveTs = performance.now();
      var r = chip.getBoundingClientRect();
      var cx = r.left + r.width * 0.5;
      var cy = r.top + r.height * 0.5;
      var dx = e.clientX - cx;
      var dy = e.clientY - cy;
      var dist = Math.hypot(dx, dy) || 1;
      var reach = Math.min(1, dist / 260);
      tgtPx = (dx / dist) * 6.8 * reach;
      tgtPy = (dy / dist) * 3.0 * reach;
    }, { passive: true });

    chip.addEventListener("click", function () { triggerBlink(true); });
    chip.addEventListener("pointerenter", function () { triggerBlink(false); });
    if (eqChip) {
      eqChip.addEventListener("pointerenter", function () { stats.scrollVel = 700; });
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          eyeInView = entry.isIntersecting;
          if (eyeInView) {
            wakeEye();
            if (!eyeRaf) eyeRaf = requestAnimationFrame(updatePupilStep);
          } else {
            clearTimeout(blinkTimer);
          }
        });
      }, { threshold: 0.05 });
      observer.observe(chip);
    } else {
      eyeInView = true;
      wakeEye();
      eyeRaf = requestAnimationFrame(updatePupilStep);
    }
  }

  function mountScrollMotion() {
    var tiltGroups = [].slice.call(document.querySelectorAll("[data-tilt]")).map(function (el) {
      var lines = [].slice.call(el.querySelectorAll(":scope > .tilt-line, :scope > .cb-statement__row, :scope > li"));
      if (!lines.length) lines = [el];
      return {
        root: el,
        lines: lines.map(function (node) { return { el: node, angle: 0, vel: 0 }; })
      };
    });

    var fxRoots = [].slice.call(document.querySelectorAll("[data-titlefx]")).map(function (root) {
      if (!reducedMotion) root.classList.add("is-fx-mounted");
      return { root: root, phrases: [].slice.call(root.querySelectorAll(".fx-phrase")) };
    });

    var rings = [].slice.call(document.querySelectorAll(".cb-ring"));
    var ringFactors = [0.08, -0.07, 0.1];

    if (reducedMotion) return;

    var lastScrollY = window.scrollY;
    var lastTime = performance.now();
    var smoothVel = 0;
    var rafId = 0;

    function updateRings(y) {
      for (var i = 0; i < rings.length; i++) {
        var deg = Number(((y * ringFactors[i % ringFactors.length]) % 360).toFixed(2));
        rings[i].style.setProperty("--ring-rot", deg + "deg");
      }
    }

    function updateTitleFx(vh) {
      var startRatio = 0.92;
      var endRatio = 0.44;
      for (var g = 0; g < fxRoots.length; g++) {
        var phrases = fxRoots[g].phrases;
        for (var i = 0; i < phrases.length; i++) {
          var pRect = phrases[i].getBoundingClientRect();
          var progress = (startRatio * vh - pRect.top) / ((startRatio - endRatio) * vh);
          progress = Math.max(0.28, Math.min(1, progress));
          phrases[i].style.setProperty("--fx", progress.toFixed(3));
        }
      }
    }

    function step(now) {
      var curY = window.scrollY;
      var dt = Math.max(8, Math.min(48, now - lastTime));
      var dy = curY - lastScrollY;
      lastScrollY = curY;
      lastTime = now;

      var instVel = (dy / dt) * 16;
      smoothVel += (instVel - smoothVel) * 0.25;
      smoothVel *= 0.88;
      stats.scrollVel = smoothVel;

      var vh = window.innerHeight || 900;
      var targetAngle = Math.max(-2.8, Math.min(2.8, smoothVel * 0.085));
      var anyActive = Math.abs(smoothVel) > 0.04;

      for (var g = 0; g < tiltGroups.length; g++) {
        var grp = tiltGroups[g];
        var gr = grp.root.getBoundingClientRect();
        var visible = gr.bottom > -120 && gr.top < vh + 120;
        var prevAngle = targetAngle;

        for (var i = 0; i < grp.lines.length; i++) {
          var ln = grp.lines[i];
          var goal = visible ? prevAngle : 0;
          var force = (goal - ln.angle) * 0.11;
          ln.vel = (ln.vel + force) * 0.72;
          ln.angle += ln.vel;
          prevAngle = goal * 0.82 + ln.angle * 0.18;

          if (Math.abs(ln.angle) > 0.015 || Math.abs(ln.vel) > 0.015) {
            anyActive = true;
            var skew = ln.angle.toFixed(3);
            var lift = (ln.angle * 1.4).toFixed(2);
            ln.el.style.transform = "skewY(" + skew + "deg) translateY(" + lift + "px)";
          } else if (ln.angle !== 0) {
            ln.angle = 0;
            ln.vel = 0;
            ln.el.style.transform = "";
          }
        }
      }

      updateRings(curY);
      updateTitleFx(vh);

      if (anyActive) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    }

    function wake() {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    }

    updateRings(window.scrollY);
    updateTitleFx(window.innerHeight || 900);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
  }

  function mountLayoutCardTilt() {
    if (reducedMotion) return;
    var panels = [].slice.call(document.querySelectorAll(".cb-layout-panel"));
    panels.forEach(function (panel) {
      var well = panel.querySelector(".cb-layout-panel__well");
      var card = panel.querySelector(".mini-card-frame");
      if (!well || !card) return;

      panel.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var rect = well.getBoundingClientRect();
        var nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        var ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

        card.style.setProperty("--rx", (-ny * 10.5).toFixed(2) + "deg");
        card.style.setProperty("--ry", (nx * 13).toFixed(2) + "deg");
        card.style.setProperty("--sc", "1.05");
        well.style.backgroundPosition = (-nx * 10).toFixed(1) + "px " + (-ny * 10).toFixed(1) + "px";
      });

      panel.addEventListener("pointerleave", function () {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
        card.style.removeProperty("--sc");
        well.style.backgroundPosition = "";
      });
    });
  }

  function mountStatCounters() {
    var nodes = [].slice.call(document.querySelectorAll("em[data-count]"));
    if (!nodes.length || reducedMotion) return;

    function animateNode(el) {
      if (el._counted) return;
      el._counted = true;
      var target = parseFloat(el.dataset.count);
      var from = el.dataset.from !== undefined ? parseFloat(el.dataset.from) : 0;
      var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
      var start = performance.now();
      var dur = 520;

      function tick(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = from + (target - from) * eased;
        el.textContent = val.toFixed(decimals);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals);
      }
      requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateNode(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      nodes.forEach(function (n) { obs.observe(n); });
    } else {
      nodes.forEach(animateNode);
    }
  }

  function init() {
    if (reducedMotion) {
      document.documentElement.classList.add("no-motion", "is-hero-done");
    } else {
      document.documentElement.classList.add("is-hero-ready");
      setTimeout(function () {
        document.documentElement.classList.add("is-hero-done");
      }, 950);
    }

    mountScramble();
    mountCursor();
    mountStatementChips();
    mountScrollMotion();
    mountLayoutCardTilt();
    mountStatCounters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MUSWIN_MOTION = {
    scramble: runScramble,
  };
})();
