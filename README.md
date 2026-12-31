# Ratnagam Talkies

Static portfolio website built with Next.js (`output: "export"`).

## Deploy on Netlify or Vercel (Static / GitHub)

1. Push the repository to GitHub (or build locally with `npm run build` and upload the generated `out/` folder).
2. Configure your host with:
   - **Build command:** `npm run build`
   - **Publish / Output directory:** `out`
   - **Optional environment variable:** `SITE_ORIGIN` (e.g. `https://ratnagamtalkies.com`) for `sitemap.xml`, `robots.txt`, and canonical URLs.

`netlify.toml` is pre-configured for Netlify GitHub deployments.

## Run Locally

```bash
npm ci
npm run dev
```

Or build and serve the static `out/` export locally:

```bash
npm run build
npm start
```

Open `http://localhost:3000`.
