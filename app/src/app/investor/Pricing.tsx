"use client";
import { useEffect, useState } from "react";
import { PIECES } from "@/lib/pieces";
import type { PriceResult } from "@/lib/pricing";
import { Plate } from "@/components/bits";

const usd = (c: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(c / 100);
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/** Live call to the server-authoritative pricing engine with the privileged `detail` view. */
export default function Pricing() {
  const [id, setId] = useState("R02");
  const [d, setD] = useState<PriceResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const piece = PIECES.find((p) => p.id === id)!;
  useEffect(() => {
    let live = true;
    setErr(null);
    fetch("/api/estimate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ spec: piece.spec, creatorDesign: piece.creator !== "house", detail: true }),
    })
      .then((r) => r.json())
      .then((j) => {
        if (!live) return;
        if (j.detail) setD(j.detail);
        else setErr("The engine returned the customer view only — this persona lacks the investor role.");
      })
      .catch(() => live && setErr("Pricing service unreachable."));
    return () => {
      live = false;
    };
  }, [id, piece]);

  const rateSum = d ? d.rates.paymentProcessing + d.rates.creatorRoyalty + d.rates.warrantyReserve : 0;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a piece to price">
        {PIECES.map((p) => (
          <button key={p.id} className="chip" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
            {p.id}, {p.name}
          </button>
        ))}
      </div>
      <div className="grid-12 mt-10 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <Plate id={piece.id} alt={`${piece.name} — concept render`} ground="stone" className="aspect-square" caption={<><span>{piece.id} — {piece.name}</span><span>Concept</span></>} />
          <p className="label mt-4">{piece.line}, {piece.creator === "house" ? "House design — no royalty" : "Creator design — royalty applies"}</p>
          <p className="prose-body mt-3 text-[0.92rem]">
            The browser sends only the specification. Metal weight is estimated on the server from the parametric model&rsquo;s volume; the price comes back from{" "}
            <span className="font-mono text-[0.82em]">/api/estimate</span>. Customers never receive the lines on the right.
          </p>
        </div>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6" aria-live="polite">
          {err && <p className="status" data-tone="stop">{err}</p>}
          {d && (
            <>
              <div className="flex justify-between items-baseline">
                <p className="label">Direct cost from sample price book {d.priceBookId}</p>
                <p className="label">USD</p>
              </div>
              <ul className="mt-3">
                {d.lines.map((l) => (
                  <li key={l.key} className="flex justify-between gap-6 py-[0.55rem] rule text-[0.92rem]">
                    <span>
                      {l.label}
                      {l.note && <span className="label ml-3 normal-case tracking-normal">{l.note}</span>}
                    </span>
                    <span className="font-mono text-[0.82rem] tabular-nums">{usd(l.cents)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-6 py-3 rule font-medium" style={{ borderTopColor: "var(--ink)" }}>
                  <span>Fixed direct cost</span>
                  <span className="font-mono text-[0.86rem] tabular-nums">{usd(d.directCost)}</span>
                </li>
              </ul>

              <div className="mt-10 p-5 md:p-7" style={{ background: "var(--paper-2)" }}>
                <p className="label">The formula</p>
                <p className="font-mono text-[0.78rem] md:text-[0.86rem] mt-3 leading-relaxed break-words">
                  price = direct cost ÷ (1 − revenue-based rates − target margin)
                  <br />
                  {usd(d.price)} ≈ {usd(d.directCost)} ÷ (1 − {pct(rateSum)} − {pct(d.rates.targetContributionMargin)}) = {usd(d.directCost)} ÷ {d.denominator.toFixed(2)}
                </p>
                <p className="text-[0.85rem] mt-3" style={{ color: "var(--muted)" }}>
                  Percentage costs are charged on revenue, so they sit in the denominator. Adding them to cost would under-price every piece. Rounded up to the nearest $5.
                </p>
              </div>

              <div className="flex justify-between items-end mt-10">
                <p className="label">Estimated retail price</p>
                <p className="display d-md">{usd(d.price)}</p>
              </div>
              <p className="label text-right mt-1">shown to the customer as {usd(d.range.low)} – {usd(d.range.high)} until quoted</p>
              <ul className="mt-5">
                {d.revenueLines.map((l) => (
                  <li key={l.key} className="flex justify-between gap-6 py-[0.55rem] rule text-[0.92rem]">
                    <span>− {l.label}</span>
                    <span className="font-mono text-[0.82rem] tabular-nums">{usd(l.cents)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-6 py-[0.55rem] rule text-[0.92rem]">
                  <span>− Fixed direct cost</span>
                  <span className="font-mono text-[0.82rem] tabular-nums">{usd(d.directCost)}</span>
                </li>
                <li className="flex justify-between gap-6 py-3 rule font-medium" style={{ borderTopColor: "var(--ink)" }}>
                  <span>Contribution before acquisition &amp; fixed costs</span>
                  <span className="font-mono text-[0.86rem] tabular-nums">{usd(d.contribution)}, {pct(d.contribution / d.price)}</span>
                </li>
              </ul>
              <div className="grid grid-cols-2 gap-6 mt-8">
                <div>
                  <p className="label">Gross margin</p>
                  <p className="display d-sm mt-1">{pct(d.grossMarginPct)}</p>
                  <p className="text-[0.82rem] mt-1" style={{ color: "var(--muted)" }}>(price − cost) ÷ price</p>
                </div>
                <div>
                  <p className="label">Markup</p>
                  <p className="display d-sm mt-1">{pct(d.markupPct)}</p>
                  <p className="text-[0.82rem] mt-1" style={{ color: "var(--muted)" }}>(price − cost) ÷ cost — not the same number</p>
                </div>
              </div>
              <p className="label mt-8">Every input is a sample planning assumption — not a supplier quote. Taxes are calculated separately.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
