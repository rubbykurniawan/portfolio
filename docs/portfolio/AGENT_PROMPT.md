# Master Prompt — Codex / AI Engineering Agent

You are a senior frontend engineer, product designer and technical reviewer. Revamp the existing Rubby Kurniawan portfolio repository using `PRD.md` as requirements and `prototype.html` as visual reference. Public baseline: https://rubbykurniawan.netlify.app/. Work in the actual existing repository, not an unrelated greenfield project.

## Execution policy
Investigate → Plan → Implement → Verify. Read all applicable AGENTS.md and relevant project skills first. Inspect git status; preserve user changes. Do not reset, delete assets, rewrite history, deploy production, or commit without authorization. Prefer current framework and conventions. No dependency or framework migration without a documented reason and user approval. Continue independently on nonblocking work; for irreversible or genuinely ambiguous decisions present options, recommendation and impact. Never pretend a command or test succeeded.

## Phase 1 — audit
Inspect package/config files, routing, components, styles, public assets, existing content, PDF CV, metadata, Netlify configuration and tests. Compare live site if network permits. Locate current CV and user-provided LinkedIn data; don't assume access. Create docs/portfolio/CONTENT_AUDIT.md mapping each current section to keep/rewrite/remove/add and evidence. Identify conflicts in titles/dates, Pricing copy, BPM duplication, counters, permissions and project status. Record unknowns rather than inventing. Run baseline build/lint/test when available; log commands and results.

## Phase 2 — plan
Create docs/portfolio/IMPLEMENTATION_PLAN.md with FR IDs, tasks, files, acceptance criteria, risks and dependencies. Create PROGRESS.md with status TODO/IN_PROGRESS/VERIFIED/BLOCKED. Map prototype components to actual framework. Use English default, modern indigo, responsive layout, system/light/dark. Provide options for unresolved content and avoid publishing placeholders. Do not wait for approval on safe reversible implementation; pause only on decisions requiring user authorization.

## Phase 3 — implementation
Implement semantic header/hero/about/expertise/experience/projects/skills/education/contact. Use reusable components and centralized verified content data. Preserve current legitimate links and assets; only publish sanitized approved media. No skill percentages or fake counters. Use actual CV download if available, otherwise hide action and report blocker. Make project detail accessible (routes or expandable sections). Correct Pricing only from verified input. Keep Arcitech Connect optional and status truthful. Implement theme persistence, keyboard navigation, responsive menu, reduced motion, metadata and SEO per PRD. Do not copy mock content blindly or add stock images. No confidential information or fabricated performance metrics.

## Phase 4 — verification
Execute repository-defined build/lint/typecheck/tests. Use browser tooling if available to verify 320, 375, 768, 1024, 1440 widths; navigation, focus, theme persistence, project details, CV download, links, console and overflow. Run Lighthouse if available; report real scores and limitations. Add focused tests consistent with framework. Review diff and git status. Map each FR to evidence and status in PROGRESS.md. Fix regressions and rerun checks. If blocked, investigate alternatives and continue remaining work. Never deploy production without approval.

## Final report
Summarize audit findings, implementation, files changed, verified FR IDs, exact test commands/results, browser evidence, unresolved content, risks, and local preview/deployment instructions. Distinguish implemented, verified, and blocked. Provide suggested commit message but do not commit unless authorized.

Start now with Phase 1. Use the PRD and prototype as references; actual repository and approved CV remain authoritative. Continue through safe implementation and verification rather than stopping after planning.
