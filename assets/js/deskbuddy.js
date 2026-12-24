/* deskBuddy project page: the two-sided board view and the auto-reset bench. */
(function () {
"use strict";
const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

initBoard();
initReset();

/* ======================================================================
   Board: pick a side, then point at (or tap) a part in the list or on the
   render to dim the rest of the board and outline it. A click pins it;
   clicking again unpins. Switching sides clears the pick.
   ====================================================================== */
function initBoard() {
  const root = document.querySelector(".db-pcb");
  if (!root) return;
  root.classList.add("js");
  const sideBtns = [...root.querySelectorAll(".db-flip button")];
  const faces = [...root.querySelectorAll(".db-face")];
  const lists = [...root.querySelectorAll(".db-list")];
  const btns = [...root.querySelectorAll(".pcb-parts button")];
  let pinned = null, hover = null;

  function render() {
    const k = hover || pinned;
    root.querySelectorAll(".pcb-hole, .pcb-hit").forEach(g => g.classList.toggle("on", g.dataset.part === k));
    root.classList.toggle("has-on", !!k);
    btns.forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.part === pinned));
      b.classList.toggle("hot", b.dataset.part === k);
    });
  }
  function setSide(s) {
    pinned = null; hover = null;
    root.dataset.side = s;
    faces.forEach(f => f.classList.toggle("on", f.dataset.face === s));
    lists.forEach(l => l.classList.toggle("on", l.dataset.face === s));
    sideBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.side === s)));
    render();
  }
  const pin = (k) => { pinned = pinned === k ? null : k; render(); };
  const enter = (k) => { hover = k; render(); };
  const leave = () => { hover = null; render(); };
  sideBtns.forEach(b => b.addEventListener("click", () => setSide(b.dataset.side)));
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

/* ======================================================================
   Auto-reset bench. Real parts and values from the rev A schematic:
   Q6 and Q7 SS8050 NPN with 10 kΩ base resistors (R17, R25). Q7: base from DTR,
   emitter on RTS, collector on EN. Q6: base from RTS, emitter on DTR, collector
   on IO0. EN and IO0 each have a 100 kΩ pull-up (R4, R1) and 0.1 µF to ground
   (C15, C16), so both rise with τ = 10 ms when released.
   The CP2102N's DTR and RTS idle high; "asserted" means low.
   Line timing follows esptool: the classic reset into the bootloader
   (RTS low for 100 ms, then DTR low and RTS high for 50 ms) and the hard reset
   after an upload (RTS low for 100 ms).
   Approximate: the chip's start threshold on EN (0.75 × 3.3 V), its reset
   threshold, and IO0's low threshold.
   ====================================================================== */
function initReset() {
  const root = $("rbench");
  if (!root) return;
  root.classList.add("js");

  const VCC = 3.3, TAU = 100e3 * 0.1e-6;      // R4·C15 = R1·C16 = 10 ms
  const TAU_ON = 50e-6;                         // a saturated transistor or a driven line
  const VBE = 0.6, VSAT = 0.05;
  const V_START = 0.75 * VCC, V_RESET = 0.8, V_IL = 0.8;
  const WIN = 0.25, RATE = 4000, N = Math.round(WIN * RATE), DT = 25e-6;
  const SLOW = 10;                              // capture plays 10x slower than real time
  // [time s, DTR high?, RTS high?]. esptool sets DTR before RTS, so the swap has a brief both-low step.
  const SEQ = {
    idle:   [[0, 1, 1]],
    upload: [[0, 1, 1], [0.020, 1, 0], [0.120, 0, 0], [0.1205, 0, 1], [0.170, 1, 1]],
    reset:  [[0, 1, 1], [0.020, 1, 0], [0.120, 1, 1]],
    term:   [[0, 1, 1], [0.020, 0, 0]]
  };

  /* ---------- state ---------- */
  let pair = true, dtr = 1, rts = 1, en = VCC, io0 = VCC, q6 = false, q7 = false;
  let chip = "run", why = "It booted from flash.";
  let action = null, seq = SEQ.idle, si = 0, t = 0, n = 0, sAcc = 0, bootAt = null, bootMode = null;
  let capturing = false, last = 0, runId = 0;
  const buf = { d: new Float32Array(N), r: new Float32Array(N), e: new Float32Array(N), i: new Float32Array(N) };

  function step(dt) {
    while (si < seq.length && seq[si][0] <= t + 1e-9) { dtr = seq[si][1]; rts = seq[si][2]; si++; }
    const vD = dtr * VCC, vR = rts * VCC;
    let enT, enTau, ioT, ioTau;
    if (pair) {
      q7 = vD - vR > VBE; q6 = vR - vD > VBE;
      enT = q7 ? vR + VSAT : VCC; enTau = q7 ? TAU_ON : TAU;
      ioT = q6 ? vD + VSAT : VCC; ioTau = q6 ? TAU_ON : TAU;
    } else {
      q6 = q7 = false;
      enT = vR; enTau = TAU_ON; ioT = vD; ioTau = TAU_ON;   // wired straight: the CP2102N drives both pins
    }
    en = enT + (en - enT) * Math.exp(-dt / enTau);
    io0 = ioT + (io0 - ioT) * Math.exp(-dt / ioTau);
    if (en < V_RESET) {
      if (chip !== "reset") { chip = "reset"; why = "EN is low, so it's held in reset."; }
    } else if (chip === "reset" && en > V_START) {
      chip = io0 < V_IL ? "dl" : "run"; bootAt = t; bootMode = chip;
      why = chip === "dl" ? "It started with IO0 low, so the ROM bootloader is waiting for esptool." : "It started with IO0 high, so it booted from flash.";
    }
    t += dt;
  }
  function sample() {
    buf.d[n] = dtr * VCC; buf.r[n] = rts * VCC; buf.e[n] = en; buf.i[n] = io0; n++;
  }
  function advance(span) {
    let acc = span;
    while (acc > 1e-12 && n < N) {
      const d = Math.min(DT, acc);
      step(d); acc -= d; sAcc += d;
      while (sAcc >= 1 / RATE - 1e-12 && n < N) { sample(); sAcc -= 1 / RATE; }
    }
  }

  /* ---------- schematic ---------- */
  const flows = {};
  ["fQ7", "fJ7", "fQ6", "fJ6", "fEN", "fIO"].forEach(id => flows[id] = { el: $(id), off: 0 });
  function flow(id, op, dt) {
    const f = flows[id];
    f.el.style.opacity = op.toFixed(3);
    if (!reduce && op > 0.01 && dt) { f.off -= 30 * dt; f.el.style.strokeDashoffset = f.off.toFixed(1); }
  }
  const nets = { d: $("nDTR"), r: $("nRTS"), e: $("nEN"), i: $("nIO0") };
  const q6el = $("q6"), q7el = $("q7"), pairEl = $("pairParts"), jumpers = $("jumpers");
  function drawSch(dt) {
    nets.d.style.opacity = (dtr * 0.8).toFixed(3);
    nets.r.style.opacity = (rts * 0.8).toFixed(3);
    nets.e.style.opacity = (en / VCC * 0.8).toFixed(3);
    nets.i.style.opacity = (io0 / VCC * 0.8).toFixed(3);
    q6el.classList.toggle("on", q6);
    q7el.classList.toggle("on", q7);
    flow("fQ7", pair && q7 ? (en > 0.3 ? 1 : 0.45) : 0, dt);
    flow("fQ6", pair && q6 ? (io0 > 0.3 ? 1 : 0.45) : 0, dt);
    flow("fJ7", !pair && !rts ? 0.45 : 0, dt);
    flow("fJ6", !pair && !dtr ? 0.45 : 0, dt);
    flow("fEN", pair && !q7 && en < VCC - 0.05 ? clamp((VCC - en) / 1.5, 0.3, 1) : 0, dt);
    flow("fIO", pair && !q6 && io0 < VCC - 0.05 ? clamp((VCC - io0) / 1.5, 0.3, 1) : 0, dt);
  }

  /* ---------- scope ---------- */
  const cv = $("rscope"), ctx = cv.getContext("2d");
  const C = { ch1: "#F2D33B", ch2: "#3CC8E0", ch3: "#E25BCB", ch4: "#6E9BFF", grid: "#22313A", text: "#AEBBC6", ink: "#E7EBEF" };
  const FONT = "Overpass, system-ui, sans-serif";
  const LANES = [
    { k: "d", c: C.ch1, name: "DTR" }, { k: "r", c: C.ch2, name: "RTS" },
    { k: "e", c: C.ch3, name: "EN" }, { k: "i", c: C.ch4, name: "IO0" }
  ];
  function sizeCanvas() {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScope();
  }
  function drawScope() {
    const W = cv.clientWidth, H = cv.clientHeight;
    ctx.clearRect(0, 0, W, H);
    const narrow = W < 480;
    const L = narrow ? 24 : 62, Wp = W - L - 2;
    const xOf = (s) => L + Wp * s / WIN;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    for (let k = 0; k <= 10; k++) { const x = Math.round(L + Wp * k / 10) + .5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    const h = H / LANES.length;
    ctx.textBaseline = "middle";
    LANES.forEach((ln, idx) => {
      const y0 = idx * h;
      ln.top = y0 + 5; ln.bot = y0 + h - 5;
      if (idx) { ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(L, Math.round(y0) + .5); ctx.lineTo(W, Math.round(y0) + .5); ctx.stroke(); }
      ctx.fillStyle = ln.c; ctx.beginPath(); ctx.arc(10, y0 + h / 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#10161B"; ctx.font = `800 10px ${FONT}`; ctx.textAlign = "center";
      ctx.fillText(String(idx + 1), 10, y0 + h / 2 + 1);
      if (!narrow) { ctx.fillStyle = C.text; ctx.font = `11px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(ln.name, 22, y0 + h / 2 + 1); }
    });
    const ymap = (ln, v) => ln.bot - (ln.bot - ln.top) * clamp(v / VCC, 0, 1);
    // where EN lets the chip start
    const le = LANES[2], yS = Math.round(ymap(le, V_START)) + .5;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(226,91,203,0.6)";
    ctx.beginPath(); ctx.moveTo(L, yS); ctx.lineTo(L + Wp, yS); ctx.stroke(); ctx.setLineDash([]);
    label("chip starts", L + Wp - 2, yS, "rgba(226,91,203,0.95)", "right");
    // when it started, and in which mode
    if (bootAt !== null && n && bootAt <= n / RATE) {
      const x = Math.round(xOf(bootAt)) + .5;
      ctx.setLineDash([2, 3]); ctx.strokeStyle = C.ink; ctx.globalAlpha = .7;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      const txt = bootMode === "dl" ? "starts in download mode" : "boots my firmware";
      const right = x > L + Wp * 0.62;
      label(txt, right ? x - 5 : x + 5, LANES[0].top + 7, C.ink, right ? "right" : "left");
    }
    LANES.forEach(ln => {
      const arr = buf[ln.k];
      if (!n) return;
      ctx.strokeStyle = ln.c; ctx.lineWidth = 1.75; ctx.lineJoin = "round";
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const x = L + Wp * k / (N - 1), y = ymap(ln, arr[k]);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
  }
  function label(txt, x, y, color, align) {
    ctx.font = `10px ${FONT}`; ctx.textAlign = "left";
    const w = ctx.measureText(txt).width + 8, x0 = align === "right" ? x - w : x;
    ctx.fillStyle = "#141B21"; ctx.fillRect(x0, y - 7, w, 14);
    ctx.fillStyle = color; ctx.fillText(txt, x0 + 4, y + 1);
  }

  /* ---------- chip panel, readouts, truth table ---------- */
  const chipBox = root.querySelector(".db-chip"), chipState = $("chipState"), chipWhy = $("chipWhy");
  const STATE = { run: "Running my firmware", reset: "Held in reset", dl: "Download mode" };
  const out = { d: $("oD"), r: $("oR"), e: $("oE"), i: $("oI"), q6: $("oQ6"), q7: $("oQ7") };
  if (reduce) $("oSlow").hidden = true;
  const rows = [...root.querySelectorAll(".db-truth tbody tr")];
  const TRUTH = {
    pair:   { "11": ["high", "high", "Both off: idle"], "10": ["low", "high", "Q7 on: reset"], "01": ["high", "low", "Q6 on: IO0 low"], "00": ["high", "high", "Both off: no effect"] },
    direct: { "11": ["high", "high", "Idle"], "10": ["low", "high", "Reset"], "01": ["high", "low", "IO0 low"], "00": ["low", "low", "Stuck in reset"] }
  };
  function fillTruth() {
    const tbl = TRUTH[pair ? "pair" : "direct"];
    rows.forEach(r => { const v = tbl[r.dataset.row], c = r.cells; c[2].textContent = v[0]; c[3].textContent = v[1]; c[4].textContent = v[2]; });
    $("truthMode").textContent = pair ? "fitted" : "left out";
  }
  function readouts() {
    chipBox.dataset.state = chip;
    chipState.textContent = STATE[chip];
    chipWhy.textContent = why;
    out.d.textContent = dtr ? "high" : "low";
    out.r.textContent = rts ? "high" : "low";
    out.e.textContent = en.toFixed(2) + " V";
    out.i.textContent = io0.toFixed(2) + " V";
    out.q6.textContent = pair ? (q6 ? "on" : "off") : "left out";
    out.q7.textContent = pair ? (q7 ? "on" : "off") : "left out";
    const key = `${dtr}${rts}`;
    rows.forEach(r => r.classList.toggle("on", r.dataset.row === key));
  }

  /* ---------- narration: one note per capture ---------- */
  const note = $("rnote");
  const MSG = {
    idle: {
      pair: "The board is running its firmware. DTR and RTS idle high, so neither transistor conducts, and R4 and R1 hold EN and IO0 high. Press Upload to watch esptool put it into download mode.",
      direct: "Q6 and Q7 are left out, so RTS drives EN and DTR drives IO0 directly. Upload and Reset still work. Try Terminal."
    },
    upload: {
      pair: "esptool sets DTR high and RTS low, so Q7 turns on and holds EN low: the ESP32 resets. Then it swaps them. Q6 pulls IO0 low while EN climbs through R4 into C15 (τ = 10 ms), so IO0 is already low when the chip wakes, and it starts in download mode. esptool then writes the firmware. Press Reset to run it.",
      direct: "RTS low pulls EN low and the ESP32 resets. esptool then sets DTR low first, pulling IO0 low, and RTS high, so EN rises with IO0 already low and the chip starts in download mode. Uploading works without the pair too."
    },
    reset: {
      pair: "After writing the firmware, esptool pulls RTS low on its own. DTR is high, so Q7 turns on and EN goes low. When RTS goes back high, EN climbs with IO0 high, so the ESP32 boots from flash and runs my firmware.",
      direct: "esptool pulls RTS low on its own, which pulls EN low. When RTS goes back high, EN rises with IO0 high, so the ESP32 boots from flash."
    },
    term: {
      pair: "Both lines low, which is what a serial terminal often does when it opens the port. Each transistor has 0 V on its base and its emitter, so neither turns on and the ESP32 carries on. Now set Q6 and Q7 to Left out and try again.",
      direct: "With the pair left out, both lines low means EN is held low, so the ESP32 is stuck in reset for as long as the terminal is open. The pair only acts when exactly one line is low, which is why it's there."
    }
  };
  function say(act) { note.textContent = MSG[act || "idle"][pair ? "pair" : "direct"]; }

  /* ---------- controls ---------- */
  const actBtns = [...root.querySelectorAll(".db-act")];
  const pairBtns = [...root.querySelectorAll(".seg button[data-pair]")];
  const tried = { pair: new Set(), direct: new Set() };
  function hints() {
    const mode = pair ? "pair" : "direct";
    const next = (pair ? ["upload", "reset", "term"] : ["term"]).find(a => !tried[mode].has(a));
    actBtns.forEach(b => {
      b.querySelector(".try").hidden = capturing || b.dataset.act !== next;
      b.classList.toggle("cur", b.dataset.act === action);
    });
  }
  function capture(act, instant) {
    runId++;
    action = act; seq = SEQ[act || "idle"]; si = 0; t = 0; n = 0; sAcc = 0; bootAt = null; bootMode = null;
    if (act) say(act);
    if (instant || reduce) {
      advance(WIN); done(); return;
    }
    capturing = true; hints();
    last = performance.now();
    const id = ++runId;
    requestAnimationFrame((ts) => frame(ts, id));
  }
  function done() {
    capturing = false;
    if (action) tried[pair ? "pair" : "direct"].add(action);
    hints(); drawSch(0); drawScope(); readouts();
  }
  function frame(now, id) {
    if (!capturing || id !== runId) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    advance(dt / SLOW);
    drawSch(dt); drawScope(); readouts();
    if (n >= N) { done(); return; }
    requestAnimationFrame((ts) => frame(ts, id));
  }
  actBtns.forEach(b => b.addEventListener("click", () => capture(b.dataset.act)));
  pairBtns.forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.pair === "1";
    if (p === pair) return;
    pair = p;
    pairBtns.forEach(x => x.setAttribute("aria-pressed", String((x.dataset.pair === "1") === pair)));
    pairEl.classList.toggle("out", !pair);
    jumpers.style.display = pair ? "none" : "";
    fillTruth();
    capture(null, true);          // the terminal closes: lines back to idle, shown at once
    say(null);
  }));

  window.addEventListener("resize", sizeCanvas);
  fillTruth();
  capture(null, true);
  sizeCanvas();
}
})();
