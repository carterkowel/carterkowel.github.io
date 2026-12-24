---
title: moneyTracker
summary: "A personal expense tracker that reads my credit-card statements, labels each purchase by itself, and shows where the money goes: eating out vs groceries, rides vs transit, budgets, subscriptions, and which card pays best."
date: 2025-08-01                 # first version; sorts by this, not the Dec 2026 rebuild
years: "2025–2026"               # shown instead of the year from date
section: software
areas: [Vibe coded]
demo: https://ckowel01.pythonanywhere.com
tags: [Python, Dash, SQLite, scikit-learn]
# Screenshots and the tour are from the live demo, which uses made-up data.
thumb: /assets/img/projects/moneytracker/thumb.webp
card: /assets/img/projects/moneytracker/card.webp
image: /assets/img/projects/moneytracker/tour.webp
image_still: /assets/img/projects/moneytracker/overview-light.webp   # shown instead of the tour under reduced motion
image_alt: "A tour of moneyTracker: overview, import, review queue, splitting a transaction, card comparison, budget and recurring charges, then the dark theme."
extra_css: [/assets/css/moneytracker.css]
facts:
  - {label: "When", value: "Jun – Aug 2025, rebuilt Dec 2026"}
  - {label: "Links", value: "[Live demo](https://ckowel01.pythonanywhere.com)&emsp;[Code](https://github.com/carterkowel/moneyTracker)"}   # not " · ": Overpass draws the dot against the next word
  - {label: "Built with", value: "Python, Dash, Plotly, pandas, SQLite, scikit-learn, AG Grid, PyMuPDF, Flask, paho-mqtt, pytest"}
---
{%- assign m = '/assets/img/projects/moneytracker/' | relative_url -%}

- Imports BMO and Scotiabank CSV exports and BMO PDF statements. Each PDF is checked against the statement's own subtotal, and transactions already imported are skipped, so overlapping statements are safe. A check shows which months of each card are in and names any gap a missing statement left.
- Labels transactions on the machine itself; nothing is sent to an outside service. It tries my own rules first, then what I called that merchant before, then a small scikit-learn model trained on fragments of merchant names. Each label comes with a confidence and a plain-English reason. Unsure ones go to a review queue, and each correction teaches it. It learns only from labels I set or accept, never from its own guesses.
- A backtest replays past months, training only on what came before, to choose how sure the model must be before it labels anything by itself.
- The overview is built around habits: a typical month (the median, with travel set aside), eating out vs groceries, rides vs transit, budgets with pacing, and trips.
- Month in review puts last month on one page: the eating-out score, spending against a typical month, how many of the last 12 months came in under my eating-out target, and what's worth a look, like a price rise, new places or a refund. A note I leave for next month shows up in the next review.
- The eating-out score also goes to my [desk gadget]({{ '/projects/deskbuddy/' | relative_url }}) over MQTT, so I see it without opening the app.
- Your cards in use says which of my cards to use for each kind of spending, including when to switch once a monthly cap is reached, and lists purchase by purchase where the other card would have earned more. It knows Costco takes only Mastercard and Loblaw's grocery stores don't take Amex.
- Every merchant has its own page: spending by month and by weekday, the latest purchases, and how it's labeled. Changing its category there updates every past purchase and adds a rule for new ones.
- Tools: a card comparison across 9 Canadian credit cards with monthly caps and the best two-card split, a 50/30/20 budget against take-home pay, a recurring-charge finder that flags price rises, and a what-if planner that prices small changes, like eating out two fewer times a month, from my past year.
- Tags, split transactions, undo, CSV export, a Help page, and light and dark themes with chart colours checked for colour-blind readers. Styles and icons ship with the app, so pages load nothing from other sites.
- The live demo gives each visitor a private sandbox. A fictional "Demo Bank" hands out signed statements to import, and the demo refuses any other file, so real bank data never reaches the server. In one demo import of 66 new transactions, it labeled 61 by itself, all correctly, suggested 2 for a quick check, both right, and left 3 for me.
- 456 automated tests. Hosted on the PythonAnywhere free tier.

## The rebuild

I built the first version in summer 2025. In December 2026 I rebuilt it. Storage moved from a single CSV file to SQLite. The old keyword matching turned "Rogers Phone" into a restaurant because it contains "pho"; a layered categorizer that learns from my corrections replaced it. Every page was redesigned, and the live demo was rebuilt. The rebuild also closed a security hole in the original upload code, where a crafted filename could write files anywhere on the server. Uploads are now read in memory and never written to disk.

## Screenshots

<div class="mt-shots">
  <figure>
    <a href="{{ m }}overview-light.webp" data-lightbox><img src="{{ m }}overview-light.webp" width="1920" height="1200" loading="lazy" alt="Overview: last month against a typical month, needs and wants, and spending habits."></a>
    <figcaption>Overview: last month against a typical month, needs and wants, and spending habits.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}month-in-review-light.webp" data-lightbox><img src="{{ m }}month-in-review-light.webp" width="1920" height="1200" loading="lazy" alt="Month in review: last month on one page, against a typical month, with what's worth a look."></a>
    <figcaption>Month in review: last month on one page, against a typical month, with what's worth a look.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}review-queue.webp" data-lightbox><img src="{{ m }}review-queue.webp" width="1920" height="1200" loading="lazy" alt="Review queue after an import: a suggested category and the reason for each."></a>
    <figcaption>Review queue after an import: a suggested category and the reason for each.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}import-preview.webp" data-lightbox><img src="{{ m }}import-preview.webp" width="1920" height="1200" loading="lazy" alt="Import preview: each statement checked and every transaction labeled before anything is saved."></a>
    <figcaption>Import preview: each statement checked and every transaction labeled before anything is saved.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}import-check.webp" data-lightbox><img src="{{ m }}import-check.webp" width="1920" height="1200" loading="lazy" alt="Have you imported everything? Each card's months, and any gap a missing statement left."></a>
    <figcaption>Have you imported everything? Each card's months, and any gap a missing statement left.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}cards-in-use-light.webp" data-lightbox><img src="{{ m }}cards-in-use-light.webp" width="1920" height="1200" loading="lazy" alt="Your cards in use: which card to use for what, and what paying with the other one cost."></a>
    <figcaption>Your cards in use: which card to use for what, and what paying with the other one cost.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}card-comparison-light.webp" data-lightbox><img src="{{ m }}card-comparison-light.webp" width="1920" height="1200" loading="lazy" alt="Card comparison: cards ranked by what you'd keep after fees."></a>
    <figcaption>Card comparison: cards ranked by what you'd keep after fees.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}what-if-planner.webp" data-lightbox><img src="{{ m }}what-if-planner.webp" width="1920" height="1200" loading="lazy" alt="What-if planner: small changes priced from a typical month, and how soon they pay for a goal."></a>
    <figcaption>What-if planner: small changes priced from a typical month, and how soon they pay for a goal.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}merchant-page-light.webp" data-lightbox><img src="{{ m }}merchant-page-light.webp" width="1920" height="1200" loading="lazy" alt="A merchant's page: spending by month and by weekday, and how it's labeled."></a>
    <figcaption>A merchant's page: spending by month and by weekday, and how it's labeled.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}recurring-charges.webp" data-lightbox><img src="{{ m }}recurring-charges.webp" width="1920" height="1200" loading="lazy" alt="Recurring charges, with price rises flagged."></a>
    <figcaption>Recurring charges, with price rises flagged.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}overview-dark.webp" data-lightbox><img src="{{ m }}overview-dark.webp" width="1920" height="1200" loading="lazy" alt="The overview in the dark theme."></a>
    <figcaption>The overview in the dark theme.</figcaption>
  </figure>
  <figure>
    <a href="{{ m }}phone-light-and-dark.webp" data-lightbox><img src="{{ m }}phone-light-and-dark.webp" width="1200" height="1266" loading="lazy" alt="Month in review on a phone, in light and dark."></a>
    <figcaption>Month in review on a phone, in light and dark.</figcaption>
  </figure>
</div>
