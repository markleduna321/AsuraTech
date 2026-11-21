### Phase 1: SEO and search visibility implementation

- **Timestamp:** 2026-11-21 22:38 +08:00
- **Mode:** Edit access yes · Terminal no
- **Persona(s) Active:** 📝 Dev-Logger
- **Files Modified/Created:**
  - `.env.example` — Documented SEO-related environment configuration.
  - `README.md` — Added deployment steps for the SEO and SSR setup.
  - `.gitignore` — Added the relevant SSR/build artifact exclusion.
  - `app/Http/Middleware/HandleInertiaRequests.php` — Integrated per-request SEO metadata with Inertia.
  - `app/Services/SeoService.php` — Added the per-path SEO metadata allowlist/service.
  - `config/seo.php` — Defined SEO configuration and path metadata.
  - `resources/views/app.blade.php` — Added initial metadata and a crawlable fallback.
  - `resources/js/app.jsx` — Wired the client entry and SEO behavior.
  - `resources/js/appTitle.js` — Added shared page-title handling.
  - `resources/js/ssr.jsx` — Added the Inertia SSR entry.
  - `resources/js/store/index.js` — Configured a per-request Redux store for SSR.
  - `resources/js/components/layout/LandingLayout.jsx` — Integrated SEO metadata/head synchronization in the shared public layout.
  - `resources/js/components/layout/Seo.jsx` — Added React SEO tags and head synchronization.
  - `vite.config.js` — Configured SSR and client build entries.
  - `package.json` — Added the SSR-related package scripts.
  - `public/images/asuratech-social.png` — Added the branded 1200×630 social preview image.
  - `public/robots.txt` — Added crawler directives.
  - `public/sitemap.xml` — Added the public sitemap.
  - `public/llms.txt` — Added the public LLM discovery file.
  - `tests/Feature/PublicPagesTest.php` — Added public-page SEO coverage.
- **Issues Encountered:** `npm run build` emitted the existing Browserslist database age warning and warnings for three chunks exceeding 500 KB. QA also identified operational follow-ups: production SSR availability and service deployment, sitemap host alignment if the canonical hostname changes, Search Console submission, and social-preview cache refresh. No production credentials are available in this local task.
- **Resolution:** The build completed successfully despite its non-blocking warnings; no implementation failures were reported. Production deployment, production URL verification, sitemap submission, and social-preview cache refresh remain operational follow-ups.
- **QA Checklist Result:** ✅ PASS. `npm run build` succeeded; `php artisan test` passed (34 tests, 244 assertions); Pint `--test` passed. Manual SSR raw HTML verification passed on all 11 public routes; browser navigation updated metadata and back navigation restored it without duplicate tags or console errors. The SSR fallback was tested with the service off, and the locally built SSR process passed. No QA failures or fixes on earlier QA runs were reported. Production SSR/service availability, canonical-host sitemap alignment when applicable, Search Console submission, and social-preview cache refresh are operational follow-ups, not implementation failures.
- **Next Steps:** Operational follow-up only: deploy the SSR bundle/service, verify production URLs, submit the sitemap, and refresh social-preview caches. No further implementation phase is planned, awaiting your approval.

### Phase 2: PHP-only static prerendering for Hostinger shared hosting

- **Timestamp:** 2026-11-21 ~23:55 +08:00
- **Mode:** Edit access yes · Terminal yes
- **Persona(s) Active:** ⚙️ Backend + 🧪 QA
- **Files Modified/Created:**
  - `app/Services/PrerenderedSsrGateway.php` — New Inertia `Gateway` binding. It serves `resources/prerender/*.json` snapshots when the sha256 fingerprint of component, props, asset version and year matches, and swaps in the current request's data-page. Otherwise it delegates to `HttpGateway`. Capture mode writes the snapshots.
  - `app/Console/Commands/PrerenderPublicPages.php` — New `php artisan seo:prerender` command. It starts `node bootstrap/ssr/ssr.js` and renders every path in `config('seo.pages')` as a guest with an array session. It refuses to run if an SSR server is already up and stops Node when done.
  - `app/Providers/AppServiceProvider.php` — Binds the prerendered SSR gateway.
  - `config/seo.php` — Adds `prerender.enabled`, `prerender.path` and `prerender.capture`.
  - `package.json` — `build` now ends with `php artisan seo:prerender`; adds a `prerender` script.
  - `README.md` — Adds Hostinger deployment steps.
  - `tests/Feature/PublicPagesTest.php` — Adds 2 tests for prerendering.
  - `resources/prerender/*.json` — 11 generated page snapshots.
- **Issues Encountered:**
  1. Hostinger shared hosting has no Node.js. `php artisan inertia:start-ssr` failed with "SSR bundle not found", and the hosting plan can't run Node anyway. The user chose static prerendering.
  2. QA ❌ (first run): the footer renders the current year, so the snapshots would cause hydration mismatches in 2027.
  3. QA warnings (first run):
     - the `capture` config key was undocumented
     - the command did not use the concrete gateway class
     - the command did not guard against an SSR server that was already running
     - the README did not cover the yearly re-render, the ASSET_URL caveat or the cached-config caveat
     - a config comment was wrong
     - snapshots missing their head or body threw an error instead of falling back
- **Resolution:**
  1. Added PHP-only static prerendering. Snapshots are generated at build time with Node and served by PHP through `PrerenderedSsrGateway`, so the server doesn't need Node at runtime.
  2. Added `date('Y')` to the snapshot fingerprint and regenerated the snapshots.
  3. Fixed each warning:
     - documented the `capture` key
     - switched the command to the concrete gateway class
     - made the command refuse an SSR server that is already running
     - added the yearly re-render, ASSET_URL and cached-config caveats to the README
     - corrected the config comment
     - made snapshots missing their head or body fall back instead of throwing
- **QA Checklist Result:** ❌ → ✅ PASS. The first QA run failed with 1 issue (the footer-year hydration mismatch), which was fixed. The re-run passed: `php artisan test` passed (36 tests, 305 assertions) and Pint passed on the changed files. Served locally with no Node running, `/`, `/products/timesync` and `/about?utm_source=x` returned full HTML with no fallback. The browser hydrated without console errors.
- **Next Steps:** Operational follow-up only:
  1. Commit and deploy `public/build` and `resources/prerender` together.
  2. On Hostinger, set `INERTIA_SSR_ENABLED=false`, then run `php artisan config:clear` (or `config:cache`) on the server.
  3. Verify the live HTML has no `data-seo-fallback`.
  4. Run `npm run prerender` after content changes and every January.
  5. Submit the sitemap in Search Console.

  No further implementation phase is planned, awaiting your approval.
