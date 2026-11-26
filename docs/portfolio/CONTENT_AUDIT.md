# Content and Repository Audit

**Audit date:** 26 November 2026 (updated during implementation)  
**Sources reviewed:** repository, current public Netlify site, supplied PRD and prototype, and the newest CV files available in `../CV/Update CV/`.  
**Source priority:** latest CV > user-confirmed information > current public website. The prototype is visual guidance only.

## Repository and delivery baseline

- The project is a static HTML/CSS/ES-module JavaScript site. `npm run dev` starts Python's HTTP server on port 8765. There is no framework, router, build, lint, or typecheck script to migrate or extend.
- Existing architecture has one `index.html`, four CSS files, and small JS modules for navigation, theme, project dialogs, and motion. Keep this architecture.
- `package.json` defines Playwright tests and image optimization. The 52-test baseline could not launch because the configured Playwright Chromium binary is missing. Browser download failed because the environment rejected the download certificate chain. Three source-only tests passed; the rest were blocked at browser startup, so their application assertions were not evaluated.
- No `AGENTS.md` files were found in the repository or its parent instruction paths.
- No Netlify configuration, redirects, or headers files are tracked. Production responds from Netlify (`https://rubbykurniawan.netlify.app/`); preserve the repository's current static deployment behavior.
- Initial worktree had one pre-existing untracked directory, `docs/portfolio/`, containing the supplied reference documents. Preserve those files.

## Current site comparison

The public site is reachable on 26 November 2026. It is the older page, not the current checked-out version: it loads Font Awesome and AOS from CDNs, has no metadata description, and shows Senior Backend Developer, a Hajj/Umrah role, empty animated counters, mixed Indonesian/English copy, an unrelated API Gateway description for Pricing, a misspelled Brand Promotor Marketing title, Instagram, and an incorrect GitHub root link in the hero/footer. The production page has no canonical or social metadata.

The checked-out site is a prior static redesign with self-hosted fonts, semantic landmarks, a responsive drawer, a light/dark toggle, dialogs for project details, and SEO tags. It still contains unverified titles, metrics, project dates and outcomes; inaccurate/duplicated project copy; screenshot galleries; Indonesian copy; Instagram links; and a canonical URL on `rubbykurniawan.dev` that does not match the supplied production URL.

## Evidence and conflicts

| Topic | Current source evidence | Publication decision |
|---|---|---|
| Positioning | Latest CV (Grab version, modified 25 Nov 2026): “Backend Software Engineer”; summary says over six years. Professional experience is listed from March 2020; current audit date is November 2026. | Use **Backend Engineer** as portfolio positioning and **6+ years** per PRD/CV. Do not label the employer role Senior. June/August variants only affect the aha.id start month; both are consistent with the latest CV's overall “over six years” summary. |
| aha.id role | Latest CV: Backend Developer, PT Asia Hakarya Abadi Indonesia (aha.id), Aug 2020–Present. Other CVs say June 2020. Current branch says Senior Backend Engineer, 2021–now; live page says Senior Backend Developer without employer. | Use **Backend Developer · PT Asia Hakarya Abadi Indonesia (aha.id) · Aug 2020–Present**, sourced to latest CV. Record June/Aug date conflict. |
| Itea Code | Latest CV: Backend Developer, PT Kode Karya Abadi (iteacode), Mar–Jul 2020; retail backend features, issue investigation, database query optimization. | Include a concise earlier experience entry. |
| DrevoTech | Latest CV: Web Developer, project-based experience, Nov 2022–Apr 2023; PHP/Laravel/MySQL, Xendit, travel platform. | Include in a separate project-based experience subsection; do not merge its overlapping dates into the full-time employment timeline. |
| Education | Both newest CVs (25 Nov 2026) state “Bachelor of Engineering in Informatics Engineering | Universitas Langlangbuana” and omit dates. The current public Netlify site lists 2016–2023; the PRD content baseline also cites those years. | Publish the CV-verified degree and institution and retain the existing public attendance dates, which have no conflicting source. |
| Verified work scope | Latest CV explicitly supports 50+ REST endpoints, Go/Rails, 15 stock transaction types, stock transactions with duplicate checks and rollback, route assignment using geofences/coordinates/volume/capacity, purchase-invoice cost grouping, pricing/margin approvals, credit limits, promotions, Midtrans and regression scenarios. | Use only statements traceable to this CV. Do not attach technologies to a project unless the CV explicitly does so. Do not claim measured business outcomes. |
| Projects | The latest detailed CV lists Purchase Invoice Cost Grouping (HPP), Stock Card & Inventory Valuation, Automated Delivery Route Assignment, Finance Settings & Payment Integration, Pricing & Margin Approval, and Transaction & Marketing Reporting. It does not validate the current BPM title/status or its 20% KPI claim. | Publish five CV-listed cases using verified context and contributions. Case-study “Challenge” language summarizes constraints implied by the CV; Outcome language reports only the CV-stated functional result or explicitly says no measured result was supplied. Withhold Purchase Invoice Cost Grouping until explicit public-release permission is recorded. Drop BPM and unsupported “production/active” claims. Correct Pricing to pricing/margin workflows and remove API Gateway copy. |
| Media | Repository has screenshots and existing public page exposes project screenshots. No explicit sanitization/publication approval is documented. | Do not expand exposure of potentially proprietary screenshots. Use text-only case cards/details for now; retain existing image assets on disk. Revisit only with explicit sanitized-media approval. |
| Metrics | Latest CV supports counts of endpoints and inventory transaction types. No quantified business outcome is supplied. Existing site claims 20+ releases, 10+ projects, 30% route improvement, zero delays, and 20% KPI gain without source evidence. | Remove unsupported counters and outcome metrics. Keep only the two technical scope counts if shown in clear context. |
| Contacts | Latest CV and current source agree on `rubbyk21@gmail.com`, LinkedIn `rubby-kurniawan-85b739155`, and GitHub `rubbykurniawan`. Direct LinkedIn inspection returned HTTP 999, so its profile content could not be verified. | Keep email, LinkedIn, and GitHub. Remove Instagram, phone, and location from portfolio UI. Do not add profile claims from LinkedIn. |
| CV download | Many PDFs exist outside the repository; the newest dated PDFs are employer-targeted job applications, not a clearly approved general portfolio CV. No approved PDF is in the repo. | Do not copy/publish a targeted CV. Hide the download action until a general public CV is approved and supplied. |
| Domain and SEO | Production URL supplied in prompt is the Netlify URL; current repository canonical and OG URLs use `rubbykurniawan.dev`. | Point canonical/OG/JSON-LD to the supplied live URL. Add robots and sitemap for that URL; do not change deploy configuration. |
| Personal product | Arcitech Connect is mentioned only as an optional PRD item, without approval or verified details. | Omit it. |

## Section-by-section disposition

| Existing section/content | Decision | Evidence and action |
|---|---|---|
| Header and nav | Keep structure, rewrite | English labels, valid in-page targets, remove Instagram, add visible system/light/dark selector. |
| Hero | Rewrite | Backend Engineer positioning, Go/Ruby on Rails/PostgreSQL, concise verified summary and Projects/Contact actions. Remove “available,” Senior title, 5+ years and fabricated counters. |
| About | Add | Summarize backend services, APIs, data integrity and operational business workflows from latest CV. |
| Expertise | Add | Backend/API design, database/data integrity, integrations, modernization and regression testing; avoid unsupported leadership/specialist claims. |
| Experience | Rewrite | Consolidated aha.id entry and verified Itea Code entry, titles/dates from latest CV. Add DrevoTech in a separate project-based subsection. |
| Education | Rewrite | Publish the exact degree/institution from the latest CV and 2016–2023 from the current public source. |
| Skills | Rewrite | Group only CV-supported languages/frameworks, APIs, databases, tools and payment integrations. Remove percentages and unsupported items from current branch. |
| Projects | Rewrite | Five CV-backed cases with accessible six-part details; withhold Purchase Invoice until permission; correct Pricing scope; omit BPM, confidential-looking screenshots, invented dates and outcomes. |
| Contact | Rewrite | Email, LinkedIn, GitHub only; remove Instagram. |
| Footer | Keep, simplify | English role, dynamic current year, verified public links only. |
| Theme control | Rewrite | Three choices: System, Light, Dark; persist explicit preference and follow OS changes in System mode. |
| CV action | Omit pending asset | No approved generic CV in repository. |
| Arcitech Connect / Indonesian UI | Omit | Product disclosure is unapproved; English is required primary language and no complete localization is supplied. |

## Verification baseline

- `npm test`: 52 tests discovered; three source-only tests passed; browser tests did not reach assertions because Playwright Chromium was unavailable.
- `npx playwright install chromium`: failed due `SELF_SIGNED_CERT_IN_CHAIN`; no insecure certificate bypass was used.
- No build/lint/typecheck command exists in `package.json`.
- Production HTTP request: successful (`200`, Netlify); no production changes were made.

## Open content approvals

1. General public CV PDF: required before adding a download link.
2. Aha.id start month (June or August 2020) and official title confirmation; latest CV currently says Backend Developer, August 2020.
4. Explicit approval and sanitization for any project screenshots or architecture media.
5. Explicit permission to publish the Purchase Invoice Cost Grouping case; it is currently omitted despite its verified CV scope.
6. Whether pricing, finance, and reporting work can be described publicly beyond the factual CV summaries.
