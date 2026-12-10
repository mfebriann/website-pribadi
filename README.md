# Muhammad Febrian — Portfolio

Muhammad Febrian’s English-language software engineering portfolio. The application uses the Next.js App Router, TypeScript, Tailwind CSS, and GSAP. The original project specifications live at the workspace root.

## Run locally

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js, usually `http://127.0.0.1:3000`. The contact form validates locally and reports unavailable submission until its server configuration is supplied.

## Edit the portfolio

| Location | Content |
| --- | --- |
| `src/data/portfolio.ts` | Biography, section copy, roles, toolkit, profiles, and baseline metadata |
| `src/data/projects.ts` | Eight project records, their public URLs, and the featured order |
| `src/data/assets.ts` | Approved hero portrait, about image, and project images |
| `src/components/sections/` | Homepage sections and inquiry form |
| `src/components/animations/home-motion.tsx` | GSAP motion and responsive variants |
| `src/styles/globals.css` | Design tokens, grid, and responsive styles |
| `src/app/work/[slug]/page.tsx` | Shared case-study route |

The asset manifest accepts a static image import or a path under `public/`, meaningful alt text, and an optional crop position. The about section can use the approved hero portrait until a second photo is supplied. Use an approved 1200 × 630 image and alt description to replace the typographic Open Graph fallback in `src/app`.

The local preview uses seven approved public-page captures and the owner-supplied XRUN Mobile sign-in screen. The optimized WebP assets are in `src/assets/projects/`. The public-page originals and current Google Play listing capture are in `artifacts/project-references/`.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npm run test
```

Playwright runs against a production build on port 3100 with test-only contact and canonical settings. Use `npx playwright install chromium` to prepare the bundled browser locally, or set `PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome. The suite covers route discovery, semantic navigation, keyboard focus, reduced motion, responsive overflow, axe checks, metadata, and contact validation, failure, and mock delivery.

Run `npm run screenshots` with a local server running. Set `SCREENSHOT_BASE_URL` when it uses a port other than 3000. The script saves the 1440, 768, and 390px viewport and full-page captures, three pinned featured frames, and local browser observations under `artifacts/screenshots/`.

## Configure after owner approval

GitHub Actions runs lint, type checking, the production build, and browser tests on pushes and pull requests to `main`. Automatic Git deployments are disabled in `vercel.json`. When ready to deploy, import this repository into Vercel with the Next.js preset and Node.js 22. Set the private environment variables, then enable Git deployments by changing `git.deploymentEnabled` to `true`. Vercel can then create previews for other branches and deploy the configured production branch.

Use `.env.example` as the template for missing values in `.env.local`, or add the values as private Vercel environment variables. Use the confirmed public origin for `SITE_URL`. That enables canonical URLs and the public sitemap. Vercel previews stay unindexed. Use a Resend API key, a destination address, and a sender address on a verified Resend domain to enable submissions.

The endpoint validates and bounds request bodies, checks a honeypot, and limits send attempts in each runtime instance. A successful submission requires a Resend message ID. The site stores no inquiry records and the integration uses the visitor’s email as the reply-to address. Inbox and email provider retention need owner confirmation. If abuse protection needs to apply across multiple Vercel instances, add rate limiting at the platform or shared storage before increasing traffic.

### Inputs pending

- Approved portrait and project screenshots, with publication rights and alt descriptions. Use only approved public-facing material for the Mars Law Firm case study.
- Confirmed project contributions and job duties, plus any engineering decisions or outcomes the owner wants to publish with evidence.
- Evidence for experience before January 2022 if using the “over five years” copy.
- CV file if a download is desired.
- Contact budget bands and inquiry retention wording.
- Resend API key, verified sender address, and permission to run a live delivery test. The local destination address is configured.
- Public domain, approved social preview image, and explicit deployment approval.
- Explicit permission before linking to the Mars Law Firm panel.

After approval, use Vercel’s Next.js preset and run the same checks against the configured preview. Verify the approved assets, canonical URLs, and a consented contact delivery before promoting the release.
