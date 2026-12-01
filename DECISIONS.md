# Decisions

`FIRM` = from the brief, not to be changed without the founder. `PROVISIONAL` = chosen so work can proceed; reversible. `OPEN` = needs founder / counsel / data.

| # | Decision | Status | Why / how to reverse |
|---|---|---|---|
| 1 | Working name "Wayndale" (the repository name) | PROVISIONAL | One file: `app/src/lib/brand.ts`. Not a brand recommendation; needs trademark search. |
| 2 | Default art direction **Bench** (white, Clarendon headlines, sapphire accent, hallmark signature). Replaced Atelier, which matched common AI-design tells | PROVISIONAL | Theme tokens in `globals.css`; rationale in `brand/BRAND_DIRECTION.md`. |
| 3 | Guests browse; all meaningful actions need email + phone verified account | FIRM | Enforced by `useGate` (client) and `proxy.ts` (server). |
| 4 | Stack: Next.js 16 / TypeScript / Tailwind 4 / three.js; Postgres (Supabase) for production | PROVISIONAL | Empty repo at start; mainstream, cheap, one deployable. |
| 5 | Imagery from our own parametric engine rather than generated images | PROVISIONAL | Honest ("concept render"), zero cost, and it makes refinement genuinely interactive. Real photography replaces it after samples exist. |
| 6 | AI layer mocked by a deterministic interpreter behind the future LLM contract | PROVISIONAL | `lib/interpret.ts` → swap for an adapter returning the same `DesignSpec`. No external AI cost incurred. |
| 7 | Pricing formula with revenue-based rates in the denominator; target contribution margin 34% | PROVISIONAL | `lib/pricing.ts` `DEFAULT_RATES`. Margin is an input to validate. |
| 8 | Royalty 5% organic / 10% referred on eligible net revenue, 30-day settlement | OPEN (provisional in code) | `lib/royalties.ts` `DEFAULT_RULE`. Consider contribution-margin basis. |
| 9 | Refundable $49 reservation shown as an *optional* checkbox labelled "policy under evaluation" | OPEN | Liability, not revenue. Alternatives: free quotes, card authorisation. |
| 10 | Lab report required for centre diamonds ≥ 0.30 ct; melee by supplier declaration + inspection | PROVISIONAL | Threshold in `lib/blueprint.ts` / `pricing.ts`. Validate cost with labs. |
| 11 | Structural guard rails: band ≥ 1.5 mm wide, ≥ 1.3 mm thick | PROVISIONAL | Placeholder until a jeweller sets real rules per archetype. |
| 12 | No public lead-time or response-time promises | FIRM until validated | FTC shipping rule makes a stated lead time a binding representation. |
| 13 | Founding 20 not built; creator tiers/cohorts left as schema concepts | FIRM (per brief) | `creator_tiers` table in `schema.sql`. |
| 14 | Do **not** build on RapNet; approach Nivoda first for stone inventory | PROVISIONAL | RapNet terms reportedly prohibit storing data; see `research/SUPPLIER_DATABASE.md`. |
| 15 | Keep a human CAD professional in the loop; test Grasshopper/Rhino.Compute and build123d as automated back-ends | PROVISIONAL | See `research/CAD_TECHNOLOGY.md` (<$500 experiment). |
| 16 | Manufacture first samples with a US domestic house | PROVISIONAL | Avoids tariff/de-minimis uncertainty and long RMA loops while quality is unknown. |
| 17 | Use "certified" nowhere as a generic badge; five distinct assurance terms | FIRM | `/standards`, passport record types. |

**Needs the founder:** brand name; investor terms; whether to send RFQs (and to whom); budget for samples,
photography and any paid AI/CAD trials; public deployment.
