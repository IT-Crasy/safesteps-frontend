# SafeSteps AI — shared product baseline (PRD v1.2)
28 November 2026 • Digital Safety CIC • Slide 7 excluded.

## Provenance and approval
Keynote slides 13–16: accessible, realistic, safe fictional training for low digital confidence; registration, passwords, MFA, account recovery; protect privacy, simulated verification or safeguarded live data; demonstrate a complete journey and community testing plan. The team chose the stricter fictional-only approach. Slide 21 judging: working product 25%, differentiation 20%, problem 15%, first 100 users/scaling 15%, revenue 15%, pitch 10%. Slide 22 deadline 19:00.
Round 1: SafeSteps AI, all audiences, all ten original features retained on roadmap, privacy-first, P0→P1→P2. Round 2: approved PRD, predefined contextual coach, English only, defer voice, free core + organisational licensing. Round 3: approved stories, React/TS/Vite, GitHub Pages, OpenAI with fallback, four people, source-backed cybersecurity knowledge base. Round 4: approved UX/architecture, Cloudflare Worker, curated JSON/tag RAG, 12 reviewed articles, separate repositories; requested introduction and outcome-specific video. Round 5: approved backlog and assignments, three MFA videos first, mixed illustration/virtual presenter, no external video tool. Existing narrated illustrated MP4 assets are provided in previous code package. No claim of full team consensus beyond submitted approvals.

## Product
Vision: practise safely, learn confidently, go online independently. Audiences: older adults, digitally excluded people, scam-vulnerable people, community volunteers/tutors. Fictional personas: Margaret (older adult), David (beginner), Aisha (scam awareness), Sarah (volunteer). Core journey: welcome/confidence → registration → password → MFA → recovery → scam practice → progress/confidence → reset. P0: accessible onboarding, registration, password, MFA, recovery, privacy. P1: contextual AI, scams, progress, knowledge, three MFA videos. P2: synthetic volunteer dashboard; additional videos only if time. Voice and additional languages deferred. No live authentication, email/SMS, persistent personal data, real credentials, microphone, tracking or unrestricted AI chat.
Success targets (proposed, not measured): ≥80% journey completion, ≥1/5 confidence increase, ≥70% without volunteer intervention, ≥80% understanding MFA and scam answers; zero critical privacy/accessibility defects and credential transmission. Pilot 5–10 consenting learners via community partner, then first 100 via libraries/charities; no confirmed partners. Free core with organisational licensing. Working demo and community plan required.

## Cross-cutting requirements
Plain English, supportive feedback, no unnecessary time pressure, WCAG 2.2 AA target (not certified), keyboard, mobile, 200% zoom, contrast ≥4.5:1 for normal text, 18px body, 48px controls, reduced motion, initial load target 3s under agreed test conditions. Core independent of AI. No personal information stored or sent; reset/refresh clears in-memory learner state; review infrastructure IP/log retention. No actual credentials in tests. Release only after real build, browser E2E, content review, privacy and accessibility checks. Do not claim compliance or live AI until verified.

## Team
Qinghe Liu frontend/UX; Isaac training; Thomas AI/knowledge; Mark integration/QA/release. Separate frontend and backend repositories. Code release candidate is a starting point, not authority over approved requirements. Prior local checks 52 passed (32 backend, 4 frontend static, 16 Chromium using React 18.2 harness); intended React 19/Vite build, live OpenAI and production HTTPS/CORS unverified. Human content review pending despite existing JSON reviewed flags.

# Frontend PRD — v1.2 export
Read shared baseline. Own learner and volunteer experience. P0 EP-01–06; P1 EP-07–09,11,12; P2 EP-10. Functional requirements and stories below retain original IDs.

| Epic / IDs | Requirement and acceptance |
|---|---|
| EP-01 FR-001,002,011; US-001–005 | No real sign-up; start learning, visible training banner, plain English, adjustable text, keyboard/touch, 200% zoom. |
| EP-02 FR-003,004; US-006–009 | Supplied fictional identity Alex Example / alex@example.com; realistic field guidance and required validation; only simulated registration; incorrect retry, successful progression. |
| EP-03 FR-005,006; US-010–013 | Compare safe fictional examples, teach unique long passwords and non-reuse, local feedback, show/hide, never log/transmit. Examples must not be reused. |
| EP-04 FR-007–009; US-014–017 | Explain extra authentication; simulated inbox, six-digit practice keypad, correct/incorrect, retry/regenerate, no real delivery. |
| EP-05 FR-010; US-018–021 | Forgot password → fictional confirmation/message → new practice password → simulated sign-in; interruption safe restart, official recovery advice. |
| EP-06 FR-012; US-022–026 | Clear privacy notice, reset all temporary state, no real data entry or tracking, no mic, no credentials to AI. |
| EP-07 FR-013; US-027–030 | Four predefined contextual questions, grounded citations, no free text, hints not answers, fallback on API failure. |
| EP-08 FR-014,015; US-031–034 | Three fictional scenarios (credential request, parcel fee, unsolicited tech support); safe answer feedback and retry; no active suspicious links. |
| EP-09 FR-016,017; US-035–038 | Completion, remaining activities, before/after confidence 1–5, summary, session-only progress. |
| EP-10 FR-020; US-039–041 | Clearly labelled synthetic volunteer outcomes, no identifiable learners or actual monitoring. |
| EP-11 FR-021–030; US-042–048 | Filter knowledge by module, explain real incidents/consequences/prevention, show sources, distinguish fiction, offline knowledge, source dates/status; support volunteers. |
| EP-12 FR-031–040 | MFA intro before task and correct/incorrect video after each outcome; captions, transcript, pause/replay/skip, accessible fallback, AI-generated label, reviewed scripts. Other modules text equivalent. |
FR-018 voice and FR-019 additional languages deferred.
