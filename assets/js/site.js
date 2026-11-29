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

  /* ---------- project spotlight (home page) ---------- */
  var spot = document.querySelector(".spot");
  if (spot) {
    var slides = spot.querySelectorAll(".slide");
    var tabs = spot.querySelectorAll(".tab");
    var counter = spot.querySelector(".spot-cur");
    var cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var show = function (n) {
      cur = (n + slides.length) % slides.length;
      Array.prototype.forEach.call(slides, function (s, k) { s.classList.toggle("on", k === cur); });
      Array.prototype.forEach.call(tabs, function (t, k) {
        t.classList.toggle("on", k === cur);
        t.setAttribute("aria-selected", k === cur ? "true" : "false");
        var bar = t.querySelector(".bar");          // restart the progress animation
        bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
      });
      counter.textContent = (cur + 1 < 10 ? "0" : "") + (cur + 1);
    };
    spot.querySelector(".spot-prev").addEventListener("click", function () { show(cur - 1); });
    spot.querySelector(".spot-next").addEventListener("click", function () { show(cur + 1); });
    Array.prototype.forEach.call(tabs, function (t, k) { t.addEventListener("click", function () { show(k); }); });
    spot.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    if (!reduce && slides.length > 1) {
      // auto-advance when the progress bar finishes; hovering or focusing pauses it (CSS)
      spot.classList.add("auto");
      Array.prototype.forEach.call(tabs, function (t) {
        t.querySelector(".bar").addEventListener("animationend", function () { show(cur + 1); });
      });
    }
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
