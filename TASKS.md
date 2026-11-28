# Frontend tasks — Codex execution backlog
Preserve approved priority; historical estimates were planning only. All tasks need verification in target environment even if code exists. Dependencies in parentheses.

| ID | Owner | Priority | Task / done condition |
|---|---|---|---|
| FE-01 | Qinghe | P0 | Initialise or inspect React/Vite; install, typecheck/build. |
| FE-02 | Qinghe | P0 | Accessible design system, shell, keyboard, zoom/mobile. (FE-01) |
| FE-03 | Qinghe | P0 | Home, onboarding, hash navigation, focus. (FE-01) |
| FE-04 | Qinghe | P0 | In-memory session and reset; no storage. (FE-01) |
| TR-01 | Isaac | P0 | Shared module and outcome contracts. |
| TR-02 | Isaac | P0 | Fictional registration and validation. (TR-01) |
| TR-03 | Isaac | P0 | Password training, feedback/show-hide. (TR-01) |
| TR-04 | Isaac | P0 | MFA inbox, keypad, regenerate/retry. (TR-01) |
| TR-05 | Isaac | P0 | Recovery/reset and simulated sign-in. (TR-01) |
| TR-06 | Isaac | P0 | Correct/incorrect validation and safe restart. (TR-02–05) |
| FE-05 | Qinghe | P0 | Integrate complete core journey. (TR-01–06) |
| TR-09 | Isaac | P0 | Training tests, including wrong answers and recovery retry. |
| FE-06 | Qinghe | P1 | Knowledge hub, source links, topic filter, reviewed export. (AI-01) |
| FE-07 | Qinghe | P1 | Coach client, response validation, fallback and loading. (AI-05) |
| FE-08 | Qinghe | P1 | Video player, captions/transcripts, fallback. |
| TR-08 | Isaac | P1 | Wire outcome to three MFA video stages. (FE-08) |
| TR-07 | Isaac | P1 | Three scam scenarios with feedback/retry. |
| FE-09 | Qinghe | P1 | Progress and confidence summary. (FE-04) |
| FE-10 | Qinghe | P2 | Synthetic volunteer dashboard. (FE-09) |
| QA-02 | Mark | P0 | CI, GitHub Pages relative assets, production build. |
| QA-06/07 | Mark | P0 | Browser E2E, network/privacy, accessibility. |
| QA-08 | Mark | P1 | Real HTTPS coach/CORS, videos, fallback. |
| QA-10 | Mark | P0 | Production smoke and release verification. |

## Execution order
Inspect existing repo; do not rewrite working code unnecessarily. Run tests/build baseline, fix P0, test all flows, integrate P1, P2 only after core, run normal production build and browser integration, record actual outputs. Commit small changes. No fabricated test passes. Report blockers and remaining requirements.
