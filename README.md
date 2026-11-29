# Wayndale (working name)

An AI-assisted **fine jewelry house**: anyone can describe a piece, refine it in a design studio,
have it professionally reviewed, priced against real supplier costs and made to order — and
independent creators can publish designs and earn royalties. The website is only the visible layer;
the company is the infrastructure connecting creativity, verified manufacturing, materials and service.

> **Status: investor prototype (Phases 0–2).** Everything shown is sample data. No piece has been
> manufactured, no supplier is contracted, no payment/SMS/email is ever sent. See
> [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for exactly what is real, simulated or missing.

## Repository map

| Path | What it holds |
|---|---|
| `app/` | The running prototype (Next.js 16, TypeScript, three.js). |
| `PROJECT_VISION.md` | One-page project understanding: vision, segments, model, risks. |
| `DECISIONS.md` · `ROADMAP.md` · `IMPLEMENTATION_STATUS.md` · `DEMO_SCRIPT.md` | Decisions (firm vs provisional), next milestones, honesty table, the 15-minute investor walkthrough. |
| `brand/` | Art-direction exploration and the default design system. |
| `product/` | Requirements, architecture, database schema (`schema.sql`), security. |
| `research/` | Competitors, market, CAD technology, suppliers, compliance, shipping, IP. |
| `business/` | Business model, financial model, investor brief. |
| `operations/` | Supplier onboarding, RFQ workflow, QC, customer service, creator operations. |
| `suppliers/` | RFQ package and price-book / inventory / capability templates. |
| `investor/` | Pointer to the private in-app investor view. |
| `assets/` | Screenshots and asset provenance. |

## Run it locally

```bash
cd app
npm install --legacy-peer-deps
npm run dev            # http://localhost:3000
```

Other commands (from `app/`):

```bash
npm test               # 20 unit tests: pricing, finance model, royalty ledger, state machines, blueprint
npm run typecheck
npm run lint
npm run build && npm start
NODE_PATH=$(npm root -g) npm run e2e      # 87 browser checks + screenshots into /assets/screenshots (needs Playwright + Chromium)
NODE_PATH=$(npm root -g) npm run stills   # re-render the 60 product stills from the parametric engine
```

## Demo access

Open `/sign-in` and choose a persona, or register as a customer (demo verification accepts any six digits).

| Persona | Lands on | Notes |
|---|---|---|
| Customer | `/create` | Full journey: brief → concepts → refine → blueprint → quote → measurement → production → passport |
| Creator | `/creator` | Profile, submit for review, royalty statement |
| Supplier | `/supplier` | RFQ, price book (CSV import), stone inventory |
| Operations | `/ops` | Supplier comparison, design review, quote approval with cost breakdown, order state machines |
| Strategic partner | `/investor` | Access phrase: **`meridian`** (a demo convenience, not a security control) |

"Reset demo data" in the footer clears the browser-stored demo database. Follow [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the walkthrough.

## Deployment (not done — requires your authorisation)

The app is a standard Next.js project and deploys to Vercel or any Node host (`npm run build && npm start`).
Before any public deployment: put the private routes behind real authentication (see `product/SECURITY.md`),
keep `/investor` non-indexed (already sent as `X-Robots-Tag: noindex`), and replace the working name.
`app/.env.example` lists the variables the production foundations will need; the prototype itself needs none.

## Important caveats

- **Research was done with web search only.** This environment's network policy blocked direct page fetches,
  so every research finding rests on search-engine excerpts and is tagged as such. Re-verify before quoting
  any figure to an investor (each document lists the URLs to open).
- **The earlier RFQ document and pricing workbook were not in this repository** (nor found in Drive).
  `suppliers/` contains a fresh package built from the brief; merge your originals over it when available.
- Imagery is rendered by our own parametric engine (`assets/PROVENANCE.md`). Concept renders, not photographs.
