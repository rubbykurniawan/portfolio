# Professional Engineering Portfolio Implementation Plan

**Goal:** Update the existing static portfolio into an English-first, recruiter-focused engineering portfolio using verified CV content and the supplied visual reference.

**Architecture:** Retain the existing static HTML, CSS tokens/components/sections, and ES modules. Keep project details as accessible native dialogs and centralize theme behavior in the existing theme module. Do not add a framework, dependency, or backend.

**Tech stack:** HTML, CSS, vanilla JavaScript modules, Playwright, Python static preview server.

**Specification:** `docs/portfolio/PRD.md`, executed under `docs/portfolio/AGENT_PROMPT.md`; visual reference `docs/portfolio/prototype.html`.

## Global constraints

- English is the primary language.
- Do not invent experience, job titles, project outcomes, technologies, dates, or performance metrics.
- Preserve Netlify deployment behavior; no production deployment.
- Use only approved public media. Keep current assets on disk, but omit unapproved project screenshots from public markup.
- Hide CV download until a general public PDF is approved and available in the repository.
- Use the current production Netlify URL for canonical and social URLs.
- Preserve user changes and do not commit.

## File responsibilities

- `index.html`: semantic page shell, English copy, metadata, verified experience/project/education/contact data.
- `assets/css/tokens.css`: design tokens and explicit System/Light/Dark palettes.
- `assets/css/components.css`, `assets/css/sections.css`, `assets/css/base.css`: control styling, new content sections, responsive and accessibility behavior.
- `assets/js/theme.js`: three-mode selection, persistence, and system preference updates.
- `assets/js/nav.js`, `assets/js/gallery.js`, `assets/js/main.js`: preserve accessible navigation/dialog behavior; remove obsolete gallery wiring only if no longer needed.
- `tests/*.spec.ts`: update stale assertions and pin verified content, theme choices, responsive behavior, links and metadata.
- `robots.txt`, `sitemap.xml`: static crawl guidance for the current public URL.
- `docs/portfolio/CONTENT_AUDIT.md`: evidence and content decisions.
- `docs/portfolio/IMPLEMENTATION_PLAN.md`: this plan and FR/task mapping.
- `docs/portfolio/PROGRESS.md`: durable task state and verification evidence.

## Tasks and acceptance criteria

### Task 1 — Baseline and content foundation

**FRs:** FR-01 to FR-10, FR-14  
**Files:** `index.html`, audit/plan/progress documents.  
**Acceptance:** English copy uses verified titles and scope; no unsupported claims, placeholder links, Instagram, fake counters, or incorrect Pricing/BPM copy; CV button is absent; canonical and social metadata use the production URL.

### Task 2 — Sections and project details

**FRs:** FR-02 to FR-09  
**Files:** `index.html`, `assets/css/sections.css`, `assets/css/components.css`, `assets/js/gallery.js` if required.  
**Acceptance:** About and Expertise are present; experience is consolidated and reverse chronological; skills have categories without percentages; education contains only verified facts; CV-backed projects have accessible details and no unapproved screenshots or claims.

### Task 3 — Three-mode theme and responsive/accessibility polish

**FRs:** FR-11  
**Files:** `index.html`, `assets/css/tokens.css`, `assets/css/base.css`, `assets/css/components.css`, `assets/css/sections.css`, `assets/js/theme.js`, relevant navigation tests.  
**Acceptance:** System/Light/Dark are selectable; explicit choice persists; System tracks OS changes; keyboard focus, skip link, reduced motion, mobile menu, and layouts remain usable at 320/375/768/1024/1440 widths.

### Task 4 — Search and deployment metadata

**FRs:** FR-14  
**Files:** `index.html`, `robots.txt`, `sitemap.xml`.  
**Acceptance:** title, description, canonical, OG, favicon, Person JSON-LD contain only verified public details; robots/sitemap point to the Netlify production URL; no Netlify build/deploy config is changed.

### Task 5 — Verification and handoff

**FRs:** all Must requirements  
**Files:** tests, `docs/portfolio/PROGRESS.md`.  
**Acceptance:** repository-defined tests and manual/browser checks run where tooling permits; viewport/theme/navigation/project/link/overflow outcomes recorded; every FR marked verified, blocked, or deferred with evidence; git status reviewed; no deployment or commit.

## Dependencies and risks

- CV approval is a release gate for FR-10. Keep the action hidden until a public PDF is supplied.
- Aha.id start month differs across CV variants; latest CV controls current copy. Education degree is verified in the latest CV; 2016–2023 is retained from the current public website and PRD baseline.
- Project images may expose internal data. Text-only project presentation is safe while approval is absent; source image files remain untouched.
- The PRD conditions Purchase Invoice and Voucher Management project disclosure on permission; the Purchase Invoice case stays out of public markup until that permission is recorded.
- The repository has no Netlify config and production is separate from the current checked-out source. Only repository behavior can be preserved/verified locally.
- Playwright browser setup is currently blocked by certificate validation. Use the installed Chrome executable via a temporary test config if compatible; do not weaken TLS verification.

## Review focus

1. System theme must respond to OS changes only when the user has not selected Light or Dark.
2. Mobile navigation and project dialogs must return focus and remain keyboard-operable.
3. 320px width must not overflow horizontally; long English labels and case text must wrap.
4. Only verified project technologies may appear in case details.
5. SEO and structured data must use the actual production URL without adding private phone/location details.

