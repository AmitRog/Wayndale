# CAD Technology Research — Wayndale

Verification date for every item: **2026-11-29**. Status: research only, nothing purchased, nothing tested hands-on.

## 0. How to read this file (evidence quality)

- **Direct page fetches failed for every vendor site** in this research session (network allowlist blocked rhino3d.com, developer.rhino3d.com, rhinoartisan.com, formanova.ai, gemvision.com and others). Everything below comes from **web-search excerpts** of the cited URLs, not from reading the full pages.
- Evidence labels used in tables:
  - **P** = excerpt of a primary source (vendor or project's own page/docs/forum).
  - **S** = secondary source only (reseller, directory, review, comparison site).
  - **NF** = not found; item is "unverified (from brief)".
- No number in this file is invented. Where sources conflict, both figures are shown.
- "Verified facts" below means "stated on a primary source excerpt". It does not mean we tested it.

## 1. Verified facts (primary-source excerpts)

### 1.1 Rhino, Grasshopper, Rhino.Compute

| Item | Finding | Ev. | Source |
|---|---|---|---|
| Rhino 8 price | US$995 single commercial licence (perpetual, one-time), US$595 upgrade, US$195 education. A page named `sales-prototype` shows "Upgrade to Rhino 9" at $395; treat as unreliable. Regional prices differ. | P/S | [1][2] |
| Rhino for jewelry | McNeel's jewelry page names CrossGems, Stuller's MatrixGold and CounterSketch as jewelry plug-ins; Grasshopper is included in Rhino. | P | [3] |
| Compute is open source | compute.rhino3d is a REST API over RhinoCommon and Grasshopper; mirror lists MIT licence. The geometry still needs a licensed Rhino underneath. | P | [4][5] |
| Core-hour billing | **$0.10 per core per hour that Rhino is running**, pro-rated per minute, charged monthly. | P | [6] |
| Billing scope | Core-hour billing is only available on Windows Server; desktop Windows needs a normal Rhino licence and is "for testing and development". Single-computer licences are not supported on Windows Server. | P | [6][7] |
| Billing team | Core-hour billing cannot be enabled on a team that holds licences; it is a separate team. | P | [6] |
| Local vs remote | McNeel staff (forum, second-hand): Compute on the same machine as Rhino (Hops) can use a regular licence; calls from another computer require core-hour billing. | P (forum) | [8] |
| **Linux** | Rhino.Compute on Linux exists as **BETA** (Ubuntu Server 24.04, Amazon Linux 2023, Docker). Needs a core-hour billing token. McNeel: "We do not recommend using this for production work." Third-party plug-in loading on Linux is incomplete. | P | [9][10] |
| AWS Marketplace | "Rhino.Compute 2026" AWS Marketplace listing is in limited preview. | P | [11] |
| AppServer | `compute.rhino3d.appserver` is a node.js bridge that hosts Grasshopper definitions and forwards them to a private Compute server. | P | [12] |

Calculated, not quoted: a 4-core server running Rhino 24/7 for 30 days = 2,880 core-hours = **$288/month in Rhino fees**, before VM and Windows Server costs. Billing is per hour Rhino runs, so scale-to-zero matters.

### 1.2 Open-source back-ends

| Tool | Finding | Ev. | Source |
|---|---|---|---|
| rhino3dm | openNURBS-based libraries for .NET, Python, JavaScript; read/write 3DM (versions 2-8) without Rhino. npm lists MIT. | P | [13][14] |
| openNURBS limits | McNeel: the toolkit "appears to be a full-featured geometry library, it is not"; it omits closest-point and intersection calculations. So rhino3dm is a file I/O layer, not a modeller. | P | [15] |
| CadQuery | Apache 2.0. Scripts export STL and STEP. OCP kernel bindings ship as binary wheels for Linux, macOS, Windows. | P | [16] |
| build123d | Apache 2.0. Derived from CadQuery, built on Open Cascade. `pip install build123d`; `export_step(...)`. | P | [17] |
| OpenCascade licence | Not confirmed in this session. Commonly described as LGPL 2.1 with exception. | NF | — |
| Blender geometry nodes | Not researched to a primary source in this session (GPL licence, headless `bpy`). | NF | — |

### 1.3 General text/image-to-3D services

| Service | Finding | Ev. | Source |
|---|---|---|---|
| Meshy API | Prepaid credits. Text-to-3D preview: 20 credits (Meshy-6 / low-poly), 5 credits (other models). Pro plan $20/month, 1,000 credits. | P | [18] |
| Meshy licence | Free plan output is CC BY 4.0 (attribution). Paid plans: private, user owns assets, commercial use. Rights follow the plan active at generation time. | P | [19] |
| Tripo API | 1 credit = $0.01. Text-to-3D 10 credits (20 textured); image-to-3D 20 (30 textured). | S | [20] |
| Rodin (Hyper3D) | API on Business plan, $120/month; Creator $30/month. Hyper3D's own jewelry page says output is not guaranteed watertight and stone seats, azures, ring sizing "still get their last pass in jewelry CAD". | S/P | [20][21] |
| Zoo Text-to-CAD | Returns GLTF **and STEP** by default; B-rep, pay-as-you-go API. General mechanical CAD, not jewelry-specific. | P | [22] |

### 1.4 Casting constraints (third-party engineering sources)

- Formlabs white paper (2017): 0.3 mm resin walls came out concave; 0.5 mm filled reliably with distortion; 0.75 mm worked well. [23]
- Materialise: at least 1 mm for a gold ring band. [24]
- Cooksongold and Hoover & Strong accept STL and 3DM for print-and-cast. [25][26]

## 2. Vendor claims (unvalidated)

| Product | Claim | Ev. | Source |
|---|---|---|---|
| **MatrixGold** (Gemvision/Stuller) | First-time purchase $5,995; $2,995 transition price for Matrix/RhinoGold users. Includes full licence, Rhino 8, six months of membership. Windows 10/11 64-bit. MatrixGold 4.0 released May 2026, works with Rhino 8. Listed as **one-time payment**, not subscription. No API or server automation found. | P/S | [27][28][29] |
| **CrossGems** | Parametric jewelry plug-in for Rhino 7/8 and Grasshopper, 100+ tools. Edu €623.75, Lite €1,247.50, Pro €2,495. Reseller lists Pro at $4,087.51. Licence term (perpetual or not) not found. | P/S | [30][31] |
| **RhinoArtisan** | Generative AI Studio: **bring your own fal.ai API key**, pay-per-use billed by fal.ai, no RhinoArtisan markup. Text-to-3D returns a **textured 3D mesh**; docs label it beta. Assistant runs on OpenRouter, no markup. 15-day Windows trial. Has a Nivoda integration in its Connect dashboard. Price: €2,400 competitive-update offer valid until 2026-05-31 (expired). An "AI OFFLINE Platform" page exists; contents not read. | P/S | [32][33][34][35] |
| **FormaNova** | Browser service. Text or reference image to "editable 3D CAD". Exports native .3dm NURBS (Rhino/MatrixGold) and GLB. "Parametric NURBS geometry with component-separated bodies" (band, head, prongs, gallery). Credit packs from $2.00; no free plan; purchases final, no refunds for dissatisfaction. STL export, API, processing time: not found. | **S only** | [36] |
| **Ruby Kinglet** | Browser "AI workbench"; "Rhino-backed parametric engine"; 12+ STL and 3DM workflows; 14-day trial, no free plan; usage caps per plan. Directory flags photo-to-STL reliability as a limitation. | **S only** | [37] |
| Meshy, Tripo, Neural4D | Marketing says jewelry meshes are "watertight" and printable. | P (marketing) | [38][39] |
| Tripo | "Sub-30-second generation". | S | [20] |
| **FacetAI** | No product found under this name. | NF | — |
| **Jeweler Studio** | No product found under this name. Closest matches: Diatech Studio, Jewel AI, JewelryAI. | NF | — |

## 3. Per-option evaluation

Legend: Y = sourced yes, N = sourced no, ? = unknown.

| Option | API / server automation | OS / cloud | Outputs | Parametric edit | Casting-ready | Cost (sourced) | Redistribution / data ownership |
|---|---|---|---|---|---|---|---|
| Rhino + Grasshopper + Compute | Y (REST, `/grasshopper`, Hops) | Windows Server for production; Linux beta | 3DM, STL, STEP via Rhino | Y (our own definitions) | Depends on our definitions | $995 seat + $0.10/core-hour | We own definitions and output; cannot redistribute Rhino |
| CadQuery / build123d | Y (Python library) | Linux, macOS, Windows | STEP, STL | Y (code) | Depends on our code; no gem/prong libraries | Free | Apache 2.0; kernel licence to confirm |
| rhino3dm | Y (library) | Any | 3DM read/write | N (no modelling ops) | n/a | Free | MIT (npm listing) |
| MatrixGold | ? (none found) | Windows desktop | Via Rhino | Y (desktop, human) | Designed for it (claim) | $5,995 | Licence terms not read |
| CrossGems | ? (Grasshopper components exist) | Windows, Rhino 7/8 | Via Rhino | Y | Designed for it (claim) | €2,495 Pro | Licence terms not read; Compute compatibility unknown |
| RhinoArtisan | ? | Windows, Rhino | Via Rhino; AI output is mesh | Y for CAD tools; N for AI mesh | AI mesh: no | Licence price unconfirmed + fal.ai usage | ? |
| FormaNova | ? | Browser | 3DM, GLB (claim) | Claimed | Unknown | From $2 credit packs (S) | Terms not read |
| Ruby Kinglet | ? | Browser | STL, 3DM (claim) | Claimed | Unknown | Unknown | Terms not read |
| Meshy / Tripo / Rodin | Y | Cloud | GLB, STL, OBJ (mesh) | N | No, without repair | $20-$120/month tiers | Paid Meshy: user owns |
| Zoo Text-to-CAD | Y | Cloud | STEP, GLTF | Y (B-rep) | Not jewelry-aware | Pay-as-you-go | Terms not read |

Processing time: no primary source gave a measured time for any product. Human review: every source that addresses it, including AI vendors, says a jewelry CAD pass is still needed before casting. [21][38]

### Why mesh output is not directly usable for casting

- Meshes carry no dimensions, no feature history and no stone seats. A ring cannot be resized or a prong thickened by parameter.
- AI models learn the outside appearance; vendor sources themselves describe zero-thickness walls and inner/outer surfaces occupying the same space. [38][40]
- Casting needs watertight, non-self-intersecting geometry with minimum wall thickness, plus seats, azures, sprues and shrinkage allowance. One vendor guide states AI output provides no parametric history, "certified stone-setting seats" or "foundry-approved shrinkage allowance". [38]
- Mesh is usable for: concept visualisation, customer preview, and as a reference under a professional rebuild.

## 4. Assumptions

- A1. The Blueprint (structured spec) is the product's source of truth; geometry is a derived artefact that can be regenerated by any back-end.
- A2. Early volume is low (tens of designs per month), so per-design professional CAD review is affordable and required.
- A3. Jewelry plug-ins (MatrixGold, CrossGems, RhinoArtisan) are licensed per human seat and their EULAs do not permit running them as a public cloud service. **Not verified; no EULA was read.**
- A4. Rhino offers a time-limited free evaluation. **Not verified in this session.**
- A5. A solitaire ring and a simple pendant can be expressed as a few dozen parameters.

## 5. Open questions

1. Is Linux Compute billed at the same $0.10/core-hour, and when does it leave beta? [6][9]
2. Do CrossGems or other jewelry Grasshopper components load under Rhino.Compute, on Windows and on Linux, and does their licence allow it?
3. Does FormaNova have an API, and is its 3DM genuinely editable NURBS with separate bodies? Only a directory listing supports this. [36]
4. Do FormaNova and Ruby Kinglet terms let us resell or pass output to customers and manufacturers? Who owns uploaded prompts and images?
5. Is Rhino 9 released? Sources conflict (prototype sales page vs a guide saying public beta in September 2026). [1][2]
6. What do FacetAI and Jeweler Studio refer to? Need URLs from whoever wrote the brief.
7. OpenCascade and Blender licence implications for a hosted service.

## 6. Proposed decisions

Recommended phased architecture. Each layer sits behind an adapter interface so the vendor can be swapped.

| # | Layer | Phase 1 (now, <$20k) | Later |
|---|---|---|---|
| 1 | Creative AI | LLM + image model for concepts. Images are illustrations, labelled "concept, not final". | Optional mesh preview (Meshy/Tripo) for 3D spin |
| 2 | Structured spec | Blueprint as versioned JSON with schema: type, ring size, metal, karat, stone list (shape, mm, count, setting), dimensions, tolerances, BOM. Stored in git or a versioned table. | Constraint rules per product family |
| 3 | Geometry / CAD | **Human CAD professional** builds from the Blueprint in their own licensed tool; delivers 3DM + STL. In parallel, prototype parametric templates for 2-3 families. | Template library served by Rhino.Compute or build123d; AI-CAD vendor adapters if tests pass |
| 4 | Engineering validation | Automated checks on the delivered file: watertight, wall thickness, volume to metal weight, stone-seat vs stone dimensions, ring size. | Rule set tuned with manufacturer feedback |
| 5 | Sourcing | Stone feed adapter and manufacturer RFQ (see SUPPLIER_DATABASE.md). | Live holds/orders via API |
| 6 | Pricing | Metal weight x spot + stone cost + labour quote + duty + margin. Quote is "estimate" until manufacturer confirms. | Price books per supplier |
| 7 | Professional approval | Named professional signs off CAD and manufacturer signs off castability before the customer pays the balance. | Audit trail on the Blueprint version |

Decisions:
- D1. Do not build a CAD engine. Do not put any AI-generated mesh into production.
- D2. Treat the two most likely automated back-ends as **Grasshopper via Rhino.Compute** (jewelry ecosystem, 3DM native, Windows cost) and **build123d/CadQuery** (free, Linux, STEP/STL, no jewelry libraries). Decide after the experiment below.
- D3. Do not buy MatrixGold ($5,995) or CrossGems; contract CAD professionals who already own seats.
- D4. Keep AI-CAD vendors (FormaNova, Ruby Kinglet, RhinoArtisan AI) as candidates behind the adapter until tested and their terms are read.

## 7. Recommended first experiment (under $500)

Goal: prove one Blueprint can become a castable file by two routes, and measure the gap.

| Step | What | Sourced cost |
|---|---|---|
| 1 | Write the Blueprint JSON for one solitaire ring (one centre stone, four prongs, plain shank). | $0 |
| 2 | Route A: build123d script on Linux generates STEP + STL from the JSON. | $0 [17] |
| 3 | Route B: buy the smallest FormaNova credit pack and generate the same ring as 3DM; inspect with rhino3dm. | From $2.00 (S) [36] |
| 4 | Route C (control): one month of Meshy Pro, generate a mesh of the same ring. | $20 [18] |
| 5 | Run the same automated checks on all three files (watertight, thickness, volume). | $0 |
| 6 | Pay a jewelry CAD professional for a written review of all three and a corrected file. Benchmark rate: Hoover & Strong CAD at $75/hour, average 2 hours. | About $150 [26] |
| 7 | Print and cast the corrected file once. Benchmark: Hoover & Strong printing from $31.50, 1-piece minimum on gold; silver has a 10-piece minimum there, so quote Stuller, Kaprielian or Cooksongold for a single silver cast. | Quote needed [25][26] |

Sourced line items total about $172; the casting quote is the unknown. Stop if the quote would push the total over $500. Deliverable: a one-page comparison of the three routes with the professional's defect list.

## 8. Required validations (what we must test hands-on)

1. Open a FormaNova 3DM in Rhino: is it NURBS, are bodies separate, can a ring size or stone size be changed without rebuilding?
2. Same for Ruby Kinglet on its 14-day trial.
3. Run a Grasshopper ring definition through Rhino.Compute locally via Hops, then on Linux beta; record solve time and failures.
4. Try loading a jewelry plug-in component under Compute; record whether it works and whether the licence allows it (ask the vendor in writing).
5. Measure real core-hour cost per generated design, including cold start.
6. Check that build123d can produce prongs, seats and a comfort-fit shank that a caster accepts.
7. Send one file from each route to a real casting house and record their rejection reasons.
8. Read and file the terms of service for every vendor we send customer designs to (ownership, training use, redistribution).
9. Confirm 3DM written by rhino3dm opens cleanly in MatrixGold at the CAD professional's desk.
10. Time a professional rebuild from Blueprint alone: this is the labour number the pricing engine needs.

## 9. Sources (all accessed via search excerpt, 2026-11-29)

1. https://www.rhino3d.com/buy/ and https://www.rhino3d.com/en/sales-prototype/
2. https://www.renderahouse.com/blog/rhino-pricing (secondary)
3. https://www.rhino3d.com/jewelry/ (the brief's `/for/jewelry` URL could not be fetched)
4. https://www.rhino3d.com/compute
5. https://github.com/mcneel/compute.rhino3d
6. https://developer.rhino3d.com/guides/compute/core-hour-billing/
7. https://developer.rhino3d.com/guides/compute/compute-faq/
8. https://discourse.mcneel.com/t/rhino-compute-licensing/121737
9. https://developer.rhino3d.com/guides/compute/compute-linux-getting-started/
10. https://discourse.mcneel.com/t/rhino-beta-feature-rhino-compute-on-linux/217111
11. https://developer.rhino3d.com/guides/compute/compute-aws-marketplace-getting-started/
12. https://github.com/mcneel/compute.rhino3d.appserver
13. https://www.rhino3d.com/features/developer/rhino3dm/
14. https://npmjs.com/package/rhino3dm
15. https://developer.rhino3d.com/guides/opennurbs/what-is-opennurbs/
16. https://github.com/cadquery/cadquery
17. https://github.com/gumyr/build123d
18. https://docs.meshy.ai/api/pricing
19. https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects
20. https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared (secondary, "prices checked 1 November 2026")
21. https://hyper3d.ai/use-cases/jewelry-design
22. https://docs.zoo.dev/docs/tutorials/text-to-cad
23. https://formlabs-media.formlabs.com/rs/060-UIG-504/images/Jewelry-3D-Printing-Basic-Design-Parameters-Supports-Orientation.pdf
24. https://www.materialise.com/en/academy/industrial/design-am/gold
25. https://www.cooksongold.com/precious-metal-casting/frequently-asked-questions
26. https://www.hooverandstrong.com/ (casting services page; exact path not captured)
27. https://www.stuller.com/matrixgold
28. https://gemvision.com/Manuals/RG_vs_MG_2026_Tool_Features_JAN.pdf
29. https://blog.rhino3d.com/2026/05/matrixgold-40-released.html
30. https://www2.food4rhino.com/en/node/4056
31. https://amadesa.com/products/crossggms-pro-software (reseller)
32. https://www.rhinoartisan.com/ai
33. https://rhinoartisan.com/docs/7/organic/generative-ai/
34. https://rhinoartisan.com/docs/7/connect/dashboard/integrations/
35. https://www.rhinoartisan.com/ai-offline
36. https://freedom251.com/apps/formanova-ai-jewelry-cad/ (secondary; formanova.ai not reachable)
37. https://freedom251.com/apps/ruby-kinglet/ (secondary; rubykinglet.ai not reached)
38. https://blog.neural4d.com/image-to-3d/ai-3d-jewelry-modeling-5-proven-steps-from-concept-to-stl/
39. https://www.meshy.ai/use-cases/jewelry-design
40. https://www.tripo3d.ai/blog/explore/ai-3d-model-generator-and-consistent-thickness-for-parts
