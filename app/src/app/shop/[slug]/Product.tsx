"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Hallmark, Plate, Price } from "@/components/bits";
import Live from "@/components/Live";
import { useEstimate, useGate } from "@/components/hooks";
import { creatorBySlug } from "@/lib/creators";
import { CATEGORY_LABEL, GROUND, PIECES, pieceBySlug } from "@/lib/pieces";
import { useStore } from "@/lib/store";
import { METALS, STONES, type DesignSpec, type MetalId, type StoneKind } from "@/lib/types";

const VIEWS = ["hero", "front", "side", "top", "macro"] as const;
const VIEW_LABEL = { hero: "Perspective", front: "Front", side: "Side", top: "Top", macro: "Detail" };

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex justify-between gap-6 py-2.5 border-b border-line text-[0.9rem]">
    <dt className="label">{k}</dt>
    <dd className="text-right">{v}</dd>
  </div>
);

export default function Product({ slug }: { slug: string }) {
  const p = pieceBySlug(slug)!;
  const creator = creatorBySlug(p.creator);
  const router = useRouter();
  const gate = useGate();
  const saveDesign = useStore((s) => s.saveDesign);
  const requestQuote = useStore((s) => s.requestQuote);
  const [spec, setSpec] = useState<DesignSpec>(p.spec);
  const [view, setView] = useState<(typeof VIEWS)[number]>("hero");
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState<string>("spec");
  const changed = JSON.stringify(spec) !== JSON.stringify(p.spec);
  const { data: est, loading } = useEstimate(spec, p.creator !== "house");
  const centre = spec.stones.find((s) => s.role === "center");
  const diamondCentre = centre?.kind.startsWith("diamond");
  const ringLike = spec.ringSize !== undefined;
  const others = useMemo(() => PIECES.filter((x) => x.id !== p.id && (x.creator === p.creator || x.category === p.category)).slice(0, 3), [p]);

  const quote = () =>
    gate(() => {
      if (!est) return;
      const id = saveDesign({ name: p.name, prompt: `From the shop: ${p.name}`, basedOn: p.id, spec, note: changed ? "Customised from catalogue" : "Catalogue configuration" });
      const oid = requestQuote(id, est, p.creator, false);
      router.push(`/account/orders/${oid}`);
    }, `Request a quote for ${p.name}`);

  const sections: [string, string, React.ReactNode][] = [
    [
      "spec",
      "Specification",
      <dl key="s">
        <Row k="Design ID" v={p.id} />
        <Row k="Metal" v={`${METALS[spec.metal].label}, ${spec.finish}`} />
        <Row k="Estimated metal weight" v={est ? `${est.metalGrams.toFixed(1)} g (estimate)` : "…"} />
        {spec.stones.map((s, i) => (
          <Row key={i} k={s.role === "center" ? "Centre stone" : s.role === "accent" ? "Accent stones" : "Hidden stone"} v={`${s.qty} × ${s.carat} ct ${STONES[s.kind].label.toLowerCase()}, ${s.shape}, ${s.setting}-set`} />
        ))}
        {est && <Row k="Approx. size" v={`${est.dims.width.toFixed(1)} × ${est.dims.height.toFixed(1)} × ${est.dims.depth.toFixed(1)} mm`} />}
        {spec.chainLength && <Row k="Chain" v={`${spec.chainLength} cm`} />}
        <p className="label mt-4">Estimated specification — not yet professionally reviewed. Final figures are recorded in the piece’s passport.</p>
      </dl>,
    ],
    [
      "materials",
      "Materials & verification",
      <div key="m" className="prose-body text-[0.92rem] space-y-3">
        <p>Solid {METALS[spec.metal].label} — never plated base metal. Purity is verified before the piece leaves the workshop.</p>
        {spec.stones.some((s) => s.kind === "diamond_lab") && <p>Diamonds shown are laboratory-grown and always described as such. Centre stones of 0.30 ct and above are supplied with an independent laboratory report; small accent stones are covered by supplier declaration and our own inspection.</p>}
        {spec.stones.some((s) => !s.kind.startsWith("diamond")) && <p>Coloured stones are natural; any treatment (heat, oil) is disclosed on your quote before you commit.</p>}
        <p><Link className="link" href="/standards">How we verify, and what each term means</Link></p>
      </div>,
    ],
    [
      "making",
      "Making & delivery",
      <div key="k" className="prose-body text-[0.92rem] space-y-3">
        <p>Made to order. After you request a quote, a specialist reviews the design, confirms materials and returns a fixed price and a production timeline for you to accept or decline.</p>
        {ringLike && <p>We confirm your size before any metal is cast — with your own measurement or our Perfect Fit Kit.</p>}
        <p>Delivery is insured and signed for. Timelines are quoted per order; we do not publish a standard lead time until our workshops have earned one.</p>
      </div>,
    ],
  ];

  return (
    <div className="pt-[4.25rem]">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        {/* gallery */}
        <div className="lg:sticky lg:top-[4.25rem] lg:h-[calc(100svh-4.25rem)] flex flex-col min-w-0">
          <div className={`plate flex-1 min-h-[72vw] lg:min-h-0`} data-ground={GROUND[p.id]}>
            {live ? (
              <div className="absolute inset-0">
                <Live spec={spec} controls view={view} />
              </div>
            ) : changed ? (
              <div className="absolute inset-0">
                <Live spec={spec} view={view} />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="still" style={{ inset: "7%", width: "86%", height: "86%" }} src={`/renders/${p.id}-${view}.webp`} alt={`${p.name}, ${VIEW_LABEL[view].toLowerCase()} view`} />
            )}
            <div className="plate-cap label">
              <span>{live ? "Live model: drag to turn it" : changed ? "Live preview of your configuration" : "Concept render"}</span>
              <span>Not yet manufactured</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 px-[clamp(1.1rem,3.2vw,3.5rem)] lg:px-6 py-3 border-b border-line overflow-x-auto">
            <div className="flex gap-2" role="group" aria-label="View">
              {VIEWS.map((v) => (
                <button key={v} className="chip" aria-pressed={view === v} onClick={() => setView(v)}>
                  {VIEW_LABEL[v]}
                </button>
              ))}
            </div>
            <button className="chip whitespace-nowrap shrink-0" aria-pressed={live} onClick={() => setLive(!live)}>
              {live ? "Stills" : "Turn in 3D"}
            </button>
          </div>
        </div>
        {/* detail */}
        <div className="px-[clamp(1.1rem,3.2vw,3.5rem)] py-[clamp(2rem,4vw,4rem)] lg:border-l border-line min-w-0">
          <nav className="label mb-8" aria-label="Breadcrumb">
            <Link href="/shop" className="link">Shop</Link> / {CATEGORY_LABEL[p.category]}
          </nav>
          <h1 className="display d-lg">{p.name}</h1>
          <p className="label mt-3">
            {p.line} ·{" "}
            {creator ? (
              <Link href={`/designers/${creator.slug}`} className="link label-ink">
                designed by {creator.name}
              </Link>
            ) : (
              "House collection"
            )}
          </p>
          <p className="lede mt-8">{p.story}</p>

          <div className="mt-10 rule pt-6" aria-live="polite">
            <p className="label mb-2">Indicative price{changed ? ", your configuration" : ""}</p>
            <p className="display d-md pending" data-pending={loading}>
              {est ? (
                <>
                  <Price cents={est.range.low} /> – <Price cents={est.range.high} />
                </>
              ) : (
                "…"
              )}
            </p>
            <p className="label mt-2">An estimate from a sample price book. A specialist confirms the price at quote stage; taxes and duties are calculated separately.</p>
          </div>

          <div className="mt-8 space-y-7">
            <fieldset>
              <legend className="label mb-3"><Hallmark metal={spec.metal} /> {METALS[spec.metal].label}</legend>
              <div className="flex flex-wrap gap-3">
                {(Object.keys(METALS) as MetalId[]).map((m) => (
                  <button key={m} className="swatch" title={METALS[m].label} aria-label={METALS[m].label} aria-pressed={spec.metal === m} style={{ background: `linear-gradient(135deg, #fff8 0%, ${METALS[m].color} 40%, ${METALS[m].color} 60%, #0002 100%)` }} onClick={() => setSpec({ ...spec, metal: m })} />
                ))}
              </div>
            </fieldset>
            {diamondCentre && (
              <fieldset>
                <legend className="label mb-3">Centre diamond</legend>
                <div className="flex flex-wrap gap-2">
                  {(["diamond_lab", "diamond_natural"] as StoneKind[]).map((k) => (
                    <button key={k} className="chip" aria-pressed={centre!.kind === k} onClick={() => setSpec({ ...spec, stones: spec.stones.map((s) => (s.kind.startsWith("diamond") ? { ...s, kind: k } : s)) })}>
                      {STONES[k].origin}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            {ringLike && (
              <fieldset>
                <legend className="label mb-3">Ring size (US): {spec.ringSize}, confirmed before making</legend>
                <input type="range" min={3} max={13} step={0.25} value={spec.ringSize} onChange={(e) => setSpec({ ...spec, ringSize: +e.target.value })} className="w-full accent-[var(--ink)]" aria-label="Ring size" />
              </fieldset>
            )}
          </div>

          {est && est.warnings.length > 0 && (
            <p className="label mt-6" style={{ color: "var(--accent)" }}>{est.warnings[0]}</p>
          )}
          <div className="mt-9 flex flex-wrap gap-3">
            <button className="btn" onClick={quote} disabled={!est}>
              Request a confirmed quote
            </button>
            <Link className="btn btn-ghost" href={`/create?from=${p.id}`}>
              Rework it in the studio
            </Link>
          </div>
          <p className="label mt-4">No payment is taken to request a quote. You need a verified account.</p>

          <div className="mt-12 rule">
            {sections.map(([k, title, body]) => (
              <div key={k} className="border-b border-line">
                <button className="w-full flex justify-between items-center py-5 text-left" aria-expanded={open === k} onClick={() => setOpen(open === k ? "" : k)}>
                  <span className="display d-sm">{title}</span>
                  <span className="label label-ink">{open === k ? "−" : "+"}</span>
                </button>
                <div className="expander" data-open={open === k} inert={open !== k}>
                  <div>
                    <div className="pb-7">{body}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="wrap section rule">
        <h2 className="display d-md mb-10">{creator ? `More from ${creator.name} and nearby` : "Seen alongside"}</h2>
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-10">
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/shop/${o.slug}`} className="block">
                <Plate id={o.id} hover="side" alt={`${o.name} — ${o.line}`} ground={GROUND[o.id]} className="aspect-[4/5]" />
                <h3 className="display d-sm mt-4">{o.name}</h3>
                <p className="label mt-1">{o.line}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
