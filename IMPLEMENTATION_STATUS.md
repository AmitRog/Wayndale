# Implementation status — what is real, simulated, partial, missing

_Last updated 2026-11-29._

## Real (working code, tested)
| Capability | Where | Evidence |
|---|---|---|
| Parametric 3D jewelry engine — 12 archetypes, live metal/stone/dimension changes, 5 camera views, estimated metal volume → weight | `app/src/engine/` | Renders live in the browser; produced all 60 stills |
| Structured `DesignSpec` + Digital Jewelry Blueprint (dimensions, metal, stones, BOM, QC list, validation stage) with JSON export | `lib/types.ts`, `lib/blueprint.ts` | Unit tests |
| Pricing engine: cost lines, casting loss, revenue-based rates in the denominator, markup vs margin, estimate range, budget alternatives, structural guard rails | `lib/pricing.ts`, `/api/estimate` | Unit tests; server-side; cost detail returned only to ops/finance/investor roles |
| Nine independent order state machines with cross-machine blockers (no production without accepted quote, approved CAD, confirmed measurement, payment; no shipping before QC) | `lib/machines.ts` | Unit tests + e2e |
| Royalty ledger: append-only, idempotent, accrue → release → payout, reversal and claw-back | `lib/royalties.ts` | Unit tests |
| Financial model reproducing the brief's scenarios, with zero-sales case and projections | `lib/finance.ts`, `/investor` | Unit tests assert the brief's exact figures |
| Role gates on private routes (server-side proxy) and action gates for guests with intent preservation | `src/proxy.ts`, `components/hooks.ts` | e2e |
| Supplier price book with history, validated CSV import, inventory freshness (stale > 72 h) | `/supplier/*` | e2e |
| Three art directions as switchable themes | `globals.css`, `/directions` | Visual QA |

## Simulated (clearly labelled in the UI)
| Capability | How it is simulated | Production replacement |
|---|---|---|
| AI brief interpretation & conversational refinement | Deterministic rules (`lib/interpret.ts`) mapping language to spec changes | LLM adapter returning the same schema |
| "Generated" concepts | Assembled from the parametric library; UI says so | LLM + parametric/CAD back-end; optional image model for mood only |
| Authentication, email + SMS verification | Demo cookie; any six digits | Supabase Auth + SMS provider, rate limiting |
| Payments, deposit, refunds | State transitions only; "no charge made" | Processor integration, liability accounting |
| Specialist review, CAD, workshop progress, QC | "Prototype control" buttons, or performed by the Operations persona | Real people using `/ops` |
| Supplier quotes, suppliers, stone inventory, creators, sample order & royalties | Fictional sample data | RFQ responses, feeds, real creators |
| Concierge | Rule-based responder reading demo records | LLM with retrieval + human escalation |
| Passport | Sample record generated from the blueprint | Records written at QC with photographs |
| Persistence | Browser localStorage | Postgres (`product/schema.sql`) |

## Partial
- **Reference-image upload** — previews locally; not analysed or stored.
- **Accessibility** — semantic landmarks, labels, focus states, keyboard-operable controls, reduced-motion support; no formal audit; the WebGL canvas has text alternatives but is not itself screen-reader navigable.
- **Shop filters** — category, metal colour, stone, style, occasion, price. Natural/lab filter is a note (all concepts default to lab-grown; natural is a per-product option).
- **Quote versioning** — designs are versioned and orders snapshot the version + estimate; multiple revisions of one quote are not modelled in the demo store (they are in the schema).
- **Lint** — 0 errors; 13 warnings from React-compiler rules relaxed for the WebGL rig and storage hydration (`eslint.config.mjs`).

## Not implemented
Real database, real auth, payments, taxes/duties, email/SMS, file storage, CAD file generation or import (3DM/STEP/STL),
supplier APIs (Nivoda/Stuller), virtual try-on, on-body visualisation, returns/warranty workflows, creator payouts/KYC,
admin configuration UI, analytics, monitoring, CI.

## Known limitations
- Estimated metal weights come from the preview mesh and run light versus typical finished pieces; they are labelled estimates. Do not use for supplier negotiation.
- All prices derive from a **sample** price book (gold $4,000/oz and stone prices are planning placeholders).
- The gem shader pins `three@0.180` (drei's refraction material is incompatible with newer releases).
- Research could not open source pages directly (network policy); see each research file's verification notes.
- Demo data lives per-browser; switching devices starts fresh.

## Test results (2026-11-29)
`npm test` 20/20 · `tsc` clean · `eslint` 0 errors · `next build` succeeds · `npm run e2e` 87/87 against the production build, no browser errors (screenshots in `assets/screenshots/`).
