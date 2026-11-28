# SafeSteps frontend

A browser-based digital safety workbook for beginners. Practise registration, passwords, a second sign-in check, account recovery and spotting scams using fictional choices. No account or backend is required to finish. Confidence ratings, completed lessons and text size are kept in memory and clear on reset or refresh.

## Run locally

For Windows setup and instructions for adding SafeSteps to the Start menu, see the [installation guide](installation.md).

Use Node 22.13+ and npm. No credentials or API keys are required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check a production build, run `npm run build` then `npm run preview`. Hash routes and relative assets support GitHub project Pages as well as an origin root.

## Verify changes

```sh
npm test
npm run build
npx --no-install playwright install chromium --only-shell
npm run test:e2e
```

Playwright starts a separate production preview under `/safesteps-frontend/`. Its mock coach URL is for tests only; the tests do not need an OpenAI key or deployed Worker. [Verification notes](docs/verification.md) describe the actual checks and remaining release gates.

## Frontend–backend contract

- `src/contracts.ts` and `src/articles.json` are byte-identical copies of the [backend export](https://github.com/IT-Crasy/safesteps-backend/tree/08a6e859a82dbb2d97e5036222ca6141f05a13be/shared). CI checks both against that pinned commit. When updating content, copy **both** files, update the pin in `.github/workflows/verify.yml`, run the tests, and compare the exact release commits before deploying either app. Never copy draft articles from the specs.
- The local Library contains 12 approved articles. With a configured Worker the coach accepts only responses consistent with those sources. Without the Worker, built-in uncited hints remain available for each lesson and question.
- Optional: set `VITE_COACH_URL` to the exact public HTTPS endpoint ending in `/api/coach` at build time. Leave it unset for local-only hints. `VITE_*` values are public. Never put a secret in Vite. Requests omit credentials and referrers and send only `moduleId`, `helpIntent` and `readingLevel`.
- Three MFA transcripts are included. Original video and timed caption files were not found; the app shows the transcripts instead of broken players. See [media handoff](docs/media.md).

## Release

Pushes run verification only. Publishing requires separate authorization. Once approved, configure GitHub Pages to use GitHub Actions, confirm Worker CORS for the exact frontend origin (if used), verify the selected build, then run **Publish to GitHub Pages (manual)** on `main`. Smoke-test the public journey and accessibility before learner use. This project does not send messages, authenticate accounts, store progress, use a microphone or track learners. Hosting providers may process infrastructure metadata; review their retention separately.
