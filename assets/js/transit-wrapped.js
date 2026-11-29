/* Transit Wrapped page: the example video autoplays (muted, looped, no controls) only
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
