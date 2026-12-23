# carterkowel.github.io

My personal site. Built with Jekyll and published by GitHub Pages from `master`.

## Where things live

| What | File |
|---|---|
| Home page intro and title block | `index.md` |
| Projects (one file each) | `_projects/` |
| Jobs, design team, teaching (one file each) | `_experience/` |
| Course list | `_data/courses.yml` |
| Nav, email and social links | `_config.yml` |
| Styles | `assets/css/site.css` (whole site), plus one file per custom page, e.g. `garage.css`, `deskbuddy.css` and `door-unlocker.css` (the last two also load `garage.css`) |
| Scripts | `assets/js/site.js` (theme toggle, image lightbox), `assets/js/garage.js`, `assets/js/deskbuddy.js`, `assets/js/door-unlocker.js` |
| deskBuddy board parts | `_data/deskbuddy_pcb.yml` |
| Door Unlocker board parts | `_data/door_unlocker_pcb.yml` |

## Adding a project

Create `_projects/<name>.md`. The page will be at `/projects/<name>/`.

```yaml
---
title: Door Unlocker
summary: One or two sentences. Shown in the project list and as the page intro.
date: 2026-12-01                 # lists are sorted newest first
# years: "2025–2026"             # shown instead of the year from date
section: hardware                # hardware or software (Projects page group)
areas: [PCB design, Firmware]    # from: PCB design, Electronics, Mechanical, Firmware, Software, Vibe coded (Vibe coded ones go when Hide slop is on)
tags: [ESP32, C++]
# demo: https://...              # live demo elsewhere: "Live demo" label and a "Try it" link
# card: /assets/img/projects/door-unlocker.jpg   # carousel image, 1200x900; defaults to thumb
# card_fit: contain              # show the whole card instead of cropping to 4:3
thumb: /assets/img/projects/door-unlocker-thumb.jpg   # 640x480 (4:3)
image: /assets/img/projects/door-unlocker.jpg         # optional, shown under the title
image_alt: "What the image shows"
# image_still: /assets/img/...   # if image is animated: a still shown instead under reduced motion
facts:                           # optional title block; an even number of rows looks best
  - {label: "When", value: "Oct – Dec 2026"}
  - {label: "Code", value: "[GitHub](https://github.com/carterkowel/...)"}
# published: false               # keep it off the live site until it's ready
---

Write the rest in Markdown.
```

For a fully custom page like Garage, use a `.html` file with `layout: default` and list any page-only CSS and JS under `extra_css` and `extra_js` (see `_projects/garage.html`).

## Adding a job or role

Create `_experience/<name>.md` with `company`, `role`, `type`, `dates`, `skills`, an `order` number (1 = top) and a `group`: `work` (Experience page and home timeline), or `leadership` / `team` (the "Leadership and teams" section of the Education page and the home page list). The body is Markdown.

## Photos and video

- Keep originals out of the repo. `planning/` is git-ignored and excluded from the build, so it's a safe place for raw files.
- Photos: about 1200 px on the long edge, JPEG.
- Video: short, muted H.264 MP4, ideally under 2 MB. GitHub rejects files over 100 MB.
- iPhone video is usually HDR and looks washed out on the web unless it's tone-mapped to SDR.

```sh
ffmpeg -i photo.jpeg -vf scale=1200:-2 -q:v 3 photo.jpg
ffmpeg -i clip.mov -vf scale=720:-2 -an -c:v libx264 -crf 26 -movflags +faststart clip.mp4
```

## Previewing locally

Needs Ruby (on Windows, WSL is the easiest route). Then:

```sh
bundle install
bundle exec jekyll serve
```

and open http://localhost:4000. The `Gemfile` pins the same Jekyll version GitHub Pages uses.
