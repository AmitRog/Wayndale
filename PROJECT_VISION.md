# Project understanding

**What we are building.** A vertically coordinated, asset-light fine jewelry house. A customer describes
an idea; a design studio turns it into a structured, versioned *Digital Jewelry Blueprint*; qualified
professionals review it; vetted workshops make it in real precious metal and stones; it is delivered insured
with a digital passport. Creators without jewelry training can publish designs and earn royalties. We are
merchant of record and own the customer relationship.

**What we are not.** A generic store, a dropshipper, or an AI image toy. We sell creativity, individuality,
craftsmanship and trust — AI is plumbing.

## Customer segments
1. **Occasion buyers** — anniversary, engagement, milestone; want something personal within a budget (flagship story: *The Ten*, ≈₪5,000).
2. **Self-expression buyers** — people with taste and an idea (the architect, the fashion enthusiast).
3. **Creators** — non-professionals who want to publish and monetise designs.
4. **Luxury clients via partners** — in-store design consultations at a retail partner (future B2B studio).

## Core products
| Pillar | Prototype state |
|---|---|
| A. Design Studio (brief → concepts → refinement → blueprint) | Working, with a rule-based interpreter standing in for the LLM and a real parametric 3D engine |
| B. Shop (made-to-order catalogue, configurable) | Working on 12 concept pieces |
| C. Designers marketplace (profiles, submission, review, royalties ledger) | Working with sample creators and an append-only ledger |
| D. Supplier operating system (RFQ, price books, inventory, comparison) | Working on fictional sample suppliers |

## Commercial model
Retail margin on made-to-order pieces. Price = fixed direct cost ÷ (1 − revenue-based rates − target
contribution margin). Creators receive a royalty on eligible net revenue (5% organic / 10% referred — provisional).
No inventory; working capital is supplier prepayment vs processor settlement. Illustrative contribution ≈ $451
on a $1,300 order before acquisition and fixed costs (planning assumption).

## Technical architecture (target)
Creative AI → structured specification → geometry/CAD → engineering validation → sourcing → pricing →
professional approval, each behind a replaceable adapter. Next.js + Postgres (Supabase) with row-level
security; server-authoritative pricing; separate state machines per order concern; immutable ledger and quote snapshots.

## Confirmed decisions
Browse without an account; every meaningful action needs an account verified by email **and** phone; the platform
handles all transactions; creators need no credentials; professionals approve manufacturing; materials are
described precisely; custom and ready-to-order are both supported; no inventory commitments; first audience is a US strategic investor.

## Open decisions
Brand name/domain/logo, final palette and type, royalty rates, supplier selection and terms, deposit policy,
return/warranty policy, margins, company structure, investor terms, Founding-20 programme, creator subscriptions,
exclusivity premium, manufacturing geography, payment processor. See `DECISIONS.md`.

## Principal risks
1. **Arcade** (≈$42M raised) already serves amateurs and claims "prompt to price" patents — supplier pricing is their core IP, not our differentiator; freedom-to-operate needs counsel.
2. **AI→CAD is not solved.** Generative meshes are not castable; a human CAD professional stays in the loop.
3. **Unit economics unproven** — CAC, conversion, return rate and true landed cost are assumptions.
4. **Trust & compliance** — FTC Jewelry Guides, stamping/trademark rule, lab-grown disclosure, shipping-rule obligations on made-to-order.
5. **Logistics & insurance** — carrier declared value is not insurance; US de minimis is suspended so every import is dutiable.
6. **Payments eligibility** — jewelry is a restricted/approval category for major processors; entity location matters.
7. **IP** — prompt-only designs are probably not copyrightable; exclusivity must be contractual.

## Immediate deliverables (this repository)
Running prototype with five demonstrations · three implemented art directions · research set · business and
financial model · RFQ package · demo script · tests and screenshots.
