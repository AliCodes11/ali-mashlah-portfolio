# Ali Mashlah · Portfolio

React and TypeScript portfolio with Vinext, Vite, and static Netlify pages. The OrderFlow API runs as a Netlify Function under the same origin. The homepage loads one Three.js scene on demand. Reduced motion and WebGL fallback use optimized stills.

## Local preview and build

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev -- --port 4173
npm run typecheck
npm run build
```

Open [localhost:4173](http://localhost:4173). The dev server supports direct page URLs and the live OrderFlow API. The build writes the static site to `dist/client` and creates the production sitemap and robots files.

## Deploy on Netlify

Connect this repository to the existing Netlify site, then create a deploy preview from the upgrade branch. Netlify reads `netlify.toml`, builds with Node 22, and serves `dist/client`. Commit the `netlify/functions` directory with the source so Netlify can bundle the OrderFlow handler. The API needs no keys, database, or environment variables. A drag-and-drop static upload can serve the portfolio pages, but omits the function build.

On a deploy preview, open the direct URLs for Souq Alsham, the project collection, and OrderFlow. In OrderFlow, change an order, reload, and confirm the change persisted. Check `/sitemap.xml` and a project’s Open Graph tags. Publish only after owner approval. If the public domain changes, update `lib/site.ts` before rebuilding.

## Add a project

1. Add the project to `lib/projects.ts`. Preserve the existing slug for projects that already have shared links.
2. Add the homepage entry and both language summaries in `components/project-catalog.tsx` and `lib/studio-projects.ts`. Add localized case copy to `components/archive-case-study.tsx`, or create a bespoke case and register it in `app/work/[slug]/page.tsx`.
3. Put optimized, cleared-to-share images in `public/images/`. Share images should be 1200×630 and go in `public/share/`. Set the project metadata to use its share image.
4. For interactive concepts add an entry in `lib/concepts.ts` and the experience in `app/concepts/[slug]/experience.tsx`. Register freestanding demos in `app/sitemap.ts` and `scripts/export-metadata.mjs`.
5. Check every new route in English and Arabic, at phone and desktop widths. Run the type check and production build.

## Content and data

- Souq Alsham presents the original app UI with clean sample captures. Ali built the frontend and Telegram bot and contributed to the backend with the team.
- Pocket Shop captures use fictional customer and order data. Ali built both React interfaces, the shared MySQL database, search, filters and recommendations for this university team project and contributed to its Flutter app. Lafah’s screenshots preserve its bilingual storefront. The marketplace was discontinued for financial reasons and its backend is offline.
- The 12 visual concepts use 36 original interface layouts in `app/concepts/_artwork`. Bayt and Tablely also have interactive previews. Signal Lab is a separate working experiment. The real-estate records and restaurant bookings are fictional.
- OrderFlow uses fictional data and validated server operations. A first-party HttpOnly cookie contains the browser's sandbox changes. Reset deletes the cookie and restores the sample records.
- Inquiry opens a prefilled email draft so the visitor can review and send it in their own mail app. The portfolio server does not receive inquiry form content.
- Newton’s Cradle loads on request. Its bilingual source and build script are in `experiences/`.
