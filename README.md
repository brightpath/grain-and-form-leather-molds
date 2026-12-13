# GRAIN & FORM

A static, English-language website for a small studio making leather stamp molds and embossing tools. The visual direction is museum minimalism: cloud-white canvas, near-black ink, a single restrained accent, oversized light-weight serif display type, and generous negative space. A full-width hero banner shows a hand-tooled leather wallet with carving stamps on a workbench.

**Live site:** https://grain-and-form-leather-molds.pages.dev/

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home — hero, four mold categories, studio draft, process and materials |
| `collection.html` | Product collection with category filtering |
| `custom.html` | Custom mold service, specs, materials and FAQ |
| `about.html` | The studio, tools and approach |
| `contact.html` | Contact details and inquiry form |
| `privacy.html` | Privacy policy |

## Features

- Pure static HTML/CSS/JS — no build step and no runtime dependencies
- Category filtering on the collection page
- Expandable FAQ on the custom page
- Mobile navigation and scroll-reveal animations
- `mailto:` inquiry form (no backend required)
- Dynamic canonical links, `sitemap.xml` and `robots.txt` for search engines
- Responsive layout for desktop and mobile

## Repository structure

```
.
├── assets/
│   ├── css/style.css       # All styles, layout and theme tokens
│   ├── js/main.js          # Navigation, filtering, FAQ, reveals, canonical
│   └── img/                # Six editorial studio photographs
├── about.html
├── collection.html
├── contact.html
├── custom.html
├── index.html
├── privacy.html
├── robots.txt
├── sitemap.xml
└── README.md
```

## Run locally

Any static file server works. For example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000/.

With Cloudflare Wrangler installed, you can also use:

```bash
wrangler pages dev .
```

## Deployment

Hosted on Cloudflare Pages:

- **Project:** `grain-and-form-leather-molds`
- **Production branch:** `main`
- **Build command:** none
- **Build output directory:** `/` (repository root)

Pushing to `main` updates the live site. To connect your own deployment, create a Pages project pointing at this repository with the settings above.

## Customizing

- **Colors and typography:** edit the CSS custom properties at the top of `assets/css/style.css`.
- **Copy and product names:** text lives directly in each HTML page; the four collection cards are in `collection.html`.
- **Images:** replace the files in `assets/img/` while keeping their filenames, or update the references in the HTML.
- **Contact email:** the placeholder `hello@grainandform.studio` appears in all six pages (footer and contact sections). Replace every occurrence with a real inbox before launch.
- **SEO:** update the absolute URLs in `sitemap.xml` and `robots.txt` if the deployment domain changes.

## Notes

The photographs in `assets/img/` are AI-generated editorial images created for this site. There is no analytics, tracking or server-side data collection; the privacy policy reflects that static-only setup.
