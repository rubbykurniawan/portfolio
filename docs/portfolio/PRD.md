# PRD — Professional Engineering Portfolio
Version 1.0 | Proposed baseline | 26 November 2026

## 1. Objective
Transform the existing public CV at https://rubbykurniawan.netlify.app/ into a credible, recruiter-oriented engineering portfolio for local and international opportunities. Position Rubby Kurniawan as a Backend Engineer with 6+ years of professional experience, subject to reconciliation with the actual CV. English first; Indonesian localization optional after launch.

## 2. Evidence and content governance
Public website reviewed 26 November 2026. It currently contains a generic five-year senior role, a six-month Hajj/Umrah project, education, subjective skill percentages, four project cards, contact links, and animated counters whose extracted initial values are zero. Pricing has unrelated gateway copy; BPM has spelling errors and duplicate copy. This is a public content audit, not a repository, browser-layout, or performance audit.
Source priority: user-approved CV/LinkedIn > user-confirmed facts > existing website. Record conflicts in CONTENT_AUDIT.md. Do not invent employment dates, titles, metrics, technologies, impact, or project completion. Use aha.id as employer brand; do not introduce Sqala. Confirm Itea Code and Drevotech details before publication. Never expose employer confidential information. Prototype content is illustrative, not approved publication copy.

## 3. Users and outcomes
Recruiters: understand specialization and experience quickly; download CV; contact candidate. Engineering managers: assess technical depth and concrete contributions. Clients: understand relevant capabilities and initiate contact. Success targets: all navigation and contact paths work; CV matches verified experience; no unsupported claims; mobile accessibility and performance gates pass. No invented traffic/conversion baseline.

## 4. Scope and requirements
| ID | Priority | Requirement / acceptance |
|---|---|---|
| FR-01 | Must | Hero: name, Backend Engineer, core stack, verified experience, concise value proposition, Projects and Contact actions. Remove code decoration and unverified counters/status. |
| FR-02 | Must | About: concise English summary of backend systems, business rules, API and database engineering; no generic personality filler. |
| FR-03 | Must | Expertise: backend, API/integration, database, modernization, testing and business workflows; validate claims against CV. |
| FR-04 | Must | Experience: reverse chronological timeline; consolidate aha.id into one employer entry; use official role and dates; previous roles only with confirmed details. |
| FR-05 | Must | Selected projects: verified problem, role, implementation, challenges, outcome and stack; omit unknown metrics; detail pages or accessible expandable detail. |
| FR-06 | Must | Correct Pricing description from verified sources; deduplicate BPM and correct title; do not substitute invented details. |
| FR-07 | Must | Group skills into primary stack, APIs, data, tools and supporting skills; remove all percentages. |
| FR-08 | Must | Education: institution, verified degree and dates; concise. |
| FR-09 | Must | Contact: verified email, LinkedIn, GitHub; remove personal Instagram from default navigation; no unnecessary personal details. |
| FR-10 | Must | Download actual current approved PDF CV; hide action until asset exists; no broken placeholder. |
| FR-11 | Must | Responsive navigation, accessible keyboard interactions, system/light/dark theme with persisted choice. |
| FR-12 | Should | Separate personal product section for Arcitech Connect only if user approves public disclosure; mark In Development; no production/customer claims. |
| FR-13 | Should | Indonesian translation only when complete and consistent; no partial mixed-language UI. |
| FR-14 | Must | SEO title, description, canonical, OG, favicon, sitemap/robots as appropriate; Person JSON-LD with verified public details only. |

## 5. Information architecture
Home: Hero → About → Expertise → Experience → Selected Projects → Skills → Education → Contact. Project routes if supported by current framework: /projects/<slug>. Preserve existing deep links or redirect them. Header: About, Experience, Projects, Contact, theme, CV. Footer: minimal copyright and public contact links.

## 6. Content baseline
Hero: Backend Engineer | Go & Ruby on Rails. Summary: building reliable backend systems for complex business operations. Core stack: Go, Ruby on Rails, PostgreSQL. Employer candidate: PT Asia Hakarya Abadi Indonesia (aha.id), Aug 2020–Present; confirm against current CV and official role. Education public source: Langlangbuana University, 2016–2023, Bachelor of Information Technology (verify official degree translation).
Projects: Automated Route Assignment (delivery scheduling, weight/volume and loading suggestions); Stock Card & COGS Recalculation (stock movement and cost workflows); Pricing (description pending verification); Brand Promoter Marketing (scheduling, surveys, reporting). Purchase Invoice and Voucher Management may be included only with verified scope/status and permission. Personal product optional. The public site also lists a Hajj/Umrah project; retain only once ownership, employer, period and contribution are reconciled.
Case study template: context → business problem → my role → technical approach → challenges → verified outcomes → stack. No proprietary screenshots or architecture without approval; sanitize or replace with clearly labelled conceptual diagrams.

## 7. Design system
Modern Engineering Portfolio, restrained editorial layout. Indigo accent, slate neutral palette, generous whitespace, clear typographic hierarchy. System font or Inter/Geist if already available; no mandatory external dependency. Max width ~1120px; responsive grid; mobile-first. Light and dark palettes with WCAG 2.2 AA contrast target. Avoid progress bars, excessive badges, stock images, autoplay and decorative animation. Respect reduced motion. Prototype is a visual guide, not a framework mandate.

## 8. Nonfunctional requirements
Semantic HTML; skip link; visible focus; logical headings; accessible buttons and menus; 320px viewport without horizontal overflow. Test 320/375/768/1024/1440px; light/dark/system; keyboard; reduced motion. Optimize image dimensions and loading. Target Lighthouse mobile Performance ≥90, Accessibility ≥95, Best Practices ≥90, SEO ≥90 on production-like build; record actual measurements and environment, not fabricated scores. No unnecessary tracking, backend, database or new dependencies. Preserve Netlify deployment and existing framework unless migration justified and approved.

## 9. Delivery phases
1. Audit repository, framework, routes, content, assets, CV, deployment and baseline checks. 2. Reconcile content and design plan; present decisions/risks. 3. Implement design tokens, layout and responsive components. 4. Implement verified content, project details, metadata and CV action. 5. Run tests/build/lint and browser checks; document evidence. 6. Produce preview and deployment instructions; production release requires explicit approval.

## 10. Release gates
All Must requirements verified or explicitly blocked with evidence; no fabricated claims, broken links, exposed confidential data or placeholder content; build passes; mobile/keyboard/theme checks pass; actual CV asset verified; content approved; deploy configuration unchanged or documented. Report skipped checks and limitations. Do not mark complete merely because source compiles.

## 11. Out of scope
CMS, authentication, analytics tracking, blog, contact backend, framework rewrite, paid hosting, automatic production deployment. Optional enhancements require separate approval.
