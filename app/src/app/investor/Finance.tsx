"use client";
import { useMemo, useState } from "react";
import { BUDGETS, SCENARIOS_10K, breakEvenOrders, contributionPerOrder, ordersCurve, project, runScenario } from "@/lib/finance";

const $ = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
const signed = (n: number) => ({ color: n < 0 ? "var(--accent)" : "var(--ink)" });

function Slider({ label, value, set, min, max, step, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; fmt: (n: number) => string }) {
  return (
    <label className="block">
      <span className="flex justify-between label label-ink">
        <span>{label}</span>
        <span>{fmt(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="w-full mt-2" style={{ accentColor: "var(--ink)" }} />
    </label>
  );
}

export default function Finance() {
  const [cap, setCap] = useState<"10k" | "20k" | "50k">("20k");
  const budget = BUDGETS[cap];
  const total = budget.reduce((n, [, v]) => n + v, 0);

  const [aov, setAov] = useState(1300);
  const [cost, setCost] = useState(650);
  const [cpc, setCpc] = useState(1.8);
  const [conv, setConv] = useState(0.0075);
  const unit = { aov, directCost: cost, paymentRate: 0.03, royaltyRate: 0.05, reserveRate: 0.05, serviceCost: 30 };
  const live = runScenario({ id: "live", label: "Yours", unit, marketing: 4000, cpc, conversion: conv, leadHandling: 700, otherLaunch: 5000 });
  const base = { aov: 1300, directCost: 650, paymentRate: 0.03, royaltyRate: 0.05, reserveRate: 0.05, serviceCost: 30 };
  const curve = ordersCurve(17000, base, [10, 25, 40, 75, 100]);

  const [months, setMonths] = useState<12 | 36>(12);
  const [growth, setGrowth] = useState(0.12);
  const [cac, setCac] = useState(235);
  const [fixed, setFixed] = useState(1500);
  const [m1, setM1] = useState(6);
  const rows = useMemo(
    () => project({ months, startingCash: cap === "10k" ? 10000 : cap === "20k" ? 20000 : 50000, ordersMonth1: m1, monthlyGrowth: growth, unit, cac, fixedMonthly: fixed, supplierPrepay: 0.5, refundRate: 0.05 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [months, growth, cac, fixed, m1, cap, aov, cost],
  );
  const lo = Math.min(0, ...rows.map((r) => r.cash));
  const hi = Math.max(1, ...rows.map((r) => r.cash));
  const W = 1000;
  const H = 300;
  const x = (i: number) => (i / (rows.length - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const path = rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(r.cash).toFixed(1)}`).join(" ");
  const trough = rows.reduce((a, b) => (b.cash < a.cash ? b : a));
  const firstPos = rows.find((r) => r.net > 0);

  return (
    <div>
      {/* allocation */}
      <div className="grid-12 gap-y-8">
        <div className="col-span-12 lg:col-span-4">
          <p className="label">Capital considered</p>
          <div className="flex gap-2 mt-3" role="group" aria-label="Capital scenario">
            {(["10k", "20k", "50k"] as const).map((c) => (
              <button key={c} className="chip" aria-pressed={cap === c} onClick={() => setCap(c)}>
                ${c}
              </button>
            ))}
          </div>
          <p className="prose-body text-[0.92rem] mt-5">
            {cap === "50k"
              ? "An expansion case, not a request. It buys a second supplier, real insurance and legal work, and marketing released in stages only as conversion is proven."
              : "Assumes founder-led development and operations, no founder salary, and existing software. Reserves are cash held back, not spending."}
          </p>
        </div>
        <ul className="col-span-12 lg:col-span-7 lg:col-start-6">
          {budget.map(([l, v]) => (
            <li key={l} className="py-3 rule">
              <div className="flex justify-between text-[0.95rem]">
                <span>{l}</span>
                <span className="font-mono text-[0.82rem]">{$(v)} · {Math.round((v / total) * 100)}%</span>
              </div>
              <div className="mt-2 h-[3px]" style={{ background: "var(--line)" }}>
                <div style={{ width: `${(v / budget.reduce((m, [, q]) => Math.max(m, q), 0)) * 100}%`, height: "100%", background: "var(--ink)", transition: "width .5s" }} />
              </div>
            </li>
          ))}
          <li className="py-3 rule flex justify-between font-medium" style={{ borderTopColor: "var(--ink)" }}>
            <span>Total</span>
            <span className="font-mono text-[0.86rem]">{$(total)}</span>
          </li>
        </ul>
      </div>

      {/* 90-day scenarios */}
      <h3 className="display d-sm mt-[clamp(4rem,7vw,6rem)]">First ninety days on $10,000</h3>
      <div className="overflow-x-auto mt-6">
        <table className="w-full text-[0.9rem] min-w-[640px]" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr className="label text-left">
              {["Scenario", "Clicks", "Orders", "AOV", "Contribution / order", "CAC", "GMV", "Result"].map((h, i) => (
                <th key={h} className={`font-normal py-2 ${i ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCENARIOS_10K.map((s) => {
              const r = runScenario(s);
              return (
                <tr key={s.id} className="rule">
                  <td className="py-3">{s.label}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{r.clicks.toLocaleString()}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{r.orders}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{$(s.unit.aov)}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{$(r.contributionPerOrder)}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{r.cac ? $(r.cac) : "—"}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem]">{$(r.gmv)}</td>
                  <td className="py-3 text-right font-mono text-[0.8rem] font-semibold" style={signed(r.result)}>{$(r.result)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="label mt-3">$4,000 marketing + lead handling + $5,000 other launch spend. The zero-sales row is the real downside: the money is spent and nothing comes back.</p>

      {/* sliders */}
      <div className="grid-12 gap-y-8 mt-[clamp(3.5rem,6vw,5rem)]">
        <div className="col-span-12 lg:col-span-5 space-y-6">
          <p className="label">Move the assumptions</p>
          <Slider label="Average order value" value={aov} set={setAov} min={600} max={3000} step={50} fmt={$} />
          <Slider label="Direct cost per order" value={cost} set={setCost} min={300} max={1800} step={25} fmt={$} />
          <Slider label="Cost per click" value={cpc} set={setCpc} min={0.6} max={6} step={0.1} fmt={(n) => `$${n.toFixed(2)}`} />
          <Slider label="Click → order conversion" value={conv} set={setConv} min={0} max={0.02} step={0.0005} fmt={(n) => `${(n * 100).toFixed(2)}%`} />
          <p className="text-[0.82rem]" style={{ color: "var(--muted)" }}>
            An industry search benchmark (apparel, fashion &amp; jewelry, 2026 edition, per search excerpt) reports $4.44 CPC and 4.5% conversion — but that conversion is mostly leads, not purchases of a $1,300 ring.
          </p>
        </div>
        <dl className="col-span-12 lg:col-span-6 lg:col-start-7 grid grid-cols-2 gap-x-8 gap-y-8 content-start" aria-live="polite">
          {[
            ["Contribution per order", $(live.contributionPerOrder), live.contributionPerOrder],
            ["Orders from $4,000 of clicks", String(live.orders), 1],
            ["Acquisition cost per order", live.cac ? $(live.cac) : "—", live.cac && live.cac > live.contributionPerOrder ? -1 : 1],
            ["Ninety-day result", $(live.result), live.result],
          ].map(([l, v, n]) => (
            <div key={l as string}>
              <dt className="label">{l}</dt>
              <dd className="display d-md mt-1" style={signed(n as number)}>{v}</dd>
            </div>
          ))}
          <p className="col-span-2 text-[0.9rem]" style={{ color: "var(--muted)" }}>
            {live.cac && live.cac > live.contributionPerOrder
              ? "At these inputs each order costs more to acquire than it contributes. Paid acquisition alone does not work here — which is why access to an existing luxury clientele matters more than capital."
              : "At these inputs an order contributes more than it costs to acquire. Whether real traffic behaves this way is the first thing the money is meant to find out."}
          </p>
        </dl>
      </div>

      {/* $20k curve */}
      <h3 className="display d-sm mt-[clamp(4rem,7vw,6rem)]">$20,000: result by orders delivered</h3>
      <div className="grid grid-cols-2 sm:grid-cols-5 mt-6">
        {curve.map((c) => (
          <div key={c.orders} className="py-4 pr-4 rule">
            <p className="label">{c.orders} orders</p>
            <p className="display d-sm mt-2" style={signed(c.result)}>{$(c.result)}</p>
          </div>
        ))}
      </div>
      <p className="prose-body text-[0.92rem] mt-4">
        $17,000 deployed, $3,000 held in reserve, $451 contribution per order. Break-even at <strong>{breakEvenOrders(17000, base)} orders</strong>. Contribution check: {$(contributionPerOrder(base))} = $1,300 − $650 − 13% of revenue − $30.
      </p>

      {/* projection */}
      <div className="flex flex-wrap items-end justify-between gap-4 mt-[clamp(4rem,7vw,6rem)]">
        <h3 className="display d-sm">Cash balance, month by month</h3>
        <div className="flex gap-2" role="group" aria-label="Horizon">
          {([12, 36] as const).map((m) => (
            <button key={m} className="chip" aria-pressed={months === m} onClick={() => setMonths(m)}>
              {m} months
            </button>
          ))}
        </div>
      </div>
      <div className="grid-12 gap-y-8 mt-6">
        <div className="col-span-12 lg:col-span-8">
          <svg viewBox={`-4 -12 ${W + 8} ${H + 24}`} className="w-full h-auto" role="img" aria-label={`Projected cash balance over ${months} months, ending at ${$(rows[rows.length - 1].cash)}`} preserveAspectRatio="none" style={{ aspectRatio: "10 / 3.6" }}>
            <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
            <path d={path} fill="none" stroke="var(--ink)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex justify-between label mt-2">
            <span>Month 1 · {$(rows[0].cash)}</span>
            <span>Lowest · month {trough.month} · {$(trough.cash)}</span>
            <span>Month {months} · {$(rows[rows.length - 1].cash)}</span>
          </div>
          <p className="text-[0.88rem] mt-4" style={{ color: "var(--muted)" }}>
            Dashed line is zero. {trough.cash < 0 ? `This path runs out of cash in month ${rows.find((r) => r.cash < 0)!.month} — it needs more capital, cheaper acquisition or slower fixed costs.` : "This path never runs out of cash."}{" "}
            {firstPos ? `First month with positive net: ${firstPos.month}.` : "No month reaches positive net at these inputs."} Month {months}: {rows[rows.length - 1].orders} orders, {$(rows[rows.length - 1].gmv)} GMV.
          </p>
        </div>
        <div className="col-span-12 lg:col-span-3 lg:col-start-10 space-y-5">
          <Slider label="Orders in month one" value={m1} set={setM1} min={0} max={40} step={1} fmt={String} />
          <Slider label="Monthly order growth" value={growth} set={setGrowth} min={0} max={0.3} step={0.01} fmt={(n) => `${Math.round(n * 100)}%`} />
          <Slider label="Acquisition cost / order" value={cac} set={setCac} min={0} max={800} step={5} fmt={$} />
          <Slider label="Fixed costs / month" value={fixed} set={setFixed} min={0} max={12000} step={100} fmt={$} />
        </div>
      </div>

      <ul className="grid md:grid-cols-3 gap-x-10 gap-y-4 mt-12 text-[0.88rem]" style={{ color: "var(--muted)" }}>
        <li className="rule pt-3">Excludes founder salaries and income taxes. Uses 5% refunds and the unit economics set above.</li>
        <li className="rule pt-3">A refundable deposit is a liability until it is credited or returned. It is never counted as revenue here.</li>
        <li className="rule pt-3">GMV is what customers pay. Recognised revenue and gross profit depend on principal-versus-agent treatment — to be settled with an accountant.</li>
      </ul>
    </div>
  );
}
