/* Garage project page: hero video, tier simulation ("bench") and power budget widget. */
(function () {
"use strict";
const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function mk(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/* ---------- hero video: no autoplay for reduced motion ---------- */
const video = document.querySelector(".g-video");
if (video && reduce) {
  video.removeAttribute("autoplay");
  video.pause();
  video.controls = true;
}

initBench();
initBoard();
initPower();

/* ======================================================================
   Bench: one tier, live schematic, a 4-channel scope and the active step.
   Real values: VREF 2.5 V (10k/10k divider), R18 200 kΩ, R14 1 MΩ, 10 kΩ pull-up,
   RG 49.9 kΩ, C1 10 µF, R4 100 kΩ, 200 Ω LED resistors, 15 mA strings, 8 strings.
   The gate charges toward 5 V × R4 / (pull-up + RG + R4) ≈ 3.1 V with
   τ = ((pull-up + RG) ∥ R4) · C1 ≈ 0.37 s, and discharges with τ = (RG ∥ R4) · C1 ≈ 0.33 s.
   Illustrative: FSR curve, car weights, sensor noise and the gate-to-current curve.
   Pip's mass puts it right on the no-hysteresis threshold (2.5 V); retune it if
   VREF or R18 change.
   ====================================================================== */
function initBench() {
  const root = $("bench");
  if (!root) return;
  root.classList.add("js");

  const P = { Vcc: 5, Vref: 2.5, R18: 200e3, R14: 1e6, Rpu: 10e3, Rg: 49.9e3, R4: 100e3, C1: 10e-6 };
  const par = (a, b) => a * b / (a + b);
  const VgMax = P.Vcc * P.R4 / (P.Rpu + P.Rg + P.R4);          // about 3.13 V
  const tauUp = par(P.Rpu + P.Rg, P.R4) * P.C1;                 // about 0.37 s
  const tauDn = par(P.Rg, P.R4) * P.C1;                         // about 0.33 s
  // comparator output node when released: the pull-up against RG into the gate
  const vOut = (vg) => (P.Vcc / P.Rpu + vg / P.Rg) / (1 / P.Rpu + 1 / P.Rg);
  const VohSteady = vOut(VgMax);                                // about 4.69 V

  // original car designs; wheels touch y = 2 in local coordinates
  const CARS = {
    light: { name: "Pip", mass: 24, color: "#2FB79B",
      body: "M-44,-10 Q-47,-25 -33,-29 L-21,-43 Q-15,-49 0,-49 L16,-49 Q29,-48 35,-35 L43,-29 Q48,-25 46,-12 Q46,-8 42,-8 L-40,-8 Q-44,-8 -44,-10 Z",
      glass: "M-17,-41 L14,-43 L27,-32 L-26,-30 Z", stripe: "M-42,-19 L44,-19", wheels: [[-27, -7, 9], [28, -7, 9]] },
    medium: { name: "Comet", mass: 36, color: "#E2552E",
      body: "M-60,-10 L-58,-22 Q-50,-28 -30,-30 L-14,-42 Q-4,-48 14,-46 L34,-34 Q52,-32 60,-24 L62,-12 Q62,-8 58,-8 L-56,-8 Q-60,-8 -60,-10 Z",
      glass: "M-10,-40 L12,-43 L28,-33 L-22,-31 Z", stripe: "M-58,-18 L60,-18", wheels: [[-36, -8, 10], [38, -8, 10]] },
    heavy: { name: "Brick", mass: 60, color: "#6A63D8",
      body: "M-64,-12 L-64,-50 Q-64,-56 -58,-56 L16,-56 Q22,-56 26,-50 L40,-34 L60,-32 Q66,-31 66,-24 L66,-12 Q66,-8 62,-8 L-60,-8 Q-64,-8 -64,-12 Z",
      glass: "M18,-50 L33,-36 L12,-36 L12,-50 Z", stripe: "M-62,-28 L64,-28", wheels: [[-42, -9, 11], [42, -9, 11]] }
  };
  // 4.8 MΩ·g / F puts Pip (24 g) at 200 kΩ, so its divider sits exactly on 2.5 V
  const rfsr = (F) => F < 0.6 ? 10e6 : clamp(4.8e6 / F, 2e3, 10e6);

  function thresholds() {
    const { Vcc, Vref, R18, R14 } = P;
    const g14 = 1 / R14;
    const rTrip = (Vcc - Vref) / (Vref / R18 + Vref * g14);
    const vTrip = Vcc * R18 / (rTrip + R18);
    const rhs = Vref / R18 - (VohSteady - Vref) * g14;
    const vRel = rhs <= 0 ? null : Vcc * R18 / ((Vcc - Vref) / rhs + R18);
    return { vTrip, vRel };
  }

  /* ---------- state ---------- */
  let t = 0;
  const car = { state: "empty", t0: 0, kind: "medium", queued: null };
  let noise = 0, out = false, Vg = 0, Vc = 0, Iled = 0, F = 0, Rf = 10e6, Vs = 0, Vp = 0;
  let lastFlip = -10;
  const flips = [];
  const easeIn = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  function carForce() {
    const s = t - car.t0;
    const m = CARS[car.kind].mass;
    if (car.state === "resting") return m * (1 + 4.5 * Math.exp(-s / 0.05));
    if (car.state === "lifting") return m * Math.max(0, 1 - s / 0.35);
    return 0;
  }
  function carY() {
    const s = t - car.t0;
    if (car.state === "falling") return -70 + 290 * Math.pow(Math.min(1, s / 0.42), 2);
    if (car.state === "resting") return 220 - 7 * Math.exp(-s / 0.09) * Math.abs(Math.sin(s * Math.PI * 2 * 6));
    if (car.state === "lifting") return s < 0.25 ? 220 : 220 - 320 * easeIn((s - 0.25) / 0.55);
    return -120;
  }
  function randn() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function step(dt) {
    t += dt;
    const s = t - car.t0;
    if (car.state === "falling" && s >= (reduce ? 0 : 0.42)) { car.state = "resting"; car.t0 = t; }
    if (car.state === "lifting" && s >= (reduce ? 0.35 : 0.8)) {
      car.state = "empty"; car.t0 = t;
      if (car.queued) { car.kind = car.queued; car.queued = null; car.state = "falling"; }
      syncUI();
    }

    F = carForce();
    Rf = rfsr(F);
    const Vdiv = P.Vcc * P.R18 / (Rf + P.R18);
    const sigma = 0.008 + 0.016 * Vdiv;   // small enough that Pip holds steady inside the real 0.47 V hysteresis band
    const tau = 0.1;
    noise += (-noise / tau) * dt + sigma * Math.sqrt(2 / tau) * Math.sqrt(dt) * randn();
    Vs = clamp(Vdiv + noise, 0, P.Vcc);

    const Rth = Rf * P.R18 / (Rf + P.R18);
    Vc = out ? vOut(Vg) : 0;
    Vp = (Vs / Rth + Vc / P.R14) / (1 / Rth + 1 / P.R14);
    const next = Vp > P.Vref;
    if (next !== out) { out = next; flips.push(t); lastFlip = t; }

    // plain RC on both edges (no diode), so the LEDs fade in and fade out
    if (out) Vg += (VgMax - Vg) * dt / tauUp;
    else Vg += (0 - Vg) * dt / tauDn;
    Vg = clamp(Vg, 0, VgMax);
    const x = clamp((Vg - 1.6) / 1.2, 0, 1);
    Iled = 120 * x * x * (3 - 2 * x);
  }

  /* ---------- stage drawing ---------- */
  const tier = $("tier");
  const CX = 200, CY = 225, RX = 165, RY = 48, TH = 9;
  const el = (name, attrs, parent) => mk(name, attrs, parent || tier);
  const sway = el("g", {});
  const standAngles = [45, 135, 225, 315].map(a => a * Math.PI / 180);
  const stands = standAngles.map(a => ({ x: CX + 0.8 * RX * Math.cos(a), y: CY + 0.8 * RY * Math.sin(a), back: Math.sin(a) < 0 }));
  stands.forEach(s => el("rect", { x: s.x - 5, y: s.y, width: 10, height: 340 - s.y + 40, fill: "url(#g-steel)" }, sway));
  // board: black solder mask, white silkscreen
  el("ellipse", { cx: CX, cy: CY + TH, rx: RX, ry: RY, fill: "#0B0E10" }, sway);
  el("rect", { x: CX - RX, y: CY, width: RX * 2, height: TH, fill: "#0B0E10" }, sway);
  el("ellipse", { cx: CX, cy: CY + TH, rx: RX, ry: RY, fill: "none", stroke: "#5A6670", "stroke-width": 1, opacity: .6 }, sway);
  el("ellipse", { cx: CX, cy: CY, rx: RX, ry: RY, fill: "#1B2025", stroke: "#3E4852", "stroke-width": 1 }, sway);
  const pool = el("ellipse", { cx: CX, cy: CY, rx: RX * 1.02, ry: RY * 1.02, fill: "url(#g-pool)", opacity: 0 }, sway);
  // silkscreen racetrack
  el("ellipse", { cx: CX, cy: CY, rx: RX * 0.62, ry: RY * 0.62, fill: "none", stroke: "#E8EEE9", "stroke-width": 1.2, opacity: .8 }, sway);
  el("ellipse", { cx: CX, cy: CY, rx: RX * 0.5, ry: RY * 0.5, fill: "none", stroke: "#E8EEE9", "stroke-width": 1, "stroke-dasharray": "6 6", opacity: .6 }, sway);
  el("path", { d: `M${CX - 3} ${CY - RY * 0.62} v${RY * 0.12}`, stroke: "#E8EEE9", "stroke-width": 6, "stroke-dasharray": "2 2", opacity: .7 }, sway);
  // standoff pads (exposed copper) and upper stubs, back ones first
  function standUp(s, g) {
    el("ellipse", { cx: s.x, cy: s.y, rx: 9, ry: 3.2, fill: "#C98A3A" }, g);
    el("rect", { x: s.x - 5, y: s.y - 95, width: 10, height: 95, fill: "url(#g-steel)", mask: "url(#g-fadeUp)" }, g);
    el("ellipse", { cx: s.x, cy: s.y, rx: 5, ry: 1.8, fill: "#4A5058" }, g);
  }
  const leds = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 + 22.5) * Math.PI / 180;
    leds.push({ x: CX + 0.88 * RX * Math.cos(a), y: CY + 0.88 * RY * Math.sin(a), back: Math.sin(a) < 0 });
  }
  function drawLed(L, g) {
    L.body = el("rect", { x: L.x - 4, y: L.y - 2.5, width: 8, height: 5, rx: 1, fill: "#CFC9BC" }, g);
    L.glow = el("circle", { cx: L.x, cy: L.y - 2, r: 30, fill: "url(#g-glow)", opacity: 0, style: "mix-blend-mode:screen" }, g);
  }
  stands.filter(s => s.back).forEach(s => standUp(s, sway));
  leds.filter(l => l.back).forEach(l => drawLed(l, sway));
  // FSR pad
  el("ellipse", { cx: CX, cy: CY, rx: 24, ry: 7.5, fill: "#C9A24E" }, sway);
  el("ellipse", { cx: CX, cy: CY, rx: 20, ry: 6, fill: "#20262B" }, sway);
  const shadow = el("ellipse", { cx: CX, cy: CY + 1, rx: 64, ry: 9, fill: "#000", opacity: 0 }, sway);

  function buildCar(c, parent) {
    mk("path", { d: c.body, fill: c.color }, parent);
    mk("path", { d: c.stripe, stroke: "#fff", "stroke-width": 2, opacity: .45 }, parent);
    mk("path", { d: c.glass, fill: "#1B2A36" }, parent);
    c.wheels.forEach(([x, y, r]) => {
      mk("circle", { cx: x, cy: y, r, fill: "#15191C" }, parent);
      mk("circle", { cx: x, cy: y, r: r * 0.45, fill: "#C9CED3" }, parent);
    });
  }
  const carGs = {};
  for (const k in CARS) { carGs[k] = el("g", { style: "display:none" }, sway); buildCar(CARS[k], carGs[k]); }
  root.querySelectorAll("svg[data-icon]").forEach(svg => buildCar(CARS[svg.dataset.icon], svg));

  stands.filter(s => !s.back).forEach(s => standUp(s, sway));
  leds.filter(l => !l.back).forEach(l => drawLed(l, sway));

  const lab = $("callouts");
  {
    mk("line", { x1: CX, y1: CY + 8, x2: CX, y2: 300, stroke: "#5B6B78" }, lab);
    mk("text", { x: CX, y: 315, "text-anchor": "middle" }, lab).textContent = "FSR 402 force sensor";
    const L = leds[3];
    mk("line", { x1: L.x - 2, y1: L.y + 4, x2: 30, y2: 302, stroke: "#5B6B78" }, lab);
    mk("text", { x: 4, y: 315 }, lab).textContent = "1 of 8 LEDs";
  }

  function drawStage() {
    const dy = clamp(F / 45 * 2.2, 0, 3.5);
    sway.setAttribute("transform", `translate(0 ${dy.toFixed(2)})`);
    const y = carY();
    for (const k in carGs) {
      const g = carGs[k];
      if (k === car.kind && car.state !== "empty") { g.style.display = ""; g.setAttribute("transform", `translate(${CX} ${y.toFixed(2)})`); }
      else g.style.display = "none";
    }
    const near = car.state === "empty" ? 0 : clamp(1 - (220 - y) / 260, 0, 1);
    shadow.setAttribute("opacity", (0.45 * near).toFixed(3));
    shadow.setAttribute("rx", ((40 + 26 * near) * (car.kind === "light" ? 0.8 : car.kind === "heavy" ? 1.1 : 1)).toFixed(1));
    const b = Iled / 120;
    leds.forEach(L => {
      L.glow.setAttribute("opacity", b.toFixed(3));
      L.body.setAttribute("fill", b > 0.05 ? "#FFE0DA" : "#CFC9BC");
    });
    pool.setAttribute("opacity", (0.95 * b).toFixed(3));
  }

  /* ---------- schematic ---------- */
  const flows = {};
  ["fFSR", "fLED", "fChg", "fDis", "fFbH", "fFbL", "fPU"].forEach(id => flows[id] = { el: $(id), off: 0 });
  function flow(id, op, speed, dt) {
    const f = flows[id];
    f.el.style.opacity = op.toFixed(3);
    if (!reduce && op > 0.01) { f.off -= speed * dt; f.el.style.strokeDashoffset = f.off.toFixed(1); }
  }
  const netA = $("netA"), netC = $("netC"), netG = $("netG"), netL = $("netL");
  function drawSch(dt) {
    netA.style.opacity = (Vs / 5 * 0.85).toFixed(3);
    netC.style.opacity = out ? ".75" : "0";
    netG.style.opacity = (Vg / VgMax * 0.8).toFixed(3);
    netL.style.opacity = (Iled / 120 * 0.75).toFixed(3);
    const iF = P.Vcc / (Rf + P.R18);
    flow("fFSR", clamp(iF / 1.5e-5, 0, 1), 20 + 40 * clamp(iF / 1.5e-5, 0, 1), dt);
    flow("fLED", Iled / 120, 70 * (Iled / 120) + 10, dt);
    const charging = out && Vg < 0.97 * VgMax;
    flow("fChg", out ? (charging ? clamp((VgMax - Vg) / 1.2, 0.3, 1) : 0.25) : 0, 35, dt);
    flow("fDis", !out && Vg > 0.03 ? clamp(Vg / 1.2, 0.25, 1) : 0, 35, dt);
    const iFb = isFinite(P.R14) ? (Vc - Vp) / P.R14 : 0;
    const fbOp = clamp(Math.abs(iFb) / 1.5e-5, 0, 1);
    flow("fFbH", iFb > 0 ? fbOp : 0, 30, dt);
    flow("fFbL", iFb < 0 ? fbOp : 0, 30, dt);
    flow("fPU", out ? 0 : 0.45, 25, dt);
  }

  /* ---------- scope ---------- */
  const cv = $("scope"), ctx = cv.getContext("2d");
  const WIN = 8, RATE = 100, N = WIN * RATE;
  const buf = { v: new Float32Array(N), o: new Float32Array(N), g: new Float32Array(N), i: new Float32Array(N) };
  let head = 0, sampleAcc = 0;
  function sample() {
    buf.v[head] = Vs; buf.o[head] = Vc; buf.g[head] = Vg; buf.i[head] = Iled;
    head = (head + 1) % N;
  }
  const C = { ch1: "#F2D33B", ch2: "#3CC8E0", ch3: "#E25BCB", ch4: "#6E9BFF", grid: "#22313A", text: "#AEBBC6" };
  const FONT = "Overpass, system-ui, sans-serif";
  function sizeCanvas() {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    drawScope(); // resizing clears the canvas
  }
  function drawScope() {
    const W = cv.clientWidth, H = cv.clientHeight;
    ctx.clearRect(0, 0, W, H);
    const narrow = W < 480;
    const L = narrow ? 24 : 104, Wp = W - L - 2;
    const lanes = [
      { key: "v", c: C.ch1, name: "Sensor", h: .40, max: 5 },
      { key: "o", c: C.ch2, name: "Comparator", h: .18, max: 5 },
      { key: "g", c: C.ch3, name: "Gate", h: .20, max: 5 },
      { key: "i", c: C.ch4, name: "LED current", h: .22, max: 120 }
    ];
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let k = 0; k <= 8; k++) { const x = L + Wp * k / 8; ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    let y0 = 0;
    ctx.textBaseline = "middle";
    lanes.forEach((ln, idx) => {
      const h = H * ln.h;
      ln.top = y0 + 4; ln.bot = y0 + h - 4;
      if (idx < lanes.length - 1) { ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(L, y0 + h + .5); ctx.lineTo(W, y0 + h + .5); ctx.stroke(); }
      ctx.fillStyle = ln.c; ctx.beginPath(); ctx.arc(10, y0 + h / 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#10161B"; ctx.font = `800 10px ${FONT}`; ctx.textAlign = "center";
      ctx.fillText(String(idx + 1), 10, y0 + h / 2 + 1);
      if (!narrow) { ctx.fillStyle = C.text; ctx.font = `11px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(ln.name, 22, y0 + h / 2 + 1); }
      y0 += h;
    });
    const l1 = lanes[0], th = thresholds();
    const ymap = (ln, v) => ln.bot - (ln.bot - ln.top) * clamp(v / ln.max, 0, 1);
    const yT = ymap(l1, th.vTrip);
    const yR = th.vRel === null ? l1.bot : ymap(l1, th.vRel);
    ctx.fillStyle = "rgba(242,211,59,0.12)";
    ctx.fillRect(L, yT, Wp, Math.max(1, yR - yT));
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(242,211,59,0.65)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, yT); ctx.lineTo(L + Wp, yT); ctx.stroke();
    if (th.vRel !== null) { ctx.beginPath(); ctx.moveTo(L, yR); ctx.lineTo(L + Wp, yR); ctx.stroke(); }
    ctx.setLineDash([]);
    const hys = th.vRel !== null && Math.abs(th.vTrip - th.vRel) > 0.01;
    const txt = hys ? `on ${th.vTrip.toFixed(2)} V · off ${th.vRel.toFixed(2)} V` : `threshold ${th.vTrip.toFixed(2)} V`;
    ctx.font = `10px ${FONT}`; ctx.textAlign = "left";
    const w = ctx.measureText(txt).width + 8, x = L + Wp - w - 2, ty = l1.top + 7;
    ctx.fillStyle = "#141B21"; ctx.fillRect(x, ty - 7, w, 14);
    ctx.fillStyle = "rgba(242,211,59,0.95)"; ctx.fillText(txt, x + 4, ty + 1);
    lanes.forEach(ln => {
      const arr = buf[ln.key];
      ctx.strokeStyle = ln.c; ctx.lineWidth = 1.75; ctx.lineJoin = "round";
      ctx.beginPath();
      for (let k = 0; k < N; k++) {
        const idx = (head + k) % N;
        const x = L + Wp * k / (N - 1), y = ymap(ln, arr[idx]);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
  }

  /* ---------- narration ---------- */
  const note = $("note");
  let lastKey = "", keyHold = 0;
  function fmtR(r) { return r >= 9.9e6 ? "10 MΩ" : r >= 1e6 ? (r / 1e6).toFixed(1) + " MΩ" : Math.round(r / 1e3) + " kΩ"; }
  function stateKey() {
    while (flips.length && flips[0] < t - 1.2) flips.shift();
    if (flips.length >= 4) return "chatter";
    if (out && Vg < 0.97 * VgMax) return "fadein";
    if (out) return isFinite(P.R14) ? (car.kind === "light" ? "litLightHys" : "lit") : "litNoHys";
    if (Vg > 0.05) return "off";
    if (car.state === "resting") return "below";
    return isFinite(P.R14) ? "idle" : "idleNoHys";
  }
  function message(key) {
    const th = thresholds();
    const c = CARS[car.kind];
    switch (key) {
      case "chatter": return isFinite(P.R14)
        ? "The output is chattering: the sensor is sitting right at a threshold and noise keeps crossing it."
        : `Flicker. ${c.name} only just presses hard enough, so the sensor sits right on the single threshold and noise crosses it again and again. The gate never settles, so the LEDs waver. Turn hysteresis on and drop ${c.name} again.`;
      case "fadein": return "The comparator released its output. C1 charges through the 10 kΩ pull-up and RG, so the gate rises slowly and the LEDs fade in. It levels off near 3.1 V, never 5 V.";
      case "litLightHys": return `Steady, even with the light car. Feedback through R14 dropped the turn-off point to ${th.vRel.toFixed(2)} V, well below where ${c.name} sits, so noise can’t reach it.`;
      case "lit": return `Lit. Feedback through R14 holds the output on until the sensor falls below ${th.vRel.toFixed(2)} V, so wobbles don’t flicker the LEDs.`;
      case "litNoHys": return `Lit, with no hysteresis. ${c.name} presses well past the threshold, so it looks fine. Now try Pip, the light car.`;
      case "off": return "Output low. C1 drains back through RG into the comparator and through R4 to ground, so the LEDs fade out.";
      case "below": return `Not enough force. Sensor at ${Vs.toFixed(2)} V, turn-on at ${th.vTrip.toFixed(2)} V.`;
      case "idleNoHys": return "Hysteresis is off: turn-on and turn-off now share one threshold. Drop Pip, the light car, and watch the LEDs.";
      default: return "Nothing on the pad. The FSR is close to open-circuit, so R18 pulls the sensor voltage down to 0 V. Pick a car to drop.";
    }
  }
  function narrate(dt) {
    const key = stateKey();
    keyHold += dt;
    if (key !== lastKey && (keyHold > 0.35 || key === "chatter")) {
      lastKey = key; keyHold = 0; note.textContent = message(key);
    } else if (key === lastKey && key === "below" && keyHold > 0.5) {
      note.textContent = message(key); keyHold = 0.36;
    }
    autoStep(key);
  }

  /* ---------- active step: follows the signal, or the step the reader picked ---------- */
  const stepBtns = root.querySelectorAll(".step-tabs button");
  const stepItems = root.querySelectorAll(".step-text li");
  const probes = root.querySelectorAll(".probe [data-p]");
  let shown = 1, shownAt = -10, pinned = 0;
  const STEP_OF = { chatter: 2, fadein: 3, off: 3, lit: 4, litLightHys: 4, litNoHys: 4, below: 1, idle: 1, idleNoHys: 1 };
  function showStep(n) {
    shown = n; shownAt = t;
    stepBtns.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.step === n)));
    stepItems.forEach(li => li.classList.toggle("on", +li.dataset.step === n));
    probes.forEach(p => p.classList.toggle("dim", +p.dataset.p !== n));
  }
  function autoStep(key) {
    if (pinned) return;
    let want = STEP_OF[key] || 1;
    if (t - lastFlip < 1 && (key === "fadein" || key === "off")) want = 2; // the comparator just flipped
    if (want !== shown && t - shownAt > 1.2) showStep(want);
  }
  stepBtns.forEach(b => b.addEventListener("click", () => { pinned = +b.dataset.step; showStep(pinned); }));
  const unpin = () => { pinned = 0; shownAt = -10; };

  /* ---------- readouts ---------- */
  const rF = $("rF"), rR = $("rR"), rV = $("rV"), rO = $("rO"), rG = $("rG"), rI = $("rI");
  function readouts() {
    rF.textContent = F.toFixed(0) + " g";
    rR.textContent = fmtR(Rf);
    rV.textContent = Vs.toFixed(2) + " V";
    rO.textContent = out ? "high" : "low";
    rG.textContent = Vg.toFixed(2) + " V";
    rI.textContent = Iled.toFixed(0) + " mA";
  }

  /* ---------- controls ---------- */
  const carBtns = root.querySelectorAll(".carbtn");
  const segBtns = root.querySelectorAll(".seg button");
  const liftBtn = $("lift");
  carBtns.forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.car;
    if (car.state === "empty") { car.kind = k; car.state = "falling"; car.t0 = t; }
    else if (car.state === "lifting") { car.queued = k; }
    else { car.queued = k; car.state = "lifting"; car.t0 = t; }
    unpin(); syncUI();
  }));
  liftBtn.addEventListener("click", () => {
    if (car.state === "falling" || car.state === "resting") { car.state = "lifting"; car.t0 = t; car.queued = null; }
    unpin(); syncUI();
  });
  segBtns.forEach(b => b.addEventListener("click", () => {
    P.R14 = b.dataset.h === "1" ? 1e6 : Infinity;
    flips.length = 0; unpin(); syncUI();
  }));
  function syncUI() {
    const hys = isFinite(P.R14);
    segBtns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.h === "1") === hys)));
    $("lblR14").textContent = hys ? "1 MΩ" : "not fitted";
    $("r14x").style.display = hys ? "none" : "";
    const onPad = (car.state === "falling" || car.state === "resting") ? car.kind : car.queued;
    carBtns.forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.car === onPad));
      b.querySelector(".try").hidden = !(b.dataset.car === "light" && !hys && onPad !== "light");
    });
    liftBtn.disabled = !(car.state === "falling" || car.state === "resting");
  }

  /* ---------- loop: only runs while the bench is on screen ---------- */
  let last = 0, running = false, visible = !("IntersectionObserver" in window);
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const h = 0.002; let acc = dt;
    while (acc > 1e-6) {
      const d = Math.min(h, acc); step(d); acc -= d;
      sampleAcc += d; while (sampleAcc >= 1 / RATE) { sample(); sampleAcc -= 1 / RATE; }
    }
    drawStage(); drawSch(dt); drawScope(); narrate(dt); readouts();
    requestAnimationFrame(frame);
  }
  function start() {
    if (running || !visible || document.hidden) return;
    running = true; last = performance.now();
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) { sizeCanvas(); start(); }
    }, { rootMargin: "120px" }).observe(root);
  }
  document.addEventListener("visibilitychange", start);
  window.addEventListener("resize", sizeCanvas);
  sizeCanvas();
  showStep(1);
  syncUI();
  drawStage(); drawScope();
  start();
}

/* ======================================================================
   Power budget: three tiers on a shared USB supply, 8 strings × 15 mA each.
   ====================================================================== */
/* ======================================================================
   Board: point at (or tap) a part in the list or on the render to dim the
   rest of the board and outline it. A click pins it; clicking again unpins.
   ====================================================================== */
function initBoard() {
  const root = document.querySelector(".pcb");
  if (!root) return;
  const btns = [...root.querySelectorAll(".pcb-parts button")];
  const shown = (k) => root.querySelectorAll(".pcb-hole, .pcb-hit").forEach(g => g.classList.toggle("on", g.dataset.part === k));
  let pinned = null, hover = null;
  function render() {
    const k = hover || pinned;
    shown(k);
    root.classList.toggle("has-on", !!k);
    btns.forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.part === pinned));
      b.classList.toggle("hot", b.dataset.part === k);
    });
  }
  const pin = (k) => { pinned = pinned === k ? null : k; render(); };
  const enter = (k) => { hover = k; render(); };
  const leave = () => { hover = null; render(); };
  btns.forEach(b => {
    const k = b.dataset.part;
    b.addEventListener("click", () => pin(k));
    b.addEventListener("mouseenter", () => enter(k));
    b.addEventListener("mouseleave", leave);
    b.addEventListener("focus", () => enter(k));
    b.addEventListener("blur", leave);
  });
  root.querySelectorAll(".pcb-hit").forEach(g => {
    const k = g.dataset.part;
    g.addEventListener("click", () => pin(k));
    g.addEventListener("mouseenter", () => enter(k));
    g.addEventListener("mouseleave", leave);
  });
}

function initPower() {
  const root = $("power");
  if (!root) return;
  const I = 120, MAX = 500;
  const on = [false, false, false];          // index 0 = bottom tier
  const tiers = [0, 1, 2].map(i => $("pw-t" + i));
  const ledX = [112, 138, 164, 236, 262, 288];

  tiers.forEach(g => {
    const y = +g.dataset.y;
    const grp = mk("g", {});
    ledX.forEach(x => {
      mk("circle", { class: "pw-led-glow", cx: x, cy: y - 1, r: 13, fill: "url(#pw-glow)" }, grp);
      mk("rect", { class: "pw-led", x: x - 3, y: y - 2.5, width: 6, height: 3, rx: 1 }, grp);
    });
    g.insertBefore(grp, g.querySelector(".pw-flow"));
  });

  const fill = $("pw-fill"), bar = root.querySelector(".pw-bar"), total = $("pw-total");
  const btns = root.querySelectorAll("button[data-tier]");

  function seg(id, k) {
    const e = $(id);
    e.classList.toggle("on", k > 0);
    if (k) e.style.setProperty("--dur", (1.4 / k).toFixed(2) + "s");
  }
  function label(id, k) { $(id).textContent = k ? (k * I) + " mA" : ""; }

  function render() {
    const n = on.filter(Boolean).length;
    const upper = on[2] ? 1 : 0;              // between middle and top
    const lower = (on[1] ? 1 : 0) + upper;    // between bottom and middle
    seg("pw-feed", n);
    seg("pw-up1", lower); seg("pw-dn1", lower);
    seg("pw-up2", upper); seg("pw-dn2", upper);
    label("pw-l1", lower); label("pw-r1", lower);
    label("pw-l2", upper); label("pw-r2", upper);
    tiers.forEach((g, i) => g.classList.toggle("on", on[i]));
    const mA = n * I;
    fill.style.width = (mA / MAX * 100) + "%";
    bar.setAttribute("aria-valuenow", String(mA));
    bar.setAttribute("aria-valuetext", mA + " mA of 500 mA");
    total.textContent = mA + " mA";
    btns.forEach(b => b.setAttribute("aria-pressed", String(on[+b.dataset.tier])));
  }

  root.querySelectorAll("[data-tier]").forEach(elm => elm.addEventListener("click", () => {
    const i = +elm.dataset.tier;
    on[i] = !on[i];
    render();
  }));
  render();
}
})();
