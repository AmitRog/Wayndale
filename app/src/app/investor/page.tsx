"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";
import { Plate, Reveal } from "@/components/bits";
import Pricing from "./Pricing";
import Finance from "./Finance";

const ANCHORS: [string, string][] = [
  ["what", "What"],
  ["who", "Who"],
  ["machine", "Machine"],
  ["pricing", "Pricing"],
  ["creators", "Creators"],
  ["supply", "Supply"],
  ["numbers", "Numbers"],
  ["truth", "Real / not"],
  ["partner", "Partnership"],
  ["roadmap", "Roadmap"],
];

function Chapter({ id, n, kicker, title, children, tone }: { id: string; n: string; kicker: string; title: ReactNode; children: ReactNode; tone?: "dark" | "tint" }) {
  const style = tone === "dark" ? { background: "var(--dark)", color: "var(--on-dark)" } : tone === "tint" ? { background: "var(--paper-2)" } : undefined;
  return (
    <section id={id} className={`section scroll-mt-16 ${tone === "dark" ? "on-dark" : ""}`} style={style}>
      <Reveal className="wrap">
        <div className="grid-12 gap-y-6 reveal">
          <p className="col-span-12 md:col-span-2 label" style={tone === "dark" ? { color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" } : undefined}>
            {n} — {kicker}
          </p>
          <h2 className="col-span-12 md:col-span-9 display d-lg">{title}</h2>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,5rem)] reveal">{children}</div>
      </Reveal>
    </section>
  );
}

const Tone = ({ t }: { t: "live" | "sim" | "none" }) => (
  <span className="status" data-tone={t === "live" ? "go" : t === "sim" ? "wait" : "stop"}>
    {t === "live" ? "Live in prototype" : t === "sim" ? "Simulated" : "Not built"}
  </span>
);

const LAYERS: { n: string; name: string; what: string; state: "live" | "sim" | "none"; note: string }[] = [
  { n: "01", name: "Creative AI", what: "A sentence, a story or a reference image becomes several distinct concepts.", state: "sim", note: "Curated concept sets with working selection and refinement. No generative model is called." },
  { n: "02", name: "Structured specification", what: "Every concept is a typed, versioned record: metal, stones, dimensions, setting.", state: "live", note: "The Digital Jewelry Blueprint is generated, versioned and exportable today." },
  { n: "03", name: "Geometry & CAD", what: "The specification drives real geometry, then professional CAD.", state: "live", note: "A parametric preview engine renders every image on this site. It is not CAD; CAD integration is not built." },
  { n: "04", name: "Engineering validation", what: "A qualified person confirms it can be made and worn.", state: "sim", note: "Structural guard-rails are live; human review is represented by workflow states." },
  { n: "05", name: "Material sourcing", what: "Stones and metal matched to live supplier inventory.", state: "none", note: "Sample inventory and price books only. No supplier API is connected." },
  { n: "06", name: "Pricing", what: "Server-side price from cost, revenue-based rates and target margin.", state: "live", note: "Running below, on a sample price book." },
  { n: "07", name: "Professional approval", what: "Separate tracks for design, quote, measurement, payment, production, QC, delivery.", state: "live", note: "Nine independent state machines with cross-checks; the people moving them are simulated." },
];

const TRUTH: [string, "live" | "sim" | "none", string][] = [
  ["Parametric jewelry engine, twelve pieces, five views each", "live", "Real geometry in millimetres; estimated weight from volume"],
  ["Digital Jewelry Blueprint (versioned, exportable)", "live", "All dimensions flagged as estimates"],
  ["Pricing engine, server-authoritative", "live", "Sample price book — not supplier quotes"],
  ["Order state machines and blockers", "live", "Unit-tested; production cannot start without measurements, CAD approval, payment"],
  ["Royalty ledger (append-only, idempotent)", "live", "Unit-tested; sample entries"],
  ["Financial model", "live", "Reproduces the brief's illustrations to the dollar"],
  ["AI concept generation and refinement", "sim", "Curated; no model is called and nothing is labelled as generated"],
  ["Registration, email and SMS verification", "sim", "Demo cookie; nothing is sent"],
  ["Payments, deposits, payouts", "sim", "No processor connected; no money moves"],
  ["Supplier quotes, inventory, RFQ responses", "sim", "Fictional suppliers"],
  ["Professional reviewers, gemologists, CAD specialists", "sim", "Roles and workflow exist; the people do not yet"],
  ["CAD files (3DM / STEP / STL)", "none", "Requires a CAD professional or a tested automation route"],
  ["Real supplier feeds (stones, metal, catalogue)", "none", "Nivoda is the first candidate; eligibility unknown"],
  ["Physical jewelry, photography, certificates", "none", "Nothing shown has been made"],
  ["Insurance, legal terms, tax registration", "none", "Research only"],
];

const PHASES: [string, string, string, "done" | "now" | "next"][] = [
  ["0", "Repository & research", "Competitors, CAD routes, suppliers, compliance — written up with sources and confidence levels.", "done"],
  ["1", "Creative direction", "Three art directions implemented; one default, all switchable.", "done"],
  ["2", "Investor prototype", "Customer, creator, supplier, operations and partner journeys on sample data.", "now"],
  ["3", "Production foundations", "Real database, authentication, row-level security, file storage, AI adapters, supplier imports.", "next"],
  ["4", "Commercial validation", "RFQs to real manufacturers, physical samples, real price books, a CAD experiment — each separately authorised.", "next"],
  ["5", "Pilot launch", "Approved manufacturers, insurance, legal review, authentic content, controlled marketing.", "next"],
];

export default function InvestorPage() {
  return (
    <div>
      <header className="fixed top-0 inset-x-0 z-50" style={{ background: "color-mix(in srgb, var(--paper) 94%, transparent)", borderBottom: "1px solid var(--line)", backdropFilter: "blur(10px)" }}>
        <div className="wrap flex items-center justify-between gap-6 h-14">
          <div className="flex items-baseline gap-4 min-w-0">
            <span className="display" style={{ fontSize: "1.45rem", lineHeight: 1 }}>{BRAND.name.toLowerCase()}</span>
            <span className="label hidden md:inline truncate">Private — prepared for strategic partner discussion</span>
          </div>
          <nav aria-label="Sections" className="hidden xl:flex gap-5">
            {ANCHORS.map(([id, l]) => (
              <a key={id} href={`#${id}`} className="label label-ink link">{l}</a>
            ))}
          </nav>
          <Link href="/" className="label label-ink link whitespace-nowrap">Public site</Link>
        </div>
      </header>

      {/* 1 — opening */}
      <section id="what" className="wrap pt-24 md:pt-28 pb-[clamp(3rem,6vw,6rem)] scroll-mt-16">
        <p className="label">Partner briefing · not for distribution · sample data throughout</p>
        <h1 className="display d-xl mt-6 rise">
          <span>A jewelry house</span>
          <span>where the client</span>
          <span><em>is the designer.</em></span>
        </h1>
        <div className="grid-12 gap-y-5 mt-[clamp(2rem,4vw,4rem)]">
          <p className="lede col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-2">
            Someone describes the piece they have always imagined. We turn the sentence into a specification, have it reviewed by professionals, price it against real supplier costs, and have it made in gold and diamonds by vetted workshops. We hold no inventory.
          </p>
          <p className="lede col-span-12 md:col-span-6 lg:col-span-5">
            Anyone with taste can publish their designs and earn a royalty when they sell. We carry everything else: engineering, materials, manufacture, verification, delivery, service.
          </p>
        </div>
        <div className="grid-12 gap-y-6 mt-[clamp(2.5rem,5vw,5rem)]">
          <Plate id="R02" view="hero" hover="macro" alt="The Ten — anniversary ring, concept render" ground="stone" priority className="col-span-12 lg:col-span-8 aspect-[4/3] lg:aspect-[16/10]" caption={<><span>Pl. 01 — The Ten, from one paragraph of text</span><span>Concept render · not yet made</span></>} />
          <div className="col-span-12 lg:col-span-4 flex flex-col justify-between gap-8">
            <Plate id="R02" view="side" alt="The Ten, profile showing the hidden sapphire" ground="dark" className="aspect-[4/3] lg:aspect-auto lg:flex-1" caption={<span>Profile — the hidden sapphire</span>} />
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              {[
                ["Asked for", "$10–20k, staged"],
                ["Inventory held", "None"],
                ["Customers today", "None"],
                ["Suppliers signed", "None"],
              ].map(([k, v]) => (
                <div key={k} className="rule pt-3">
                  <dt className="label">{k}</dt>
                  <dd className="display d-sm mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <p className="prose-body mt-10">
          This page is deliberately plain about what exists. The product you can click through is real software running on sample data. No piece has been manufactured, no supplier has agreed to anything, and nothing here assumes a commitment from you.
        </p>
      </section>

      {/* 2 — who */}
      <Chapter id="who" n="02" kicker="Who wants it" title={<>People who know what they want <em>and cannot draw it.</em></>} tone="tint">
        <div className="grid-12 gap-y-12">
          <dl className="col-span-12 lg:col-span-7 grid sm:grid-cols-3 gap-8 content-start">
            {[
              ["$4,600", "average engagement ring spend", "The Knot 2026 study — 10,474 couples married in 2025"],
              ["≈ 61%", "of centre stones were laboratory-grown", "$4,300 average, against $7,000 for natural"],
              ["≈ ⅓", "of rings were bought online", "same study"],
            ].map(([n, l, s]) => (
              <div key={l}>
                <dd className="display d-lg">{n}</dd>
                <dt className="mt-3 text-[1rem]">{l}</dt>
                <p className="label mt-2">{s}</p>
              </div>
            ))}
            <p className="sm:col-span-3 label">Search-excerpt verified on 2026-11-29 — the source pages could not be opened directly. See research/MARKET_RESEARCH.md before repeating these figures.</p>
          </dl>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9 space-y-5">
            <p className="prose-body">
              The anniversary ring for a spouse. The necklace someone has pictured for years. The architect with a sketchbook of details too small for a building. The couple who want one ring that is not in any case.
            </p>
            <p className="prose-body">
              A figure often quoted — &ldquo;45% of engagement rings are custom&rdquo; — comes from The Knot&rsquo;s 2017 and 2019 studies and includes light personalisation such as choosing a setting. Fully custom was 18% in 2017. We do not use the 45% figure, and we found no current equivalent.
            </p>
            <p className="prose-body">
              What nobody can tell us from a desk: how many of these people will pay for a piece they designed with software. Interest is not willingness to pay. That is the question the first capital is meant to answer.
            </p>
          </div>
        </div>
      </Chapter>

      {/* 3 — machine */}
      <Chapter id="machine" n="03" kicker="How it works underneath" title={<>Seven layers between <em>a sentence and a ring.</em></>}>
        <ol>
          {LAYERS.map((l) => (
            <li key={l.n} className="grid-12 gap-y-2 py-6 rule items-baseline">
              <span className="col-span-2 md:col-span-1 label">{l.n}</span>
              <h3 className="col-span-10 md:col-span-4 display d-sm">{l.name}</h3>
              <p className="col-span-12 md:col-span-4 text-[0.98rem] leading-snug">{l.what}</p>
              <div className="col-span-12 md:col-span-3">
                <Tone t={l.state} />
                <p className="text-[0.82rem] mt-2" style={{ color: "var(--muted)" }}>{l.note}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="prose-body mt-10">
          External tools sit behind adapters so any one can be replaced. We will not build a CAD engine. The research recommends a human CAD professional in the loop from the first order, and a sub-$500 experiment to test two automated routes against one another before committing to either.
        </p>
      </Chapter>

      {/* 4 — pricing */}
      <Chapter id="pricing" n="04" kicker="How the money is made" title={<>The pricing engine, <em>running now.</em></>} tone="tint">
        <Pricing />
      </Chapter>

      {/* 5 — creators */}
      <Chapter id="creators" n="05" kicker="Creator economics" title={<>Taste is the only <em>entry requirement.</em></>}>
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5 space-y-5">
            <p className="lede">A creator publishes a design. A customer buys it. We make it, ship it, stand behind it — and the creator is paid a royalty on eligible net revenue.</p>
            <dl className="grid grid-cols-2 gap-6 pt-4">
              <div className="rule pt-3">
                <dd className="display d-lg">5%</dd>
                <dt className="label mt-2">marketplace sale</dt>
              </div>
              <div className="rule pt-3">
                <dd className="display d-lg">10%</dd>
                <dt className="label mt-2">creator-referred sale</dt>
              </div>
            </dl>
            <p className="label">Provisional rates — an open decision. The royalty is already inside the pricing formula above, so it is paid from price, not from margin.</p>
          </div>
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <p className="label mb-3">How the ledger behaves</p>
            <ul>
              {[
                ["Accrues", "when an order is paid — recorded once, however many times the event arrives."],
                ["Stays pending", "through a 30-day settlement window (provisional)."],
                ["Reverses", "in full if the order is cancelled, refunded or fraudulent, even after release."],
                ["Pays out", "only after identity, tax and payout onboarding."],
                ["Never edits", "an entry. Corrections are new entries; every statement can be re-derived."],
              ].map(([a, b]) => (
                <li key={a} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3 rule text-[0.95rem]">
                  <span className="label label-ink pt-[0.2em]">{a}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 p-6" style={{ background: "var(--paper-2)" }}>
              <p className="label">The closest competitor, as reported</p>
              <p className="prose-body mt-3 text-[0.95rem]">
                Arcade pays sellers 5% of its generated price plus whatever markup the seller adds, and 7.5% to entrepreneur and reseller roles. Its terms state that Arcade retains the intellectual property in creations and may generate near-identical designs for others. It has since broadened from jewelry into rugs and home goods.
              </p>
              <p className="label mt-3">Per search excerpts of its Terms of Use and press, 2026-11-29 — unverified at page level.</p>
              <p className="prose-body mt-4 text-[0.95rem]">
                Our opening is narrower and deeper: fine jewelry only, creators keep their designs under a non-exclusive licence, and every piece carries verified materials and a passport. Supplier pricing is not our differentiator — it is Arcade&rsquo;s claimed core, and a freedom-to-operate question we must clear.
              </p>
            </div>
            <Link href="/creator" className="arrow-link mt-8">Open the creator dashboard</Link>
          </div>
        </div>
      </Chapter>

      {/* 6 — supply */}
      <Chapter id="supply" n="06" kicker="Supplier operating system" title={<>Knowing exactly what each workshop can make, <em>at what price, by when.</em></>} tone="dark">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <p className="lede">The same five specifications go to every manufacturer, so their answers can be compared line for line.</p>
            <ul className="mt-8">
              {[
                ["R01", "The Essential", "14K solitaire, 1 ct laboratory-grown"],
                ["R02", "The Ten", "Botanical anniversary ring, 12 stones"],
                ["N01", "The Orbit", "Bezel-set diamond pendant"],
                ["E01", "The Pair", "Diamond studs, 0.5 ct each"],
                ["B01", "The Line", "Five-stone chain bracelet"],
              ].map(([r, n, s]) => (
                <li key={r} className="grid grid-cols-[3rem_1fr] gap-3 py-3" style={{ borderTop: "1px solid color-mix(in srgb, var(--on-dark) 22%, transparent)" }}>
                  <span className="label" style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>{r}</span>
                  <span>{n} <span style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>— {s}</span></span>
                </li>
              ))}
            </ul>
            <p className="label mt-4" style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>Priced at 1, 5, 25 and 100 units, with CAD, sample, lead time, warranty and IP terms.</p>
          </div>
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
              {[
                ["Metals", "Alloy, purity, price per gram and its basis, validity date, casting loss, surcharges."],
                ["Stones", "Each stone by SKU: origin class, cut, weight, grade, laboratory, treatment, wholesale price, reservation."],
                ["Services", "CAD, casting, setting by size band, finishing, engraving, rush — fixed, per gram, per stone."],
                ["Capability", "Location, single-piece ability, capacity, lead times, insurance, warranty, white-label fulfilment."],
                ["Freshness", "Every feed is time-stamped. Inventory older than 72 hours is never shown as available."],
                ["History", "Price changes are kept. An accepted quote freezes its own cost snapshot."],
              ].map(([h, t]) => (
                <div key={h}>
                  <h3 className="display d-sm">{h}</h3>
                  <p className="mt-2 text-[0.95rem] leading-snug" style={{ color: "color-mix(in srgb, var(--on-dark) 78%, transparent)" }}>{t}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 mt-10">
              <Link href="/sign-in?next=/ops/rfq" className="btn">Compare quotes — operations view</Link>
              <Link href="/sign-in?next=/supplier" className="btn btn-ghost">Supplier portal</Link>
            </div>
            <p className="label mt-4" style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>
              Those areas need the operations and supplier personas — you will be asked to switch. The suppliers in them are fictional. Real candidates and what we could not verify about them are in research/SUPPLIER_DATABASE.md.
            </p>
          </div>
        </div>
      </Chapter>

      {/* 7 — numbers */}
      <Chapter id="numbers" n="07" kicker="Financial scenarios" title={<>Planning assumptions, <em>not results.</em></>}>
        <Finance />
      </Chapter>

      {/* 8 — truth */}
      <Chapter id="truth" n="08" kicker="What is real" title={<>What already works, <em>and what does not.</em></>} tone="tint">
        <div className="grid-12 gap-y-12">
          <ul className="col-span-12 lg:col-span-7">
            {TRUTH.map(([a, t, b]) => (
              <li key={a} className="grid sm:grid-cols-[1fr_11rem] gap-x-6 gap-y-1 py-3 rule">
                <div>
                  <p className="text-[0.96rem]">{a}</p>
                  <p className="text-[0.82rem] mt-0.5" style={{ color: "var(--muted)" }}>{b}</p>
                </div>
                <Tone t={t} />
              </li>
            ))}
          </ul>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p className="label mb-4">What remains hard</p>
            <ul className="space-y-5">
              {[
                ["CAD automation", "No jewelry CAD tool we found exposes an API. Text-to-3D meshes are not castable. Expect a paid human CAD step on every custom order at first."],
                ["Supplier onboarding", "Most trade feeds want proof of an operating retailer. Several manufacturers named in early research could not be found at all."],
                ["Insurance", "Carrier declared value is not insurance — jewelry caps are roughly $500–1,000 a parcel. Specialist cover and its eligibility are unconfirmed."],
                ["Payments", "Processors treat fine jewelry as a restricted, approval-required category. A US entity looks necessary."],
                ["Tariffs", "The $800 de minimis exemption is suspended, so every imported ring is dutiable. Rates by origin are unsettled. This favours US manufacture to begin with."],
                ["Rights", "A prompt-only design is probably not protectable by copyright. Exclusivity has to be contractual and built on human contribution."],
              ].map(([h, t]) => (
                <li key={h}>
                  <h3 className="display d-sm">{h}</h3>
                  <p className="text-[0.92rem] mt-1 leading-snug" style={{ color: "var(--muted)" }}>{t}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Chapter>

      {/* 9 — partner */}
      <Chapter id="partner" n="09" kicker="The partnership" title={<>What you have is <em>harder to buy than capital.</em></>}>
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-6">
            <p className="label mb-3">What we would like to discuss — none of it assumed</p>
            <ul>
              {[
                ["Capital", "$10–20k to begin, released against the milestones below."],
                ["Introductions", "Manufacturers and stone dealers who already trust you. One good workshop changes every number on this page."],
                ["A room", "Measurement and design appointments in a place luxury clients already visit."],
                ["Photography", "Real pieces, shot properly. A luxury house cannot launch on renders."],
                ["Clients", "A way to offer bespoke jewelry to people who already buy from you — on your terms, with your permission, never from a list."],
                ["Judgement", "You know what this clientele will and will not pay for."],
              ].map(([h, t]) => (
                <li key={h} className="grid grid-cols-[8rem_1fr] gap-4 py-4 rule">
                  <span className="display d-sm">{h}</span>
                  <span className="text-[0.96rem] leading-snug self-center">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <p className="serif-quote">A design studio on a screen in your showroom. A client and a salesperson sketch a piece together, see a price, are measured on the spot, and order.</p>
            <p className="prose-body mt-6">
              If a pilot in one store works, the same studio can be offered to other retailers as a service. This is a later product. It is mentioned because your store is the only place it could first be tried — if you wanted to.
            </p>
          </div>

          <div className="col-span-12 lg:col-span-4">
            <p className="label mb-3">The first $20,000</p>
            <ul className="text-[0.95rem]">
              {[
                ["Physical samples", "$4,000"],
                ["Photography & video", "$3,000"],
                ["Platform", "$3,000"],
                ["Branding & packaging", "$1,500"],
                ["Legal, professional, quality", "$1,500"],
                ["Marketing", "$4,000"],
                ["Reserve, unspent", "$3,000"],
              ].map(([a, b]) => (
                <li key={a} className="flex justify-between py-2 rule"><span>{a}</span><span className="font-mono text-[0.82rem]">{b}</span></li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 lg:col-span-4">
            <p className="label mb-3">What would justify more</p>
            <ol className="space-y-3 text-[0.95rem] leading-snug list-decimal pl-5">
              <li>Two manufacturers return written quotes on the five reference pieces, single-unit, within our cost assumptions.</li>
              <li>Three physical samples pass inspection against their specifications.</li>
              <li>One CAD route produces a castable file from a Blueprint for under $100.</li>
              <li>Ten paid orders from people we do not know, with a confirmed-quote acceptance rate above one in four.</li>
              <li>Insured shipping and a payment processor confirmed in writing.</li>
            </ol>
          </div>
          <div className="col-span-12 lg:col-span-4">
            <p className="label mb-3">What would prove us wrong</p>
            <ul className="space-y-3 text-[0.95rem] leading-snug">
              <li className="rule pt-3">People enjoy designing and do not buy: many saved designs, almost no deposits.</li>
              <li className="rule pt-3">Single-piece manufacturing costs leave less than 25% contribution at prices people accept.</li>
              <li className="rule pt-3">Every custom order needs so much human CAD time that it cannot be quoted within a day.</li>
              <li className="rule pt-3">Acquisition costs more than an order contributes, and no partner channel replaces paid traffic.</li>
              <li className="rule pt-3">A competitor&rsquo;s granted patent covers prompt-to-price in a way we cannot design around.</li>
            </ul>
          </div>
        </div>
        <p className="label mt-12">Ownership, structure and terms are not proposed here. They are for a conversation, with advisers, after you have seen whether this is worth one.</p>
      </Chapter>

      {/* 10 — roadmap */}
      <Chapter id="roadmap" n="10" kicker="Roadmap" title={<>Where we are: <em>the end of phase two.</em></>} tone="tint">
        <ol>
          {PHASES.map(([n, h, t, s]) => (
            <li key={n} className="grid-12 gap-y-2 py-6 rule items-baseline" style={s === "next" ? { opacity: 0.62 } : undefined}>
              <span className="col-span-2 md:col-span-1 display d-md" style={s === "now" ? { color: "var(--accent)" } : undefined}>{n}</span>
              <h3 className="col-span-10 md:col-span-4 display d-sm">{h}</h3>
              <p className="col-span-12 md:col-span-5 text-[0.96rem] leading-snug">{t}</p>
              <span className="col-span-12 md:col-span-2 status" data-tone={s === "done" ? "go" : s === "now" ? "wait" : "demo"}>{s === "done" ? "Complete" : s === "now" ? "We are here" : "Not started"}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3 mt-12">
          <Link href="/create" className="btn">Walk through the studio</Link>
          <Link href="/shop" className="btn btn-ghost">See the catalogue</Link>
          <Link href="/passport/WD-SAMPLE-0001" className="btn btn-ghost">Sample passport</Link>
        </div>
        <p className="label mt-10">{BRAND.name} is a working name. {BRAND.demoNotice} Research is not legal, tax or financial advice.</p>
      </Chapter>
    </div>
  );
}
