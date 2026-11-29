"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageHead } from "@/components/bits";
import { useHydrated } from "@/components/hooks";
import { customerSummary } from "@/lib/machines";
import { PIECES } from "@/lib/pieces";
import { useStore } from "@/lib/store";

/**
 * PROTOTYPE concierge: a small rule-based responder that answers from actual records
 * (orders in the store, the catalogue, our published standards) and escalates the rest.
 * The production assistant is an LLM with retrieval over the same records.
 */
function answer(q: string, ctx: { name?: string; orders: ReturnType<typeof useStore.getState>["orders"] }): { from: "concierge" | "specialist"; text: string } {
  const t = q.toLowerCase();
  const mine = ctx.orders.filter((o) => !o.sample);
  const latest = mine[0] ?? ctx.orders[0];
  if (/order|status|where|when|my ring|my piece|quote/.test(t)) {
    if (!ctx.name) return { from: "concierge", text: "I can look at your order once you are signed in — order details are private to the account holder." };
    if (!latest) return { from: "concierge", text: "I do not see an order or quote on your account yet. When you request one, its progress will appear here and in your account." };
    const s = customerSummary(latest.states);
    return { from: "concierge", text: `${latest.designName} (${latest.id}): ${s.happened} ${s.next}${s.needsYou ? ` One thing from you: ${s.needsYou}` : ""}` };
  }
  if (/lab|natural|mined|real diamond/.test(t)) return { from: "concierge", text: "Both are diamond — the same crystal, the same hardness. A laboratory-grown diamond is made above ground and costs considerably less at the same size; a natural diamond is mined and rarer. We always state which one a stone is, in those words, on your quote and in the passport. Either can be chosen for most designs." };
  if (/size|measure|fit|resize/.test(t)) return { from: "concierge", text: "We confirm your size before anything is cast. If you know it, you can enter it on your order; if not, we send a Perfect Fit Kit with a ring sizer and guidance for wider bands. Resizing terms will be stated on your quote." };
  if (/care|clean|scratch|tarnish/.test(t)) return { from: "concierge", text: "Warm water, a drop of mild soap and a soft brush suit gold and diamonds well. Emeralds dislike heat and ultrasonic cleaners; silver prefers a dry pouch. Each passport carries care notes written for that piece’s own materials." };
  if (/ship|deliver|insur/.test(t)) return { from: "concierge", text: "Every piece travels insured, in plain outer packaging, and is released only against a signature. Timelines are quoted per order while we establish our workshops’ record." };
  if (/warrant|return|refund|cancel/.test(t)) return { from: "concierge", text: "Warranty, return and cancellation terms are being finalised with counsel before launch, and will be set out in full on every quote before you commit. I would rather tell you that than guess." };
  if (/price|cost|how much|budget/.test(t)) return { from: "concierge", text: "The studio shows an indicative range the moment you change a design. A fixed price comes with your confirmed quote, after a specialist and a workshop have checked materials and making. If you have a budget, tell the studio — it will suggest honest ways to meet it." };
  if (/certif|gia|igi|report|authentic/.test(t)) return { from: "concierge", text: "Centre diamonds of 0.30 ct and above come with a report from an independent gemological laboratory, linked to that stone in the passport. Small accent stones are covered by supplier declaration and our own inspection. We keep those kinds of assurance distinct — the Standards page explains each." };
  const p = PIECES.find((x) => t.includes(x.name.toLowerCase()));
  if (p) return { from: "concierge", text: `${p.name} — ${p.line}. ${p.story} It is a concept awaiting its first making; you can configure it in the shop or rework it in the studio.` };
  return { from: "specialist", text: "That deserves a proper answer from a specialist rather than a quick one from me. I have noted your question and passed it on (demo: no message is actually sent). You will see the reply here." };
}

export default function Concierge() {
  const hydrated = useHydrated();
  const { user, orders, messages, say } = useStore();
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);
  const send = (text: string) => {
    if (!text.trim()) return;
    const at = new Date().toISOString();
    say({ from: "you", text: text.trim(), at });
    const a = answer(text, { name: user?.name, orders });
    say({ from: a.from, text: a.text, at });
    setQ("");
  };
  const msgs = hydrated ? messages : [];
  return (
    <>
      <PageHead kicker="Concierge" title={<>Ask us anything. <em>We would rather you did.</em></>} lede="A stone you are unsure of, a size you do not know, an order you are waiting for. Start here; a person takes over whenever the question deserves one." />
      <section className="wrap grid-12 gap-y-12 pb-28">
        <div className="col-span-12 lg:col-span-7">
          <div className="rule border-b border-line min-h-[18rem] max-h-[30rem] overflow-y-auto py-6 space-y-6" aria-live="polite">
            {msgs.length === 0 && <p className="serif-quote" style={{ color: "var(--muted)" }}>Good day{hydrated && user ? `, ${user.name.split(" ")[0]}` : ""}. What can I help you with?</p>}
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "you" ? "pl-[18%] text-right" : "pr-[18%]"}>
                <p className="label mb-1">{m.from === "you" ? "You" : m.from === "specialist" ? "Escalated to a specialist" : "Concierge"}</p>
                <p className={m.from === "you" ? "text-[1.05rem]" : "serif-quote"} style={m.from === "you" ? undefined : { fontSize: "clamp(1.15rem,1.6vw,1.5rem)" }}>{m.text}</p>
              </div>
            ))}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => (e.preventDefault(), send(q))} className="flex gap-3 items-end mt-6">
            <label className="flex-1">
              <span className="label">Your question</span>
              <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Is a laboratory-grown diamond a real diamond?" />
            </label>
            <button className="btn">Send</button>
          </form>
          <div className="flex flex-wrap gap-2 mt-6">
            {["Where is my order?", "Lab-grown or natural?", "How do I find my ring size?", "How is it delivered?", "What does certified mean here?"].map((s) => (
              <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
          <p className="label mt-6">Prototype: answers come from a rule-based responder reading real records in this demo. Private order details are shown only to the signed-in account holder.</p>
        </div>
        <aside className="col-span-12 lg:col-span-4 lg:col-start-9 space-y-8">
          <div>
            <p className="label mb-3">How we look after you</p>
            <ul className="rule">
              {["You always know what has happened, what is next, and whether we need anything from you.", "Technical, gemological and legal questions go to the person qualified to answer them.", "If anything changes on an order, you hear it from us first.", "We stay in touch after delivery — for care, resizing and repairs."].map((x) => (
                <li key={x} className="border-b border-line py-3 text-[0.95rem]">{x}</li>
              ))}
            </ul>
          </div>
          <p className="label leading-relaxed">Response-time commitments will be published once our service team is in place. We will not print a promise we have not yet kept.</p>
          {hydrated && !user && <Link href="/sign-in?next=/concierge" className="arrow-link">Sign in for order questions</Link>}
        </aside>
      </section>
    </>
  );
}
