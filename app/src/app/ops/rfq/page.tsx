"use client";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { useStore } from "@/lib/store";
import { RFQ_LINES, SCORE_CRITERIA, SUPPLIERS, type Supplier, type SupplierQuote } from "@/lib/suppliers";
import { OPS_NAV } from "../_shared";

const INTEGRATION = { api: 1, csv: 0.6, spreadsheet: 0.3 } as const;

function scoreInputs(s: Supplier, qs: SupplierQuote[], all: { total: number; lead: number; warranty: number }[]) {
  const mine = qs.filter((q) => q.supplierId === s.id);
  const complete = mine.length === RFQ_LINES.length;
  const total = mine.reduce((n, q) => n + q.unit1, 0);
  const lead = mine.length ? mine.reduce((n, q) => n + q.leadDays, 0) / mine.length : 0;
  const warranty = mine.length ? Math.min(...mine.map((q) => q.warrantyMonths)) : 0;
  const minTotal = Math.min(...all.filter((a) => a.total > 0).map((a) => a.total));
  const minLead = Math.min(...all.filter((a) => a.lead > 0).map((a) => a.lead));
  const maxWar = Math.max(1, ...all.map((a) => a.warranty));
  const docs = Object.values(s.docs).filter(Boolean).length;
  return {
    cost: { v: complete ? minTotal / total : 0, why: complete ? `${usd(total)} for 5 lines; lowest is ${usd(minTotal)}` : "incomplete quotation — scored 0" },
    lead: { v: lead ? minLead / lead : 0, why: lead ? `avg ${lead.toFixed(1)} days; fastest ${minLead.toFixed(1)}` : "no quotation" },
    single: { v: s.singleUnit ? 1 : 0, why: s.singleUnit ? "declares single-piece production" : `MOQ ${s.moq}` },
    docs: { v: docs / 3, why: `${docs} of 3 documents on file` },
    warranty: { v: warranty / maxWar, why: `${warranty} months (longest ${maxWar})` },
    integration: { v: INTEGRATION[s.integration], why: s.integration },
    sample: { v: 0, why: "not yet sampled" },
  } as Record<string, { v: number; why: string }>;
}

export default function Page() {
  const hydrated = useHydrated();
  const quotes = useStore((s) => s.supplierQuotes);
  const weights = useStore((s) => s.weights);
  const setWeight = useStore((s) => s.setWeight);
  if (!hydrated) return <BackOffice area="Operations" nav={OPS_NAV} title="Supplier quote comparison"><p className="muted">Loading…</p></BackOffice>;

  const w = (k: string, d: number) => weights[k] ?? d;
  const totalW = SCORE_CRITERIA.reduce((n, c) => n + w(c.key, c.weight), 0);
  const agg = SUPPLIERS.map((s) => {
    const mine = quotes.filter((q) => q.supplierId === s.id);
    return { total: mine.length === RFQ_LINES.length ? mine.reduce((n, q) => n + q.unit1, 0) : 0, lead: mine.length ? mine.reduce((n, q) => n + q.leadDays, 0) / mine.length : 0, warranty: mine.length ? Math.min(...mine.map((q) => q.warrantyMonths)) : 0 };
  });
  const scored = SUPPLIERS.map((s) => {
    const inp = scoreInputs(s, quotes, agg);
    const score = totalW ? SCORE_CRITERIA.reduce((n, c) => n + inp[c.key].v * w(c.key, c.weight), 0) / totalW : 0;
    return { s, inp, score: score * 100 };
  });
  const best = Math.max(...scored.map((x) => x.score));
  const cell = (ref: string, sid: string) => quotes.find((q) => q.ref === ref && q.supplierId === sid);
  const sum = (sid: string, k: "unit1" | "cad" | "sample") => quotes.filter((q) => q.supplierId === sid).reduce((n, q) => n + q[k], 0);
  const count = (sid: string) => quotes.filter((q) => q.supplierId === sid).length;
  const minTot = Math.min(...SUPPLIERS.filter((s) => count(s.id) === RFQ_LINES.length).map((s) => sum(s.id, "unit1")));

  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Supplier quote comparison" actions={<span className="tag" data-tone="demo">RFQ-2026-001 · SAMPLE</span>}>
      <p className="muted mb-4 max-w-[62em]">Identical specifications were issued to each supplier so offers can be compared line for line. All suppliers and figures here are fictional sample data; quotations marked “submitted” were entered through the supplier portal in this demo.</p>
      <div className="panel mb-4">
        <div className="panel-h"><h2>Single-unit price · lead time · CAD</h2><span className="muted">lowest unit price per line highlighted</span></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Line</th>{SUPPLIERS.map((s) => <th key={s.id}>{s.id} · {s.name}<div style={{ textTransform: "none", letterSpacing: 0 }}>{s.location}</div></th>)}</tr></thead>
            <tbody>
              {RFQ_LINES.map((l) => {
                const row = SUPPLIERS.map((s) => cell(l.ref, s.id));
                const min = Math.min(...row.filter(Boolean).map((q) => q!.unit1));
                return (
                  <tr key={l.ref}>
                    <td><strong>{l.ref}</strong> {l.name}<div className="muted text-[0.74rem]" style={{ maxWidth: 260 }}>{l.spec}</div></td>
                    {row.map((q, i) => (
                      <td key={i} style={q && q.unit1 === min ? { background: "#eef6f0" } : undefined}>
                        {q ? (
                          <>
                            <div className="num" style={{ textAlign: "left", fontWeight: q.unit1 === min ? 600 : 400 }}>{usd(q.unit1)} {q.unit1 === min && <span className="tag" data-tone="go">lowest</span>}</div>
                            <div className="muted text-[0.74rem]">{q.leadDays} days · CAD {usd(q.cad)} · sample {usd(q.sample)}</div>
                            <div className="muted text-[0.72rem]">@5 {usd(q.unit5)} · @25 {usd(q.unit25)} · @100 {usd(q.unit100)}</div>
                            <div className="mt-1"><span className="tag" data-tone={q.status === "submitted" ? "go" : "demo"}>{q.status === "submitted" ? `submitted ${q.submittedAt}` : "sample"}</span></div>
                          </>
                        ) : <span className="tag" data-tone="wait">no quotation</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td><strong>Total, one of each</strong><div className="muted text-[0.74rem]">excl. CAD, shipping, duties</div></td>
                {SUPPLIERS.map((s) => {
                  const complete = count(s.id) === RFQ_LINES.length;
                  const t = sum(s.id, "unit1");
                  return <td key={s.id} style={complete && t === minTot ? { background: "#eef6f0" } : undefined}><div className="num" style={{ textAlign: "left", fontWeight: 600 }}>{complete ? usd(t) : `${usd(t)} (${count(s.id)}/${RFQ_LINES.length} lines)`}</div><div className="muted text-[0.74rem]">CAD total {usd(sum(s.id, "cad"))}</div></td>;
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="panel-b muted text-[0.75rem]">Lowest quoted price is not the selection rule. Landed cost (duty, insured freight), sample quality and reliability are not in these figures and must be validated with physical samples.</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 items-start">
        <div className="panel">
          <div className="panel-h"><h2>Scoring weights</h2><span className="muted">Σ {totalW}</span></div>
          <div className="panel-b space-y-3">
            {SCORE_CRITERIA.map((c) => (
              <label key={c.key} className="block">
                <span className="flex justify-between"><span>{c.label}</span><span className="num">{w(c.key, c.weight)}</span></span>
                <input type="range" min={0} max={40} step={1} value={w(c.key, c.weight)} onChange={(e) => setWeight(c.key, Number(e.target.value))} style={{ width: "100%" }} aria-label={`Weight: ${c.label}`} />
              </label>
            ))}
            <button className="b" onClick={() => useStore.setState({ weights: {} })}>Reset to defaults</button>
          </div>
        </div>
        <div className="panel min-w-0">
          <div className="panel-h"><h2>Internal weighted score</h2><span className="tag" data-tone="wait">not externally verified</span></div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Criterion</th><th className="num">Weight</th>{scored.map((x) => <th key={x.s.id}>{x.s.id}</th>)}</tr></thead>
              <tbody>
                {SCORE_CRITERIA.map((c) => (
                  <tr key={c.key}>
                    <td>{c.label}</td><td className="num">{w(c.key, c.weight)}</td>
                    {scored.map((x) => <td key={x.s.id}><span className="num">{(x.inp[c.key].v * 100).toFixed(0)}</span><div className="muted text-[0.72rem]">{x.inp[c.key].why}</div></td>)}
                  </tr>
                ))}
                <tr>
                  <td><strong>Weighted score / 100</strong></td><td />
                  {scored.map((x) => <td key={x.s.id}><span className="kpi">{x.score.toFixed(0)}</span> {x.score === best && totalW > 0 && <span className="tag" data-tone="go">highest</span>}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="panel-b muted text-[0.75rem]">
            These scores are an internal working aid computed from unverified sample inputs with the weights on the left. Cost and lead time are normalised against the best supplier (best = 100); warranty against the longest offered; documents = share of business identity, insurance and sample review on file. “Sample performance” is 0 for every supplier because no physical sample has been ordered or inspected. Nothing here is a quality rating or an endorsement.
          </div>
        </div>
      </div>
    </BackOffice>
  );
}
