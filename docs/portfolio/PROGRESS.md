# Portfolio Revamp Progress

**Overall status:** IN_PROGRESS  
**Current phase:** Implementation and local verification complete; release items remain gated pending content approvals.  
**Production deployment:** Not authorized and not performed.

## Task tracker

| Task | Status | Notes |
|---|---|---|
| Phase 1 — Repository/content audit | VERIFIED | Reviewed repo, current public site, supplied docs/prototype, current tests, production HTTP response, and latest available CV PDFs. See `CONTENT_AUDIT.md`. |
| Phase 2 — Implementation plan | VERIFIED | FR/tasks/files/risks/dependencies recorded in `IMPLEMENTATION_PLAN.md`. |
| Task 1 — Verified content foundation | VERIFIED | Replaced unsupported titles, tenure/counters, project claims and incorrect canonical URL with evidence-based copy. |
| Task 2 — Sections and project details | VERIFIED | Added About/Expertise; current aha.id and Itea Code roles; separately labelled DrevoTech project work; five CV-backed text-only cases following the six-part case-study structure. |
| Task 3 — System/Light/Dark and responsive polish | VERIFIED | Three-mode selector, persisted explicit choice, OS-following System mode, circular portrait, refined visual hierarchy across all sections, compact responsive two-column project dialogs on desktop and single-column on mobile. |
| Task 4 — SEO and crawl metadata | VERIFIED | Production canonical/OG/Person URLs, description, favicon, `robots.txt`, and `sitemap.xml`. |
| Task 5 — Verification and handoff | VERIFIED | 77 repository Playwright tests passed with installed Google Chrome via temporary config; final page and project dialogs checked at desktop/mobile. Lighthouse CLI unavailable because npm registry certificate validation failed. |

## Acceptance status

| Requirement | Status | Evidence / remaining work |
|---|---|---|
| FR-01 Hero | VERIFIED | Backend Engineer, Go/Rails/PostgreSQL, 6+ years verified by latest CV and March 2020 professional experience start, concise value proposition and Projects/Contact actions; unsupported Senior/release counters removed. |
| FR-02 About | VERIFIED | English summary of backend services, operational rules, APIs and data workflows. |
| FR-03 Expertise | VERIFIED | Backend/API, data integrity, business rules and modernization/testing, based on CV. |
| FR-04 Experience | VERIFIED | Latest CV title/date for aha.id; Itea Code role; DrevoTech separately labelled project-based. June/Aug aha.id conflict recorded; latest CV used. |
| FR-05 Project case studies | VERIFIED | Five accessible, six-part CV-backed text details; project-specific stack disclosed only when the CV attributes it. Purchase Invoice is withheld until explicit public-release permission. |
| FR-06 Pricing/BPM | VERIFIED | Pricing case describes CV-verified calculation, submission, approval and mobile status workflows; unrelated API Gateway description and unsupported BPM card/claims removed. |
| FR-07 Skills | VERIFIED | CV-supported groups without percentages. |
| FR-08 Education | VERIFIED | Exact degree/institution from latest CV; 2016–2023 retained from current public site and PRD baseline. |
| FR-09 Contact | VERIFIED | Verified email, LinkedIn and GitHub only; Instagram removed. |
| FR-10 CV download | BLOCKED | Newest PDFs available are job-targeted; no approved general public PDF in repo. |
| FR-11 Responsive/accessibility/theme | VERIFIED | System/Light/Dark, persistence, OS preference, Axe in light/dark, keyboard menu/dialog and required viewport checks pass. |
| FR-12 Arcitech Connect | DEFERRED | Optional product disclosure has no approval or verified public scope. |
| FR-13 Indonesian translation | DEFERRED | Optional; English is the required primary language and localization is not needed for this release. |
| FR-14 SEO/metadata | VERIFIED | Canonical/OG/JSON-LD, description, favicon, robots and sitemap use the supplied Netlify URL. |

## Verification log

- `npm test` — 52 tests discovered; 3 source-only tests passed; 49 browser tests failed before app assertions because Playwright's Chromium executable was missing.
- `npx playwright install chromium` — blocked by `SELF_SIGNED_CERT_IN_CHAIN`; TLS verification was not bypassed.
- `npx playwright test --config=.playwright.local.config.ts --workers=1` — **77 passed** from the repository test suite after case-study structure, 6+ years, education dates, circular portrait, full-section styling, and compact dialog updates. Temporary config used installed Google Chrome and was removed after verification; temporary screenshot test excluded from the repository suite.
- Browser checks: 320, 375, 390, 768, 834, 1024, 1280, 1366, and 1440px; no horizontal overflow/clipping. System/Light/Dark persistence, keyboard drawer/dialog, Axe in light/dark, and browser console/page errors passed.
- Desktop and mobile full-page screenshots were visually reviewed from `/tmp/portfolio-after-polish-desktop.png`; compact project dialog screenshots were reviewed at desktop and mobile sizes. No screenshot artifacts were added to the repository.
- Lighthouse was not run. `npx --yes lighthouse --version` failed because npm could not validate its registry certificate (`UNABLE_TO_GET_ISSUER_CERT_LOCALLY`); no certificate checks were bypassed.
- `curl -L https://rubbykurniawan.netlify.app/` — HTTP 200 from Netlify; read-only production inspection only.
- `package.json` — no build, lint, or typecheck script is defined.

## Decisions and unresolved content

- Use the latest dated CV as primary evidence; it says Backend Developer at aha.id from August 2020. Other CVs say June 2020, so earlier date is not used.
- Do not include unsupported business outcome metrics, BPM project, Purchase Invoice case before approval, or screenshot gallery. Hero tenure is supported by latest CV and professional history.
- Keep CV download hidden until a public general-purpose PDF is approved.
- Use the supplied Netlify URL for canonical metadata while preserving the existing static deployment setup.
- Project screenshots remain on disk but are omitted from the page until sanitized media is approved.
- The PRD conditions public inclusion of Purchase Invoice/Voucher Management on permission; no such permission is recorded, so the Purchase Invoice case is omitted.
- A general-purpose public CV PDF is still needed before the FR-10 download action can be published.
