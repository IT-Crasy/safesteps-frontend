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

## Project structure

`src/contracts.ts` and `src/articles.json` are byte-identical copies of the backend export and must
never be edited here. `src/Coach.tsx`, `src/Knowledge.tsx`, `src/MfaMedia.tsx`, `src/session.ts` and
`src/practiceCode.ts` are the module paths the test suite imports, so those specifiers stay stable;
the first three are thin re-exports of the implementations below.

| Folder | Holds |
| --- | --- |
| `src/app/` | Shell and routing: `App.tsx` owns route, session and focus; `Masthead.tsx`, `SiteFooter.tsx`, `ErrorBoundary.tsx`, `routes.ts` |
| `src/pages/` | One module per route: home, learn, lesson, progress, volunteer |
| `src/lessons/` | One file per exercise, plus `primitives.tsx` (step, intro, done, field), `passphrase.ts`, `member.ts`, `scenarios.ts`, `meta.ts` |
| `src/coach/` | `client.ts` (request, validation, fallback), `tips.ts` (the twenty offline hints), `CoachPanel.tsx` |
| `src/knowledge/` | `library.ts` (review gate and approved records), `KnowledgePanel.tsx` |
| `src/components/` | `Icon.tsx`, `Confidence.tsx`, `LessonList.tsx`, `StepProgress.tsx` |
| `src/styles/` | Design system, imported by `src/style.css` in cascade order |

Each lesson is a typed step machine: its steps are a named union and its stage list drives the
"Step 2 of 4" indicator, so an unreachable or misspelled step is a compile error. The step indicator
is deliberately non-interactive, because the keyboard test tabs from `<main>` straight to the first
control of the exercise.

## Design system

`src/styles/` is imported by `src/style.css` in one declared order — tokens, base, layout,
components, pages — so no rule needs `!important` and no selector needs to be more specific than a
single class. `tokens.css` holds the only `:root` block: colour, type, space and the 48px touch
target come from there and nowhere else. Every text colour pair is at or above WCAG 2.2 AA 4.5:1 and
control borders meet the 3:1 non-text requirement against each surface they are drawn on. Text size
scales from a single `large-text` class on `<html>`, so 200% zoom and the "Larger text" control
reflow the whole page rather than resizing parts of it.

## Frontend–backend contract

- `src/contracts.ts` and `src/articles.json` are byte-identical copies of the [backend export](https://github.com/IT-Crasy/safesteps-backend/tree/08a6e859a82dbb2d97e5036222ca6141f05a13be/shared). CI checks both against that pinned commit. When updating content, copy **both** files, update the pin in `.github/workflows/verify.yml`, run the tests, and compare the exact release commits before deploying either app. Never copy draft articles from the specs.
- The local Library contains 12 approved articles. With a configured Worker the coach accepts only responses consistent with those sources. Without the Worker, built-in uncited hints remain available for each lesson and question.
- Optional: set `VITE_COACH_URL` to the exact public HTTPS endpoint ending in `/api/coach` at build time. Leave it unset for local-only hints. `VITE_*` values are public. Never put a secret in Vite. Requests omit credentials and referrers and send only `moduleId`, `helpIntent` and `readingLevel`.
- To try the AI coach against a Worker running on this machine, start the backend with `npm run dev:ai` (see its README for the key), then run `VITE_COACH_URL=http://127.0.0.1:8787/api/coach npm run dev`. Plain HTTP is accepted for that one loopback address in development only; every other endpoint must be HTTPS. An answer labelled *AI-generated guidance* rather than *Offline guidance* confirms the round trip worked.
- Three MFA transcripts are included. Original video and timed caption files were not found; the app shows the transcripts instead of broken players. See [media handoff](docs/media.md).

## Release

Pushes run verification only. Publishing requires separate authorization. Once approved, configure GitHub Pages to use GitHub Actions, confirm Worker CORS for the exact frontend origin (if used), verify the selected build, then run **Publish to GitHub Pages (manual)** on `main`. Smoke-test the public journey and accessibility before learner use. This project does not send messages, authenticate accounts, store progress, use a microphone or track learners. Hosting providers may process infrastructure metadata; review their retention separately.
