# EbookHub — Digital Ebook Store
Live Website: https://huain12.github.io/ebook-store/

A premium, mobile-first static ebook marketplace. HTML5 + CSS3 + vanilla JavaScript only — no frameworks, no build step, no backend. Ready for GitHub Pages.

- **Store:** EbookHub — “Discover Knowledge. Unlock Your Potential.”
- **Catalogue:** 24 ebooks across 12 categories, prices $4.99–$12.99 (USD)
- **Payments:** Gumroad (hosted checkout + automatic PDF delivery)
- **Contact:** support@example.com

## Current status

**All 24 Buy Now buttons are disabled with “Coming Soon”.** No real Gumroad product URLs exist yet, so nothing is purchasable. This is deliberate — see “Adding a Gumroad URL” below. No PDF files are in this repository, and none should ever be added (paid files live on Gumroad only).

There is **no newsletter section** — no subscription provider is configured.

## File structure

```
ebook-store/
├── README.md                 This file
├── TEST_REPORT.md            What was tested, results, open items
├── build.py                  Static site generator (reads data/books.json)
├── generate_covers.py        Generates the SVG book covers
├── test_site.py              Automated test suite (Playwright + link crawler)
├── data/
│   └── books.json            THE catalogue — the single source of truth
├── assets/
│   ├── css/style.css         All styles (light + dark theme)
│   ├── js/main.js            Theme toggle, mobile nav, contact form
│   ├── js/catalog.js         Search / filter / sort engine
│   ├── favicon.svg
│   └── images/
│       ├── book-001.svg … book-024.svg   Generated covers
│       └── og-image.svg      Social sharing image
├── index.html                Homepage (generated)
├── browse.html               Full catalogue with search/filters (generated)
├── books/book-001.html …     One detail page per book (generated)
├── category/*.html           One page per category (generated)
├── about.html, contact.html, privacy.html, terms.html,
│   refund.html, copyright.html            Legal pages (generated)
├── 404.html, robots.txt, sitemap.xml     (generated)
└── preview-homepage.png      Screenshot of the homepage (not part of the site)
```

**Do not hand-edit the generated HTML files.** Edit `data/books.json` (or the page copy inside `build.py` for legal pages) and re-run `build.py` — it regenerates everything.

## How to add / edit a book

1. Open `data/books.json` and add an object to the `books` array (copy an existing one):
   - `id`: `book-025` (unique, lowercase, no spaces)
   - `title`, `author` (plain name only — no bio/credentials)
   - `category`: must be exactly one of the 12 categories below
   - `price`: USD, e.g. `9.99`; optional `originalPrice` for a discount
   - `shortDescription` (1–2 sentences), `description` (2 short paragraphs, `\n` between them)
   - `learn`: 3–6 bullets for “What you will learn”
   - `toc`: 5–8 chapter titles
   - `format`: `"PDF"`, `pages`: a plausible page count (catalogue specification)
   - `keywords`: search words, e.g. `["python", "coding"]`
   - `featured` / `bestseller` / `newArrival`: `true` or `false`
   - `dateAdded`: `YYYY-MM-DD` (drives “Newest first” sorting)
   - `published`: `true` (set `false` to hide a book without deleting it)
   - `gumroadUrl`: `null` until the book has a real Gumroad product (see below)
2. Run the cover generator + the build:
   ```bash
   python3 generate_covers.py
   python3 build.py
   ```
3. Test locally (see below) before deploying.

To **unpublish** a book, set `"published": false` and rebuild. To **remove** one, delete its object and rebuild.

## The 12 categories (exact names)

AI & Technology · Business & Entrepreneurship · Digital Marketing · Programming & Coding · Education & Learning · Health & Fitness · Self Improvement · Finance & Investment · Stories & Entertainment · Kids & Educational Books · Design & Creativity · Productivity

## Adding a Gumroad URL (making a book purchasable)

1. Create the product on Gumroad and upload the PDF there (never in this repo).
2. In `data/books.json`, set that book's `gumroadUrl` to the real product URL, e.g. `"https://ebookhub.gumroad.com/l/abc123"`.
3. Run `python3 build.py` and test. The book's Buy Now button automatically becomes a live link to its Gumroad checkout; books with `gumroadUrl: null` stay disabled as “Coming Soon”.

Rules that must never be broken: no fake payment forms, no simulated purchases, no payment secrets or API keys anywhere in the code, and no paid PDF files in the repository.

## How to rebuild

```bash
cd ebook-store
python3 build.py          # regenerates all 45 pages + sitemap.xml + robots.txt
```

## How to test locally

```bash
python3 -m http.server 8137     # then open http://127.0.0.1:8137
```

Automated suite (needs the Playwright venv):

```bash
~/workspace/.venv-pw/bin/python test_site.py
```

It serves the site, checks all 45 pages and every internal link/image, runs search/filter/sort tests, checks all 24 detail pages, legal pages, sitemap/robots/404, dark/light mode, mobile 390px layout, and collects JS console errors. Last run: **55/55 checks passed** (see TEST_REPORT.md).

## How to deploy to GitHub Pages

1. Create a **new** repository named `ebook-store` (do not reuse or modify any other repository).
2. Push this folder's contents to the `main` branch (root of the repo).
3. In the repo: **Settings → Pages → Source: Deploy from a branch → Branch: main, folder: / (root)**.
4. Live URL: `https://huain12.github.io/ebook-store/` (already used as the canonical/sitemap base — if the GitHub owner or repo name ever changes, update `BASE_URL` at the top of `build.py` and rebuild).

## Configuration

All store-wide settings live at the top of `build.py`: `SITE_NAME`, `TAGLINE`, `EMAIL`, `BASE_URL`, `TODAY`. The category list (names, URL slugs, cover monograms) is the `CATEGORIES` list in the same file — keep it in sync with `generate_covers.py`'s `PALETTES` if you rename a category.

The Google Search Console verification tag is a placeholder (`<meta name="google-site-verification" content="">` with a TODO comment in every page head). Replace the empty content with the real code when the site is verified — do not invent one.

## Design notes

- Dark navy (`#0b1220`) + white + gold (`#c9a227`) theme; light mode default follows the visitor's system preference, toggle persisted in localStorage.
- System fonts only (no webfont downloads); SVG covers are ~2–3 KB each and lazy-loaded.
- No ratings, review stars, sales numbers or testimonials anywhere — none exist yet, and none are invented.
- No external libraries. External links (Gumroad) use `rel="noopener"` and open in a new tab.
