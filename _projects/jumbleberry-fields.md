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

Perfect play averages 121.8 points. A live phone helper points the camera at your game and tells you which jars to lock and which box to click. Includes a cheat sheet and a free practice game.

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

## The rest of the project

- [The report](https://carterkowel.github.io/webkinz/): what perfect play looks like, how close a few simple habits get you, and how different strategies score over the same 200,000 simulated games.
- [The helper](https://carterkowel.github.io/webkinz/helper.html): point your phone's camera at the game and it tells you which jars to lock and which box to click.
- [The cheat sheet](https://carterkowel.github.io/webkinz/cheatsheet.html): the strategy on one page.

## How it was solved

"Solved" means I know the best possible move in every situation the game can produce, and exactly how much each move is worth. Only how many of each berry you have matters, not which jar holds which, so the game comes down to 126 hands, 252 possible locks and 512 scorecards: 193,536 decision points in all. There are no bonuses, so the points already on your card never change the best move. That lets the solver start at the last roll of the game and work backwards, and the whole game solves in under a second.

[How I solved it, step by step](https://carterkowel.github.io/webkinz/method.html) goes through each stage and how I checked the answer.

*Unofficial fan project. Not affiliated with or endorsed by Webkinz or Ganz.*
