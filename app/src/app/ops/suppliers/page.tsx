"use client";
import BackOffice from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { useStore } from "@/lib/store";
import { RFQ_LINES, STALE_HOURS, SUPPLIERS, isStale } from "@/lib/suppliers";
import { OPS_NAV } from "../_shared";

const yes = (b: boolean, y = "on file", n = "missing") => <span className="tag" data-tone={b ? "go" : "stop"}>{b ? y : n}</span>;

export default function Page() {
  const hydrated = useHydrated();
  const stones = useStore((s) => s.stones);
  const quotes = useStore((s) => s.supplierQuotes);
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Suppliers" actions={<span className="tag" data-tone="demo">ALL SUPPLIERS ARE FICTIONAL SAMPLES</span>}>
      <p className="muted mb-4 max-w-[62em]">No real supplier is approved, contracted or quoted. Real candidates and what is (and is not) verified about them are in <code>research/SUPPLIER_DATABASE.md</code>. Capabilities below are supplier declarations until validated by written RFQ and physical samples.</p>
      <div className="panel mb-4">
        <div className="panel-h"><h2>Capabilities &amp; onboarding</h2></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Supplier</th><th>Type</th><th>Single unit</th><th>MOQ</th><th className="num">CAD (h)</th><th className="num">Lead (days)</th><th>Business ID</th><th>Insurance</th><th>Sample reviewed</th><th>Integration</th><th>Last feed</th><th>RFQ lines</th></tr></thead>
            <tbody>
              {SUPPLIERS.map((s) => {
                const stale = isStale(`${s.lastFeed}T00:00:00Z`);
                return (
                  <tr key={s.id}>
                    <td><strong>{s.id}</strong> {s.name}<div className="muted text-[0.72rem]">{s.location}</div></td>
                    <td>{s.type}</td>
                    <td>{yes(s.singleUnit, "yes", "no")}</td>
                    <td>{s.moq}</td>
                    <td className="num">{s.cadTurnaroundH}</td>
                    <td className="num">{s.leadDays}</td>
                    <td>{yes(s.docs.business)}</td>
                    <td>{yes(s.docs.insurance)}</td>
                    <td>{yes(s.docs.sampleReviewed, "reviewed", "not yet sampled")}</td>
                    <td><span className="tag">{s.integration}</span></td>
                    <td style={{ whiteSpace: "nowrap" }}>{s.lastFeed} {hydrated && <span className="tag" data-tone={stale ? "stop" : "go"}>{stale ? "stale" : "current"}</span>}</td>
                    <td>{hydrated ? `${quotes.filter((q) => q.supplierId === s.id).length}/${RFQ_LINES.length}` : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="panel-b muted text-[0.74rem]">Lead time and CAD turnaround are declared, not measured. A feed older than {STALE_HOURS} hours is stale: its prices and stock are not used for confirmed availability.</div>
      </div>
      <div className="panel">
        <div className="panel-h"><h2>Stone inventory across feeds</h2><span className="muted">{hydrated ? stones.length : "–"} rows</span></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>SKU</th><th>Supplier</th><th>Stone</th><th className="num">Carat</th><th>Grade</th><th>Lab / report</th><th>Status</th><th>Updated</th><th>Usable for confirmed quotes</th></tr></thead>
            <tbody>
              {hydrated && stones.map((s) => {
                const stale = isStale(s.updatedAt);
                const usable = !stale && s.status === "available";
                return (
                  <tr key={s.sku}>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem" }}>{s.sku}</td><td>{s.supplierId}</td><td>{s.kind}, {s.shape}</td><td className="num">{s.carat.toFixed(2)}</td><td>{s.colour} · {s.clarity}</td>
                    <td className="muted">{s.lab} · {s.report}</td>
                    <td><span className="tag" data-tone={s.status === "available" ? "go" : "wait"}>{s.status}</span></td>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{s.updatedAt.slice(0, 16).replace("T", " ")}</td>
                    <td>{usable ? <span className="tag" data-tone="go">yes</span> : <span className="tag" data-tone="stop">{stale ? "no — stale" : `no — ${s.status}`}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="panel-b muted text-[0.74rem]">Sample rows carry no laboratory report numbers by design — we do not fabricate report numbers. A number typed by a supplier is a declaration until verified with the issuing laboratory.</div>
      </div>
    </BackOffice>
  );
}
