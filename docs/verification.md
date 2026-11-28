# Verification and release gates

Local checks on macOS arm64, Node 22.23.2, React 19.3.1, TypeScript 5, Vite 6.4.6 and Playwright Chromium. Results below are from this implementation, not the reference test report.

| Check | Result |
| --- | --- |
| `npm test` | Session/reset logic, practice code regeneration, three authentic transcripts, all 20 module/question combinations, bounded coach transport, schema/citation validation and fallback passed. |
| `npm run build` | Strict TypeScript check and Vite production bundle passed. |
| `npm run test:e2e` | A real browser completed all five lessons at a project subpath without calling a backend. Exercises covered incorrect answers, retry and regeneration, interrupted recovery and simulated sign-in, all three scams, confidence delta, unique completion, refresh and reset. |
| Network and storage | Full journey checked for unexpected data requests, JS errors, cookies and persistent web storage. Separate intercepted coach tests checked the three-field request, fallback, changing questions and navigation. |
| Accessibility smoke | Narrow viewport, larger text, keyboard focus, reduced motion, and automated axe checks on the starting screens of all ten routes. These checks are not WCAG certification. |
| Shared content | Backend publication checker and byte comparisons passed against backend commit `08a6e859a82dbb2d97e5036222ca6141f05a13be`. Zero approved articles; no draft articles published. |

## Outstanding

- Recover and review original MP4 and English WebVTT files before claiming playable, captioned videos. The three transcript-only steps are tested. Human review of all educational content remains outstanding.
- Full accessibility audit with assistive-technology users, real-device and cross-browser testing, measured load performance under agreed conditions and community pilot have not been completed.
- The site and Worker have not been deployed as part of this work. Public HTTPS/Pages routing, live CORS, provider controls and retention, actual production responses and release sign-off need separate verification. No live AI calls were made.
