"use client";
import Link from "next/link";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { productionBlockers } from "@/lib/machines";
import { useStore } from "@/lib/store";
import { RFQ_LINES, SUPPLIERS, isStale } from "@/lib/suppliers";
import { IN_PRODUCTION, OPEN_QUOTE, OPS_NAV } from "./_shared";

export default function Page() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const subs = useStore((s) => s.submissions);
  const stones = useStore((s) => s.stones);
  const quotes = useStore((s) => s.supplierQuotes);
  if (!hydrated) return <BackOffice area="Operations" nav={OPS_NAV} title="Overview"><p className="muted">Loading…</p></BackOffice>;

  const openQuotes = orders.filter((o) => OPEN_QUOTE.includes(o.states.quote));
  const inProd = orders.filter((o) => IN_PRODUCTION.includes(o.states.production));
  const awaiting = subs.filter((s) => !["published", "changes_requested"].includes(s.status));
  const stale = stones.filter((s) => isStale(s.updatedAt));
  const attention: { text: string; href: string; tone: "wait" | "stop" }[] = [];
  for (const o of orders) {
    if (o.states.quote === "requested") attention.push({ text: `${o.id} · ${o.designName} — quote requested, not yet picked up`, href: "/ops/quotes", tone: "stop" });
    else if (o.states.quote === "supplier_pricing" || o.states.quote === "awaiting_approval") attention.push({ text: `${o.id} · ${o.designName} — quote ${o.states.quote.replace("_", " ")}`, href: "/ops/quotes", tone: "wait" });
    if (o.states.quote === "accepted" && o.states.production === "not_started") {
      const b = productionBlockers(o.states);
      attention.push({ text: `${o.id} · ${o.designName} — ${b.length ? `production blocked: ${b[0]}` : "ready to reserve materials"}`, href: `/ops/orders/${o.id}`, tone: b.length ? "wait" : "stop" });
    }
    if (o.states.production === "complete" && o.states.qc !== "passed") attention.push({ text: `${o.id} · ${o.designName} — awaiting verification & QC`, href: `/ops/orders/${o.id}`, tone: "wait" });
    if (o.states.qc === "failed") attention.push({ text: `${o.id} — QC failed, re-inspection needed`, href: `/ops/orders/${o.id}`, tone: "stop" });
  }
  for (const s of awaiting) attention.push({ text: `Creator submission ${s.designId} — ${s.status.replace(/_/g, " ")}`, href: "/ops/review", tone: "wait" });
  if (stale.length) attention.push({ text: `${stale.length} stone inventory row(s) are stale and excluded from availability`, href: "/ops/suppliers", tone: "wait" });
  const missing = SUPPLIERS.flatMap((s) => RFQ_LINES.filter((l) => !quotes.some((q) => q.supplierId === s.id && q.ref === l.ref)).map((l) => `${s.id}/${l.ref}`));
  if (missing.length) attention.push({ text: `RFQ-2026-001: ${missing.length} supplier line(s) not quoted`, href: "/ops/rfq", tone: "wait" });

  const kpis: [string, number, string, string][] = [
    ["Open quotes", openQuotes.length, "requested → confirmed, not yet accepted", "/ops/quotes"],
    ["Orders in production", inProd.length, "materials reserved → finishing", "/ops/orders"],
    ["Submissions awaiting review", awaiting.length, "creator designs in the approval pipeline", "/ops/review"],
    ["Stale inventory rows", stale.length, "older than the freshness window", "/ops/suppliers"],
  ];
  const pipeline = openQuotes.reduce((n, o) => n + (o.confirmedPrice ?? o.estimate.price), 0);
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Overview">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {kpis.map(([l, v, sub, href]) => (
          <Link key={l} href={href} className="panel panel-b block">
            <div className="muted text-[0.75rem]">{l}</div>
            <div className="kpi">{v}</div>
            <div className="muted text-[0.72rem]">{sub}</div>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="panel">
          <div className="panel-h"><h2>Needs attention</h2><span className="muted">{attention.length} item(s)</span></div>
          {attention.length === 0 ? (
            <div className="panel-b muted">Nothing is waiting on operations. Request a quote from the public site as a customer to see the flow.</div>
          ) : (
            <table><tbody>
              {attention.map((a, i) => (
                <tr key={i}><td style={{ width: 70 }}><span className="tag" data-tone={a.tone}>{a.tone === "stop" ? "act" : "watch"}</span></td><td>{a.text}</td><td className="num"><Link className="b" href={a.href}>Open</Link></td></tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div className="panel">
          <div className="panel-h"><h2>Snapshot</h2><span className="tag" data-tone="demo">SAMPLE DATA</span></div>
          <div className="panel-b space-y-2">
            <div className="flex justify-between"><span className="muted">Orders (all)</span><span>{orders.length}</span></div>
            <div className="flex justify-between"><span className="muted">Open quote value</span><span>{usd(pipeline)}</span></div>
            <div className="flex justify-between"><span className="muted">Supplier quotations on file</span><span>{quotes.length}</span></div>
            <div className="flex justify-between"><span className="muted">Stones listed</span><span>{stones.length}</span></div>
            <p className="muted text-[0.72rem] pt-2">Figures are computed live from this browser’s demo store. Open quote value is not revenue: nothing here has been sold or charged.</p>
          </div>
        </div>
      </div>
    </BackOffice>
  );
}
