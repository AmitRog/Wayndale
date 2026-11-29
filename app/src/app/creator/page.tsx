"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore, type Design, type Submission } from "@/lib/store";
import { balances, DEFAULT_RULE, type LedgerEntry } from "@/lib/royalties";
import { PIECES } from "@/lib/pieces";
import { METALS } from "@/lib/types";
import { useHydrated } from "@/components/hooks";
import { PageHead, Price } from "@/components/bits";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const PIPELINE: [Submission["status"], string, string][] = [
  ["submitted", "Submitted", "Received. Nothing is public."],
  ["content_review", "Content & rights", "Is it original? Does it imitate a protected design or brand?"],
  ["technical_review", "Feasibility", "A professional checks it can be made and worn."],
  ["pricing_review", "Pricing", "Materials configured, cost confirmed, retail price approved."],
  ["published", "Published", "Listed in the marketplace under your name."],
];
const STEP_INDEX: Record<string, number> = { submitted: 0, content_review: 1, technical_review: 2, pricing_review: 3, approved: 3, published: 4, changes_requested: 0 };
const STATUS_TONE = (s?: Submission["status"]) => (!s ? "demo" : s === "published" ? "go" : s === "changes_requested" ? "stop" : "wait");
const STATUS_TEXT = (s?: Submission["status"]) =>
  !s ? "Private draft" : s === "published" ? "Published" : s === "approved" ? "Approved — awaiting listing" : s === "changes_requested" ? "Changes requested" : s === "submitted" ? "Submitted" : `In review — ${s.replace("_review", "").replace("_", " ")}`;

function Onboarding() {
  const user = useStore((s) => s.user);
  const setCreator = useStore((s) => s.setCreator);
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState("");
  const [aesthetic, setAesthetic] = useState("");
  const [terms, setTerms] = useState(false);
  const slug = slugify(name);
  const ok = terms && name.trim().length > 1 && slug.length > 1;
  return (
    <>
      <PageHead kicker="Creator studio — set up" title={<>Sign your <em>work.</em></>} lede="A few lines about you. You can change all of it later. Nothing becomes public until a design of yours has been reviewed and approved." />
      <form
        className="wrap grid-12 gap-y-12 pb-[clamp(5rem,9vw,9rem)]"
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) setCreator({ active: true, displayName: name.trim(), slug, bio: bio.trim(), aesthetic: aesthetic.trim(), termsAccepted: true });
        }}
      >
        <div className="col-span-12 lg:col-span-6 space-y-8">
          <label className="block">
            <span className="label">Display name or creative identity</span>
            <input className="field text-[1.3rem]" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoComplete="off" />
            <span className="label mt-2 block">Your page: /designers/{slug || "your-name"}</span>
          </label>
          <label className="block">
            <span className="label">A short biography</span>
            <textarea className="field" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={400} placeholder="What you do, and what brought you to jewelry. No credentials needed." />
          </label>
          <label className="block">
            <span className="label">Your aesthetic, in a sentence</span>
            <input className="field" value={aesthetic} onChange={(e) => setAesthetic(e.target.value)} maxLength={140} placeholder="Mass before ornament." />
          </label>
        </div>
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <p className="label mb-4">Creator terms — draft, pending legal review</p>
          <ul className="text-[0.95rem] leading-snug">
            {[
              "You keep your design. You grant us a non-exclusive licence to manufacture and sell it.",
              "You earn a royalty on eligible net product revenue — tax, shipping and discounts excluded.",
              "A design is published only after professional approval. We may decline or ask for changes.",
              "You confirm the work is yours and does not imitate a protected design or brand.",
              "Cancelled, refunded or fraudulent orders earn nothing.",
              "Being a creator is a commercial relationship. It is not employment or ownership in the company.",
            ].map((t) => (
              <li key={t} className="py-3 rule">{t}</li>
            ))}
          </ul>
          <label className="flex gap-3 items-start mt-6 cursor-pointer">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1 w-4 h-4" style={{ accentColor: "var(--ink)" }} />
            <span className="text-[0.95rem]">I have read these draft terms and agree to them for this demonstration.</span>
          </label>
          <button className="btn mt-8" disabled={!ok}>Open my studio</button>
        </div>
      </form>
    </>
  );
}

function DesignRow({ d, sub }: { d: Design; sub?: Submission }) {
  const submitDesign = useStore((s) => s.submitDesign);
  const v = d.versions.find((x) => x.v === d.current) ?? d.versions[d.versions.length - 1];
  const step = sub ? STEP_INDEX[sub.status] : -1;
  return (
    <li className="py-6 rule">
      <div className="grid-12 gap-y-3 items-baseline">
        <div className="col-span-12 md:col-span-5">
          <h3 className="display d-sm">{d.name}</h3>
          <p className="label mt-1">{d.id} · v{v.v} of {d.versions.length} · {METALS[v.spec.metal].short} · {day(d.createdAt)}</p>
        </div>
        <p className="col-span-7 md:col-span-4"><span className="status" data-tone={STATUS_TONE(sub?.status)}>{STATUS_TEXT(sub?.status)}</span></p>
        <div className="col-span-5 md:col-span-3 flex justify-end gap-4 items-baseline">
          <Link href={`/create?design=${d.id}`} className="label label-ink link">Edit</Link>
          {!sub && <button className="btn btn-sm" onClick={() => submitDesign(d.id)}>Submit for review</button>}
        </div>
      </div>
      {sub && (
        <ol className="grid grid-cols-5 gap-1 mt-5" aria-label="Review progress">
          {PIPELINE.map(([k, l], i) => (
            <li key={k}>
              <div className="h-[3px]" style={{ background: i <= step ? "var(--ink)" : "var(--line)" }} />
              <span className="label mt-2 block" style={i <= step ? { color: "var(--ink)" } : undefined}>{l}</span>
            </li>
          ))}
        </ol>
      )}
      {sub?.notes.map((n, i) => (
        <p key={i} className="text-[0.9rem] mt-3" style={{ color: "var(--muted)" }}>Reviewer note — {n}</p>
      ))}
    </li>
  );
}

function Statement({ ledger, creator, sample }: { ledger: LedgerEntry[]; creator: string; sample?: boolean }) {
  const b = balances(ledger, creator);
  const mine = ledger.filter((e) => e.creator === creator);
  const TYPE: Record<string, string> = { royalty_accrued: "Accrued", royalty_reversed: "Reversed", royalty_released: "Released", payout: "Payout" };
  return (
    <div>
      <dl className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-6">
        {([["Earned", b.earned], ["Pending", b.pending], ["Available", b.available], ["Paid", b.paid], ["Adjustments", b.adjustments]] as const).map(([l, c]) => (
          <div key={l} className="rule pt-3">
            <dt className="label">{l}</dt>
            <dd className="display d-md mt-1" style={c < 0 ? { color: "var(--accent)" } : undefined}><Price cents={c || 0} /></dd>
          </div>
        ))}
      </dl>
      {mine.length === 0 ? (
        <p className="prose-body mt-8">No entries. Your statement begins with your first sale — each order will appear here with the revenue it was calculated on, the rate, and when it becomes payable.</p>
      ) : (
        <div className="overflow-x-auto mt-8">
          <table className="w-full min-w-[720px] text-[0.88rem]" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr className="label text-left">
                {["Date", "Entry", "Order", "Design", "Eligible revenue", "Rate", "Amount", "Memo"].map((h, i) => (
                  <th key={h} className={`font-normal py-2 pr-4 ${i >= 4 && i <= 6 ? "text-right" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mine.map((e) => (
                <tr key={e.id} className="rule">
                  <td className="py-2.5 pr-4 font-mono text-[0.78rem] whitespace-nowrap">{e.at.slice(0, 10)}</td>
                  <td className="py-2.5 pr-4">{TYPE[e.type]}</td>
                  <td className="py-2.5 pr-4 font-mono text-[0.78rem]">{e.orderId ?? "—"}</td>
                  <td className="py-2.5 pr-4">{PIECES.find((p) => p.id === e.designId)?.name ?? e.designId ?? "—"}</td>
                  <td className="py-2.5 pr-4 text-right font-mono text-[0.78rem]">{e.type === "royalty_accrued" && e.eligibleCents ? <Price cents={e.eligibleCents} /> : "—"}</td>
                  <td className="py-2.5 pr-4 text-right font-mono text-[0.78rem]">{e.type === "royalty_accrued" && e.rate ? `${(e.rate * 100).toFixed(0)}%` : "—"}</td>
                  <td className="py-2.5 pr-4 text-right font-mono text-[0.78rem]" style={e.cents < 0 ? { color: "var(--accent)" } : undefined}>
                    {e.type === "royalty_released" ? <span style={{ color: "var(--muted)" }}>(<Price cents={e.cents} />)</span> : <Price cents={e.cents} />}
                  </td>
                  <td className="py-2.5" style={{ color: "var(--muted)" }}>{e.memo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {sample && <p className="label mt-4">Released entries (in brackets) move an amount from pending to available; they are not additional earnings.</p>}
    </div>
  );
}

function ShareLink({ label, path }: { label: string; path: string }) {
  const [done, setDone] = useState(false);
  return (
    <li className="flex flex-wrap justify-between gap-3 py-3 rule items-baseline">
      <span>
        <span className="label block">{label}</span>
        <span className="font-mono text-[0.82rem] break-all">{path}</span>
      </span>
      <button
        className="label label-ink link"
        onClick={() => {
          const url = window.location.origin + path;
          (navigator.clipboard?.writeText(url) ?? Promise.reject()).then(() => setDone(true)).catch(() => setDone(true));
          setTimeout(() => setDone(false), 1800);
        }}
        aria-live="polite"
      >
        {done ? "Copied" : "Copy link"}
      </button>
    </li>
  );
}

export default function CreatorPage() {
  const hydrated = useHydrated();
  const creator = useStore((s) => s.creator);
  const designs = useStore((s) => s.designs);
  const submissions = useStore((s) => s.submissions);
  const ledger = useStore((s) => s.ledger);
  const setCreator = useStore((s) => s.setCreator);
  if (!hydrated) return <div className="min-h-screen" />;
  if (!creator.active) return <Onboarding />;
  const published = submissions.filter((s) => s.status === "published").length;
  return (
    <>
      <PageHead kicker="Creator studio" title={<>{creator.displayName}</>} lede={creator.aesthetic || creator.bio || "Your studio. Designs, their review, and what they earn."}>
        <div className="flex flex-wrap gap-x-8 gap-y-2 mt-8 label">
          <span>/designers/{creator.slug}</span>
          <span>{designs.length} design{designs.length === 1 ? "" : "s"} · {published} published</span>
          <span>Public page appears with your first published design</span>
        </div>
      </PageHead>

      <section className="wrap pb-[clamp(4rem,8vw,8rem)]">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex justify-between items-baseline">
              <h2 className="display d-md">Designs</h2>
              <Link href="/create" className="arrow-link">New design</Link>
            </div>
            {designs.length === 0 ? (
              <div className="rule mt-6 pt-10 pb-6">
                <p className="serif-quote max-w-[18em]">Nothing here yet. Every collection starts with one sentence.</p>
                <Link href="/create" className="btn mt-8">Begin in the studio</Link>
              </div>
            ) : (
              <ul className="mt-6">
                {designs.map((d) => (
                  <DesignRow key={d.id} d={d} sub={submissions.find((s) => s.designId === d.id)} />
                ))}
              </ul>
            )}
          </div>
          <aside className="col-span-12 lg:col-span-3 lg:col-start-10">
            <p className="label mb-3">From draft to marketplace</p>
            <ol>
              {PIPELINE.slice(1).map(([k, l, t], i) => (
                <li key={k} className="py-3 rule">
                  <p className="text-[0.95rem]"><span className="label mr-3">0{i + 1}</span>{l}</p>
                  <p className="text-[0.84rem] mt-1" style={{ color: "var(--muted)" }}>{t}</p>
                </li>
              ))}
            </ol>
            <p className="text-[0.84rem] mt-4" style={{ color: "var(--muted)" }}>You never buy stock. Reviews are carried out by qualified professionals; in this demonstration an operations persona moves them forward.</p>
          </aside>
        </div>
      </section>

      <section className="section" style={{ background: "var(--paper-2)" }}>
        <div className="wrap">
          <div className="grid-12 gap-y-6">
            <h2 className="col-span-12 lg:col-span-5 display d-md">Royalties</h2>
            <p className="col-span-12 lg:col-span-6 lg:col-start-7 prose-body">
              {(DEFAULT_RULE.organic * 100).toFixed(0)}% of eligible net revenue on marketplace sales, {(DEFAULT_RULE.referred * 100).toFixed(0)}% when the customer arrives through your own link. Earnings stay pending for {DEFAULT_RULE.settlementDays} days after payment, then become available. An order that is cancelled or refunded pays nothing, and reverses anything already credited. Rates and the window are provisional.
            </p>
          </div>
          <div className="mt-10">
            <p className="label mb-4">Your statement</p>
            <Statement ledger={ledger} creator={creator.slug} />
          </div>

          <div className="mt-14 grid-12 gap-y-6 items-start">
            <div className="col-span-12 lg:col-span-7">
              <p className="label mb-2">Before your first payout — simulated</p>
              <p className="prose-body">Identity, tax details and a payout account are required before money can be sent. Nothing is collected in this demonstration.</p>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9 flex flex-wrap items-center gap-4 lg:justify-end">
              <span className="status" data-tone={creator.payoutVerified ? "go" : "wait"}>{creator.payoutVerified ? "Verified (simulated)" : "Not verified"}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setCreator({ payoutVerified: !creator.payoutVerified })}>{creator.payoutVerified ? "Undo" : "Simulate verification"}</button>
            </div>
          </div>

          <div className="mt-[clamp(4rem,7vw,6rem)] pt-10" style={{ borderTop: "1px solid var(--ink)" }}>
            <div className="flex flex-wrap justify-between gap-3 items-baseline">
              <h3 className="display d-sm">Sample statement — Ilan Varga</h3>
              <span className="status" data-tone="demo">Fictional creator · sample data</span>
            </div>
            <p className="prose-body mt-3 mb-8">Not yours, and not real sales. Shown so you can see what a statement looks like once orders exist: two releases, one payout, and one cancelled order reversed in full.</p>
            <Statement ledger={ledger} creator="ilan-varga" sample />
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <h2 className="display d-md">Share</h2>
            <ul className="mt-6">
              <ShareLink label="Your profile" path={`/designers/${creator.slug}`} />
              <ShareLink label="Referral link — earns the referred rate" path={`/designers/${creator.slug}?ref=${creator.slug}`} />
            </ul>
            <p className="text-[0.84rem] mt-3" style={{ color: "var(--muted)" }}>Your profile goes live with your first published design. Until then these links lead nowhere public.</p>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <h2 className="display d-md">Performance</h2>
            <p className="prose-body mt-6">There is nothing to show yet, and we will not invent it. Once a design is published you will see its views, saves, orders and conversion here — real figures, from real visitors.</p>
            <dl className="grid grid-cols-3 gap-4 mt-8">
              {["Views", "Orders", "Conversion"].map((l) => (
                <div key={l} className="rule pt-3">
                  <dt className="label">{l}</dt>
                  <dd className="display d-md mt-1" style={{ color: "var(--muted)" }}>—</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
