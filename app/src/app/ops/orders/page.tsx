"use client";
import Link from "next/link";
import BackOffice, { usd } from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { customerSummary } from "@/lib/machines";
import { useStore } from "@/lib/store";
import { OPS_NAV, TrackTags, when } from "../_shared";

export default function Page() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Orders">
      <div className="panel">
        <div className="panel-h"><h2>All orders</h2><span className="muted">{hydrated ? orders.length : "–"} · each track moves independently</span></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Order</th><th>Design</th><th className="num">Price</th><th>Tracks</th><th>Customer sees</th><th>Last event</th><th /></tr></thead>
            <tbody>
              {hydrated && orders.map((o) => {
                const s = customerSummary(o.states);
                const last = o.timeline[o.timeline.length - 1];
                return (
                  <tr key={o.id}>
                    <td style={{ whiteSpace: "nowrap" }}><Link className="underline" href={`/ops/orders/${o.id}`}>{o.id}</Link> {o.sample && <span className="tag" data-tone="demo">SAMPLE</span>}</td>
                    <td>{o.designName}<div className="muted text-[0.72rem]">v{o.version} · {o.creator}</div></td>
                    <td className="num">{o.confirmedPrice ? usd(o.confirmedPrice) : <span className="muted">est. {usd(o.estimate.price)}</span>}</td>
                    <td style={{ minWidth: 300 }}><TrackTags states={o.states} /></td>
                    <td style={{ minWidth: 200 }}>{s.happened}{s.needsYou && <div className="muted text-[0.72rem]">Needs customer: {s.needsYou}</div>}</td>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{last ? when(last.at) : "—"}</td>
                    <td><Link className="b" href={`/ops/orders/${o.id}`}>Open</Link></td>
                  </tr>
                );
              })}
              {hydrated && orders.length === 0 && <tr><td colSpan={7} className="muted">No orders yet. Orders are created when a customer requests a confirmed quote.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </BackOffice>
  );
}
