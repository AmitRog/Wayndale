"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { MACHINES, customerSummary, human, nextStates, productionBlockers, shippingBlockers, type MachineName } from "@/lib/machines";
import { accrue, reverse } from "@/lib/royalties";
import { useStore } from "@/lib/store";
import { METALS, STONES } from "@/lib/types";
import { OPS_NAV, TRACKS, toneOf, when } from "../../_shared";

const ACTOR: Record<MachineName, string> = { design: "reviewer", quote: "operations", deposit: "finance", kit: "operations", measurement: "operations", payment: "finance", production: "workshop", qc: "quality control", shipping: "logistics" };
/** transitions that belong to the customer; ops may record them on the customer's behalf in the demo */
const CUSTOMER_STEP = new Set(["quote:accepted", "quote:declined", "kit:requested", "kit:skipped", "measurement:submitted", "design:cad_approved", "design:submitted"]);

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const o = useStore((s) => s.orders.find((x) => x.id === id));
  const move = useStore((s) => s.move);
  const patch = useStore((s) => s.patchOrder);
  const addNote = useStore((s) => s.note);
  const [text, setText] = useState("");
  const [flash, setFlash] = useState("");

  if (!hydrated) return <BackOffice area="Operations" nav={OPS_NAV} title="Order"><p className="muted">Loading…</p></BackOffice>;
  if (!o) return <BackOffice area="Operations" nav={OPS_NAV} title="Order not found"><div className="panel panel-b">No order {id} in this browser’s demo store. <Link className="underline" href="/ops/orders">Back to orders</Link></div></BackOffice>;

  const prodB = productionBlockers(o.states);
  const shipB = shippingBlockers(o.states);
  const blockersFor = (t: MachineName): string[] => {
    if (t === "production" && o.states.production === "not_started") return prodB;
    if (t === "shipping" && o.states.shipping === "not_ready") return shipB;
    if (t === "qc" && o.states.qc === "pending" && o.states.production !== "complete") return ["Production is not complete."];
    return [];
  };
  const disabledWhy = (t: MachineName, to: string): string | null => {
    if (t === "payment" && (to === "balance_due" || to === "paid") && o.states.quote !== "accepted") return "Quote not accepted";
    if (t === "design" && to === "cad_in_progress" && o.states.quote !== "accepted") return "CAD starts only after the quote is accepted";
    if (t === "deposit" && to === "credited" && o.states.quote !== "accepted") return "Credit only against an accepted quote";
    return null;
  };

  const go = (t: MachineName, to: string) => {
    const customer = CUSTOMER_STEP.has(`${t}:${to}`);
    if (!move(o.id, t, to, customer ? "operations (on customer's behalf)" : ACTOR[t], `${MACHINES[t].label}: ${human(to).toLowerCase()}`)) return setFlash("That transition is not allowed from the current state.");
    setFlash("");
    if (t === "qc" && to === "passed") {
      const serial = `WD-${o.id}`;
      patch(o.id, { passportSerial: serial });
      addNote(o.id, `Digital passport ${serial} issued (demo record)`, "system");
    }
    if (t === "payment" && to === "paid" && o.creator !== "house") {
      const eligible = o.confirmedPrice ?? o.estimate.price;
      const before = useStore.getState().ledger;
      const after = accrue(before, { orderId: o.id, designId: o.designId, creator: o.creator, eligibleCents: eligible, referred: false, at: new Date().toISOString().slice(0, 10) });
      if (after !== before) {
        useStore.setState({ ledger: after });
        addNote(o.id, `Royalty accrued (pending) for ${o.creator}: ${usd(after[after.length - 1].cents, 2)} on ${usd(eligible)} eligible revenue`, "system");
      }
    }
    if (t === "payment" && to === "refunded") {
      const before = useStore.getState().ledger;
      const after = reverse(before, o.id, new Date().toISOString().slice(0, 10), "Order refunded");
      if (after !== before) (useStore.setState({ ledger: after }), addNote(o.id, "Creator royalty reversed following refund", "system"));
    }
    if (t === "quote" && to === "accepted" && o.states.deposit === "held") move(o.id, "deposit", "credited", "finance", "Reservation deposit credited against the order");
    if (t === "quote" && (to === "declined" || to === "expired") && o.states.deposit === "held") move(o.id, "deposit", "refunded", "finance", "Reservation deposit refunded (demo — no money moved)");
  };

  const sum = customerSummary(o.states);
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title={`${o.id} · ${o.designName}`} actions={<><Link className="b" href="/ops/orders">All orders</Link>{o.passportSerial && <Link className="b b-primary" href={`/passport/${o.passportSerial}`}>Passport {o.passportSerial}</Link>}</>}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          {flash && <div className="panel panel-b" role="alert" style={{ color: "#a3311b" }}>{flash}</div>}
          {(o.states.production === "not_started" && prodB.length > 0 && o.states.quote === "accepted") && (
            <div className="panel panel-b"><strong>Production is blocked</strong><ul className="mt-1 space-y-1">{prodB.map((b) => <li key={b}><span className="tag" data-tone="stop">blocker</span> {b}</li>)}</ul></div>
          )}
          <div className="panel">
            <div className="panel-h"><h2>State machines</h2><span className="muted">one track per concern — no single order status</span></div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Track</th><th>Current state</th><th>Allowed next step</th></tr></thead>
                <tbody>
                  {TRACKS.map((t) => {
                    const cur = o.states[t];
                    const nx = nextStates(t, cur);
                    const blockers = blockersFor(t);
                    return (
                      <tr key={t}>
                        <td style={{ whiteSpace: "nowrap" }}><strong>{MACHINES[t].label}</strong></td>
                        <td><span className="tag" data-tone={toneOf(cur, t)}>{human(cur)}</span></td>
                        <td>
                          {nx.length === 0 ? <span className="muted">— final</span> : (
                            <div className="flex gap-2 flex-wrap items-center">
                              {nx.map((to) => {
                                const why = blockers.length ? blockers[0] : disabledWhy(t, to);
                                return <button key={to} className="b" disabled={!!why} title={why ?? undefined} onClick={() => go(t, to)}>→ {human(to)}{CUSTOMER_STEP.has(`${t}:${to}`) ? " *" : ""}</button>;
                              })}
                            </div>
                          )}
                          {blockers.length > 0 && <ul className="mt-2 space-y-1 text-[0.76rem]" style={{ color: "#a3311b" }}>{blockers.map((b) => <li key={b}>{b}</li>)}</ul>}
                          {blockers.length === 0 && nx.map((to) => disabledWhy(t, to)).filter(Boolean).slice(0, 1).map((w) => <div key={w} className="muted text-[0.74rem] mt-1">{w}.</div>)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="panel-b muted text-[0.74rem]">* Customer action — recorded here on the customer’s behalf for demonstration. Demo mode never charges a card, contacts a supplier or ships anything.</div>
          </div>
          <div className="panel">
            <div className="panel-h"><h2>Timeline</h2><span className="muted">{o.timeline.length} events</span></div>
            <div className="tbl-wrap">
              <table><tbody>
                {[...o.timeline].reverse().map((e, i) => (
                  <tr key={i}><td className="muted" style={{ whiteSpace: "nowrap", width: 150 }}>{when(e.at)}</td><td style={{ width: 110 }}><span className="tag">{e.track}</span></td><td>{e.text}</td><td className="muted" style={{ whiteSpace: "nowrap" }}>{e.by}</td></tr>
                ))}
              </tbody></table>
            </div>
            <form className="panel-b flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) (addNote(o.id, text.trim(), "operations (internal)"), setText("")); }}>
              <input className="in" placeholder="Internal note (not shown to the customer)" value={text} onChange={(e) => setText(e.target.value)} aria-label="Internal note" />
              <button className="b" type="submit" disabled={!text.trim()}>Add note</button>
            </form>
          </div>
        </div>
        <aside className="space-y-4">
          <div className="panel">
            <div className="panel-h"><h2>Order</h2>{o.sample && <span className="tag" data-tone="demo">SAMPLE</span>}</div>
            <div className="panel-b space-y-2">
              <div className="flex justify-between gap-3"><span className="muted">Design</span><span>{o.designId} · v{o.version}</span></div>
              <div className="flex justify-between gap-3"><span className="muted">Creator</span><span>{o.creator}</span></div>
              <div className="flex justify-between gap-3"><span className="muted">Estimate shown</span><span>{usd(o.estimate.range.low)}–{usd(o.estimate.range.high)}</span></div>
              <div className="flex justify-between gap-3"><span className="muted">Confirmed price</span><span>{o.confirmedPrice ? usd(o.confirmedPrice) : "not confirmed"}</span></div>
              {o.quoteExpires && <div className="flex justify-between gap-3"><span className="muted">Quote expires</span><span>{o.quoteExpires.slice(0, 10)}</span></div>}
              <div className="flex justify-between gap-3"><span className="muted">Deposit (liability)</span><span>{o.depositCents ? `${usd(o.depositCents)} · ${human(o.states.deposit).toLowerCase()}` : "none"}</span></div>
              <div className="flex justify-between gap-3"><span className="muted">Measurement</span><span>{o.measurement ? `${o.measurement.value} (${o.measurement.method})` : human(o.states.measurement).toLowerCase()}</span></div>
            </div>
          </div>
          <div className="panel">
            <div className="panel-h"><h2>Specification</h2></div>
            <div className="panel-b space-y-1">
              <div>{METALS[o.spec.metal].label}, {o.spec.finish}</div>
              <div className="muted">Band {o.spec.bandWidth} × {o.spec.bandThickness} mm{o.spec.ringSize != null ? ` · US ${o.spec.ringSize}` : ""}{o.spec.chainLength ? ` · chain ${o.spec.chainLength} cm` : ""}</div>
              {o.spec.stones.map((s, i) => <div key={i}>{s.qty} × {s.carat} ct {STONES[s.kind].label.toLowerCase()} <span className="muted">({s.shape}, {s.setting}, {s.role})</span></div>)}
              <div className="muted text-[0.72rem] pt-1">Est. metal {o.estimate.metalGrams} g · dimensions unvalidated until CAD approval.</div>
            </div>
          </div>
          <div className="panel">
            <div className="panel-h"><h2>What the customer sees</h2></div>
            <div className="panel-b space-y-1"><div>{sum.happened}</div><div className="muted">Next: {sum.next}</div>{sum.needsYou && <div><span className="tag" data-tone="wait">needs customer</span> {sum.needsYou}</div>}</div>
          </div>
        </aside>
      </div>
    </BackOffice>
  );
}
