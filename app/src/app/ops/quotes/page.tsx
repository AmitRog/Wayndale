"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { human, nextStates } from "@/lib/machines";
import type { PriceResult } from "@/lib/pricing";
import { useStore, type Order } from "@/lib/store";
import { METALS } from "@/lib/types";
import { OPEN_QUOTE, OPS_NAV, TrackTags, toCentsSafe } from "../_shared";

const MIN_MARGIN = 0.25;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

function QuoteCard({ o }: { o: Order }) {
  const move = useStore((s) => s.move);
  const patch = useStore((s) => s.patchOrder);
  const [d, setD] = useState<PriceResult | null>(null);
  const [fail, setFail] = useState("");
  const [price, setPrice] = useState("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    fetch("/api/estimate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ spec: o.spec, creatorDesign: o.creator !== "house", detail: true }) })
      .then(async (r) => {
        const j = await r.json();
        if (!live) return;
        if (j.detail) (setD(j.detail), setPrice((j.detail.price / 100).toFixed(0)));
        else setFail(r.ok ? "Cost detail is restricted to operations, finance and admin roles." : `Pricing failed: ${j.error ?? r.status}`);
      })
      .catch(() => live && setFail("Pricing service unreachable."));
    return () => { live = false; };
  }, [o.spec, o.creator]);

  const q = o.states.quote;
  const dz = o.states.design;
  const cents = toCentsSafe(price);
  const rateSum = d ? d.rates.paymentProcessing + d.rates.creatorRoyalty + d.rates.warrantyReserve : 0;
  const contrib = d && cents ? cents - d.directCost - Math.round(cents * rateSum) : 0;
  const margin = cents ? contrib / cents : 0;
  const overridden = !!d && cents != null && cents !== d.price;
  const low = !!d && !!cents && margin < MIN_MARGIN;

  const confirm = () => {
    if (!d || !cents) return setErr("Enter a valid confirmed price.");
    if (contrib <= 0) return setErr("This price does not cover direct cost and revenue-based expenses. It cannot be confirmed.");
    if (low && reason.trim().length < 10) return setErr(`Contribution margin would be ${pct(margin)}, below the ${pct(MIN_MARGIN)} floor. Type a reason (10+ characters) to override.`);
    const expires = new Date(Date.now() + 7 * 864e5).toISOString();
    const txt = `Quote confirmed at ${usd(cents)} — valid 7 days${overridden ? ` (manual override of ${usd(d.price)}${low ? `; below-floor margin approved: ${reason.trim()}` : ""})` : ""}`;
    if (move(o.id, "quote", "confirmed", "operations", txt)) patch(o.id, { confirmedPrice: cents, quoteExpires: expires });
    else setErr("Quote is not in a state that can be confirmed.");
  };

  return (
    <section className="panel">
      <div className="panel-h">
        <div>
          <h2>{o.id} · {o.designName} {o.sample && <span className="tag" data-tone="demo">SAMPLE</span>}</h2>
          <div className="muted">{METALS[o.spec.metal].label} · v{o.version} · creator: {o.creator} · customer saw {usd(o.estimate.range.low)}–{usd(o.estimate.range.high)}</div>
        </div>
        <div className="flex gap-2 items-center flex-wrap"><TrackTags states={o.states} only={["quote", "design", "deposit"]} /><Link className="b" href={`/ops/orders/${o.id}`}>Order</Link></div>
      </div>
      <div className="panel-b grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5">
        <div>
          {!d && !fail && <p className="muted">Computing server-side cost breakdown…</p>}
          {fail && <p role="alert" style={{ color: "#a3311b" }}>{fail}</p>}
          {d && (
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Direct cost line</th><th>Basis</th><th className="num">USD</th></tr></thead>
                <tbody>
                  {d.lines.map((l) => <tr key={l.key}><td>{l.label}</td><td className="muted">{l.note ?? ""}</td><td className="num">{usd(l.cents, 2)}</td></tr>)}
                  <tr><td><strong>Fixed direct cost</strong></td><td /><td className="num"><strong>{usd(d.directCost, 2)}</strong></td></tr>
                  {d.revenueLines.map((l) => <tr key={l.key}><td>{l.label}</td><td className="muted">% of retail price</td><td className="num">{usd(l.cents, 2)}</td></tr>)}
                  <tr><td><strong>Engine price</strong></td><td className="muted">cost ÷ {d.denominator.toFixed(2)}, rounded up to $5</td><td className="num"><strong>{usd(d.price)}</strong></td></tr>
                  <tr><td>Contribution</td><td className="muted">before acquisition & fixed costs</td><td className="num">{usd(d.contribution)} · {pct(d.contribution / d.price)}</td></tr>
                </tbody>
              </table>
            </div>
          )}
          {d && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="panel panel-b"><div className="muted text-[0.72rem]">Gross margin (profit ÷ price)</div><div className="kpi">{pct(d.grossMarginPct)}</div></div>
              <div className="panel panel-b"><div className="muted text-[0.72rem]">Markup (profit ÷ cost)</div><div className="kpi">{pct(d.markupPct)}</div></div>
            </div>
          )}
          <p className="muted text-[0.72rem] mt-2">Price book {d?.priceBookId ?? "…"} is sample planning data — a real confirmation requires supplier quotes and stone availability. Never shown to customers or creators.</p>
        </div>
        <div className="space-y-4">
          <div>
            <div className="font-medium mb-1">Design review</div>
            <div className="flex gap-2 flex-wrap items-center">
              <span className="tag">{human(dz)}</span>
              {dz === "submitted" && <button className="b" onClick={() => move(o.id, "design", "in_review", "reviewer", "Design picked up for professional review")}>Start review</button>}
              {dz === "in_review" && <>
                <button className="b" onClick={() => move(o.id, "design", "reviewed", "reviewer", "Design reviewed — feasible as specified (demo reviewer)")}>Mark reviewed</button>
                <button className="b" onClick={() => move(o.id, "design", "changes_requested", "reviewer", "Reviewer requested changes to the design")}>Request changes</button>
              </>}
            </div>
          </div>
          <div>
            <div className="font-medium mb-1">Quote</div>
            <div className="flex gap-2 flex-wrap items-center mb-2">
              <span className="tag" data-tone="wait">{human(q)}</span>
              {q === "requested" && <button className="b b-primary" onClick={() => move(o.id, "quote", "supplier_pricing", "operations", "Supplier pricing and availability requested")}>Request supplier pricing</button>}
              {q === "supplier_pricing" && <button className="b b-primary" onClick={() => move(o.id, "quote", "awaiting_approval", "operations", "Supplier pricing received; awaiting approval")}>Pricing received</button>}
              {q === "awaiting_approval" && nextStates("quote", q).includes("supplier_pricing") && <button className="b" onClick={() => move(o.id, "quote", "supplier_pricing", "operations", "Sent back for re-pricing")}>Re-price</button>}
            </div>
            {q === "awaiting_approval" && d && (
              <div className="space-y-2">
                <label className="block"><span className="muted text-[0.72rem] block mb-1">Confirmed price (USD)</span>
                  <input className="in" inputMode="decimal" value={price} onChange={(e) => (setPrice(e.target.value), setErr(""))} /></label>
                <div className="text-[0.8rem]">
                  Contribution at this price: <strong>{cents ? `${usd(contrib)} · ${pct(margin)}` : "—"}</strong>{" "}
                  {overridden && <span className="tag" data-tone="wait">manual override</span>}{" "}
                  {low && <span className="tag" data-tone="stop">below {pct(MIN_MARGIN)} floor</span>}
                </div>
                {low && <label className="block"><span className="muted text-[0.72rem] block mb-1">Reason for below-floor approval (required)</span>
                  <textarea className="in" rows={2} value={reason} onChange={(e) => (setReason(e.target.value), setErr(""))} /></label>}
                {err && <p role="alert" style={{ color: "#a3311b" }}>{err}</p>}
                <button className="b b-primary" onClick={confirm}>Confirm quote to customer</button>
              </div>
            )}
            {q === "awaiting_approval" && !d && <p className="muted">Waiting for cost breakdown before a price can be confirmed.</p>}
            {q === "confirmed" && <p>Confirmed at <strong>{usd(o.confirmedPrice ?? 0)}</strong>{o.quoteExpires && <> · expires {o.quoteExpires.slice(0, 10)}</>}. <span className="muted">Waiting for the customer to accept or decline.</span></p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const open = orders.filter((o) => OPEN_QUOTE.includes(o.states.quote));
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Quotes">
      <p className="muted mb-4 max-w-[60em]">A customer estimate becomes a confirmed quote only after design review, supplier pricing and approval. The confirmed price is snapshotted on the order with a 7-day expiry.</p>
      {hydrated && open.length === 0 && <div className="panel panel-b"><strong>No open quotes.</strong><p className="muted mt-1">Sign in as a customer, save a design in the studio and request a confirmed quote — it will appear here.</p></div>}
      <div className="space-y-3">{hydrated && open.map((o) => <QuoteCard key={o.id} o={o} />)}</div>
    </BackOffice>
  );
}
