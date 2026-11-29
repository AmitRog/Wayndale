"use client";
import Link from "next/link";
import { useState } from "react";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { pieceById } from "@/lib/pieces";
import { useStore } from "@/lib/store";
import { RFQ_LINES, type RfqLine, type SupplierQuote } from "@/lib/suppliers";
import { METALS, STONES } from "@/lib/types";
import { ME, ME_NAME, SUPPLIER_NAV, toCents } from "./_shared";

const REQUIREMENTS: [string, string][] = [
  ["Quantity breaks", "Unit price at 1, 5, 25 and 100 pieces"],
  ["CAD", "Quote CAD separately; state turnaround in hours"],
  ["Sample", "Price for one finished sample, credited against first order if applicable"],
  ["Verification", "Metal purity declaration per batch; stones ≥ 0.30 ct supplied with an independent laboratory report; treatment disclosure for coloured stones"],
  ["Packaging", "Unbranded inner pouch; we supply branded outer packaging (white-label)"],
  ["Delivery", "Insured shipment to US destination; state Incoterm and carrier"],
  ["Warranty", "State manufacturing-defect warranty in months and replacement policy"],
  ["IP terms", "Designs, CAD and moulds made for this RFQ remain the platform's; no resale or reuse"],
  ["Integration", "State whether price book and stone inventory can be provided by spreadsheet, CSV or API"],
];

function QuoteForm({ line, existing }: { line: RfqLine; existing?: SupplierQuote }) {
  const add = useStore((s) => s.addSupplierQuote);
  const d = (c?: number) => (c == null ? "" : (c / 100).toFixed(0));
  const [f, setF] = useState({
    unit1: d(existing?.unit1), unit5: d(existing?.unit5), unit25: d(existing?.unit25), unit100: d(existing?.unit100),
    cad: d(existing?.cad), sample: d(existing?.sample), leadDays: String(existing?.leadDays ?? ""), warrantyMonths: String(existing?.warrantyMonths ?? ""),
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f, v: string) => {
    setSaved(false);
    setTouched((t) => ({ ...t, [k]: true }));
    setF((p) => {
      const n = { ...p, [k]: v };
      if (k === "unit1") {
        const u = Number(v);
        if (Number.isFinite(u) && u > 0) {
          if (!touched.unit5) n.unit5 = String(Math.round(u * 0.94));
          if (!touched.unit25) n.unit25 = String(Math.round(u * 0.88));
          if (!touched.unit100) n.unit100 = String(Math.round(u * 0.82));
          if (!touched.sample) n.sample = String(Math.round(u * 1.1));
        }
      }
      return n;
    });
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const c = { unit1: toCents(f.unit1), unit5: toCents(f.unit5), unit25: toCents(f.unit25), unit100: toCents(f.unit100), cad: toCents(f.cad), sample: toCents(f.sample) };
    const lead = Number(f.leadDays);
    const war = Number(f.warrantyMonths);
    if (Object.values(c).some((x) => x == null) || !c.unit1) return setErr("Enter a valid USD amount in every price field.");
    if (!(lead > 0 && lead <= 180) || !Number.isInteger(lead)) return setErr("Lead time must be a whole number of working days (1–180).");
    if (!(war >= 0 && war <= 120) || !Number.isInteger(war)) return setErr("Warranty must be a whole number of months (0–120).");
    if (c.unit5! > c.unit1! || c.unit25! > c.unit5! || c.unit100! > c.unit25!) return setErr("Quantity-break prices should not increase with volume.");
    setErr("");
    add({ supplierId: ME, ref: line.ref, unit1: c.unit1!, unit5: c.unit5!, unit25: c.unit25!, unit100: c.unit100!, cad: c.cad!, sample: c.sample!, leadDays: lead, warrantyMonths: war, submittedAt: new Date().toISOString().slice(0, 10), status: "submitted" });
    setSaved(true);
  };
  const fld = (k: keyof typeof f, label: string, suffix = "USD") => (
    <label className="block">
      <span className="muted text-[0.72rem] block mb-1">
        {label} <span className="opacity-70">({suffix})</span>
      </span>
      <input className="in" inputMode="decimal" value={f[k]} onChange={(e) => set(k, e.target.value)} aria-label={`${line.ref} ${label}`} required />
    </label>
  );
  return (
    <form onSubmit={submit} className="mt-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {fld("unit1", "Unit @ 1")}
        {fld("unit5", "Unit @ 5")}
        {fld("unit25", "Unit @ 25")}
        {fld("unit100", "Unit @ 100")}
        {fld("cad", "CAD")}
        {fld("sample", "Sample")}
        {fld("leadDays", "Lead time", "working days")}
        {fld("warrantyMonths", "Warranty", "months")}
      </div>
      {err && <p role="alert" className="mt-2 text-[0.8rem]" style={{ color: "#a3311b" }}>{err}</p>}
      <div className="mt-3 flex items-center gap-3 flex-wrap">
        <button className="b b-primary" type="submit">{existing ? "Update quotation" : "Submit quotation"}</button>
        {(saved || existing?.status === "submitted") && <span className="tag" data-tone="go">Saved — visible to operations</span>}
        <span className="muted text-[0.75rem]">Demo: nothing is sent outside this browser.</span>
      </div>
    </form>
  );
}

export default function Page() {
  const hydrated = useHydrated();
  const quotes = useStore((s) => s.supplierQuotes);
  const [open, setOpen] = useState<string | null>("R01");
  return (
    <BackOffice area="Supplier" nav={SUPPLIER_NAV} title="Requests for quotation">
      <div className="panel mb-4">
        <div className="panel-b flex flex-wrap gap-x-8 gap-y-2 items-center">
          <div><div className="muted text-[0.72rem]">RFQ</div><strong>RFQ-2026-001</strong> <span className="tag" data-tone="demo">SAMPLE</span></div>
          <div><div className="muted text-[0.72rem]">Responding as</div>{ME} · {ME_NAME}</div>
          <div><div className="muted text-[0.72rem]">Lines</div>{RFQ_LINES.length} reference products</div>
          <div><div className="muted text-[0.72rem]">Quoted</div>{hydrated ? quotes.filter((q) => q.supplierId === ME && q.status === "submitted").length : "–"} of {RFQ_LINES.length} submitted by you</div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="space-y-3">
          {RFQ_LINES.map((line) => {
            const piece = pieceById(line.ref);
            const mine = hydrated ? quotes.find((q) => q.supplierId === ME && q.ref === line.ref) : undefined;
            const isOpen = open === line.ref;
            return (
              <section key={line.ref} className="panel">
                <div className="panel-h">
                  <div>
                    <h2>{line.ref} — {line.name}</h2>
                    <div className="muted">{line.spec}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {mine ? (
                      <span className="tag" data-tone={mine.status === "submitted" ? "go" : "demo"}>
                        {mine.status === "submitted" ? `Submitted ${mine.submittedAt} · ${usd(mine.unit1)}` : `Pre-filled sample · ${usd(mine.unit1)}`}
                      </span>
                    ) : (
                      <span className="tag" data-tone="wait">Awaiting your quotation</span>
                    )}
                    {piece && <Link className="b" href={`/shop/${piece.slug}`}>View blueprint</Link>}
                    <button className="b" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : line.ref)}>{isOpen ? "Hide" : "Quote"}</button>
                  </div>
                </div>
                {isOpen && (
                  <div className="panel-b">
                    {piece && (
                      <div className="tbl-wrap">
                        <table>
                          <tbody>
                            <tr><th style={{ width: 170 }}>Metal</th><td>{METALS[piece.spec.metal].label}, {piece.spec.finish} finish</td></tr>
                            {piece.spec.ringSize != null && <tr><th>Ring size</th><td>US {piece.spec.ringSize} reference (final size confirmed per order)</td></tr>}
                            <tr><th>Band (concept)</th><td>{piece.spec.bandWidth} × {piece.spec.bandThickness} mm — unvalidated concept dimensions</td></tr>
                            {piece.spec.chainLength && <tr><th>Chain</th><td>{piece.spec.chainLength} cm</td></tr>}
                            {piece.spec.stones.map((s, i) => (
                              <tr key={i}><th>Stone — {s.role}</th><td>{s.qty} × {s.carat} ct {STONES[s.kind].label.toLowerCase()}, {s.shape}, {s.setting} set</td></tr>
                            ))}
                            {piece.spec.stones.length === 0 && <tr><th>Stones</th><td>None</td></tr>}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <p className="muted text-[0.75rem] mt-2">Concept specification — not a professionally approved production file. Quote on the basis that CAD is produced and approved before manufacture.</p>
                    {hydrated && <QuoteForm key={line.ref + (mine?.submittedAt ?? "") + (mine?.status ?? "")} line={line} existing={mine} />}
                  </div>
                )}
              </section>
            );
          })}
        </div>
        <aside className="panel">
          <div className="panel-h"><h2>Requirements for every line</h2></div>
          <div className="panel-b space-y-3">
            {REQUIREMENTS.map(([k, v]) => (
              <div key={k}><div className="font-medium">{k}</div><div className="muted">{v}</div></div>
            ))}
          </div>
        </aside>
      </div>
    </BackOffice>
  );
}
