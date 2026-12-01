"use client";
import Link from "next/link";
import { useState } from "react";
import { Price } from "@/components/bits";
import Live from "@/components/Live";
import { useHydrated } from "@/components/hooks";
import { MACHINES, customerSummary, human, productionBlockers, type MachineName } from "@/lib/machines";
import { accrue } from "@/lib/royalties";
import { useStore, type Order } from "@/lib/store";
import { METALS } from "@/lib/types";

const TRACKS: MachineName[] = ["quote", "deposit", "measurement", "design", "payment", "production", "qc", "shipping"];
const DONE: Partial<Record<MachineName, string[]>> = {
  quote: ["accepted"], deposit: ["credited", "refunded", "not_required"], measurement: ["confirmed", "not_needed"], design: ["cad_approved"],
  payment: ["paid"], production: ["complete"], qc: ["passed"], shipping: ["delivered"], kit: ["delivered", "skipped", "not_needed"],
};

export default function OrderView({ id }: { id: string }) {
  const hydrated = useHydrated();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const { move, patchOrder } = useStore();
  const [size, setSize] = useState("");
  const [declining, setDeclining] = useState(false);
  if (!hydrated) return <div className="min-h-screen" />;
  if (!order)
    return (
      <div className="wrap pt-40 pb-40">
        <h1 className="display d-md">We could not find that order.</h1>
        <Link href="/account" className="arrow-link mt-6">Back to your account</Link>
      </div>
    );
  const o: Order = order;
  const s = o.states;
  const sum = customerSummary(s);
  const price = o.confirmedPrice ?? o.estimate.price;
  const ring = ["ring", "engagement", "band", "mens"].includes(o.spec.category);

  // ── customer actions ──
  const accept = () => {
    move(o.id, "quote", "accepted", "customer", "Quote accepted");
    if (s.deposit === "held") move(o.id, "deposit", "credited", "system", "Reservation credited to the order");
    move(o.id, "payment", "balance_due", "system", "Balance due before production");
  };
  const decline = () => {
    move(o.id, "quote", "declined", "customer", "Quote declined");
    if (s.deposit === "held") (move(o.id, "deposit", "refunded", "system", "Reservation refunded in full (demo)"), move(o.id, "payment", "refunded", "system", "Refund issued (demo)"));
  };
  const submitSize = () => {
    if (!size.trim()) return;
    patchOrder(o.id, { measurement: { value: size.trim(), method: s.kit === "delivered" ? "Perfect Fit Kit" : "Customer-provided" } });
    move(o.id, "measurement", "submitted", "customer", `Measurement submitted: ${size.trim()}`);
    if (s.kit === "offered") move(o.id, "kit", "skipped", "customer", "Fit kit not needed");
  };
  const pay = () => {
    move(o.id, "payment", "paid", "system", "Balance paid (demo — no charge made)");
    if (o.creator !== "house")
      useStore.setState((st) => ({ ledger: accrue(st.ledger, { orderId: o.id, designId: o.designId, creator: o.creator, eligibleCents: price, referred: false, at: new Date().toISOString().slice(0, 10) }) }));
  };

  // ── demo fast-forward: stands in for work done by specialists and workshops ──
  const demo: { label: string; run: () => void } | null = (() => {
    if (s.quote === "requested")
      return {
        label: "Simulate specialist review & confirmed quote",
        run: () => {
          move(o.id, "design", "in_review", "specialist", "Design under professional review");
          move(o.id, "quote", "supplier_pricing", "operations", "Materials and making priced with a workshop");
          move(o.id, "design", "reviewed", "specialist", "Design reviewed — structurally sound as drawn (demo)");
          move(o.id, "quote", "awaiting_approval", "operations", "Quote awaiting approval");
          move(o.id, "quote", "confirmed", "operations", "Quote confirmed — valid 7 days");
          patchOrder(o.id, { confirmedPrice: o.estimate.price, quoteExpires: new Date(Date.now() + 7 * 864e5).toISOString() });
        },
      };
    if (s.quote === "supplier_pricing" || s.quote === "awaiting_approval") return null;
    if (s.quote !== "accepted") return null;
    if (s.kit === "requested") return { label: "Simulate kit delivery", run: () => (move(o.id, "kit", "shipped", "fulfilment", "Perfect Fit Kit shipped"), move(o.id, "kit", "delivered", "fulfilment", "Perfect Fit Kit delivered")) };
    if (s.measurement === "missing" || s.measurement === "submitted") return null;
    if (s.design === "reviewed" || s.design === "submitted" || s.design === "in_review")
      return {
        label: "Simulate CAD preparation",
        run: () => {
          if (s.design === "submitted") move(o.id, "design", "in_review", "specialist");
          if (s.design !== "reviewed") move(o.id, "design", "reviewed", "specialist", "Design reviewed (demo)");
          move(o.id, "design", "cad_in_progress", "CAD specialist", "CAD modelling started");
          move(o.id, "design", "cad_ready", "CAD specialist", "CAD model ready for your approval");
        },
      };
    if (productionBlockers(s).length) return null;
    const prodNext = MACHINES.production.transitions[s.production][0] as string | undefined;
    if (prodNext) return { label: `Simulate workshop: ${human(prodNext).toLowerCase()}`, run: () => move(o.id, "production", prodNext, "workshop", `Workshop: ${human(prodNext).toLowerCase()}`) };
    if (s.qc !== "passed")
      return {
        label: "Simulate verification & inspection",
        run: () => {
          if (s.qc === "pending") move(o.id, "qc", "material_verification", "inspector", "Material verification in progress");
          move(o.id, "qc", "inspection", "inspector", "Finished-piece inspection");
          move(o.id, "qc", "passed", "inspector", "Inspection passed — passport issued (sample record)");
          patchOrder(o.id, { passportSerial: `WD-${o.id}` });
        },
      };
    const shipNext = MACHINES.shipping.transitions[s.shipping][0] as string | undefined;
    if (shipNext) return { label: `Simulate delivery: ${human(shipNext).toLowerCase()}`, run: () => move(o.id, "shipping", shipNext, "logistics", `Delivery: ${human(shipNext).toLowerCase()}`) };
    return null;
  })();

  return (
    <div className="wrap pt-[clamp(6.5rem,11vw,9rem)] pb-28">
      <p className="label mb-5">
        <Link href="/account" className="link">Account</Link> / {o.id}
        {o.sample ? " · sample order" : ""}
      </p>
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-7">
          <h1 className="display d-lg">{o.designName}</h1>
          <p className="label mt-3">
            {METALS[o.spec.metal].label} · version {o.version} · {o.confirmedPrice ? "confirmed price" : "estimated price"} <Price cents={price} className="label-ink" />
          </p>

          {/* the three things a customer must always know */}
          <div className="mt-10 grid md:grid-cols-3 gap-px" style={{ background: "var(--line)", border: "1px solid var(--line)" }}>
            {[["What has happened", sum.happened], ["What happens next", sum.next], ["What we need from you", sum.needsYou ?? "Nothing right now."]].map(([k, v], i) => (
              <div key={k} className="p-5" style={{ background: i === 2 && sum.needsYou ? "var(--paper-2)" : "var(--paper)" }}>
                <p className="label mb-2" style={{ color: i === 2 && sum.needsYou ? "var(--accent)" : undefined }}>{k}</p>
                <p className="text-[1.02rem] leading-snug">{v}</p>
              </div>
            ))}
          </div>

          {/* actions */}
          <div className="mt-8 space-y-6">
            {s.quote === "confirmed" && (
              <div className="rule pt-6">
                <p className="display d-md"><Price cents={price} /></p>
                <p className="label mt-2">Confirmed price · valid until {o.quoteExpires ? new Date(o.quoteExpires).toLocaleDateString("en-US", { month: "long", day: "numeric" }) : "—"} · taxes and duties calculated separately</p>
                <div className="flex gap-3 mt-5 flex-wrap">
                  <button className="btn" onClick={accept}>Accept quote</button>
                  {declining ? (
                    <>
                      <button className="btn btn-ghost" onClick={decline}>Decline this quote</button>
                      <button className="btn btn-ghost" autoFocus onClick={() => setDeclining(false)}>Keep it</button>
                    </>
                  ) : (
                    <button className="btn btn-ghost" onClick={() => setDeclining(true)}>Decline</button>
                  )}
                </div>
                {s.deposit === "held" && <p className="label mt-3">Your $49 reservation is credited if you accept and refunded in full if you decline.</p>}
              </div>
            )}
            {s.quote === "accepted" && (s.measurement === "missing" || s.measurement === "submitted") && (
              <div className="rule pt-6">
                <h2 className="display d-md">Your {ring ? "ring size" : "wrist measurement"}</h2>
                {s.measurement === "missing" ? (
                  <>
                    <p className="prose-body mt-3">Nothing is cast until this is confirmed. If you already know it, enter it here. If not, we will send a Perfect Fit Kit.</p>
                    <div className="flex gap-3 items-end mt-5 max-w-md">
                      <label className="flex-1">
                        <span className="label">{ring ? "US ring size" : "Wrist, in cm"}</span>
                        <input className="field" value={size} onChange={(e) => setSize(e.target.value)} placeholder={ring ? "e.g. 6.25" : "e.g. 16.5"} />
                      </label>
                      <button className="btn btn-sm" onClick={submitSize}>Submit</button>
                    </div>
                    {s.kit === "offered" && (
                      <button className="arrow-link mt-5" onClick={() => move(o.id, "kit", "requested", "customer", "Perfect Fit Kit requested")}>
                        Send me a Perfect Fit Kit instead
                      </button>
                    )}
                    {s.kit === "requested" && <p className="status mt-5" data-tone="wait">Kit requested — on its way soon</p>}
                    {s.kit === "delivered" && <p className="status mt-5" data-tone="go">Kit delivered — enter the size it shows</p>}
                  </>
                ) : (
                  <>
                    <p className="prose-body mt-3">You entered <strong>{o.measurement?.value}</strong>. Please confirm — this is the size we will make.</p>
                    <div className="flex gap-3 mt-5">
                      <button className="btn" onClick={() => move(o.id, "measurement", "confirmed", "customer", `Measurement confirmed: ${o.measurement?.value}`)}>Confirm</button>
                      <button className="btn btn-ghost" onClick={() => move(o.id, "measurement", "missing", "customer", "Measurement withdrawn for correction")}>Change</button>
                    </div>
                  </>
                )}
              </div>
            )}
            {s.design === "cad_ready" && (
              <div className="rule pt-6">
                <h2 className="display d-md">Approve the final design</h2>
                <p className="prose-body mt-3">This is the model the workshop will make from. In the live service you will see CAD-derived drawings with confirmed dimensions here; in this prototype the parametric preview stands in.</p>
                <button className="btn mt-5" onClick={() => move(o.id, "design", "cad_approved", "customer", "Final design approved by customer")}>Approve for production</button>
              </div>
            )}
            {s.design === "cad_approved" && s.payment === "balance_due" && (
              <div className="rule pt-6">
                <h2 className="display d-md">Complete payment</h2>
                <p className="prose-body mt-3">
                  Balance <Price cents={price - (s.deposit === "credited" ? o.depositCents : 0)} />
                  {s.deposit === "credited" ? " after your $49 reservation" : ""}. Materials are reserved once this is complete.
                </p>
                <button className="btn mt-5" onClick={pay}>Pay now (demo — no charge)</button>
              </div>
            )}
            {o.passportSerial && (
              <div className="rule pt-6">
                <Link href={`/passport/${o.passportSerial}`} className="arrow-link">View this piece’s passport</Link>
              </div>
            )}
            {demo && (
              <div className="p-5" style={{ border: "1px dashed var(--muted)" }}>
                <p className="status" data-tone="demo">Prototype control</p>
                <p className="text-[0.9rem] mt-2" style={{ color: "var(--muted)" }}>The next step belongs to our specialists or a workshop. For the demonstration you can advance it here — or perform it properly from the operations view.</p>
                <div className="flex gap-3 mt-4 flex-wrap">
                  <button className="btn btn-ghost btn-sm" onClick={demo.run}>{demo.label}</button>
                  <Link className="btn btn-ghost btn-sm" href={`/sign-in?next=/ops/orders/${o.id}&need=ops`}>Open in operations</Link>
                </div>
              </div>
            )}
          </div>

          <h2 className="label label-ink mt-14 mb-3">Timeline</h2>
          <ol className="rule">
            {[...o.timeline].reverse().map((t, i) => (
              <li key={i} className="border-b border-line py-3 grid grid-cols-[9.5rem_1fr_auto] gap-4 text-[0.9rem] items-baseline">
                <span className="label">{new Date(t.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {new Date(t.at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                <span>{t.text}</span>
                <span className="label">{t.by}</span>
              </li>
            ))}
          </ol>
        </div>

        <aside className="col-span-12 lg:col-span-4 lg:col-start-9">
          <div className="relative aspect-square" style={{ background: "var(--paper-2)" }}>
            <Live spec={o.spec} controls />
            <span className="label absolute left-3 bottom-3">Parametric preview</span>
          </div>
          <h2 className="label label-ink mt-8 mb-3">Where everything stands</h2>
          <dl className="rule">
            {TRACKS.filter((t) => !(t === "deposit" && s.deposit === "not_required")).map((t) => {
              const done = DONE[t]?.includes(s[t]);
              const idle = ["not_started", "pending", "not_ready", "none", "missing", "submitted", "estimated", "requested"].includes(s[t]);
              return (
                <div key={t} className="border-b border-line py-3 flex justify-between gap-4 items-baseline">
                  <dt className="text-[0.92rem]">{MACHINES[t].label}</dt>
                  <dd className="status" data-tone={done ? "go" : idle ? undefined : "wait"}>{human(s[t])}</dd>
                </div>
              );
            })}
          </dl>
          <Link href="/concierge" className="arrow-link mt-8">Ask the concierge about this order</Link>
        </aside>
      </div>
    </div>
  );
}
