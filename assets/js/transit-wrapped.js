/* Transit Wrapped page. Three parts: the example video, the live usage counts, and the pictures in
   "How people found it".

   The example video autoplays (muted, looped, no controls) only
   when the viewer hasn't asked for reduced motion. Clicking it does nothing. With reduced
   motion, or without JavaScript, it keeps its poster and controls. */
(function () {
  "use strict";
  var v = document.querySelector(".tw-video");
  if (!v) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  v.muted = true;
  v.removeAttribute("controls");
  var p = v.play();
  if (p && p.catch) p.catch(function () { v.setAttribute("controls", ""); }); // autoplay blocked: hand back the controls
})();

/* Live usage counts from the Transit Wrapped backend.

   The HTML ships rounded fallbacks ("1,250+", "350,000+"), so the page reads right even if the
   backend is gone. When the backend answers with sane numbers, the exact counts replace them.
   It asks again whenever the page is shown or becomes visible, so someone who leaves to make
   their Wrapped and comes back sees it counted without reloading.

   Markup: <b class="tw-num" data-live="wrappeds" data-floor="1250">1,250+</b>
     data-live   the API field to show (wrappeds, trips_analyzed)
     data-floor  the fallback's number; anything lower is ignored

   Keeps what's on screen when the request fails, takes over 3 s, or returns anything but a
   positive whole number at or above the fallback. Counts never go down, so an answer lower than
   what's on screen is ignored. The first swap from fallback to exact is silent; a later rise gets
   a brief highlight (no count-up). */
(function () {
  "use strict";
  var API = "https://transittracker-production.up.railway.app/api/live-stats";
  var TIMEOUT_MS = 3000;
  var BUMP_MS = 1600;

  var nums = document.querySelectorAll("[data-live]");
  if (!nums.length || !window.fetch) return;
  var root = document.documentElement;
  var busy = false;

  function show(data) {
    var any = false;
    Array.prototype.forEach.call(nums, function (el) {
      var n = data[el.getAttribute("data-live")];
      var floor = Number(el.getAttribute("data-floor")) || 1;
      if (typeof n !== "number" || !Number.isSafeInteger(n) || n <= 0 || n < floor) return;
      any = true;
      var cur = el.hasAttribute("data-value") ? Number(el.getAttribute("data-value")) : null;
      if (cur !== null && n <= cur) return;
      el.textContent = n.toLocaleString("en-US");   // 1,297: exact, so a +1 shows
      el.setAttribute("data-value", String(n));
      if (cur !== null) bump(el);
    });
    if (any) root.classList.add("tw-has-live");
  }

  function bump(el) {
    el.classList.remove("is-bumped");
    void el.offsetWidth;                             // restart if it was already highlighted
    el.classList.add("is-bumped");
    clearTimeout(el.twBump);
    el.twBump = setTimeout(function () { el.classList.remove("is-bumped"); }, BUMP_MS);
  }

  function refresh() {
    if (busy) return;
    busy = true;
    var late = false;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { late = true; if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    fetch(API, { cache: "no-store", credentials: "omit", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { if (!late && d && typeof d === "object") show(d); })
      .catch(function () { /* keep what's on screen */ })
      .then(function () { clearTimeout(timer); busy = false; });
  }

  refresh();
  // pageshow on first load is covered above; persisted means a back/forward cache restore
  window.addEventListener("pageshow", function (e) { if (e.persisted) refresh(); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") refresh();
  });
})();

/* "How people found it": hovering a slice or a row picks its source in CSS (the donut's centre
   label and the picture beside the table). This adds taps and the keyboard: the figure's
   data-active names the source that was tapped or focused, until you tap or tab elsewhere. */
(function () {
  "use strict";
  var fig = document.querySelector(".tw-sources");
  if (!fig) return;
  var set = function (k) { if (k) fig.setAttribute("data-active", k); else fig.removeAttribute("data-active"); };

  Array.prototype.forEach.call(fig.querySelectorAll("tr[data-k]"), function (r) {
    r.tabIndex = 0;
    r.addEventListener("focus", function () { set(r.getAttribute("data-k")); });
    r.addEventListener("blur", function () { set(null); });
  });
  document.addEventListener("click", function (e) {
    var hit = e.target.closest ? e.target.closest("[data-k]") : null;
    set(hit && fig.contains(hit) ? hit.getAttribute("data-k") : null);
  });

  // The pictures are lazy and hidden, so they'd only start loading on the first hover.
  // Fetch them as soon as a pointer or focus comes into the figure instead.
  var warm = function () {
    Array.prototype.forEach.call(fig.querySelectorAll("img[loading='lazy']"), function (i) { i.loading = "eager"; });
    fig.removeEventListener("pointerenter", warm);
    fig.removeEventListener("focusin", warm);
  };
  fig.addEventListener("pointerenter", warm);
  fig.addEventListener("focusin", warm);
})();
