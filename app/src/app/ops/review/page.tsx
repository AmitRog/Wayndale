"use client";
import Link from "next/link";
import { useState } from "react";
import BackOffice from "@/components/BackOffice";
import { useHydrated } from "@/components/hooks";
import { complexityOf, structuralWarnings } from "@/lib/pricing";
import { useStore, type Submission } from "@/lib/store";
import { METALS, STONES, VALIDATION_LABEL } from "@/lib/types";
import { OPS_NAV, when } from "../_shared";

const STEPS: Submission["status"][] = ["submitted", "content_review", "technical_review", "pricing_review", "approved", "published"];
const STEP_HELP: Record<string, string> = {
  submitted: "Queued. Start with content & IP review.",
  content_review: "Check content rules and resemblance to protected branded designs.",
  technical_review: "Qualified reviewer checks feasibility, setting integrity and tolerances.",
  pricing_review: "Confirm materials, supplier pricing and minimum margin.",
  approved: "Approved for listing. Publishing makes it purchasable.",
  published: "Live in the marketplace.",
  changes_requested: "Returned to the creator with notes.",
};

function Card({ sub }: { sub: Submission }) {
  const design = useStore((s) => s.designs.find((d) => d.id === sub.designId));
  const creator = useStore((s) => s.creator);
  const advance = useStore((s) => s.advanceSubmission);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  if (!design) return <div className="panel panel-b muted">Submission {sub.designId}: the design is no longer in this browser’s store.</div>;
  const spec = design.versions.find((v) => v.v === design.current)!.spec;
  const warnings = structuralWarnings(spec);
  const idx = STEPS.indexOf(sub.status);
  const next = sub.status === "changes_requested" ? "content_review" : STEPS[idx + 1];
  const blockTech = sub.status === "technical_review" && warnings.length > 0;
  return (
    <section className="panel">
      <div className="panel-h">
        <div>
          <h2>{design.name} <span className="muted font-normal">· {design.id} · v{design.current}</span></h2>
          <div className="muted">by {creator.displayName || "creator"} · submitted {when(sub.at)} · {VALIDATION_LABEL[design.validation]}</div>
        </div>
        <span className="tag" data-tone={sub.status === "published" || sub.status === "approved" ? "go" : sub.status === "changes_requested" ? "stop" : "wait"}>{sub.status.replace(/_/g, " ")}</span>
      </div>
      <div className="panel-b grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <table><tbody>
            <tr><th style={{ width: 130 }}>Type</th><td>{spec.archetype} · {spec.category}</td></tr>
            <tr><th>Metal</th><td>{METALS[spec.metal].label}, {spec.finish}</td></tr>
            <tr><th>Band</th><td>{spec.bandWidth} × {spec.bandThickness} mm · setting {spec.settingHeight}</td></tr>
            <tr><th>Stones</th><td>{spec.stones.length ? spec.stones.map((s, i) => <div key={i}>{s.qty} × {s.carat} ct {STONES[s.kind].label.toLowerCase()} ({s.shape}, {s.setting}) — {s.role}</div>) : "None"}</td></tr>
            <tr><th>Complexity</th><td>{complexityOf(spec)} / 5</td></tr>
            <tr><th>Prompt</th><td className="muted">{design.prompt || "—"}</td></tr>
          </tbody></table>
        </div>
        <div>
          <div className="font-medium mb-1">Automated structural check</div>
          {warnings.length ? (
            <ul className="space-y-1 mb-3">{warnings.map((w) => <li key={w}><span className="tag" data-tone="stop">flag</span> {w}</li>)}</ul>
          ) : <p className="muted mb-3"><span className="tag" data-tone="go">no flags</span> Guideline check only — not an engineering approval.</p>}
          <ol className="flex flex-wrap gap-1 mb-3">{STEPS.map((s, i) => <li key={s} className="tag" data-tone={i < idx ? "go" : i === idx ? "wait" : undefined}>{i + 1}. {s.replace(/_/g, " ")}</li>)}</ol>
          <p className="muted mb-2">{STEP_HELP[sub.status]}</p>
          {sub.notes.length > 0 && <ul className="mb-2 space-y-1">{sub.notes.map((n, i) => <li key={i} className="muted">Note: {n}</li>)}</ul>}
          {sub.status !== "published" && (
            <>
              <textarea className="in" rows={2} placeholder="Reviewer note (required to request changes)" value={note} onChange={(e) => (setNote(e.target.value), setErr(""))} aria-label="Reviewer note" />
              {err && <p role="alert" style={{ color: "#a3311b" }}>{err}</p>}
              <div className="mt-2 flex gap-2 flex-wrap items-center">
                {next && <button className="b b-primary" disabled={blockTech} onClick={() => (advance(sub.designId, next, note.trim() || undefined), setNote(""))}>
                  {next === "published" ? "Publish listing (demo)" : `Move to ${next.replace(/_/g, " ")}`}
                </button>}
                {sub.status !== "changes_requested" && <button className="b" onClick={() => (note.trim().length < 5 ? setErr("Write a note for the creator explaining what must change.") : (advance(sub.designId, "changes_requested", note.trim()), setNote("")))}>Request changes</button>}
                {blockTech && <span className="muted text-[0.75rem]">Structural flags must be resolved by the creator before technical approval.</span>}
              </div>
            </>
          )}
          {sub.status === "published" && <p><span className="tag" data-tone="demo">DEMO-APPROVED</span> <span className="muted">Approval recorded by a demo reviewer persona, not a credentialed professional.</span></p>}
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  const hydrated = useHydrated();
  const subs = useStore((s) => s.submissions);
  return (
    <BackOffice area="Operations" nav={OPS_NAV} title="Design review">
      <p className="muted mb-4 max-w-[60em]">Creator designs pass content, technical and pricing review before they can be listed. Creators are not assumed to be jewellery professionals; technical approval belongs to a qualified reviewer.</p>
      {hydrated && subs.length === 0 && (
        <div className="panel panel-b">
          <strong>No submissions yet.</strong>
          <p className="muted mt-1">To create one: sign in as a creator, save a design in the <Link className="underline" href="/create">studio</Link>, then submit it for review from the <Link className="underline" href="/creator">creator dashboard</Link>. It will appear here.</p>
        </div>
      )}
      <div className="space-y-3">{hydrated && subs.map((s) => <Card key={s.designId} sub={s} />)}</div>
    </BackOffice>
  );
}
