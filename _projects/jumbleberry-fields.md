---
title: "Jumbleberry Fields, Solved"
summary: An exact solver and set of tools for the Webkinz dice game Jumbleberry Fields. An unofficial fan project.
date: 2026-11-15                 # November 2026; the day only sets the order
section: software
areas: [Vibe coded]
demo: https://carterkowel.github.io/webkinz/
interactive: true
tags: [Dynamic programming, Probability, Computer vision, Web app]
# The project lives on its own GitHub Pages site (repo carterkowel/webkinz), which owns /webkinz/.
# Link to it and load card.png and the game scripts from there. Never add a /webkinz/ folder or page to this repo.
thumb: https://carterkowel.github.io/webkinz/card.png
card: https://carterkowel.github.io/webkinz/card.png
card_fit: contain
thumb_bg: "#15131C"
extra_css: [/assets/css/jumbleberry.css]
# Bramble Dice runs on this page. Scripts must load in this order: engine, leaderboard config, game.
extra_js:
  - https://carterkowel.github.io/webkinz/jbf-engine.js
  - https://carterkowel.github.io/webkinz/leaderboard-config.js
  - https://carterkowel.github.io/webkinz/bramble-dice.js
facts:
  - {label: "When", value: "Nov 2026"}
  - {label: "About", value: "Unofficial fan project"}
  - {label: "Try it", value: "[The report](https://carterkowel.github.io/webkinz/)"}
  - {label: "Code", value: "[GitHub](https://github.com/carterkowel/webkinz)"}
detail: "Perfect play averages 121.8 points. A live phone helper points the camera at your game and tells you which jars to lock and which box to click. Includes a cheat sheet and a free practice game you can play right on the page."
short: "Jumbleberry"
---

## What is Jumbleberry Fields?

Jumbleberry Fields is a nostalgic arcade game on Webkinz. It's basically a simpler version of Yahtzee (also nostalgic): roll five jars of berries up to three times a round, keep the ones you want, and fill a scorecard of nine boxes.

<div class="jbf-stats">
  <div><b>121.8</b><span>average score with perfect play</span></div>
  <div><b>58%</b><span>best possible chance of 121+ (one Moonberry)</span></div>
  <div><b>11%</b><span>best possible chance of 141+ (two Moonberries)</span></div>
  <div><b>0.67</b><span>Moonberries a game playing for the most Moonberries</span></div>
</div>
<p class="jbf-note">The first Moonberry starts at 121, right at the perfect player's average, so even perfect play is close to a coin flip.</p>

Perfect play averages 121.8 points. A live phone helper points the camera at your game and tells you which jars to lock and which box to click. Includes a cheat sheet and a free practice game.

<figure class="jbf-clip">
  <video class="jbf-video" autoplay muted loop playsinline preload="metadata" width="1280" height="700"
         poster="{{ '/assets/img/projects/jumbleberry/helper-poster.jpg' | relative_url }}"
         aria-label="Phone screen recording of the live helper pointed at a real game: it outlines two Pickleberry jars to lock, re-rolls fill in a fourth, and it marks Basket of 4 for 18 points">
    <source src="{{ '/assets/video/jbf-helper.mp4' | relative_url }}" type="video/mp4">
  </video>
  <script>
    // Reduced motion: show the clip paused, with controls, instead of autoplaying.
    (function () {
      var v = document.currentScript.previousElementSibling;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        v.removeAttribute('autoplay'); v.autoplay = false; v.pause(); v.controls = true;
      }
    })();
  </script>
  <figcaption>The live helper reading a real game: lock two Pickleberries, re-roll into four, then score 18 in Basket of 4. <a href="https://carterkowel.github.io/webkinz/helper.html">Try the helper</a></figcaption>
</figure>

## Play Bramble Dice

Bramble Dice is my own berry dice game with the same odds and scoring math as Jumbleberry Fields. Turn on the coach to see the best move, or try the trainer. Finish a game with the coach off to get on the shared leaderboard.

<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito+Sans:opsz,wght@6..12,400;6..12,700;6..12,800&display=swap">
<div class="game-embed">
  <bramble-dice></bramble-dice>
  <noscript><p>The game needs JavaScript. <a href="https://carterkowel.github.io/webkinz/play.html">Play Bramble Dice on the project site</a> instead.</p></noscript>
</div>
<script>
  // Follow this site's light/dark toggle.
  (function () {
    var sync = function () {
      var t = document.documentElement.getAttribute('data-theme');
      document.querySelectorAll('bramble-dice').forEach(function (el) {
        if (t === 'dark' || t === 'light') el.setAttribute('theme', t); else el.removeAttribute('theme');
      });
    };
    sync();
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  })();
</script>

Prefer a full screen? [Play it on its own page](https://carterkowel.github.io/webkinz/play.html).

## How strategies stack up

Average score over the same 200,000 simulated games.

<figure class="jbf-chart">
  <p class="jbf-legend" aria-hidden="true"><span class="is-perfect">Perfect play</span><span class="is-real">Real player</span><span class="is-sim">Simulated strategy</span></p>
  <ol class="jbf-bars">
    <li class="jbf-axis" aria-hidden="true"><span class="jbf-lbl"></span><span class="jbf-track"><span class="jbf-mark-lbl">121 = 1 Moonberry</span></span></li>
    <li class="is-perfect" style="--v:121.8"><span class="jbf-lbl">Perfect play<span class="jbf-vh"> (perfect play)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">121.8</span></span></li>
    <li class="is-real" style="--v:119.9"><span class="jbf-lbl">Claude Opus 5.5, 25 games<span class="jbf-vh"> (real player)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">119.9</span></span></li>
    <li class="is-sim" style="--v:119.8"><span class="jbf-lbl">Par sheet (9-number rule of thumb)<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">119.8</span></span></li>
    <li class="is-perfect" style="--v:119.5"><span class="jbf-lbl">Perfect play for most Moonberries<span class="jbf-vh"> (perfect play)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">119.5</span></span></li>
    <li class="is-perfect" style="--v:119.3"><span class="jbf-lbl">Perfect play for 121+<span class="jbf-vh"> (perfect play)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">119.3</span></span></li>
    <li class="is-perfect" style="--v:116.2"><span class="jbf-lbl">Perfect play for 141+<span class="jbf-vh"> (perfect play)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">116.2</span></span></li>
    <li class="is-real" style="--v:114.9"><span class="jbf-lbl">A real player's 21 games<span class="jbf-vh"> (real player)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">114.9</span></span></li>
    <li class="is-sim" style="--v:109.4"><span class="jbf-lbl">Best single round, no planning<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">109.4</span></span></li>
    <li class="is-sim" style="--v:105.7"><span class="jbf-lbl">High-roller (Jumble/Sugar as throw-aways)<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">105.7</span></span></li>
    <li class="is-sim" style="--v:79.0"><span class="jbf-lbl">Lock the biggest group<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">79.0</span></span></li>
    <li class="is-sim" style="--v:63.4"><span class="jbf-lbl">Never re-roll, biggest box<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">63.4</span></span></li>
    <li class="is-sim" style="--v:35.0"><span class="jbf-lbl">Random clicking<span class="jbf-vh"> (simulated)</span></span><span class="jbf-track"><span class="jbf-bar"></span><span class="jbf-val">35.0</span></span></li>
  </ol>
  <figcaption>The jump from about 109 to about 120 comes from which box each hand gets scored in, not just what you lock. <a href="https://carterkowel.github.io/webkinz/#ladder-sec">See the live, interactive version</a></figcaption>
</figure>

## The rest of the project

- [The report](https://carterkowel.github.io/webkinz/): what perfect play looks like, how close a few simple habits get you, and how different strategies score over the same 200,000 simulated games.
- [The helper](https://carterkowel.github.io/webkinz/helper.html): point your phone's camera at the game and it tells you which jars to lock and which box to click.
- [The cheat sheet](https://carterkowel.github.io/webkinz/cheatsheet.html): the strategy on one page.

<figure class="jbf-cheat">
  <a href="https://carterkowel.github.io/webkinz/cheatsheet.html"><img src="{{ '/assets/img/projects/jumbleberry/cheatsheet.jpg' | relative_url }}" width="1200" height="770" loading="lazy" alt="The one-page Jumbleberry Fields cheat sheet: pick your goal, the par sheet, which zero to take, locking, scoring, the first roll of the game and chasing one box"></a>
  <figcaption>The one-page cheat sheet. Click it to open the full page.</figcaption>
</figure>

## How it was solved

"Solved" means I know the best possible move in every situation the game can produce, and exactly how much each move is worth. Only how many of each berry you have matters, not which jar holds which, so the game comes down to 126 hands, 252 possible locks and 512 scorecards: 193,536 decision points in all. There are no bonuses, so the points already on your card never change the best move. That lets the solver start at the last roll of the game and work backwards, and the whole game solves in under a second.

[How I solved it, step by step](https://carterkowel.github.io/webkinz/method.html) goes through each stage and how I checked the answer.

*Unofficial fan project. Not affiliated with or endorsed by Webkinz or Ganz.*
