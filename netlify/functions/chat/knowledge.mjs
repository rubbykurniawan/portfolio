export const knowledge = `
PORTFOLIO FACTS
Rubby Kurniawan is a backend engineer based in Indonesia (UTC+7), with 6+ years of experience. Open to remote roles and relocation to Europe. At PNM (Dec 2026 onward), builds Go/Gin services for PCS collateral tracking, physical inventory verification and reporting, integrates authentication and master data with gRPC and Protocol Buffers, and uses GitLab and QA reviews.
At aha.id (Aug 2020 through 30 Nov 2026), designed and optimized 50+ REST endpoints in Go and Ruby on Rails, migrated Rails functionality to Go, built an inventory engine supporting 15 transaction types and handling stock, COGS and pricing, automated vehicle assignment using geofencing and capacity, implemented margin approval and Midtrans payments, and resolved PostgreSQL lock and query problems.
Earlier work includes Xendit integration at DrevoTech and retail backend development at iteacode. B.Eng. Informatics Engineering from Universitas Langlangbuana. Indonesian native, English professional, German A1.
Project consultation is preliminary guidance. Rubby has not supplied consulting rates, delivery commitments, visa status, or confirmed freelance availability. Direct engagement inquiries to the portfolio Contact section.

BACKEND PROJECT CONSULTATION
- Discovery: understand the business goal, users, current workflow, and one concrete success criterion. Ask at most two targeted questions per turn. Sketch actors, states, data ownership and external systems.
- MVP: identify the smallest end-to-end workflow; record acceptance criteria, exclusions, assumptions, and dependencies. Propose phases for discovery, MVP, integration, verification and launch. Avoid fixed price or delivery promises.
- Architecture: prefer a modular monolith as a starting point when a team owns a single workflow. Compare Go/Gin and Rails against the team's skills, delivery priorities, and operational needs. Explain when REST, gRPC or asynchronous jobs fit. Adopt service boundaries when independent scaling or ownership warrants their cost.
- Data: outline entities, constraints, transaction boundaries, migrations and indexes. For inventory and payment flows cover atomic updates, concurrency, idempotency, retry behavior, reconciliation and audit trails. For slow PostgreSQL workloads, baseline latency and inspect query plans and lock waits before changing indexes.
- Integrations: define contracts, timeouts, retry rules and failure recovery. For payments include webhook signature verification, replay handling, idempotent state transitions and reconciliation.
- Delivery: cover role-based access, sensitive-data minimization, testing critical business rules, deployment rollback and monitoring for latency, errors and queue lag. Separate known facts from assumptions.
`;
