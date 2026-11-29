"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Plate } from "@/components/bits";
import Live from "@/components/Live";
import { useHydrated } from "@/components/hooks";
import { buildPiece } from "@/engine/pieces";
import { buildBlueprint } from "@/lib/blueprint";
import { creatorBySlug } from "@/lib/creators";
import { pieceById } from "@/lib/pieces";
import { useStore } from "@/lib/store";

/**
 * PUBLIC passport view. By design it carries no owner identity, no address, no prices
 * and no supplier names — only what describes the object itself.
 */
const Row = ({ k, v, kind }: { k: string; v: React.ReactNode; kind?: string }) => (
  <div className="border-b border-line py-3 grid grid-cols-[minmax(8rem,14rem)_1fr] gap-4 text-[0.93rem]">
    <dt className="label pt-0.5">{k}</dt>
    <dd>
      {v}
      {kind && <span className="label block mt-1">{kind}</span>}
    </dd>
  </div>
);

export default function Passport({ serial, qr }: { serial: string; qr: string }) {
  const hydrated = useHydrated();
  const order = useStore((s) => s.orders.find((o) => o.passportSerial === serial));
  const sample = serial === "WD-SAMPLE-0001";
  const spec = sample ? pieceById("V01")!.spec : order?.spec;
  const built = useMemo(() => (spec ? buildPiece(spec) : null), [spec]);
  if (!hydrated) return <div className="min-h-screen" />;
  if (!spec || !built)
    return (
      <div className="wrap pt-40 pb-40">
        <p className="label mb-4">Passport {serial}</p>
        <h1 className="display d-md">No passport is registered under this serial.</h1>
        <p className="prose-body mt-4">Check the serial on your card, or ask the concierge.</p>
        <Link href="/passport/WD-SAMPLE-0001" className="arrow-link mt-6">See a sample passport</Link>
      </div>
    );
  const name = sample ? "Halcyon" : order!.designName;
  const designId = sample ? "V01" : order!.designId;
  const creator = creatorBySlug(sample ? "noor-castellane" : order!.creator);
  const bp = buildBlueprint({ id: designId, version: sample ? 1 : order!.version, createdAt: "", creator: creator?.name ?? "House", spec, built, stage: "production_approved" });
  return (
    <div className="wrap pt-[clamp(6.5rem,11vw,9rem)] pb-28">
      <div className="p-4 mb-10 text-center label label-ink" style={{ border: "1px dashed var(--accent)", color: "var(--accent)" }}>
        Sample record — demonstration only. Weights, dates and approvals below are illustrative; no laboratory report numbers are shown because none exist.
      </div>
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="label mb-4">Digital Jewelry Passport</p>
          <h1 className="display d-lg">{name}</h1>
          <p className="label mt-4">Serial {serial} · Design {designId}{creator ? ` · designed by ${creator.name}` : ""}</p>
          <div className="mt-8 relative aspect-square" style={{ background: "var(--paper-2)" }}>
            {sample ? <Plate id="V01" alt="Halcyon" ground="paper" className="absolute inset-0" /> : <Live spec={spec} controls />}
            <span className="label absolute left-3 bottom-3">Concept render — a photograph of the finished piece appears here</span>
          </div>
          <div className="mt-8 flex gap-6 items-center">
            <div className="w-24 h-24 shrink-0" dangerouslySetInnerHTML={{ __html: qr }} aria-label="QR code linking to this passport" />
            <p className="label leading-relaxed">This code is printed on the card that travels with the piece. It opens this page — nothing more. Ownership and order details are never shown publicly.</p>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7 space-y-10">
          <section>
            <h2 className="label label-ink mb-2">The object</h2>
            <dl className="rule">
              <Row k="Metal" v={`${bp.metal.alloy}, ${bp.metal.finish}`} kind="Platform inspection — purity test (sample)" />
              <Row k="Final measured weight" v={`${bp.metal.estimatedWeightG} g`} kind="Platform inspection (sample value from estimate)" />
              {bp.dimensions.slice(0, 3).map((d) => (
                <Row key={d.label} k={d.label} v={d.value} kind="Platform inspection (sample)" />
              ))}
              <Row k="Made" v="Sample — no production date" />
              <Row k="Workshop" v="MFR-B (identifier only)" kind="Workshop identity is held on file, not published" />
            </dl>
          </section>
          {bp.stones.length > 0 && (
            <section>
              <h2 className="label label-ink mb-2">Stones</h2>
              <dl className="rule">
                {bp.stones.map((s, i) => (
                  <Row key={i} k={`${s.role} stone${s.qty > 1 ? "s" : ""}`} v={`${s.qty} × ${s.type}, ${s.shape}, ${s.caratEach} ct — ${s.origin}`} kind={s.reportPolicy.startsWith("Independent") ? "Independent laboratory report — number and verification link appear here when issued" : "Supplier declaration + platform inspection"} />
                ))}
              </dl>
            </section>
          )}
          <section>
            <h2 className="label label-ink mb-2">Approvals & inspection</h2>
            <dl className="rule">
              <Row k="Design review" v="Structure and settings reviewed" kind="Professional approval — reviewer ID on file (sample)" />
              <Row k="CAD" v="Production model approved" kind="Professional approval (sample)" />
              <Row k="Setting security" v="Tested" kind="Platform inspection (sample)" />
              <Row k="Finish" v="Inspected under magnification" kind="Platform inspection (sample)" />
              <Row k="External accreditation" v="None claimed" />
            </dl>
          </section>
          <section>
            <h2 className="label label-ink mb-2">Care & service</h2>
            <dl className="rule">
              <Row k="Care" v={spec.stones.some((s) => s.kind === "emerald") ? "Avoid heat and ultrasonic cleaning; wipe with a soft dry cloth." : "Warm water, mild soap, soft brush. Store separately to avoid scratches."} />
              <Row k="Warranty" v="Terms stated on the order (being finalised)" />
              <Row k="Service history" v="No resizing or repairs recorded" />
            </dl>
          </section>
          <p className="label leading-relaxed">A passport is a documentation record kept by the house. It is not an independent guarantee of authenticity and does not replace a laboratory report or a professional appraisal.</p>
        </div>
      </div>
    </div>
  );
}
