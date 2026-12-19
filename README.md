# DHA Phase 8 Luxury Apartment: promo website

Landing page that sends visitors to the Airbnb listing. Built with Vite, React, Tailwind,
Framer Motion and Three.js (React Three Fiber).

## Run locally
```
export PATH="$HOME/.nvm/versions/node/v25.3.0/bin:$PATH"
npm install
npm run dev        # http://localhost:5173
npm run build      # production files in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

## Deploy
`dist/` is a plain static site: upload it to Netlify (drag and drop the folder), Vercel, Cloudflare Pages
or any web host. After you have a domain, change `og:image` in `index.html` to the full URL
(e.g. `https://your-domain.com/og-image.jpg`) so link previews show the photo.

## Content
- All facts, ratings and review summaries come from `src/data/listing.json`, generated from the scraped
  listing by `scripts/prepare_assets.py` (run with `../3d-tour/.venv/bin/python`). Re-run it after
  re-scraping or re-rendering the walkthrough.
- Photo captions and gallery categories: `src/data/photos.js`.
- Walkthrough video: `public/video/walkthrough.mp4` (web encode of the 3D tour with music).
- 3D rooms in the hero: `public/depth/*.png` depth maps from the 3D tour pipeline.

## QA
With `npm run preview` running: `node tools/check.mjs <folder>` saves desktop/mobile screenshots of each
section; `node tools/check3d.mjs <folder>` checks the 3D hero renders with parallax.
