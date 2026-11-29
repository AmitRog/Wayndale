# Financial model

The model is **code**, so every number is traceable and testable: `app/src/lib/finance.ts`, exercised by
`app/src/lib/core.test.ts`, interactive at `/investor` (sliders for AOV, cost, CPC, conversion, growth, CAC, fixed costs).
All inputs are planning assumptions. Excludes founder salaries and income taxes. Cash reserves are not expenses unless consumed.

## Unit economics
`contribution = AOV − direct cost − AOV × (payment + royalty + reserve) − service cost`
Base: 1,300 − 650 − 1,300 × 13% − 30 = **$451**.

## First 90 days on $10,000 (budget: marketing 4,000 · samples 1,800 · web/AI 1,200 · brand/packaging/kits 700 · legal 600 · professional 700 · reserve 1,000)
| Scenario | CPC | Orders | AOV | Direct cost | Contribution/order | Lead handling | Other launch | **Result** |
|---|---|---|---|---|---|---|---|---|
| Zero sales | $2.50 | 0 | — | — | — | $300 | $5,000 | **−$9,300** |
| Pessimistic | $2.50 | 4 (0.25% of 1,600 clicks) | $1,100 | $600 | $327 | $400 | $5,000 | **−$8,092** |
| Base | $1.80 | 17 | $1,300 | $650 | $451 | $700 | $5,000 | **−$2,033** |
| Optimistic | $1.20 | 30 | $1,400 | $680 | $508 | $1,000 | $5,000 | **+$5,240** |

Reality check from research: a 2026 search-ads benchmark for apparel/fashion/jewelry reports ≈$4.44 CPC with "conversions" that are mostly
leads, not purchases (search-excerpt level). The brief's CPCs are optimistic for paid search; the plan should lean on the
partner's existing clientele, creator-referred traffic and content before paid acquisition.

## $20,000 plan ($17,000 deployed, $3,000 reserve)
| Orders | 10 | 25 | 40 | 75 | 100 |
|---|---|---|---|---|---|
| Result | −$12,490 | −$5,725 | +$1,040 | +$16,825 | +$28,100 |

Break-even ≈ **38 orders** at $451 contribution (assumes acquisition stays inside the budget).

## $50,000 expansion (proposed allocation, to be challenged)
Samples from two suppliers 9,000 · photography & content 6,000 · platform & AI/CAD pilot 7,000 · brand/packaging/kits 3,500 ·
legal/compliance/insurance 6,000 · staged marketing 10,500 · working-capital reserve 8,000.

## 12- and 36-month view
`project()` compounds monthly orders with adjustable growth, CAC, refund rate and fixed costs and plots cash. It is a
transparency tool, not a forecast: until Phase 4 produces real CAC, conversion and landed cost, any long-range curve is an illustration.

## Metrics the real system must report
GMV · recognised revenue · AOV · COGS · gross margin · contribution margin · CAC · quote conversion · design-to-order conversion ·
return/refund rate · royalties accrued/paid · processing cost · repeat rate · burn · working capital · supplier payment terms ·
processor settlement delay · chargebacks · deposit liabilities · break-even orders · sensitivity to AOV / cost / CAC.

## Cash-timing risks not yet modelled
Supplier prepayment before processor settlement · rolling reserves for a new jewelry merchant · remake costs · duty on imports and on returns.
