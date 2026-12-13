/* ==========================================================================
   MusWin Web — WebGL Reactive Studded Mosaic Tiles & Pixel-Tile Pill Renderer
   Tuned to MusWin's Cobalt & Ivory palette with 60fps pointer lens & ripples.
   ========================================================================== */
(function () {
  "use strict";

  const CONFIG = {
    colors: ["#070a12", "#17285e", "#3b5bdb", "#dce5ff"],
    columns: 6,
    lineOffset: 0.08,
    lineOrder: 0,
    softness: 0.84,
    tilePx: 20,
    gap: 0.02,
    corners: 0.24,
    bevel: 0.34,
    studs: 0.56,
    contrast: 1.08,
    saturation: 1.06,
    vignette: 0.14,
    grain: 0.03,
    grainSize: 1.4,
    loopSeconds: 6.5,
    fps: 60,
    maxDpr: 1.35,
    hover: true,
    hoverRadius: 5.8,
    hoverShrink: 0.48,
    hoverPush: 0.92,
    hoverWarp: 1.5,
    hoverGlow: 0.32,
    hoverFlat: 0.9,
    hoverEase: 0.2,
    hoverGapColor: "#090b10",
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const VERT = [
    "attribute vec2 aPosition;",
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = aPosition * 0.5 + 0.5;",
    "  gl_Position = vec4(aPosition, 0.0, 1.0);",
    "}",
  ].join("\n");

  const FRAG = [
    "precision highp float;",
    "#define TAU 6.2831853071795864",
    "varying vec2 vUv;",
    "uniform vec2 uResolution;",
    "uniform vec3 uColors[4];",
    "uniform float uPhase;",
    "uniform float uLineCount;",
    "uniform float uLineOffset;",
    "uniform float uLineOrder;",
    "uniform float uSoftness;",
    "uniform float uMosaicDetail;",
    "uniform float uMosaicGap;",
    "uniform float uMosaicCorners;",
    "uniform float uMosaicBevel;",
    "uniform float uMosaicStuds;",
    "uniform float uContrast;",
    "uniform float uSaturation;",
    "uniform float uVignette;",
    "uniform float uGrainAmount;",
    "uniform float uGrainSize;",
    "uniform float uFlip;",
    "uniform vec2 uMouse;",
    "uniform float uHover;",
    "uniform vec2 uPulsePos;",
    "uniform float uPulse;",
    "uniform float uHoverRadius;",
    "uniform float uHoverShrink;",
    "uniform float uHoverPush;",
    "uniform float uHoverWarp;",
    "uniform float uHoverGlow;",
    "uniform vec3 uHoverGap;",
    "uniform float uHoverFlat;",
    "uniform vec2 uPad;",

    "float hash(vec2 p) {",
    "  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);",
    "}",

    "vec3 rampColor(float t) {",
    "  float s = clamp(t, 0.0, 1.0) * 3.0;",
    "  vec3 c = uColors[0];",
    "  for (int i = 0; i < 3; i++) {",
    "    float w = clamp(s - float(i), 0.0, 1.0);",
    "    float aa = clamp(RAMP_AA(s) * 0.5, 0.0004, 0.5);",
    "    float crisp = smoothstep(0.5 - aa, 0.5 + aa, w);",
    "    c = mix(c, uColors[i + 1], mix(crisp, smoothstep(0.0, 1.0, w), uSoftness));",
    "  }",
    "  return c;",
    "}",

    "float lineQueue(float line, float count) {",
    "  float centre = (count - 1.0) * 0.5;",
    "  float fromCentre = abs(line - centre) / max(centre, 1.0);",
    "  if (uLineOrder < 0.5) return fromCentre;",
    "  if (uLineOrder < 1.5) return line / max(count - 1.0, 1.0);",
    "  return mod(line, 2.0);",
    "}",

    "float slatPluck(float t) {",
    "  float s = -0.2132;",
    "  s += 0.2610 * cos(TAU * t + 1.242);",
    "  s += 0.0920 * cos(TAU * 2.0 * t + 0.114);",
    "  s += 0.0384 * cos(TAU * 3.0 * t - 0.549);",
    "  s += 0.0202 * cos(TAU * 4.0 * t - 1.081);",
    "  s += 0.0106 * cos(TAU * 5.0 * t - 1.681);",
    "  return s;",
    "}",

    "vec3 shadeAt(vec2 uv) {",
    "  float column = floor(uv.x * uLineCount);",
    "  float queue = lineQueue(column, uLineCount);",
    "  float f = fract(uv.y + slatPluck(uPhase - queue * uLineOffset));",
    "  return rampColor(f);",
    "}",

    "vec3 saturate3(vec3 color, float amount) {",
    "  float grey = dot(color, vec3(0.2126, 0.7152, 0.0722));",
    "  return mix(vec3(grey), color, amount);",
    "}",

    "float brickAt(vec2 g, vec2 c, vec2 grid, out vec3 lit, out float infl) {",
    "  vec2 cellUv = (c + 0.5) / grid;",
    "  vec2 dCells = (cellUv - uMouse) * grid;",
    "  float dist = length(dCells);",
    "  infl = uHover * (1.0 - smoothstep(0.0, uHoverRadius, dist));",
    "  infl *= infl * (3.0 - 2.0 * infl);",

    "  vec2 pCells = (cellUv - uPulsePos) * grid;",
    "  float pDist = length(pCells);",
    "  float waveR = (1.0 - uPulse) * 14.0;",
    "  float ring = uPulse * exp(-pow((pDist - waveR) * 0.45, 2.0));",
    "  infl = clamp(infl + ring * 0.85, 0.0, 1.0);",

    "  vec2 pushVec = dist > 1e-4 ? dCells / dist : (pDist > 1e-4 ? pCells / pDist : vec2(0.0));",
    "  vec3 tint = shadeAt(cellUv - pushVec / grid * infl * uHoverWarp);",
    "  float extent = (0.5 - uMosaicGap * 0.5) * (1.0 - uHoverShrink * infl);",
    "  vec2 local = g - (c + 0.5);",
    "  float room = max(0.0, 0.5 - extent);",
    "  local -= clamp(pushVec * room * uHoverPush * infl, -room, room);",

    "  float radius = uMosaicCorners * extent;",
    "  vec2 corner = max(abs(local) - (extent - radius), 0.0);",
    "  float brickDist = length(corner) - radius;",
    "  float edgeAA = max(grid.x / max(uResolution.x, 1.0), 0.0008);",
    "  float brick = 1.0 - smoothstep(-edgeAA, edgeAA, brickDist);",

    "  vec2 key = normalize(vec2(-0.7, 0.7));",
    "  vec2 slope = local / max(extent, 0.001);",
    "  float rim = smoothstep(0.25, 1.0, max(abs(slope.x), abs(slope.y)));",
    "  float flatK = 1.0 - uHoverFlat * infl;",
    "  float relief = dot(normalize(slope + vec2(1e-5)), key) * rim * flatK;",
    "  lit = tint * (1.0 + uMosaicBevel * relief) * (1.0 + uHoverGlow * infl);",

    "  if (uMosaicStuds > 0.001) {",
    "    float studRadius = uMosaicStuds * extent * 0.62;",
    "    float studDist = length(local) - studRadius;",
    "    float stud = 1.0 - smoothstep(-edgeAA, edgeAA, studDist);",
    "    float studSlope = clamp(length(local) / max(studRadius, 0.001), 0.0, 1.0);",
    "    float studRelief = dot(normalize(local + vec2(1e-5)), key) * studSlope * flatK;",
    "    lit = mix(lit, tint * (1.0 + uMosaicBevel * (0.25 * flatK + studRelief)) * (1.0 + uHoverGlow * infl), stud);",
    "  }",
    "  return brick;",
    "}",

    "void main() {",
    "  vec2 vu = vUv * (1.0 + 2.0 * uPad) - uPad;",
    "  vec2 uv = vec2(vu.x, uFlip > 0.5 ? 1.0 - vu.y : vu.y);",
    "  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);",
    "  float aspect = uResolution.x / max(uResolution.y, 1.0);",
    "  vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);",
    "  vec2 grid = vec2(uMosaicDetail, max(1.0, floor(uMosaicDetail / max(aspect, 0.001) + 0.5)));",
    "  vec2 g = uv * grid;",
    "  vec2 cell = floor(g);",
    "  vec3 lit;",
    "  float infl;",
    "  float brick = brickAt(g, cell, grid, lit, infl) * inside;",
    "  vec3 color = mix(rampColor(0.0) * 0.28, clamp(lit, 0.0, 1.0), brick);",
    "  float reveal = (1.0 - brick) * smoothstep(0.0, 0.16, infl) * inside;",
    "  color = clamp((color - 0.5) * uContrast + 0.5, 0.0, 1.0);",
    "  color = clamp(saturate3(color, uSaturation), 0.0, 1.0);",
    "  float edge = length(centered * vec2(1.0 / max(aspect, 0.001), 1.0)) * 1.35;",
    "  color *= mix(1.0, smoothstep(1.18, 0.25, edge), uVignette);",
    "  vec2 grainCell = floor(gl_FragCoord.xy / max(uGrainSize, 0.25));",
    "  float grain = hash(grainCell + vec2(sin(uPhase * TAU) * 31.0, cos(uPhase * TAU) * 53.0)) - 0.5;",
    "  color = clamp(color + grain * uGrainAmount, 0.0, 1.0);",
    "  color = mix(color, uHoverGap, reveal);",
    "  gl_FragColor = vec4(color * inside, inside);",
    "}",
  ].join("\n");

  const UNIFORMS = [
    "uResolution", "uPhase", "uLineCount", "uLineOffset", "uLineOrder", "uSoftness",
    "uMosaicDetail", "uMosaicGap", "uMosaicCorners", "uMosaicBevel", "uMosaicStuds",
    "uContrast", "uSaturation", "uVignette", "uGrainAmount", "uGrainSize",
    "uFlip", "uMouse", "uHover", "uPulsePos", "uPulse", "uHoverRadius",
    "uHoverShrink", "uHoverPush", "uHoverWarp", "uHoverGlow", "uHoverGap", "uHoverFlat", "uPad",
  ];

  function hexToRgb(hex) {
    const clean = String(hex || "").trim().replace("#", "");
    const n = parseInt(clean, 16);
    if (Number.isNaN(n)) return [0.04, 0.05, 0.07];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function resolveGapColor(el) {
    if (el.dataset.fieldGap) return hexToRgb(el.dataset.fieldGap);
    return hexToRgb(CONFIG.hoverGapColor);
  }

  function createRenderer(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return null;

    const deriv = Boolean(gl.getExtension("OES_standard_derivatives"));
    const prelude = deriv
      ? "#extension GL_OES_standard_derivatives : enable\n#define RAMP_AA(v) fwidth(v)\n"
      : "#define RAMP_AA(v) 0.004\n";

    function compile(type, src) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) || "Shader compile failed");
      }
      return shader;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, prelude + FRAG));
    gl.bindAttribLocation(prog, 0, "aPosition");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || "Program link failed");
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);

    const u = {};
    UNIFORMS.forEach((name) => {
      u[name] = gl.getUniformLocation(prog, name);
    });
    const uColors = [0, 1, 2, 3].map((idx) => gl.getUniformLocation(prog, "uColors[" + idx + "]"));

    return {
      begin(w, h) {
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.scissor(0, 0, w, h);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
      draw(x, y, w, h, phase, opts, dpr, flip, mouse, pulse, gapRgb) {
        const gy = canvas.height - y - h;
        gl.viewport(x, gy, w, h);
        gl.scissor(x, gy, w, h);
        gl.uniform2f(u.uPad, 0, 0);
        gl.uniform1f(u.uFlip, flip ? 1 : 0);
        gl.uniform2f(u.uMouse, mouse ? mouse.x : -9, mouse ? mouse.y : -9);
        gl.uniform1f(u.uHover, mouse ? mouse.on : 0);
        gl.uniform2f(u.uPulsePos, pulse ? pulse.x : -9, pulse ? pulse.y : -9);
        gl.uniform1f(u.uPulse, pulse ? pulse.val : 0);
        gl.uniform1f(u.uHoverRadius, opts.hoverRadius);
        gl.uniform1f(u.uHoverShrink, opts.hoverShrink);
        gl.uniform1f(u.uHoverPush, opts.hoverPush);
        gl.uniform1f(u.uHoverWarp, opts.hoverWarp);
        gl.uniform1f(u.uHoverGlow, opts.hoverGlow);
        gl.uniform3fv(u.uHoverGap, gapRgb);
        gl.uniform1f(u.uHoverFlat, opts.hoverFlat);
        opts.colors.forEach((hex, idx) => gl.uniform3fv(uColors[idx], hexToRgb(hex)));
        gl.uniform2f(u.uResolution, w, h);
        gl.uniform1f(u.uPhase, phase);
        gl.uniform1f(u.uLineCount, opts.columns);
        gl.uniform1f(u.uLineOffset, opts.lineOffset);
        gl.uniform1f(u.uLineOrder, opts.lineOrder);
        gl.uniform1f(u.uSoftness, opts.softness);
        gl.uniform1f(u.uMosaicDetail, opts.tiles);
        gl.uniform1f(u.uMosaicGap, opts.gap);
        gl.uniform1f(u.uMosaicCorners, opts.corners);
        gl.uniform1f(u.uMosaicBevel, opts.bevel);
        gl.uniform1f(u.uMosaicStuds, opts.studs);
        gl.uniform1f(u.uContrast, opts.contrast);
        gl.uniform1f(u.uSaturation, opts.saturation);
        gl.uniform1f(u.uVignette, opts.vignette);
        gl.uniform1f(u.uGrainAmount, opts.grain);
        gl.uniform1f(u.uGrainSize, opts.grainSize * dpr);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
      },
    };
  }

  const groups = new Set();
  const MAX_LIVE = 8;
  let io = null;
  let ro = null;
  let rafId = 0;
  let lastTime = 0;
  let frameScale = 1;
  let phaseClock = 0;
  let prevStamp = 0;

  function computeTiles(el) {
    const explicit = Number(el.dataset.fieldTiles);
    if (explicit > 0) return explicit;
    const px = Number(el.dataset.fieldTilePx) || CONFIG.tilePx;
    return Math.max(8, Math.round(el.clientWidth / Math.max(10, px)));
  }

  function isFlipped(el) {
    return el.dataset.fieldFlip === "y";
  }

  function measureGroup(g) {
    const rr = g.root.getBoundingClientRect();
    g.cssW = Math.max(1, g.root.clientWidth);
    g.cssH = Math.max(1, g.root.clientHeight);
    g.regions.forEach((rg) => {
      const r = rg.el.getBoundingClientRect();
      rg.x = r.left - rr.left;
      rg.y = r.top - rr.top;
      rg.w = r.width;
      rg.h = r.height;
      rg.gapRgb = resolveGapColor(rg.el);
    });
  }

  function easeRegionMouse(rg) {
    const target = rg.target;
    if (!target || !CONFIG.hover) return null;
    if (!rg.mouse) rg.mouse = { x: target.x, y: target.y, on: 0 };
    const m = rg.mouse;
    const k = 1 - Math.pow(1 - Math.min(CONFIG.hoverEase, 0.999), frameScale);
    const kp = 1 - Math.pow(1 - Math.min(CONFIG.hoverEase * 1.6, 0.999), frameScale);
    m.x += (target.x - m.x) * kp;
    m.y += (target.y - m.y) * kp;
    m.on += (target.on - m.on) * k;
    if (target.on === 0 && m.on < 0.003) {
      rg.mouse = null;
      rg.target = null;
      return null;
    }
    return m;
  }

  function stepRegionPulse(rg, now) {
    if (!rg.pulse) return null;
    const age = (now - rg.pulse.t0) / 720;
    if (age >= 1) {
      rg.pulse = null;
      return null;
    }
    return { x: rg.pulse.x, y: rg.pulse.y, val: 1 - age };
  }

  function freeGroup(g) {
    if (g.renderer) g.renderer.dispose();
    g.renderer = null;
    g.root.classList.remove("is-live");
    const old = g.canvas;
    g.canvas = old.cloneNode(false);
    old.remove();
  }

  function ensureRenderer(g) {
    if (g.renderer || g.failed) return;
    const live = [...groups].filter((item) => item.renderer && item !== g);
    if (live.length >= MAX_LIVE) {
      const oldestHidden = live.filter((item) => !item.visible).sort((a, b) => (a.seen || 0) - (b.seen || 0))[0];
      if (!oldestHidden) return;
      freeGroup(oldestHidden);
    }
    try {
      g.renderer = createRenderer(g.canvas);
    } catch {
      g.failed = true;
      return;
    }
    if (!g.renderer) {
      g.failed = true;
      return;
    }
    if (g.root.hasAttribute("data-field-root")) g.root.prepend(g.canvas);
    else g.root.appendChild(g.canvas);
    g.root.classList.add("is-live");
  }

  function drawGroup(g, now) {
    if (!g.renderer) return;
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    const cw = Math.max(1, Math.round(g.cssW * dpr));
    const ch = Math.max(1, Math.round(g.cssH * dpr));
    g.renderer.begin(cw, ch);

    g.regions.forEach((rg) => {
      if (rg.w < 1 || rg.h < 1) return;
      const x = Math.floor(rg.x * dpr);
      const y = Math.floor(rg.y * dpr);
      const w = Math.min(cw, Math.ceil((rg.x + rg.w) * dpr)) - x;
      const h = Math.min(ch, Math.ceil((rg.y + rg.h) * dpr)) - y;
      if (w < 1 || h < 1) return;

      const shift = Number(rg.el.dataset.fieldShift) || 0;
      const phase = (phaseClock + shift) % 1;
      const opts = {
        ...CONFIG,
        columns: Number(rg.el.dataset.fieldCols) || CONFIG.columns,
        tiles: computeTiles(rg.el),
      };
      const mouse = easeRegionMouse(rg);
      const pulse = stepRegionPulse(rg, now);
      g.renderer.draw(x, y, w, h, phase, opts, dpr, isFlipped(rg.el), mouse, pulse, rg.gapRgb);
    });
  }

  function updatePointerOnRegion(rg, clientX, clientY, triggerPulse) {
    const r = rg.el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const x = (clientX - r.left) / r.width;
    const yDom = (clientY - r.top) / r.height;
    const y = isFlipped(rg.el) ? yDom : 1 - yDom;
    if (x < -0.15 || x > 1.15 || yDom < -0.15 || yDom > 1.15) {
      if (rg.target) rg.target.on = 0;
      return;
    }
    rg.target = { x, y, on: 1 };
    if (triggerPulse) {
      rg.pulse = { x, y, t0: performance.now() };
    }
    kick();
  }

  function bindPointerEvents(rg) {
    if (reducedMotion.matches) return;
    const targetSel = rg.el.dataset.fieldHoverTarget;
    const listenerEl = (targetSel && rg.el.closest(targetSel)) || rg.el;
    rg.listenerEl = listenerEl;
    rg.onMove = function (e) {
      updatePointerOnRegion(rg, e.clientX, e.clientY, false);
    };
    rg.onDown = function (e) {
      updatePointerOnRegion(rg, e.clientX, e.clientY, true);
    };
    rg.onLeave = function () {
      if (rg.target) rg.target.on = 0;
      kick();
    };
    listenerEl.addEventListener("pointermove", rg.onMove, { passive: true });
    listenerEl.addEventListener("pointerdown", rg.onDown, { passive: true });
    listenerEl.addEventListener("pointerleave", rg.onLeave);
  }

  function loop(now) {
    rafId = 0;
    let anyVisible = false;
    if (now - lastTime >= 1000 / CONFIG.fps - 1) {
      frameScale = lastTime ? Math.min(4, (now - lastTime) / (1000 / 30)) : 1;
      lastTime = now;
      const dt = prevStamp ? Math.min(0.1, (now - prevStamp) / 1000) : 0;
      prevStamp = now;
      phaseClock = (phaseClock + dt / CONFIG.loopSeconds) % 1;
      groups.forEach((g) => {
        if (!g.visible) return;
        anyVisible = true;
        drawGroup(g, now);
      });
    } else {
      anyVisible = [...groups].some((g) => g.visible);
    }
    if (anyVisible && !reducedMotion.matches) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function kick() {
    if (!rafId && !reducedMotion.matches) rafId = requestAnimationFrame(loop);
  }

  function addGroup(root, regionEls) {
    if (root.__tileGroup || !regionEls.length) return;
    const canvas = document.createElement("canvas");
    canvas.className = "field__gl";
    canvas.setAttribute("aria-hidden", "true");
    const group = {
      root,
      canvas,
      renderer: null,
      visible: false,
      failed: false,
      cssW: 1,
      cssH: 1,
      regions: regionEls.map((el) => ({ el, target: null, mouse: null, pulse: null, gapRgb: hexToRgb(CONFIG.hoverGapColor) })),
    };
    root.__tileGroup = group;
    groups.add(group);
    measureGroup(group);
    io.observe(root);
    ro.observe(root);
    regionEls.forEach((el) => {
      if (el !== root) ro.observe(el);
      bindPointerEvents(group.regions.find((rg) => rg.el === el));
    });
  }

  function mount() {
    if (!io) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const g = entry.target.__tileGroup;
            if (!g) return;
            g.visible = entry.isIntersecting;
            g.seen = performance.now();
            if (g.visible) {
              ensureRenderer(g);
              measureGroup(g);
              drawGroup(g, performance.now());
              kick();
            }
          });
        },
        { rootMargin: "120px 0px" }
      );
      ro = new ResizeObserver((entries) => {
        const dirty = new Set();
        entries.forEach((entry) => {
          const g = entry.target.__tileGroup || entry.target.closest("[data-field-root]")?.__tileGroup;
          if (g) dirty.add(g);
        });
        dirty.forEach((g) => {
          measureGroup(g);
          if (g.visible) drawGroup(g, performance.now());
        });
      });
    }

    document.querySelectorAll("[data-field-root]").forEach((root) => {
      addGroup(root, [...root.querySelectorAll("[data-field]")]);
    });
    document.querySelectorAll("[data-field]").forEach((el) => {
      if (!el.closest("[data-field-root]")) addGroup(el, [el]);
    });
  }

  /* Pixel-Tile Pill Hover Renderer (.cb-pill-btn) */
  const pillStates = new Set();
  const PILL_STOPS = [
    [10, 16, 32],
    [24, 44, 110],
    [45, 78, 199],
    [100, 133, 246],
  ];

  function pillHash(col, row) {
    const x = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function pillRamp(t) {
    const s = Math.max(0, Math.min(1, t)) * 3;
    const idx = Math.min(2, Math.floor(s));
    const f = s - idx;
    const a = PILL_STOPS[idx];
    const b = PILL_STOPS[idx + 1];
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f,
    ];
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawPillCanvas(ps, now) {
    const rect = ps.el.getBoundingClientRect();
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(cssW * dpr);
    const ph = Math.round(cssH * dpr);
    if (ps.canvas.width !== pw || ps.canvas.height !== ph) {
      ps.canvas.width = pw;
      ps.canvas.height = ph;
    }

    const ctx = ps.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    if (ps.reveal <= 0.005) return;

    const cellPx = 9;
    const cols = Math.ceil(cssW / cellPx);
    const rows = Math.ceil(cssH / cellPx);
    const mx = ps.mouse.x * cssW;
    const my = ps.mouse.y * cssH;
    const ox = ps.origin.x * cssW;
    const oy = ps.origin.y * cssH;
    const timePhase = ((now / 1000) / 5.5) % 1;

    ctx.fillStyle = "rgba(9, 13, 22, " + Math.min(1, ps.reveal * 1.15).toFixed(3) + ")";
    ctx.fillRect(0, 0, cssW, cssH);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cellPx;
        const cy = (r + 0.5) * cellPx;
        const distOrig = Math.hypot((cx - ox) / cssW, (cy - oy) / cssH);
        const seed = pillHash(c, r);
        const threshold = distOrig * 0.52 + seed * 0.48;
        const appear = Math.max(0, Math.min(1, (ps.reveal * 1.24 - threshold) / 0.28));
        if (appear <= 0.02) continue;

        const dCells = Math.hypot(cx - mx, cy - my) / cellPx;
        const hoverRad = 3.8;
        let infl = 0;
        if (ps.mouseOn > 0.01 && dCells < hoverRad) {
          const s = 1 - (dCells / hoverRad);
          infl = s * s * (3 - 2 * s) * ps.mouseOn;
        }

        const dirX = dCells > 0.01 ? (cx - mx) / (dCells * cellPx) : 0;
        const dirY = dCells > 0.01 ? (cy - my) / (dCells * cellPx) : 0;
        const colIdx = Math.floor((c / cols) * 5);
        const waveShift = 0.22 * Math.sin((timePhase + colIdx * 0.14) * Math.PI * 2);
        const rampPos = (r / Math.max(1, rows) * 0.55 + (c / Math.max(1, cols)) * 0.28 + waveShift + seed * 0.12 + 1) % 1;
        const rgb = pillRamp(rampPos);
        const boost = 1 + infl * 0.34;
        const rr = Math.min(255, Math.round(rgb[0] * boost));
        const gg = Math.min(255, Math.round(rgb[1] * boost));
        const bb = Math.min(255, Math.round(rgb[2] * boost));

        const size = (cellPx - 1.1) * appear * (1 - 0.36 * infl);
        const drawX = cx - size * 0.5 + dirX * 2.1 * infl;
        const drawY = cy - size * 0.5 + dirY * 2.1 * infl;

        ctx.globalAlpha = appear;
        ctx.fillStyle = "rgb(" + rr + "," + gg + "," + bb + ")";
        roundedRectPath(ctx, drawX, drawY, size, size, size * 0.22);
        ctx.fill();

        if (size > 4) {
          const studR = size * 0.24;
          ctx.beginPath();
          ctx.arc(drawX + size * 0.5, drawY + size * 0.5, studR, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(220,230,255," + (0.14 + infl * 0.18).toFixed(2) + ")";
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  let pillRafId = 0;
  function tickPills(now) {
    let anyActive = false;
    pillStates.forEach((ps) => {
      const targetReveal = ps.hovered ? 1 : 0;
      const targetMouse = ps.hovered ? 1 : 0;
      ps.reveal += (targetReveal - ps.reveal) * (ps.hovered ? 0.24 : 0.2);
      ps.mouseOn += (targetMouse - ps.mouseOn) * 0.22;
      ps.el.classList.toggle("is-pixel-active", ps.reveal > 0.08);
      if (ps.reveal > 0.005 || ps.hovered) {
        drawPillCanvas(ps, now);
        anyActive = true;
      } else if (ps.wasDrawn) {
        ps.ctx.clearRect(0, 0, ps.canvas.width, ps.canvas.height);
        ps.wasDrawn = false;
      }
      if (ps.reveal > 0.005) ps.wasDrawn = true;
    });
    if (anyActive && !reducedMotion.matches) {
      pillRafId = requestAnimationFrame(tickPills);
    } else {
      pillRafId = 0;
    }
  }

  function kickPills() {
    if (!pillRafId && !reducedMotion.matches) pillRafId = requestAnimationFrame(tickPills);
  }

  function mountPixelPills() {
    if (reducedMotion.matches) return;
    document.querySelectorAll(".cb-pill-btn").forEach((btn) => {
      if (btn.__pixelPill) return;
      const canvas = document.createElement("canvas");
      canvas.className = "cb-pill-btn__tiles";
      canvas.setAttribute("aria-hidden", "true");
      btn.prepend(canvas);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const ps = {
        el: btn,
        canvas,
        ctx,
        hovered: false,
        reveal: 0,
        mouseOn: 0,
        wasDrawn: false,
        origin: { x: 0.2, y: 0.5 },
        mouse: { x: 0.5, y: 0.5 },
      };
      btn.__pixelPill = ps;
      pillStates.add(ps);

      function updateCoord(e, isEntry) {
        const r = btn.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        const u = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        const v = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        ps.mouse = { x: u, y: v };
        if (isEntry) ps.origin = { x: u, y: v };
      }

      btn.addEventListener("pointerenter", (e) => {
        ps.hovered = true;
        updateCoord(e, true);
        kickPills();
      });
      btn.addEventListener("pointermove", (e) => {
        if (!ps.hovered) ps.hovered = true;
        updateCoord(e, false);
        kickPills();
      }, { passive: true });
      btn.addEventListener("pointerleave", () => {
        ps.hovered = false;
        kickPills();
      });
      btn.addEventListener("focusin", () => {
        ps.hovered = true;
        ps.origin = { x: 0.15, y: 0.5 };
        ps.mouse = { x: 0.5, y: 0.5 };
        kickPills();
      });
      btn.addEventListener("focusout", () => {
        ps.hovered = false;
        kickPills();
      });
    });
  }

  document.addEventListener("visibilitychange", () => {
    prevStamp = 0;
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      mount();
      mountPixelPills();
    });
  } else {
    mount();
    mountPixelPills();
  }

  window.MUSWIN_TILES = {
    refresh() {
      const now = performance.now();
      groups.forEach((g) => {
        measureGroup(g);
        if (g.visible) drawGroup(g, now);
      });
      kick();
    },
  };
})();
