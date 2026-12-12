---
title: Transit Wrapped
summary: A year-in-review for TransLink riders. Upload your Compass Card history and get your trips, top stations, streaks and rider type, plus a check on whether a monthly pass would have saved you money.
date: 2026-11-22                 # TODO: set to the launch date
section: software
areas: [Vibe coded]
demo: https://transitwrapped.ca
tags: [Web app, Data visualization, Public transit]
thumb: /assets/img/projects/transit-wrapped-thumb.jpg
card: /assets/img/projects/transit-wrapped.jpg
# No `image` hero on this page: the example video leads instead.
extra_css: [/assets/css/transit-wrapped.css]
extra_js: [/assets/js/transit-wrapped.js]
# Wrappeds made is live: transit-wrapped.js swaps the rounded fallback for the exact count
# (any element with data-live). Keep data-floor equal to the fallback's number.
facts:
  - {label: "Try it", value: "[transitwrapped.ca](https://transitwrapped.ca)"}
  - {label: "Wrappeds made", value: '<span class="tw-num" data-live="wrappeds" data-floor="1250">1,250+</span>'}
detail: "Upload your Compass Card history and get a Wrapped-style recap of your year on TransLink: trips, hours on board, top stations, streaks and a rider type. A fare check then goes month by month to show whether a pass or pay-per-tap was cheaper. Nothing you upload is saved."
short: "Transit Wrapped"
---
{%- assign m = '/assets/img/projects/transit-wrapped/' | relative_url -%}

<div class="tw-open">
  <div class="tw-open-text">
    <h2>How it started</h2>
    <p>I started commuting to work and couldn't tell whether a monthly pass was worth it, so I built a tool to break down what I spent each month. Your Compass Card logs every tap, and compasscard.ca lets you download the history. With all this data, it got me thinking about what else I could do with it, and that turned into a Spotify Wrapped for transit.</p>

    <h2>Overview</h2>
    <ul>
      <li>17 slides built from your own taps: trips, hours, top stations, streaks, your rider tier and your line.</li>
      <li>A fare check that tells you, month by month, whether a pass, pay-per-tap or your U-Pass was the cheaper way.</li>
      <li>Compare your year with a friend.</li>
    </ul>
    <p>Nothing you upload is kept.</p>
    <p class="tw-cta"><a class="tw-btn" href="https://transitwrapped.ca/?ref=portfolio">Get your Wrapped</a></p>
  </div>
  <figure class="tw-phone">
    <video class="tw-video" controls muted playsinline loop preload="metadata" width="540" height="960"
           poster="{{ m }}wrapped-example-poster.jpg?v=2"
           aria-label="Screen recording of the example rider's Transit Wrapped being tapped through, from the intro to the summary card">
      <source src="{{ m }}wrapped-example.mp4?v=2" type="video/mp4">
    </video>
    <figcaption>The built-in example rider. Everyone gets their own.</figcaption>
  </figure>
</div>

## Usage so far

{% comment %} Wrappeds made and trips analyzed are live (transit-wrapped.js). The HTML keeps rounded
fallbacks so the page still reads right if the backend is ever shut down. {% endcomment %}
<div class="tw-stats">
  <section class="tw-group" aria-label="Counted by the app">
    <p class="tw-group-head"><span>Counted by the app</span><span class="tw-live-tag">Live</span></p>
    <div class="tw-group-cards">
      <div class="tw-card"><b class="tw-num" data-live="wrappeds" data-floor="1250">1,250+</b><span>Wrappeds made</span></div>
      <div class="tw-card"><b class="tw-num" data-live="trips_analyzed" data-floor="350000">350,000+</b><span>Trips analyzed</span></div>
    </div>
  </section>
  <section class="tw-group" aria-label="People">
    <p class="tw-group-head"><span>People</span></p>
    <div class="tw-group-cards">
      <div class="tw-card"><b>4,000+</b><span>checked out the site</span></div>
      <div class="tw-card"><b>1,000+</b><span>got their Wrapped</span></div>
    </div>
  </section>
</div>

### How people found it

{% comment %} Estimates from site analytics, Dec 1–12, 2026. Word of mouth = a link texted or typed in (42%)
plus searched for it on Google (24%). Other = QR code business cards (3%) plus Facebook and other (2%).
Donut slices: pathLength 100, each ends in a 0.4 gap, starting at 12 o'clock. {% endcomment %}
<figure class="tw-sources">
  <div class="tw-donut" aria-hidden="true">
    <svg viewBox="0 0 200 200" width="200" height="200">
      <g transform="rotate(-90 100 100)">
        <circle class="tw-c1" data-k="1" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="65.6 34.4" stroke-dashoffset="0"/>
        <circle class="tw-c2" data-k="2" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="18.6 81.4" stroke-dashoffset="-66"/>
        <circle class="tw-c3" data-k="3" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="9.6 90.4" stroke-dashoffset="-85"/>
        <circle class="tw-c4" data-k="4" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="4.6 95.4" stroke-dashoffset="-95"/>
      </g>
    </svg>
    <div class="tw-donut-mid">
      <p data-p="1"><b>66%</b><span>word of mouth</span></p>
      <p data-p="2"><b>19%</b><span>Reddit</span></p>
      <p data-p="3"><b>10%</b><span>Instagram</span></p>
      <p data-p="4"><b>5%</b><span>other</span></p>
    </div>
  </div>
  <table class="tw-legend">
    <caption class="tw-vh">How people who uploaded their history found the site, estimated share</caption>
    <tr class="tw-c1" data-k="1"><th scope="row">Word of mouth<small>A link texted or typed in, or searched for it on Google</small></th><td>66%</td></tr>
    <tr class="tw-c2" data-k="2"><th scope="row">Reddit</th><td>19%</td></tr>
    <tr class="tw-c3" data-k="3"><th scope="row">Instagram</th><td>10%</td></tr>
    <tr class="tw-c4" data-k="4"><th scope="row">Other<small>QR code business cards 3%, Facebook and other 2%</small></th><td>5%</td></tr>
  </table>
  {% comment %} A picture for the hovered (or tapped) source, word of mouth otherwise. Word of mouth shows the
  landing page until there's a screenshot of the share sheet. {% endcomment %}
  <div class="tw-pv">
    <div class="tw-pv-item tw-c1" data-p="1">
      <p class="tw-pv-head">Word of mouth</p>
      <img src="{{ m }}found-link.jpg" width="640" height="408" loading="lazy" alt="The Transit Wrapped home page: “Your year on TransLink, wrapped.” beside an example 2026 Wrapped card">
      <p class="tw-pv-cap">Where a shared link lands: transitwrapped.ca</p>
    </div>
    <div class="tw-pv-item tw-c2" data-p="2">
      <p class="tw-pv-head">Reddit</p>
      <img src="{{ m }}found-reddit.png" width="818" height="359" loading="lazy" alt="My two Reddit posts, “I made a Spotify Wrapped for transit”, on r/UBC (89 votes, 18 comments) and r/simonfraser (55 votes, 8 comments)">
      <p class="tw-pv-cap">My posts on r/UBC and r/simonfraser</p>
    </div>
    <div class="tw-pv-item tw-c3" data-p="3">
      <p class="tw-pv-head">Instagram</p>
      <img src="{{ m }}found-instagram.jpg" width="478" height="845" loading="lazy" alt="The example rider's Poster summary card: 334 trips, 120 hours, 161 days and 13 of 55 stations">
      <p class="tw-pv-cap">A summary card from the share sheet</p>
    </div>
    <div class="tw-pv-item tw-c4" data-p="4">
      <p class="tw-pv-head">Other</p>
      <img src="{{ m }}found-card.jpg" width="640" height="420" loading="lazy" alt="My Transit Wrapped business card, with a QR code and transitwrapped.ca">
      <p class="tw-pv-cap">My business card, with a QR code to the site</p>
    </div>
  </div>
  <figcaption>Estimates from my site analytics, Dec 1–12, 2026, for people who uploaded their history.</figcaption>
</figure>

## A few favourite slides

<div class="tw-slides">
  <a href="{{ m }}slide-hours.jpg" data-lightbox><img src="{{ m }}slide-hours.jpg" width="600" height="1068" loading="lazy" alt="Example rider's hours slide: 120 hours on transit, enough to watch Train to Busan 61 times"></a>
  <a href="{{ m }}slide-signature-route.jpg" data-lightbox><img src="{{ m }}slide-signature-route.jpg" width="600" height="1068" loading="lazy" alt="Example rider's signature route slide: Commercial-Broadway to Waterfront, 258 times in 2026, with the line 'Mar 3 took 21 mins. We remember.'"></a>
  <a href="{{ m }}slide-bus-stops.jpg" data-lightbox><img src="{{ m }}slide-bus-stops.jpg" width="600" height="1068" loading="lazy" alt="Example rider's bus stop collector slide: 14 stops on a map of the city, with the home stop at Commercial Dr and E 1st Ave"></a>
  <a href="{{ m }}slide-year-grid.jpg" data-lightbox><img src="{{ m }}slide-year-grid.jpg" width="600" height="1068" loading="lazy" alt="Example rider's year, day by day: a calendar grid of 161 days on transit, with a longest streak of 7 days in April and a busiest day of 3 trips on Jan 3"></a>
</div>

At the end you pick one of four summary cards.

<figure class="tw-strip">
  <a href="{{ m }}summary-designs.jpg" data-lightbox><img src="{{ m }}summary-designs.jpg" width="2000" height="885" loading="lazy" alt="The four summary card designs for the example rider: Classic, Ticket, Line map and Poster, each showing 334 trips and 120 hours"></a>
</figure>

## Are you overpaying?

The fare check re-prices every trip under TransLink's fare rules (zones, AddFares, the 90-minute transfer) and compares each month with the monthly passes. For students, it checks whether the U-Pass paid for itself.

<div class="tw-pair">
  <a href="{{ m }}fare-check-top.jpg?v=2" data-lightbox><img src="{{ m }}fare-check-top.jpg?v=2" width="1400" height="1390" loading="lazy" alt="Fare check for a made-up example rider who pays per tap: they could have saved $210.80 in 7 months with a 1-zone monthly pass, next month is a toss-up, and a bar chart of what they spent each month against the cheapest way"></a>
  <a href="{{ m }}fare-check-months.jpg?v=2" data-lightbox><img src="{{ m }}fare-check-months.jpg?v=2" width="1400" height="1243" loading="lazy" alt="Month by month for the same made-up rider: a chart of money saved or lost each month, and a strip showing $210.80 missed across 7 months, with October opened: a 1-zone pass would have saved $2.50"></a>
</div>
<p class="tw-cap">Example: a made-up rider who pays per tap. A 1-zone monthly pass would have been cheaper in 7 of 10 months, $210.80 in all.</p>

## Compare with a friend

Who rode more, where to meet in the middle, a compatibility score and a duo name. An invite link carries only a short summary of your year, never your file or trips. Or you can both upload on one phone, which can also find rides you took together.

<div class="tw-slides">
  <a href="{{ m }}duo-race.jpg" data-lightbox><img src="{{ m }}duo-race.jpg" width="600" height="1068" loading="lazy" alt="Transit Duo for two made-up example riders, Alex and Sam: Sam wins the trip race by 19 trips"></a>
  <a href="{{ m }}duo-meetup-station.jpg" data-lightbox><img src="{{ m }}duo-meetup-station.jpg" width="600" height="1068" loading="lazy" alt="Transit Duo for the example riders: meet in the middle at Nanaimo station"></a>
  <a href="{{ m }}duo-compatibility.jpg" data-lightbox><img src="{{ m }}duo-compatibility.jpg" width="600" height="1068" loading="lazy" alt="Transit Duo for the example riders: 75% compatibility, same line, same vibe"></a>
  <a href="{{ m }}duo-card.jpg" data-lightbox><img src="{{ m }}duo-card.jpg" width="600" height="1068" loading="lazy" alt="Transit Duo card for the example riders, naming them the Expo Line Commuter Crew"></a>
</div>

## Privacy

Nothing from your trips is stored. Your file is parsed once and thrown away, and results live only in your browser tab. The only thing kept is an anonymous running count of trips and uploads.
