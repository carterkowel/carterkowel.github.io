/* Door Unlocker project page: the two-sided board view, and the door you can try.
   The door is the firmware's logic, ported to JavaScript in the doorUnlocker repo (web/js/virtual-door.js).
   It loads from that repo's own Pages site (/doorUnlocker/), with the real phone app from there framed next
   to it (?embed=1). Nothing from that repo is copied into this one. */
(function () {
"use strict";
const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const clamp01 = (x) => (x > 1 ? 1 : x > 0 ? x : 0);

initBoard();
initTry();

/* ======================================================================
   Board: pick a side, then point at (or tap) a part in the list or on the
   render to dim the rest of the board and outline it. A click pins it;
   clicking again unpins. Switching sides clears the pick. (As deskBuddy's.)
   ====================================================================== */
function initBoard() {
  const root = document.querySelector(".du-pcb");
  if (!root) return;
  root.classList.add("js");
  const sideBtns = [...root.querySelectorAll(".du-flip button")];
  const faces = [...root.querySelectorAll(".du-face")];
  const lists = [...root.querySelectorAll(".du-list")];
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
   Try it. Once the section is near the screen, this imports the door,
   starts it with shorter delays than the real one, and frames the app on
   the same in-page broker (connectApp). Then every 50 ms it steps the door
   and draws what door.view() says, the way the doorUnlocker repo's
   scripts/virtual_door.html draws the Python one.
   virtual-door.js raises API_VERSION whenever something used here changes:
   VirtualDoor's options, press/ring/toggleDoor/toggleNetwork/step, view(),
   Broker, or connectApp. Then this page needs updating to match.
   ====================================================================== */
const API_VERSION = 1;
const SETTINGS = { auto_lock_delay_s: 15, relock_delay_s: 30 };   // the real door's defaults are 60 and 120
const LOG_LINES = 6;
const LED_NAMES = { lock: "LOCK", buzz: "BUZZ", autolock: "AUTO LOCK", open: "OPEN", wifi: "WIFI" };
const LED_WORDS = { on: "on", off: "off", slow: "blinking slowly", blink: "blinking", fast: "blinking fast" };
const SELF_TEST = ["wifi", "open", "lock", "autolock", "buzz"];   // as LedManager::selfTest, 150 ms each

function initTry() {
  const root = $("du-try");
  if (!root) return;
  root.classList.add("js");
  const msg = $("du-msg"), wait = $("du-wait");
  let begun = false;

  function fail(text, err) {
    msg.textContent = `${text} Try reloading the page.`;
    msg.classList.add("show");
    wait.textContent = "The app isn't running.";
    if (err) console.warn("Door Unlocker demo:", err);
  }

  function begin() {
    if (begun) return;
    begun = true;
    wait.textContent = "Starting the app…";
    import(`${root.dataset.app}js/virtual-door.js`).then(run, (e) => fail("The demo couldn't load the door's code.", e));
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        begin();
      }
    }, { rootMargin: "400px 0px" });
    io.observe(root);
  } else {
    begin();
  }

  function run(V) {
    if (V.API_VERSION !== API_VERSION) {
      fail("The demo is out of step with the door's code.",
        new Error(`virtual-door.js has API_VERSION ${V.API_VERSION}; this page was written for ${API_VERSION}`));
      return;
    }
    const t0 = performance.now();
    const log = [];               // [ms since start, text], newest first
    let logDirty = true;
    let speak = false;            // read out what the board says, once the visitor has done something
    let heard = [], heardTimer = 0;
    let door;
    try {
      door = new V.VirtualDoor({ broker: new V.Broker(), settings: SETTINGS, say: said });
    } catch (e) {
      fail("The demo couldn't start the door.", e);
      return;
    }
    const broker = door.broker;

    function said(text) {
      log.unshift([performance.now() - t0, text]);
      if (log.length > LOG_LINES) log.length = LOG_LINES;
      logDirty = true;
      if (!speak) return;
      heard.push(/[.!?]$/.test(text) ? text : `${text}.`);
      clearTimeout(heardTimer);
      heardTimer = setTimeout(() => {
        $("du-live").textContent = heard.join(" ");
        heard = [];
      }, 400);
    }
    // A command from the app counts as doing something (not its query on connecting, nor the door clearing them).
    broker.watch((topic, payload) => {
      if (payload && topic.startsWith(`${door.base}/cmd/`) && !topic.endsWith("/cmd/query")) speak = true;
    });

    // ---- the app, in its frame ----
    const frame = $("du-app");
    V.connectApp(frame, broker, { label: "Demo phone", pill: "Demo", brokerName: "This page, standing in for EMQX" });
    frame.addEventListener("load", () => frame.parentElement.classList.add("ready"), { once: true });
    frame.src = frame.dataset.src;

    // ---- the board's buttons, and the world around the door ----
    const after = () => {
      speak = true;
      tick();
    };
    root.querySelectorAll(".du-key").forEach((b) => b.addEventListener("click", () => {
      door.press(b.dataset.press);
      b.classList.add("sent");
      setTimeout(() => b.classList.remove("sent"), 160);
      after();
    }));
    const acts = { door: () => door.toggleDoor(), ring: () => door.ring(), net: () => door.toggleNetwork() };
    root.querySelectorAll(".du-world button").forEach((b) => b.addEventListener("click", () => {
      acts[b.dataset.act]();
      after();
    }));
    $("du-leaf").addEventListener("click", () => {
      door.toggleDoor();
      after();
    });

    // ---- drawing ----
    const leaf = $("du-leaf"), turn = $("du-turn"), boltEl = $("du-bolt"), arm = $("du-arm"), release = $("du-release");
    const leds = {};
    root.querySelectorAll(".du-led").forEach((g) => { leds[g.dataset.led] = g; });
    const shown = {};
    const put = (id, text) => {
      if (shown[id] !== text) {
        shown[id] = text;
        $(id).textContent = text;
      }
    };
    const mmss = (ms, up) => {
      const s = up ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };

    // The street: when the intercom rings, the visitor presses the call button. While the intercom's key is held
    // down the strike buzzes: they push the building door open and walk into the lobby, and its closer pulls it
    // shut. A little later someone else comes along.
    const street = (() => {
      const el = $("du-street"), strike = $("du-strike"), led = $("du-cled");
      let vis = "wait", ringing = false, down = false, timers = [];
      const show = (s) => { vis = s; el.dataset.vis = s; };
      const later = (ms, fn) => timers.push(setTimeout(fn, ms));
      function arrive() {   // nobody there: someone steps up at once
        if (vis !== "gone") return;
        timers.forEach(clearTimeout);
        timers = [];
        show("wait");
      }
      return {
        ring(on) {
          if (on && !ringing) {
            arrive();
            if (vis === "wait") {
              el.classList.add("calling");
              setTimeout(() => el.classList.remove("calling"), 900);
            }
          }
          ringing = on;
        },
        key(isDown) {
          if (isDown === down) return;
          down = isDown;
          strike.classList.toggle("on", down);
          led.classList.toggle("on", down);
          if (!down) return;
          arrive();
          if (vis !== "wait") return;
          later(150, () => show("walk"));                      // they hear it and step to the door
          later(800, () => { el.dataset.entry = "open"; });    // a push, and it swings in
          later(1250, () => show("enter"));                    // through, and into the lobby
          later(2700, () => show("fade"));
          later(3300, () => { el.dataset.entry = "shut"; });   // the closer pulls it shut
          later(3350, () => show("gone"));
          later(7350, () => { if (vis === "gone") show("wait"); });
        },
      };
    })();

    // The servos: [ms, degrees] points from view(), on performance.now()'s clock, played back on frames.
    let v = null, boltFrames = [[0, 0]], buzzFrames = [[0, 0]], boltKey = "", buzzKey = "", raf = 0;
    const keyOf = (fr) => (fr.length === 1 ? `at rest ${fr[0][1]}` : JSON.stringify(fr));
    function at(frames, t) {
      if (t <= frames[0][0]) return frames[0][1];
      for (let i = 1; i < frames.length; i++) {
        const [t1, a1] = frames[i];
        if (t <= t1) {
          const [tp, ap] = frames[i - 1];
          return t1 === tp ? a1 : ap + (a1 - ap) * (t - tp) / (t1 - tp);
        }
      }
      return frames[frames.length - 1][1];
    }
    function pose(t) {
      const A = v.angles;
      let f, g;   // the bolt: 0 unlocked .. 1 locked; the buzzer arm: 0 resting .. 1 pressing
      if (reduce) {   // no motion: straight to where each servo is going
        f = (v.moving ? v.target : v.bolt) === "locked" ? 1 : 0;
        g = v.buzzing ? 1 : 0;
      } else {
        f = clamp01((at(boltFrames, t) - A.unlock) / (A.lock - A.unlock));
        g = clamp01((A.idle - at(buzzFrames, t)) / (A.idle - A.press));
      }
      turn.setAttribute("transform", `rotate(${(106 * f - 53).toFixed(2)} 236 270)`);   // the servo horn, 53 degrees either side
      boltEl.setAttribute("transform", `translate(${(16 * f).toFixed(2)} 0)`);
      arm.setAttribute("transform", `rotate(${(45 * g).toFixed(2)} 586 224)`);           // the cam turns up onto the key
      release.classList.toggle("down", g > 0.92);
      street.key(g > 0.92);
    }
    function animate() {
      raf = 0;
      const t = performance.now();
      pose(t);
      const busy = (fr) => fr.length > 1 && t < fr[fr.length - 1][0] + 50;   // one frame past the end
      if (busy(boltFrames) || busy(buzzFrames)) raf = requestAnimationFrame(animate);
    }

    let selfTest = !reduce;
    if (selfTest) {
      SELF_TEST.forEach((k, i) => setTimeout(() => {
        for (const n in leds) leds[n].setAttribute("class", n === k ? "du-led on" : "du-led");
      }, i * 150));
      setTimeout(() => {
        selfTest = false;
        for (const n in leds) leds[n].removeAttribute("data-mode");
        if (v) draw(v);
      }, SELF_TEST.length * 150);
    }

    function draw(view) {
      v = view;
      const bk = keyOf(v.servos.bolt), zk = keyOf(v.servos.buzz);
      if (bk !== boltKey || zk !== buzzKey) {
        boltKey = bk;
        buzzKey = zk;
        boltFrames = v.servos.bolt;
        buzzFrames = v.servos.buzz;
        if (!reduce && !raf) raf = requestAnimationFrame(animate);
      }
      if (reduce) pose(0);

      const open = v.door === "open";
      if (shown.open !== open) {
        shown.open = open;
        leaf.classList.toggle("open", open);
        leaf.setAttribute("aria-label", open ? "Shut the door" : "Open the door");
      }
      put("du-door-btn", open ? "Shut the door" : "Open the door");
      put("du-net-btn", v.net === "off" ? "Bring the Wi-Fi back" : "Cut the Wi-Fi");
      $("du-waves").classList.toggle("on", v.ringing);
      $("du-call").classList.toggle("on", v.ringing);
      street.ring(v.ringing);

      if (!selfTest) {
        for (const k in leds) {
          const mode = v.leds[k];
          if (leds[k].getAttribute("data-mode") !== mode) {
            leds[k].setAttribute("data-mode", mode);
            leds[k].setAttribute("class", `du-led ${mode}`);
          }
        }
      }
      put("du-lights-text", `Lights: ${Object.keys(LED_NAMES).map((k) => `${LED_NAMES[k]} ${LED_WORDS[v.leds[k]]}`).join(", ")}.`);

      put("du-state", v.moving ? (v.target === "locked" ? "Locking…" : "Unlocking…") : v.bolt === "locked" ? "Locked" : "Unlocked");
      $("du-state").dataset.state = v.moving ? "moving" : v.bolt;
      put("du-door-chip", open ? "Door open" : "Door shut");
      $("du-door-chip").dataset.on = String(open);
      put("du-arm-chip", v.armed ? "Auto-lock on" : "Auto-lock off");
      $("du-arm-chip").dataset.on = String(v.armed);
      put("du-net-chip", { online: "Online", connecting: "Connecting", off: "Off the network" }[v.net]);
      $("du-net-chip").dataset.on = String(v.net === "online");

      const cd = v.countdown;
      $("du-count").classList.toggle("off", cd === "none");
      if (cd !== "none") {
        put("du-count-text", cd === "auto_lock" ? `Auto-locks in ${mmss(v.countdown_ms, true)}`
          : cd === "relock" ? `Relocks in ${mmss(v.countdown_ms, true)} unless the door opens`
            : "Locks once the door has settled");
        $("du-fill").style.width = `${(100 * clamp01(v.countdown_ms / (v.countdown_total_ms || 1))).toFixed(1)}%`;
      }

      if (logDirty) {
        logDirty = false;
        $("du-log").replaceChildren(...log.map(([ms, text]) => {
          const li = document.createElement("li");
          const when = document.createElement("span");
          when.className = "du-t";
          when.textContent = mmss(ms, false);
          const what = document.createElement("span");
          what.textContent = text;
          li.append(when, what);
          return li;
        }));
      }
    }

    function tick() {
      door.step();
      draw(door.view());
    }
    root.querySelectorAll("button:disabled").forEach((b) => { b.disabled = false; });
    tick();
    setInterval(tick, 50);
  }
}
})();
