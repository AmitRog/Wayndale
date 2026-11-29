# Business model

_All figures are planning assumptions unless a source is cited. Nothing here is validated unit economics._

## How we make money
We are the seller (merchant of record). The customer pays us; we pay the workshop, the stone supplier, logistics, and — for
creator designs — a royalty. We hold no finished inventory.

**Core revenue:** margin on (1) custom pieces from the studio, (2) made-to-order catalogue pieces, (3) creator designs,
(4) approved customisations. **Later, only after the core works:** in-store Design Studio for retail partners (B2B),
professional CAD/design services, white-label studio licensing, care services.

## Pricing logic
`price = fixed direct cost ÷ (1 − payment % − royalty % − reserve % − target contribution margin %)`

Percentages charged on revenue belong in the denominator; adding them to cost under-prices every piece. Markup
(profit ÷ cost) and gross margin (profit ÷ price) are reported separately. Implemented in `app/src/lib/pricing.ts`
and visible line-by-line at `/ops/quotes` and `/investor`.

| Level | When | Shown as |
|---|---|---|
| 1 Catalogue price | approved variant, reliable price data | a price |
| 2 Estimate | new or modified design | a range, labelled estimate |
| 3 Confirmed quote | after review + supplier confirmation | fixed price with expiry; cost snapshot frozen |

## Illustrative unit economics (from the brief)
AOV $1,300 · direct cost $650 · payment 3% · royalty 5% · reserve 5% · service $30 → **contribution ≈ $451** before
acquisition and fixed costs. The prototype's sample price book lands the twelve concept pieces at $685–$2,490.

## Definitions we keep apart
GMV (what customers pay) ≠ recognised revenue (depends on principal-vs-agent analysis — get an accountant's view) ≠
gross profit ≠ contribution. Deposits are liabilities until credited or refunded. Generated designs are not orders.

## Creator economics
Royalty on eligible net product revenue: 5% organic, 10% creator-referred (provisional), accrued when an order is paid,
released after a 30-day settlement window, reversed on refund/cancellation/fraud. Ledger is append-only.
For comparison, Arcade reportedly pays sellers 5% of its generated price plus 100% of the seller's own markup and retains IP in
creations (search-excerpt level — verify). Our working position: creator keeps authorship, grants a manufacturing/sales licence,
exclusivity optional. A creator relationship confers no equity.

## Where we can win (after research)
| Hypothesis | Honest assessment |
|---|---|
| Fine-jewelry specialisation | **Stronger than assumed** — Arcade has broadened into rugs, home goods and gifts |
| Material verification + passport | **Open ground** — no public claim found from Arcade (unknown, not absent) |
| Creator-friendly IP terms | **Open ground** — Arcade's terms reportedly retain all IP |
| Concierge service & premium brand | Plausible; unproven until delivered |
| Professional review | **Weak as a differentiator** — competitors have maker acceptance / human designers |
| Supplier pricing infrastructure | **Not a differentiator** — it is Arcade's core claimed IP; necessary internally, and a freedom-to-operate question |

## Cost structure to validate
Single-unit manufacturing premium · CAD cost per quote (and how many quotes convert) · lab reports · insured shipping ·
import duty (de minimis suspended) · returns/remakes · payment approval & reserves · customer acquisition.

## Open commercial questions
Deposit vs free quotes vs card authorisation · royalty base (net revenue vs contribution) · who pays CAD on declined quotes ·
return policy for custom pieces (legal review; no blanket "non-refundable") · sales-tax registration timing.
