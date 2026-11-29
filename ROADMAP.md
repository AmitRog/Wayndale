# Roadmap — prioritised next milestones

**Where we are:** Phases 0–2 delivered as a prototype. Nothing below has been started without authorisation.

## Next 2 weeks (no or low spend)
1. **Founder review of the prototype** against `DEMO_SCRIPT.md`; pick or redirect the art direction.
2. **Re-verify research at page level** (network was restricted here) — especially Arcade terms/patents, The Knot figures, tariffs.
3. **Send the RFQ package** (`suppliers/RFQ_PACKAGE.md`) to 4–6 manufacturers — *requires authorisation*. Start with Stuller, Hoover & Strong and two low-MOQ candidates.
4. **Open a Nivoda account conversation**: eligibility for a pre-revenue platform, API tier, fees.
5. **Counsel, one hour each:** (a) freedom-to-operate vs Arcade's "prompt to price" patents, (b) FTC guides + stamping/trademark + made-to-order shipping rule, (c) creator licence terms.

## Phase 3 — production foundations (≈4–6 weeks of engineering)
- Supabase project; apply `product/schema.sql`; RLS tests; real email + SMS verification.
- Move the demo store to the database; server actions for every mutation; audit log.
- LLM adapter for brief → `DesignSpec` with schema validation; image generation adapter (concept mood only).
- Supplier CSV import pipeline with freshness tracking; quote snapshots.
- Stripe (or alternative) in test mode: deposits as liabilities, idempotent webhooks.

## Phase 4 — commercial validation (the $10–20k)
- CAD experiment (<$500): one Blueprint through three routes, reviewed by a paid CAD professional, one cast.
- 8–12 physical samples from two suppliers; photograph the real making process.
- Confirm insurance (shipping programme + liability), processor approval, sales-tax setup.
- Controlled acquisition test: measure CPC, design-starts, quote requests, conversion.

## Phase 5 — pilot
Approved manufacturers, published policies, real content, limited paid marketing, weekly unit-economics review.

## Milestones that justify more capital
≥2 suppliers passing sample QC at quoted cost · quote→order conversion and CAC within the base case ·
return/remake rate under the 5% reserve · first creator-originated sales.

## What would invalidate the hypothesis
CAC that cannot fall below contribution per order · single-unit landed cost that forces prices above
comparable retail · CAD/review cost per quote that makes free quotes uneconomic · a freedom-to-operate blocker.
