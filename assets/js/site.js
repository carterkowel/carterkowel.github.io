(function () {
  "use strict";

  /* ---------- theme toggle ---------- */
  var root = document.documentElement;
  var btn = document.querySelector(".theme-toggle");
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function current() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return mq && mq.matches ? "dark" : "light";
  }
  function updateLabel() {
    var next = current() === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", "Switch to " + next + " theme");
    btn.title = "Switch to " + next + " theme";
  }

  if (btn) {
    btn.hidden = false;
    updateLabel();
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      updateLabel();
    });
    if (mq && mq.addEventListener) mq.addEventListener("change", updateLabel);
  }

  /* ---------- "Hide slop" ----------
     The switches hide every project with "Vibe coded" in its areas (projects page rows, carousel
     slides). The head script already set html.hide-slop from localStorage before paint; this keeps
     the switches, the stored choice and anything that listens (the carousel) in step. */
  var slopBtns = document.querySelectorAll(".slop");
  var slopHooks = [];
  var slopOn = function () { return root.classList.contains("hide-slop"); };
  var setSlop = function (on, save) {
    root.classList.toggle("hide-slop", on);
    if (save) { try { if (on) localStorage.setItem("hideSlop", "1"); else localStorage.removeItem("hideSlop"); } catch (e) {} }
    Array.prototype.forEach.call(slopBtns, function (b) { b.setAttribute("aria-checked", on ? "true" : "false"); });
    slopHooks.forEach(function (h) { h(); });
  };
  Array.prototype.forEach.call(document.querySelectorAll(".slop[hidden], .slop-row[hidden]"), function (el) { el.hidden = false; });
  Array.prototype.forEach.call(slopBtns, function (b) {
    b.setAttribute("aria-checked", slopOn() ? "true" : "false");
    b.addEventListener("click", function () { setSlop(!slopOn(), true); });
  });
  // "Show them" under a projects-page section: turn it off and land on the first project it brings back
  Array.prototype.forEach.call(document.querySelectorAll(".slop-show"), function (b) {
    b.addEventListener("click", function () {
      var list = b.parentNode.previousElementSibling;
      setSlop(false, true);
      var first = list && list.querySelector("[data-slop] a");
      if (first) first.focus();
    });
  });
  // coming back to a page from the back/forward cache: pick up a change made on another page
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    var on = false;
    try { on = localStorage.getItem("hideSlop") === "1"; } catch (err) {}
    if (on !== slopOn()) setSlop(on, false);
  });

  /* ---------- project spotlight (home page) ----------
     The page holds every slide either list needs; the rotation is the ones Hide slop leaves showing
     (data-slop hidden while it's on, data-extra only while it's on). */
  var spot = document.querySelector(".spot");
  if (spot) {
    var allSlides = Array.prototype.slice.call(spot.querySelectorAll(".slide"));
    var allTabs = Array.prototype.slice.call(spot.querySelectorAll(".tab"));
    var counter = spot.querySelector(".spot-cur");
    var total = spot.querySelector(".spot-n");
    var slides = [], tabs = [], cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    var show = function (n) {
      if (!slides.length) return;
      cur = (n + slides.length) % slides.length;
      allSlides.forEach(function (s) { s.classList.toggle("on", s === slides[cur]); });
      allTabs.forEach(function (t) {
        var on = t === tabs[cur];
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        var bar = t.querySelector(".bar");          // restart the progress animation
        bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
      });
      counter.textContent = two(cur + 1);
    };
    var pick = function () {
      var hide = slopOn();
      slides = []; tabs = [];
      allSlides.forEach(function (s, k) {
        if (hide ? !s.hasAttribute("data-slop") : !s.hasAttribute("data-extra")) { slides.push(s); tabs.push(allTabs[k]); }
      });
      slides.forEach(function (s, k) { s.setAttribute("aria-label", (k + 1) + " of " + slides.length + ": " + s.getAttribute("data-title")); });
      total.textContent = two(slides.length);
      spot.style.setProperty("--n", slides.length);
      // auto-advance when the progress bar finishes; hovering or focusing pauses it (CSS)
      spot.classList.toggle("auto", !reduce && slides.length > 1);
      show(0);
    };
    spot.querySelector(".spot-prev").addEventListener("click", function () { show(cur - 1); });
    spot.querySelector(".spot-next").addEventListener("click", function () { show(cur + 1); });
    allTabs.forEach(function (t) {
      t.addEventListener("click", function () { show(tabs.indexOf(t)); });
      t.querySelector(".bar").addEventListener("animationend", function () { if (t === tabs[cur]) show(cur + 1); });
    });
    spot.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    slopHooks.push(pick);
    pick();
  }

  /* ---------- image lightbox for <a data-lightbox> ---------- */
  var links = document.querySelectorAll("a[data-lightbox]");
  if (links.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">×</button><img alt="">';
    document.body.appendChild(dlg);
    var big = dlg.querySelector("img");
    dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { big.removeAttribute("src"); });

    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var thumb = a.querySelector("img");
        big.alt = thumb ? thumb.alt : "";
        big.src = a.href;
        dlg.showModal();
      });
    });
  }
})();
