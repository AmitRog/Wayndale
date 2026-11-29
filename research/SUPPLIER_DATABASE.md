# Supplier Candidate Database — Wayndale

**NO supplier listed here is approved, contracted, contacted or vetted. Every row is a candidate only.**

Verification date for every item: **2026-11-29**.

## 0. How to read this file (evidence quality)

- **Direct page fetches failed for every supplier site** in this research session (network allowlist blocked buyerhelp.nivoda.com, api.stuller.com, gurudiam.com, dazzwholesale.com and others). Findings come from **web-search excerpts** of the cited URLs, not from reading full pages.
- Evidence labels: **P** = excerpt of the supplier's own page; **S** = secondary source only; **NF** = nothing found, item is "unverified (from brief)".
- No number is invented. Conflicting figures are shown side by side.
- **Eight of the eleven named manufacturers could not be found at all.** Their advertised terms in the brief (including Guru Diam's ~$30 CAD and DAZZ's $18,000 minimum) are unconfirmed.

## 1. Verified facts (primary-source excerpts)

### 1.1 Stone inventory platforms and data feeds

| Candidate | Type / location | What their own pages state | Account / eligibility | Ev. | Unknowns | Source |
|---|---|---|---|---|---|---|
| **Nivoda** | B2B diamond and gemstone marketplace; UK-founded, global | GraphQL API to "connect your website directly to our live inventory". Production diamonds endpoint and GraphiQL explorer under `integrations.nivoda.net`. Staging environment exists. Data is real-time per request. 50 diamonds per response. Placing **orders and holds (mutations) requires the "Pro API"** and a separate activation. Homepage: 2 million natural and lab-grown diamonds. Services: consolidated shipping, credit terms (Nivoda Capital), returns, QC. Shopify app "Nivoda Connect" marketed for dropship. 40+ gemstone varieties (2026 trade press). | Username and password of a Nivoda API account. Criteria to get one not found. | P | API fee, Lite vs Pro terms, minimum spend, whether a pre-revenue startup qualifies, display/caching rights, melee availability | [1][2][3][4][5][6] |
| **Stuller** | Wholesale manufacturer and distributor; Lafayette, Louisiana, USA | REST API: real-time availability, pricing, product details; configuration endpoints; "Virtual Product API" for semi-set jewelry; **Order API** to transmit orders and check status. Separate data feeds exist. Developer login is created under My Account. | Business account and/or resale certificate needed for finished jewelry, loose diamonds, gemstones and custom manufacturing (Stuller `llms.txt`). Student tier exists. Forum reports mention business licence and trade references (anecdotal). | P | API fees, whether an online-only brand qualifies, dropship to consumer, diamond endpoints | [7][8][9] |
| **RapNet / Rapaport** | Diamond trading network and price list; USA/Israel | Instant Inventory feed for a member's retail website. Price List formats and APIs need an active Rapaport subscription; primary account holder issues access keys. Legacy APIs page on raptech.rapaport.com. | Active membership **and proof of an e-commerce retail website**; publishing live needs an account manager, trial or paid subscription. | P | Fees; whether a platform (not a retailer) qualifies | [10][11][12] |
| RapNet restrictions | — | Instant Inventory is "**for display only**. Downloading or storing inventory data for other uses is not permitted". Data Licensing Agreement (March 2026 price list update): internal use only, "not for publication, redistribution, syndication, external display, or providing any third party access" except as expressly licensed. | — | P | Exact licensed exceptions (excerpt cut off) | [10][13] |
| **VDB (Virtual Diamond Boutique)** | Marketplace app and retailer tools; USA | "API and webhooks" for custom e-commerce sites to pull public and private inventory. Shopify apps. Natural and lab-grown. | Retailer subscription. | P | Pricing conflicts: $75/month retailer fee on one page; "Webhooks and Open API setup fee starts at $1,500" plus $50-$100/month per product on another; Shopify app "from $950". API docs not found. | [14][15][16] |
| **IDEX Online** | Diamond exchange and price data; Israel/global | "IDEX Onsite" API: full feed over HTTP with JSON parameters; lab-grown full file as hourly zipped CSV. Needs API key and active subscription; "low additional monthly fee" for members; sign-up via local sales branch. | IDEX membership. | P | Fee, redistribution terms, ordering flow | [17][18][19] |
| Brilliance / others | — | Not researched to a primary source. | — | NF | Everything | — |

### 1.2 Manufacturers, casting houses, CAD/CAM services

| Candidate | Type / location | What their own pages state | Single unit / MOQ | Lead time | Ev. | Unknowns | Source |
|---|---|---|---|---|---|---|---|
| **Stuller CAD/CAM Services** | CAD + manufacturing; Louisiana, USA | Three routes: sketch to 3D design; manufacture from the customer's CAD file; modify an existing Stuller style. Upload CAD, receive quote and render for approval within 24 hours. Customer keeps ownership of submitted designs. Custom wax casting as "Clip & Ship" (raw) or machine-tumbled. | Single custom pieces implied; not stated as a number | "Semi-polished piece in one week or less" | P | Price list; setting and full finishing; dropship; capacity ("reviewed based on current production capacity") | [20][21] |
| **Hoover & Strong** | Refiner, mill products, casting; Virginia, USA | Accepts STL and 3DM (STL preferred). CAD service **$75/hour, average 2 hours**; CAD estimate 1-3 days, CAD development about 5 days. 3D printing **from $31.50**. Rush fee $50. Will not cast copyrighted models that are not the customer's. Platinum/palladium prints require a mold. | **1-piece minimum on gold, platinum, palladium; 10-piece minimum on silver** | "Starting at 3 days" for clip & ship | P | Setting, finishing, dropship, account rules | [22] |
| **Kaprielian** | Print & cast, CAD; Chelsea, New York, USA | Print & Cast from production-ready STL or 3DM. 10k/14k/18k gold (rose, white, yellow), platinum, sterling silver. In-house mold cutting, wax, casting. | Not stated | **7-10 business days** standard; rush available | P | MOQ, price, setting, dropship | [23] |
| **City Casting Corp** | Casting house; NYC Diamond District, USA | CAD/CAM design and printing, mold and model making, laser engraving, finishing, plating, soldering, casting in gold, silver, platinum. | Not stated | Not stated | S (CFDA directory) | Everything commercial | [24] |
| **Ross Metals** | Manufacturer/wholesaler; NYC Diamond District, USA | "If you already have your CAD Design file, simply upload it for casting and finishing." | Not stated | Not stated | P | MOQ, price, lead time | [25] |
| **Overnight Mountings** | Mountings manufacturer; New York, USA | Custom crafting: printing, casting, finishing, shipping. 10k, 14k, 18k, platinum, palladium, silver. | Not stated | Not stated | P | Account rules, dropship, CAD upload terms | [26] |
| **Carrera Casting** | Contract caster; New York, USA | Describes itself as leader in custom casting; 40+ gold alloys. | Not stated | Not stated | S (forum listing) | Everything commercial | [27] |
| **XOMOX Jewelry Inc** | OEM/ODM; 240 W 40th St, New York, USA | Works with luxury brands; also takes private clients and new designers. | Not stated | Not stated | S (CFDA directory) | Everything commercial | [28] |
| **Diam Ventures (Brilliant Facets Custom)** | Manufacturer; Los Angeles, USA | Made-to-order, white-label, 10k/14k/18k, "low minimum order quantities". | "Low" (no number) | Not stated | S (Pietra directory) | Actual MOQ, price | [29] |
| **Cooksongold** | Bullion and casting; Birmingham, UK | **No minimum order quantity** for precious metal casting; STL or 3DM via online portal. | 1 | Not captured | P | US shipping, duty; useful mainly as a benchmark | [30] |
| **CB Fine Jewelry** | Manufacturer; Lad Krabang, Bangkok, Thailand | 200+ workers; B2B only; "a small sample order" can be placed. | Sample order allowed | Not stated | S (pr.com profile) | MOQ after sample, price | [31] |
| **Essentials Jewelry** | Custom manufacturer; Bangkok, Thailand | Since 1999; 260+ designers and brands in 30 countries. | Not stated | Not stated | P (marketing) | MOQ, fine-gold capability | [32] |
| **Flawless Manufacturing** | Private-label; Colorado, USA and Jaipur, India | "Boutique private-label jewelry manufacturer" for designers, wholesalers, retailers. | Not stated | Not stated | P (marketing) | MOQ, lead time | [33] |
| **Variation.in** | Custom lab-grown jewelry; Surat, India | BIS-hallmarked 18k; CAD usually 24-48 hours; turnaround 10-16 days. Appears consumer-facing. | 1 (retail custom) | 10-16 days | P | B2B terms | [34] |
| **Custom Diam Jewel** | Manufacturer; Surat, India | 25+ year brand; custom work with CAD render step; private-label page. | Not stated | Not stated | P/S | MOQ, fine-gold QC | [35] |
| **Redora Jewels** | Factory-direct; Shenzhen, China | Solid 14k/18k/22k gold with lab-grown diamonds. | Not stated | Not stated | S | Everything commercial | [36] |
| **Bamina Co.** | Private-label; Turkey | Recycled gold and silver; no own brand. | Not stated | Not stated | S (Wonnda directory) | Everything commercial | [37] |
| **Leopard Jewelry** | OEM/private label; Switzerland | 18k solid gold; CAD, casting, setting, QC. | Not stated | Not stated | P (marketing) | MOQ, price | [38] |
| Italy (Vicenza/Arezzo/Valenza), Israel manufacturers | — | No candidate identified in this session. | — | — | NF | Everything | — |

### 1.3 Candidates named in the brief that could not be verified

| Candidate | Brief said | Result | Status |
|---|---|---|---|
| **Guru Diam** (gurudiam.com) | CAD from ~$30, ~24h CAD, 4-6 working days production | Site not fetchable; two searches returned no page for this company | unverified (from brief) |
| **DAZZ Diamonds** (dazzwholesale.com/en) | $18,000 wholesale minimum | Site not fetchable; two searches returned no page; $18,000 figure not confirmed or refuted | unverified (from brief) |
| **Grandior Studio** (grandiorstudio.com) | — | Site not fetchable; nothing found in two searches | unverified (from brief) |
| **Paramonov Jewelry** | — | Nothing found in two searches | unverified (from brief) |
| **Shenkrait & Co.** | — | Nothing found in two searches | unverified (from brief) |
| **SGARIT** | — | Nothing found | unverified (from brief) |
| **Modern Gold Designs** | — | Nothing found | unverified (from brief) |
| **OSKA Fine Jewelry** | — | Nothing found | unverified (from brief) |

A missing search result does not prove these firms do not exist. It means their terms must be collected directly (see section 8) before any use.

## 2. Vendor claims (unvalidated)

- Nivoda: "trusted US, EU, UK+ suppliers"; stone counts vary by source (2 million on homepage; 2.5 million and 4,200 suppliers in a third-party review). [5][6]
- Stuller: quote and render within 24 hours; finished semi-polished piece in a week or less. [20]
- Hoover & Strong: turnaround "starting at 3 days". [22]
- Kaprielian: 7-10 business days. [23]
- All "low MOQ", "award-winning", worker-count and years-in-business statements in section 1.2.
- IDEX: "low additional monthly fee". [17]

## 3. Assumptions

- A1. Wayndale will be a registered US business with a resale certificate before applying to any trade supplier. Stuller and RapNet excerpts both point to this.
- A2. First products are 14k/18k gold with lab-grown or natural diamonds, one piece per order, shipped to US consumers.
- A3. At one-piece volume, labour and remake risk dominate cost, so communication, QC and return handling matter more than unit price.
- A4. Stone feeds forbid caching and redistribution unless the contract says otherwise (RapNet's terms say so explicitly; Nivoda's and VDB's terms were not read).

## 4. Proposed decisions (integration recommendations)

Rank by total landed cost and quality risk, not by lowest quote.

**Stone feed**
1. **Approach Nivoda first.** It is the only candidate whose own help centre documents a GraphQL API with live inventory, a staging environment, and order/hold mutations. That matches an asset-light model: search, hold, order, no inventory. [1][2][3]
2. **Stuller API second**, mainly for mountings, findings, melee and semi-set "virtual products", plus an Order API. One account could cover stones, findings and manufacturing. [7]
3. **Do not build on RapNet.** Its terms are display-only and bar storing or redistributing data, and it requires proof of an existing retail site. Rapaport price data is internal-use only. [10][13]
4. Keep VDB and IDEX as fallbacks; VDB's published pricing is contradictory and its API docs were not found. [14][15][17]

**Manufacturers: first three to approach**
1. **Stuller CAD/CAM Services (USA).** Accepts customer CAD, quotes within 24 hours (claim), customer keeps design ownership, domestic so no import duty or customs delay. [20]
2. **Hoover & Strong (USA).** Only candidate with published numbers: 1-piece minimum on gold, $75/hour CAD, printing from $31.50. Good as a price and lead-time benchmark and as a casting-only fallback. Setting and finishing must be confirmed. [22]
3. **One NYC print-and-cast house (Kaprielian first).** Published file formats and 7-10 business day lead time; NYC district gives access to setters and polishers. [23]

Then, as a second wave after domestic baselines exist: one India candidate and one Thailand candidate for cost comparison, using the same Blueprint and the same RFQ. Do not start offshore: duty is unsettled (section 5), de minimis is suspended, and remakes cost a round trip.

**Not recommended until verified:** all eight firms in section 1.3.

## 5. Tariff and duty considerations (importing finished jewelry into the US)

**Uncertainty is high.** Sources conflict, most are law-firm or trade-press summaries, and the primary Federal Register and CBP texts were not read. Get a customs broker ruling before any offshore order.

Sequence of events as reported:
- 2026-02-20: Supreme Court ruled IEEPA does not authorise tariffs (*Learning Resources v. Trump*). [39]
- 2026-02-24: a flat 10% Section 122 tariff took effect; capped at 150 days; **expired 2026-07-24**. [40][41]
- 2026-07-24: USTR imposed **Section 301 "forced labor" tariffs of 10% or 12.5%** on 60 trading partners (about 99% of imports). 12.5% applies to investigated economies not in the rate tables. Goods under Section 232 are excluded. Legal challenge reported. [41][42][43]
- De minimis ($800) is suspended for all countries: EO 14324 (2025-07-30), continued by EO 14388 (February 2026); CBP rules of 2026-06-24 made it indefinite for non-postal shipments and, from 2026-07-24, postal. Statute eliminates it entirely from 2027-07-01. **Every single-ring import is a dutiable entry.** [44][45]

| Origin | Base (MFN) duty, gold jewelry HTS 7113.19.50 | Additional duty as reported | Confidence | Source |
|---|---|---|---|---|
| All | 5.5% (silver 7113.11.50: 5%) | — | Medium; third-party HTS mirrors, not usitc.gov | [46][47] |
| India | 5.5% | 10% Section 301 (GJEPC, IDEX). Conflict: February 2026 US-India framework spoke of 18% on finished jewelry, down from 50%. | Low-medium | [48][49][50] |
| Thailand | 5.5% | 12.5% (single calculator site) | Low | [47] |
| China | 5.5% | 12.5% forced-labor tier in one worked example, on top of older Section 301 duties. One site says about 35%, another 10%. US-China one-year arrangement reported to expire 2026-11-10; outcome not found. | Very low | [42][51] |
| Italy / EU | 5.5% | Wiley: combined 10% net of MFN where MFN is under 10%. A calculator site says 15% all-inclusive ceiling from 2026-07-01. Conflict. | Low | [43][51] |
| Turkey | 5.5% | Not found | None | — |
| Israel | 5.5% unless FTA applies | Not found. US-Israel FTA duty-free treatment for gold jewelry not confirmed; a CBP ruling request on this exists, outcome not seen. | None | [46] |
| Switzerland | 5.5% | Combined 12.5% net of MFN (Wiley) | Low | [43] |
| USA (domestic) | none | none | High | — |

Other points:
- National Jeweler (2026-07-24) reports exemptions for precious metals and for diamonds imported from the EU. Whether any exemption reaches finished jewelry was not established. [52]
- Loose stones and finished jewelry are classified and treated differently; lab-grown diamonds are reported as still dutiable. [49]
- Country of origin for jewelry follows substantial transformation; an Indian-cut stone set in the US is a different case from a finished Indian ring. Needs broker advice.

## 6. Open questions

1. Will Nivoda grant API access to a pre-revenue platform, and at what fee? What do its terms say on caching, display of supplier prices and certificates?
2. Does Stuller accept an online-only, no-storefront business, and can it ship finished pieces to our customer under our brand?
3. Who is liable for a lost or damaged customer-owned stone at each manufacturer?
4. Current Section 301 rate for India, Thailand, Turkey, Israel and Italy on HTS 7113, from the Federal Register annex.
5. Do the eight unverified firms exist as described, and who supplied their details?

## 7. Required validations

1. Fetch and file each supplier's terms page once network access allows; re-date every row.
2. Open a Nivoda staging account and run a real GraphQL query; record fields, rate limits and the 50-per-response paging.
3. Create a Stuller developer login and call the product, virtual-product and order endpoints in test mode.
4. Send the same Blueprint + CAD file to three manufacturers as an RFQ; compare price, lead time, questions asked and defects found.
5. Order one physical sample from the two best responders; inspect against the Blueprint (weight, dimensions, setting security, hallmark).
6. Get a customs broker's written classification and duty estimate for one offshore sample before ordering it.
7. Check each candidate's business registration and trade references (JBT, Jewelers of America, RJC membership where relevant).

## 8. RFQ questions primary sources could not answer

Ask every manufacturer:
1. Do you accept one-piece orders from a 3DM/STL file? Minimum order value per order and per month?
2. Price structure: CAD review, printing, casting (per gram and labour), setting per stone, finishing, rhodium, engraving, hallmarking.
3. Lead time for each stage, and for a remake.
4. Do you set customer-supplied stones? Do you accept stones drop-shipped from Nivoda or Stuller? Liability and insurance while in your custody?
5. Will you ship direct to our customer in our packaging (white-label)? Which carriers and insurance?
6. What file checks do you run, and will you return a written defect report when a file is rejected?
7. Metal alloys and karats offered; recycled or certified gold; nickel-free white gold?
8. QC standard, tolerances on ring size and weight, and return or rework policy.
9. Who owns the CAD, molds and photos? Will you sign an NDA and a no-resale clause on our designs?
10. Payment terms for a new account; documents needed to open one.
11. Offshore only: Incoterms, declared origin, HTS code used, who is importer of record, typical customs clearance time.
12. Guru Diam specifically: confirm CAD price, CAD turnaround and production days in writing. DAZZ specifically: confirm whether any minimum applies and whether it is per order or per year.

Ask every stone feed:
13. API fee, minimum volume, and eligibility for a platform without inventory.
14. May we cache results, show supplier prices with our markup, and display certificates and media to consumers?
15. Hold duration, order cancellation and return rules; who ships to the manufacturer and at whose risk?
16. Coverage of melee, coloured stones and matched pairs.

## 9. Sources (all accessed via search excerpt, 2026-11-29)

1. https://buyerhelp.nivoda.com/hc/en-gb/articles/32571716854417-What-is-the-GraphQL-API
2. https://buyerhelp.nivoda.com/hc/en-gb/articles/32580186269073-How-do-I-access-the-production-environment-for-API
3. https://buyerhelp.nivoda.com/hc/en-gb/articles/47645423678993-API-Installation-Guide
4. https://buyerhelp.nivoda.com/hc/en-gb/sections/34948286124561-API
5. https://nivoda.com/ (get.nivoda.com from the brief was not reached)
6. https://apps.shopify.com/nivoda
7. https://www.stuller.com/services/e-commerce-business/api-documentation (api.stuller.com/Help not reachable)
8. https://www.stuller.com/llms.txt
9. https://orchid.ganoksin.com/t/cant-get-a-stuller-account/28853 (anecdotal)
10. https://help.rapnet.com/en/articles/2982462-what-is-rapnet-instant-inventory
11. https://help.rapnet.com/en/articles/2982686-rapaport-price-list-format-apis
12. https://raptech.rapaport.com/?p=98
13. https://rapaport.com/wp-content/uploads/2026/09/RAPAPORT-DATA-LICENSING-AGREEMENT-Price-List-Update-March-2026-1.pdf
14. https://vdbapp.com/pricing/integrations/
15. https://vdbapp.com/b2b-wholesale/
16. https://apps.shopify.com/vdb-diamond-search-app
17. https://www.idexonline.com/OnsiteLP
18. https://api.idexonline.com/Onsite/FullFeed
19. https://api.idexonline.com/Onsite/LabGrownFullFile
20. https://stuller.com/benchjeweler/resources/bencharticles/view/design-create-sell-cad-cam-services
21. https://stuller.com/pages/51764
22. https://www.hooverandstrong.com/ (casting services page; exact path not captured)
23. https://www.kaprielian.com/print-and-cast
24. https://cfda.com/production-directory/city-casting-corp/
25. https://rossmetals.com/collections/wholesale-custom-jewelry
26. https://www.overnightmountings.com/customcrafting
27. https://orchid.ganoksin.com/t/carrera-casting-contract-jewelry-caster/55550
28. https://cfda.com/resources/supply-chain-manufacturing/production-directory/xomox-jewelry-inc/
29. https://www.pietrastudio.com/sourcing/suppliers/diam-ventures-dba-brilliant-facets-custom
30. https://www.cooksongold.com/precious-metal-casting/frequently-asked-questions
31. https://www.pr.com/company-profile/overview/4154
32. https://www.essentialsjewelry.com/pages/custom-thailand
33. https://manufacturing.flawlessretail.com/what-we-do
34. https://variation.in/collections/custom-lab-grown-diamond-jewelry
35. https://www.customdiamjewel.com/pages/private-label-hip-hop-jewelry-manufacturing
36. Redora Jewels: surfaced in search summary only; no URL captured
37. https://wonnda.com/suppliers/bamina-co/
38. https://leopard-jewelry.com/en/jewelry-manufacturer-private-label-oem-18k-gold-swiss-made/
39. https://en.wikipedia.org/wiki/Learning_Resources,_Inc._v._Trump (secondary)
40. https://www.z2data.com/insights/how-the-termination-of-section-122-tariffs-impacts-your-supply-chain/
41. https://taxnews.ey.com/news/2026-1603-ustr-takes-final-action-imposing-tariffs-on-60-trading-partners-as-section-122-tariffs-expire
42. https://www.gtlaw.com/en/insights/2026/7/ustr-imposes-new-section-301-forced-labor-tariffs-on-imports-from-60-economies
43. https://www.wiley.law/alert-New-Forced-Labor-Tariffs-Imposed-on-60-US-Trading-Partners
44. https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other
45. https://www.federalregister.gov/documents/2026/06/24/2026-12669/indefinite-suspension-of-the-de-minimis-exemption-for-mail-shipments-and-new-postal-informal-entry
46. https://hts.usitc.gov/search?query=7113 (rate read from third-party mirrors: https://tariffsapi.com/hts/7113.19.50.91)
47. https://ustariffrates.com/chapter/jewelry and https://shopwithin.co/duty-calculator/us/jewelry (calculators)
48. https://gjepc.org/solitaire/?p=37374
49. https://www.jckonline.com/editorial-article/us-india-deal-jewelry-gems/
50. https://idexonline.com/FullArticle?Id=51302
51. https://www.tariffstool.com/tariffs-on-precious-metals-jewelry-from-china and https://www.tariffstool.com/tariffs-on-precious-metals-jewelry-from-italy (calculators)
52. https://nationaljeweler.com/articles/15165-new-trump-tariffs-what-they-mean-for-jewelry
