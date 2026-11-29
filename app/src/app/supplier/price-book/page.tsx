"use client";
import { useState } from "react";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { useStore, type PriceRow } from "@/lib/store";
import { SUPPLIER_NAV, toCents } from "../_shared";

const BASES = ["per gram", "per stone", "fixed", "surcharge %", "per carat", "per cm"];
const show = (r: Pick<PriceRow, "basis" | "cents">) => (r.basis === "surcharge %" ? `${(r.cents / 100).toFixed(0)}%` : usd(r.cents, 2));

/** Minimal CSV line parser with quoted-field support. */
function parseLine(line: string) {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') (cur += '"'), i++;
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") (out.push(cur.trim()), (cur = ""));
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function Row({ r }: { r: PriceRow }) {
  const update = useStore((s) => s.updatePrice);
  const [v, setV] = useState((r.cents / 100).toFixed(2));
  const cents = toCents(v);
  const changed = cents != null && cents !== r.cents;
  const prev = r.history[r.history.length - 1];
  const expired = r.validUntil < new Date().toISOString().slice(0, 10);
  return (
    <tr>
      <td className="muted">{r.id}</td>
      <td>{r.item}</td>
      <td>{r.basis}</td>
      <td className="num">{show(r)}</td>
      <td className="num muted">{prev ? `${show({ basis: r.basis, cents: prev.cents })} · ${prev.at}` : "—"}</td>
      <td>{r.validUntil} {expired && <span className="tag" data-tone="stop">expired</span>}</td>
      <td>
        <div className="flex gap-2 items-center">
          <input className="in" style={{ width: 96 }} inputMode="decimal" value={v} onChange={(e) => setV(e.target.value)} aria-label={`New price for ${r.item}`} />
          <button className="b" disabled={!changed} onClick={() => cents != null && update(r.id, cents)}>Save</button>
        </div>
      </td>
    </tr>
  );
}

export default function Page() {
  const hydrated = useHydrated();
  const rows = useStore((s) => s.priceRows);
  const [csv, setCsv] = useState("");
  const [report, setReport] = useState<{ ok: number; errors: string[] } | null>(null);

  const importCsv = () => {
    const errors: string[] = [];
    const add: PriceRow[] = [];
    const existing = useStore.getState().priceRows;
    let n = existing.reduce((m, r) => Math.max(m, Number(r.id.replace(/\D/g, "")) || 0), 0);
    csv.split(/\r?\n/).forEach((raw, i) => {
      const line = raw.trim();
      if (!line) return;
      const cols = parseLine(line);
      if (i === 0 && /^item$/i.test(cols[0] ?? "")) return; // header
      const ln = `Line ${i + 1}`;
      if (cols.length !== 4) return void errors.push(`${ln}: expected 4 columns, found ${cols.length}.`);
      const [item, basisRaw, price, valid] = cols;
      const basis = basisRaw.toLowerCase();
      if (item.length < 3 || item.length > 120) return void errors.push(`${ln}: item must be 3–120 characters.`);
      if (!BASES.includes(basis)) return void errors.push(`${ln}: basis "${basisRaw}" is not one of ${BASES.join(", ")}.`);
      const cents = toCents(price);
      if (cents == null || cents === 0 || cents > 100_000_00) return void errors.push(`${ln}: price "${price}" is not a valid positive amount.`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valid) || Number.isNaN(Date.parse(valid))) return void errors.push(`${ln}: valid_until must be YYYY-MM-DD.`);
      if ([...existing, ...add].some((r) => r.item.toLowerCase() === item.toLowerCase() && r.basis === basis)) return void errors.push(`${ln}: "${item}" (${basis}) already exists — edit the row instead.`);
      add.push({ id: `PR-${++n}`, item, basis, cents, validUntil: valid, history: [] });
    });
    if (add.length) useStore.setState({ priceRows: [...existing, ...add] });
    setReport({ ok: add.length, errors });
    if (add.length && !errors.length) setCsv("");
  };

  return (
    <BackOffice area="Supplier" nav={SUPPLIER_NAV} title="Price book">
      <div className="panel mb-4">
        <div className="panel-b grid grid-cols-1 md:grid-cols-2 gap-4">
          <p>
            <strong>Pure-metal benchmark ≠ your price.</strong> <span className="muted">A spot quotation is for pure metal per troy ounce. The rows below are what you actually charge: alloy price per gram for the stated karat, including alloying and fabrication, before casting loss. We store both and never substitute one for the other.</span>
          </p>
          <p className="muted">
            Every change is kept in price history. Quotes already accepted by a customer keep an immutable snapshot of the prices in force at the time. Rows past their validity date are not used for confirmed quotes. <span className="tag" data-tone="demo">SAMPLE DATA</span>
          </p>
        </div>
      </div>
      <div className="panel mb-4">
        <div className="panel-h"><h2>Current prices</h2><span className="muted">{hydrated ? rows.length : "–"} rows</span></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>ID</th><th>Item</th><th>Basis</th><th className="num">Current</th><th className="num">Previous</th><th>Valid until</th><th>Update (USD or %)</th></tr></thead>
            <tbody>{hydrated && rows.map((r) => <Row key={r.id + r.cents} r={r} />)}</tbody>
          </table>
        </div>
      </div>
      <div className="panel">
        <div className="panel-h"><h2>Import rows from CSV</h2><span className="muted">item,basis,price_usd,valid_until</span></div>
        <div className="panel-b">
          <textarea className="in" rows={5} style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem" }} value={csv} onChange={(e) => setCsv(e.target.value)} aria-label="Paste CSV"
            placeholder={'item,basis,price_usd,valid_until\n"Platinum 950 — casting grain",per gram,52.40,2026-12-31\nEngraving — up to 20 characters,fixed,18,2027-01-31'} />
          <div className="mt-3 flex gap-3 items-center flex-wrap">
            <button className="b b-primary" disabled={!csv.trim()} onClick={importCsv}>Validate &amp; import</button>
            <span className="muted text-[0.75rem]">Allowed basis values: {BASES.join(" · ")}. For surcharge %, the price column is the percentage.</span>
          </div>
          {report && (
            <div className="mt-3" role="status">
              <span className="tag" data-tone={report.ok ? "go" : "wait"}>{report.ok} row{report.ok === 1 ? "" : "s"} imported</span>
              {report.errors.length > 0 && (
                <ul className="mt-2 space-y-1" style={{ color: "#a3311b" }}>{report.errors.map((e) => <li key={e}>{e}</li>)}</ul>
              )}
            </div>
          )}
        </div>
      </div>
    </BackOffice>
  );
}
