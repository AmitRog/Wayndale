"use client";
import { useState } from "react";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { useStore } from "@/lib/store";
import { STALE_HOURS, isStale, type StoneRow } from "@/lib/suppliers";
import { ME, ME_NAME, SUPPLIER_NAV, toCents } from "../_shared";

const KINDS = ["Laboratory-grown diamond", "Natural diamond", "Blue sapphire (heated)", "Blue sapphire (unheated)", "Ruby (heated)", "Emerald (oiled)"];
const SHAPES = ["Round", "Oval", "Emerald", "Pear", "Cushion", "Baguette"];
const blank = { sku: "", kind: KINDS[0], shape: SHAPES[0], carat: "", colour: "", clarity: "", lab: "—", report: "", wholesale: "", status: "available" as StoneRow["status"] };

export default function Page() {
  const hydrated = useHydrated();
  const all = useStore((s) => s.stones);
  const addStone = useStore((s) => s.addStone);
  const [f, setF] = useState(blank);
  const [err, setErr] = useState("");
  const mine = all.filter((s) => s.supplierId === ME);
  const set = (k: keyof typeof blank, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const carat = Number(f.carat);
    const wholesale = toCents(f.wholesale);
    const sku = f.sku.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,24}$/.test(sku)) return setErr("SKU: 4–24 letters, digits or hyphens.");
    if (all.some((s) => s.sku === sku)) return setErr("That SKU already exists.");
    if (!(carat > 0 && carat <= 30)) return setErr("Carat weight must be between 0 and 30.");
    if (!f.colour.trim() || !f.clarity.trim()) return setErr("Colour and clarity are required (use the supplier's own description for coloured stones).");
    if (!wholesale) return setErr("Enter a wholesale price in USD.");
    setErr("");
    addStone({ sku, supplierId: ME, kind: f.kind, shape: f.shape, carat, colour: f.colour.trim(), clarity: f.clarity.trim(), lab: f.lab, report: f.report.trim() || (f.lab === "—" ? "supplier declaration" : "not provided"), wholesale, status: f.status, updatedAt: new Date().toISOString() });
    setF(blank);
  };
  const reconfirm = () => {
    const now = new Date().toISOString();
    useStore.setState({ stones: useStore.getState().stones.map((s) => (s.supplierId === ME ? { ...s, updatedAt: now } : s)) });
  };

  return (
    <BackOffice area="Supplier" nav={SUPPLIER_NAV} title="Stone inventory" actions={<button className="b" onClick={reconfirm}>Re-confirm all as current</button>}>
      <p className="muted mb-4 max-w-[60em]">
        Inventory for {ME} · {ME_NAME}. Rows not refreshed within {STALE_HOURS} hours are flagged stale and are never offered to customers as confirmed availability. <span className="tag" data-tone="demo">SAMPLE DATA</span>
      </p>
      <div className="panel mb-4">
        <div className="panel-h"><h2>Your stones</h2><span className="muted">{hydrated ? mine.length : "–"} rows</span></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>SKU</th><th>Type</th><th>Shape</th><th className="num">Carat</th><th>Colour</th><th>Clarity</th><th>Lab</th><th>Report</th><th className="num">Wholesale</th><th>Status</th><th>Freshness</th></tr></thead>
            <tbody>
              {hydrated && mine.map((s) => {
                const stale = isStale(s.updatedAt);
                return (
                  <tr key={s.sku}>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem" }}>{s.sku}</td>
                    <td>{s.kind}</td><td>{s.shape}</td><td className="num">{s.carat.toFixed(2)}</td><td>{s.colour}</td><td>{s.clarity}</td><td>{s.lab}</td>
                    <td className="muted">{s.report}</td>
                    <td className="num">{usd(s.wholesale)}</td>
                    <td><span className="tag" data-tone={s.status === "available" ? "go" : s.status === "reserved" ? "wait" : undefined}>{s.status}</span></td>
                    <td>{stale ? <span className="tag" data-tone="stop">stale — not treated as available</span> : <span className="tag" data-tone="go">current</span>}<div className="muted text-[0.7rem] mt-1">{s.updatedAt.slice(0, 16).replace("T", " ")} UTC</div></td>
                  </tr>
                );
              })}
              {hydrated && mine.length === 0 && <tr><td colSpan={11} className="muted">No stones listed yet. Add one below.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <form className="panel" onSubmit={submit}>
        <div className="panel-h"><h2>Add a stone</h2></div>
        <div className="panel-b">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <label><span className="muted text-[0.72rem] block mb-1">SKU</span><input className="in" value={f.sku} onChange={(e) => set("sku", e.target.value)} required /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Type &amp; treatment</span><select className="in" value={f.kind} onChange={(e) => set("kind", e.target.value)}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
            <label><span className="muted text-[0.72rem] block mb-1">Shape</span><select className="in" value={f.shape} onChange={(e) => set("shape", e.target.value)}>{SHAPES.map((k) => <option key={k}>{k}</option>)}</select></label>
            <label><span className="muted text-[0.72rem] block mb-1">Carat</span><input className="in" inputMode="decimal" value={f.carat} onChange={(e) => set("carat", e.target.value)} required /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Wholesale (USD)</span><input className="in" inputMode="decimal" value={f.wholesale} onChange={(e) => set("wholesale", e.target.value)} required /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Colour</span><input className="in" value={f.colour} onChange={(e) => set("colour", e.target.value)} required /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Clarity</span><input className="in" value={f.clarity} onChange={(e) => set("clarity", e.target.value)} required /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Laboratory</span><select className="in" value={f.lab} onChange={(e) => set("lab", e.target.value)}>{["—", "GIA", "IGI", "GCAL", "HRD", "Other"].map((k) => <option key={k}>{k}</option>)}</select></label>
            <label><span className="muted text-[0.72rem] block mb-1">Report number (optional)</span><input className="in" value={f.report} onChange={(e) => set("report", e.target.value)} placeholder="leave blank if none" /></label>
            <label><span className="muted text-[0.72rem] block mb-1">Status</span><select className="in" value={f.status} onChange={(e) => set("status", e.target.value)}>{["available", "reserved", "sold"].map((k) => <option key={k}>{k}</option>)}</select></label>
          </div>
          {err && <p role="alert" className="mt-2" style={{ color: "#a3311b" }}>{err}</p>}
          <div className="mt-3 flex gap-3 items-center flex-wrap">
            <button className="b b-primary" type="submit">Add to inventory</button>
            <span className="muted text-[0.75rem]">A report number you enter is recorded as a supplier declaration until we verify it with the issuing laboratory. Blank is shown as “not provided”.</span>
          </div>
        </div>
      </form>
    </BackOffice>
  );
}
