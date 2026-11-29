# Product requirements (condensed from the master brief)

The master brief is the source of truth; this file records how it maps to what exists. Status column: ✅ built in prototype · ◐ partial/simulated · ○ not built.

| Area | Requirement | Status | Where |
|---|---|---|---|
| IA | Home, Create, Shop, Designers, Become a Designer, How It Works, Standards, Concierge, About, Account, private Investor view | ✅ | `app/src/app/*` |
| Access | Guests browse; meaningful actions need email+phone-verified account; intent preserved through registration; marketing consent optional | ✅ (auth simulated) | `useGate`, `/sign-in` |
| Roles | customer, creator, supplier, reviewer, ops, finance, admin, investor; creator without a second identity | ◐ | `session.ts`, `proxy.ts` |
| Studio 1 | Natural-language brief, occasion, budget, reference image, protected-design safeguard | ◐ (image not analysed) | `/create` |
| Studio 2 | Several distinct concepts with narrative, materials, price, complexity, feasibility, ID; curated sets not passed off as AI | ✅ | `/create` step 2 |
| Studio 3 | Conversational + structured refinement; compare/undo/restore versions | ✅ (rule-based language) | step 3 |
| Studio 4 | Metals (14K/18K Y/W/R, platinum, silver), natural/lab diamonds, sapphire, ruby, emerald; shape, carat, setting | ◐ (round/oval/emerald cuts) | Materials tab |
| Studio 5 | Front/side/top/perspective/macro, interactive 3D; renders distinguished from CAD | ✅ | engine |
| Studio 6 | Budget optimisation that never compromises structure or honesty | ✅ | Budget tab |
| Studio 7 | Digital Jewelry Blueprint, versioned, exportable, estimates flagged | ✅ (no CAD files) | step 4 |
| Shop | Categories, filters, product pages, configurable variants, indicative pricing | ✅ | `/shop` |
| Marketplace | Creator onboarding, gallery profiles, submission → review → publish, dashboard, royalty statements | ✅ / ◐ | `/designers`, `/creator`, `/ops/review` |
| Supplier OS | Price books with history, stone inventory with freshness, capabilities, RFQ, quotation, CSV import | ✅ (sample data) | `/supplier`, `/ops/rfq` |
| Pricing | Three levels (catalog / estimate / confirmed quote), formula with revenue-based rates, overrides with thresholds | ✅ | `lib/pricing.ts`, `/ops/quotes` |
| Fit Kit | Offer kit or accept known size; block production until confirmed | ✅ (kit itself not designed) | order page |
| Journey | Separate state machines; customer always sees happened / next / needed | ✅ | `lib/machines.ts` |
| Trust | Five verification layers; distinct assurance terms; no generic "certified" | ✅ (content + passport record types) | `/standards` |
| Passport | Serial vs design ID, QR, no PII/prices, sample labelled | ✅ (sample) | `/passport/[serial]` |
| Concierge | Answers from records, escalates, sophisticated tone | ◐ (rule-based) | `/concierge` |
| Admin | Customers, creators, suppliers, RFQs, review, quotes, orders, QC, finance | ◐ (core modules) | `/ops` |
| Investor | Business, architecture, pricing, creator economics, scenarios, roadmap, ask, risks | ✅ | `/investor` |
| Not in scope yet | Real AI/CAD/payments/shipping, returns & warranty flows, try-on, analytics | ○ | `ROADMAP.md` |
