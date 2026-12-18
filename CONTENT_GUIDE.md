# CivicPulse Content & Image Guide

You can update every part of **civicpulsehq.xyz** (Hero, About, Wings, Projects, Articles, Links, Email, and Images) by editing files in `content/` and dropping images into `assets/images/` — **no HTML, CSS, or JavaScript edits required.**

---

## 1. Folder Structure for Images

```text
assets/images/
├── team/
│   └── priyanshu-joshi.jpg              # About portrait (displayed in B&W)
├── tiles/
│   └── <slug>.jpg / .jpeg / .png        # Optional photo/map covers for grid tiles
├── projects/
│   ├── mosaic/
│   │   └── logo.png                     # Transparent PNG logo for MOSAIC
│   └── palimpsest/
│       └── logo.png                     # Transparent PNG logo for Palimpsest
└── articles/
    └── shadows-in-the-bazaar/           # Inline photos for this article
        ├── 01-metro-gully-parking.jpeg
        ├── 02-chandni-chowk-road.jpeg
        ├── 03-dariba-kalan-facades.jpeg
        ├── 04-bhagirath-palace-lane.jpeg
        ├── 05-katra-banyan-courtyard.jpeg
        ├── 06-kucha-choudhary-entrance.jpeg
        └── 07-rickshaw-gauri-shankar.jpeg
```

> **Tile visuals:** Use `"image"` for a photo/map cover (shown with a light frosted blur behind the tile text) or `"logo"` for a transparent PNG watermark. Set `"invertLogoInDark": true` if a dark-ink logo should invert to white in Dark Mode.

---

## 2. Editing Hero, About, Wings & Contact (`content/site.json`)

- **`hero`**: Edit `headline`, `description`, `attribution`, and `pinTitle`.
- **`about`**: Edit `title`, `photo`, `intro` paragraphs, the 3 wing cards (`CivicPulse Lab`, `CivicPulse Intelligence`, `CivicPulse Studio`), `founderBio` paragraphs, `founderDetails`, `email`, and `links`.
- **`footer`**: Edit `status`, `location`, `email`, and `links`.

---

## 3. Adding a New Tile (`content/tiles.json`)

Add an entry inside the `[ ... ]` list in `content/tiles.json`:

- **Project / Lab Tool / WIP Series (`"type": "project"`):** opens in the side drawer.
- **Article / Field Essay (`"type": "article"`):** loads `"articleFile"` Markdown in the full reader.
- **`"tags"`**: shown quietly inside the open drawer or article header (kept off the homepage grid for minimalism).

---

## 4. Writing Articles & Adding Images Between Text (`content/articles/*.md`)

Create a `.md` file in `content/articles/` and reference it from `content/tiles.json`.
To insert an image between paragraphs:

```markdown
![Caption describing the photo](/assets/images/articles/your-article/01-photo.jpeg)
```

---

## 5. Previewing Locally Before Pushing to GitHub

Open `D:\CivicPulse\CivicPulseHQ\civicpulsehq.xyz` in VS Code and use **Live Server**, or run:

```powershell
python -m http.server 8080
```

Inspect `http://localhost:8080` in desktop and phone viewports before committing and pushing to GitHub.
