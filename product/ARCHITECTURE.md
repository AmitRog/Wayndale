# Architecture

## Principles
One deployable web app + one Postgres database. No microservices. External capabilities sit behind adapters so any
provider can be replaced. An AI model may *propose* (a spec, a narrative, an answer); it may never authorise a payment,
approve production, write financial records or publish a material claim.

## Seven layers
| # | Layer | Contract | Prototype | Production plan |
|---|---|---|---|---|
| 1 | Creative AI | text/images → candidate `DesignSpec[]` + narrative | rule-based `lib/interpret.ts` | LLM adapter with JSON-schema-validated output; brand-imitation filter |
| 2 | Structured specification | `DesignSpec` (versioned) → `Blueprint` | `lib/types.ts`, `lib/blueprint.ts` | same, stored in `design_versions` / `design_specifications` |
| 3 | Geometry / CAD | spec → preview mesh; later → 3DM/STEP/STL | `engine/` (three.js parametric preview) | human CAD professional first; test Grasshopper/Rhino.Compute and build123d adapters |
| 4 | Engineering validation | spec/CAD → warnings, approval records | guard rails in `pricing.ts` | reviewer workflow + rule library per archetype |
| 5 | Material sourcing | spec → candidate stones/metal, availability | sample tables | Nivoda GraphQL adapter (first), CSV price books, freshness checks |
| 6 | Pricing | spec + price book → estimate / quote snapshot | `lib/pricing.ts`, `/api/estimate` | same engine; immutable snapshots per accepted quote |
| 7 | Professional approval & workflow | state machines + audit | `lib/machines.ts`, `/ops` | same machines enforced in DB functions |

## Application
- **Next.js 16 (App Router), TypeScript, Tailwind 4**, CSS-variable themes. `src/proxy.ts` gates private routes server-side.
- **three.js / react-three-fiber** for the live preview; stills pre-rendered to WebP for catalogue pages.
- **State:** prototype uses a persisted Zustand store as a stand-in database; every mutation is an action that maps 1:1 to a future server action.
- **Pricing is server-authoritative:** the browser sends a spec, receives a customer-safe estimate; cost lines and margins are returned only to privileged roles.

## Production foundations (Phase 3)
- **Supabase**: Postgres + Auth (email + phone OTP) + Storage (private buckets, signed URLs) + Row Level Security. Schema: `schema.sql`.
- **Background jobs** (quote expiry, royalty release, feed freshness): Supabase cron / a single worker.
- **Payments**: processor TBD (Stripe Connect is the default candidate; jewelry is an approval category — see `research/INTELLECTUAL_PROPERTY.md` §payments). Webhooks verified and idempotent.
- **Environments**: `demo` (seeded, all integrations mocked, cannot charge/SMS/email) and `production`, separate projects and keys. Every integration reports `live | sandbox | mock`.
- **Observability**: error tracking, audit log table, structured logs.

## Candidate tools (none are requirements)
GitHub (code) · Supabase (data/auth) · Playwright (QA, already used) · Vercel (hosting) · Figma (brand) · Firecrawl (research) ·
Context7 (docs) · an LLM + image API (creative layer) · RhinoArtisan / FormaNova (CAD feasibility trials only).

## Commerce: Shopify vs custom
Custom is recommended: made-to-order with quotes, deposits, per-order state machines and creator royalties does not fit a
cart-and-SKU model, and Shopify Payments is reportedly unavailable to Israel-based stores. Revisit if a ready-to-ship catalogue becomes significant.
