# Watch Together landing page

A small, static validation page for the Watch Together idea. The survey is hosted by Tally; this site has no backend or data collection.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Test and build

```sh
npm run build
npm run preview
```

The production-ready static files are written to `dist/`.

For a quick browser check, run `npm run dev` and verify the layout at 360px, 390px, 768px, 1024px, and 1440px widths. Confirm the 3D room renders, the hero CTA is visible, anchor links scroll without a smooth-scroll delay, all survey links open `https://tally.so/r/o9BlRX` in the same tab, keyboard focus is visible, and reduced-motion settings stop the decorative animations.

## Deploy free with Cloudflare Pages

1. Push this project to a GitHub or GitLab repository.
2. In the Cloudflare dashboard, open **Workers & Pages** and create a Pages project connected to that repository.
3. Set the framework preset to **Vite** (or configure the build manually): build command `npm run build`, output directory `dist`.
4. Save and deploy. Cloudflare Pages will provide a `*.pages.dev` address; check that it is available and test the deployed page and survey links.

No environment variables are required. A custom domain is optional and is not included in the free subdomain.
