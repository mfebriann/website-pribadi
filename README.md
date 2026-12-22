# Muhammad Febrian — Portfolio

Muhammad Febrian’s English-language software engineering portfolio. The application uses the Next.js App Router, TypeScript, Tailwind CSS, and GSAP. The original project specifications live at the workspace root.

## Run locally

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js, usually `http://127.0.0.1:3000`. The contact form validates locally and reports unavailable submission until its server configuration is supplied.

## Ask Febrian

The chat endpoint searches the public TypeScript content by project, employer and keyword. It sends the current question and matching facts to a server-configured Chat Completions endpoint. Source URLs come from the portfolio. The browser shares saved replies across tabs through local storage until New chat clears them. Each tab remembers its panel state in session storage. Ratings stay in memory. A missing, slow or unsupported model response falls back to portfolio excerpts.

Set `ASK_CHAT_URL` to the full completions URL, `ASK_MODEL` to the model name and `ASK_API_KEY` only when the endpoint needs one. These variables are server-only. The local preview uses Qwen2.5-0.5B-Instruct Q4_K_M with llama.cpp. Model files and binaries live under the ignored `artifacts/ask` directory on this machine.

Start the model in one PowerShell terminal from the workspace root.

```powershell
.\artifacts\ask\llama\llama-server.exe -m artifacts/ask/qwen.gguf --host 127.0.0.1 --port 8097 -c 2048 -t 3 -np 1 --alias portfolio --no-webui --log-disable
```

In a second terminal, start the local site with generation enabled.

```powershell
$env:ASK_CHAT_URL = "http://127.0.0.1:8097/v1/chat/completions"
$env:ASK_MODEL = "portfolio"
npm run dev
```

### Hosted generation on Vercel

Add `ASK_API_KEY` in the Vercel project settings to use the default Groq endpoint and model. Set the optional overrides below to choose a different endpoint or model.

| Variable | Value |
| --- | --- |
| `ASK_CHAT_URL` | Optional. Defaults to `https://api.groq.com/openai/v1/chat/completions` on Vercel when a key is present |
| `ASK_MODEL` | Optional for Groq. Defaults to `openai/gpt-oss-20b` |
| `ASK_API_KEY` | API key from [Groq Console](https://console.groq.com/keys), saved as a Vercel Secret |

Use Preview to test and Production for the live site. Deploy again in the selected environment after saving the variables. Ask Febrian uses the same portfolio retrieval and source links on Vercel. If Groq times out after five seconds, reaches its quota, or returns an unsupported answer, the site displays the matching portfolio excerpts.

To verify hosted generation, open Ask Febrian and ask “Tell me about Youtz Media Bot.” Look for a reply labeled “Febrian AI” with the project source link. A reply labeled “Portfolio” uses the retrieved excerpts.

The navbar switches between English and Indonesian. The browser stores the language preference in the portfolio-language cookie.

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

GitHub Actions runs lint, type checking, the production build, and browser tests on pushes and pull requests to `main`. Automatic Git deployments are enabled in `vercel.json`. Vercel builds the configured production branch for the live site and can build previews for other branches.

Use `.env.example` as the template for missing values in `.env.local`, or add the values as private Vercel environment variables. Vercel Production defaults to `https://mfebriann.com` for canonical URLs and the sitemap. Set `SITE_URL` to override the public origin. Vercel previews stay unindexed. Use a Resend API key, a destination address, and a sender address on a verified Resend domain to enable submissions.

For Google Search Console, verify the URL-prefix property `https://mfebriann.com/` using the HTML file served from `public/`. Keep the verification file in place after verification and submit `https://mfebriann.com/sitemap.xml` in the Sitemaps report.

The endpoint validates and bounds request bodies, checks a honeypot, and limits send attempts in each runtime instance. A successful submission requires a Resend message ID. The site stores no inquiry records and the integration uses the visitor’s email as the reply-to address. Inbox and email provider retention need owner confirmation. If abuse protection needs to apply across multiple Vercel instances, add rate limiting at the platform or shared storage before increasing traffic.

### Inputs pending

- Approved portrait and project screenshots, with publication rights and alt descriptions. Use only approved public-facing material for the Mars Law Firm case study.
- Confirmed project contributions and job duties, plus any engineering decisions or outcomes the owner wants to publish with evidence.
- Evidence for experience before January 2022 if using the “over five years” copy.
- CV file if a download is desired.
- Inquiry retention wording.
- Resend API key, verified sender address, and permission to run a live delivery test. The local destination address is configured.
- Public domain, approved social preview image, and explicit deployment approval.
- Explicit permission before linking to the Mars Law Firm panel.

After approval, use Vercel’s Next.js preset and run the same checks against the configured preview. Verify the approved assets, canonical URLs, and a consented contact delivery before promoting the release.
