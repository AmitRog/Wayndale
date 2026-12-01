"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Hallmark, Price } from "@/components/bits";
import Live from "@/components/Live";
import { useEstimate, useGate, useHydrated } from "@/components/hooks";
import { buildPiece } from "@/engine/pieces";
import type { ViewName } from "@/engine/PieceCanvas";
import { buildBlueprint } from "@/lib/blueprint";
import { EXAMPLE_BRIEFS, applyInstruction, interpretBrief, protectedMatch, type Concept } from "@/lib/interpret";
import { pieceById } from "@/lib/pieces";
import { FX, budgetAlternatives, type BudgetOption, type Currency } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { METALS, STONES, VALIDATION_LABEL, type DesignSpec, type MetalId, type StoneKind } from "@/lib/types";

type Step = "brief" | "concepts" | "refine" | "blueprint";
const STEPS: [Step, string][] = [
  ["brief", "Brief"],
  ["concepts", "Concepts"],
  ["refine", "Refine"],
  ["blueprint", "Blueprint"],
];
interface Version {
  v: number;
  spec: DesignSpec;
  note: string;
}
const SUGGEST = ["Make the band thinner", "Use rose gold", "Replace the centre diamond with a sapphire", "Lower the setting", "Add two accent diamonds", "Satin finish", "Reduce the price"];
const VIEWS: [ViewName, string][] = [
  ["hero", "Perspective"],
  ["front", "Front"],
  ["side", "Side"],
  ["top", "Top"],
  ["macro", "Detail"],
];
const KEY = "wd-studio-v1";

function ConceptCard({ c, index, onChoose }: { c: Concept; index: number; onChoose: () => void }) {
  const { data } = useEstimate(c.spec);
  return (
    <article className="flex flex-col border-t border-line md:border-t-0 md:border-l first:border-l-0 md:px-[clamp(1rem,2vw,2rem)] first:md:pl-0 last:md:pr-0 py-8 md:py-0">
      <div className="relative aspect-square">
        <Live spec={c.spec} controls quality="high" />
        <span className="label absolute top-0 left-0">Concept {c.id}</span>
        <span className="label absolute top-0 right-0">WD-C{index + 1}</span>
      </div>
      <h3 className="display d-md mt-4">{c.title}</h3>
      <p className="prose-body mt-3 text-[0.95rem]">{c.narrative}</p>
      <dl className="mt-5 text-[0.85rem] space-y-2">
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="label">Materials</dt>
          <dd className="text-right">{c.materials}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="label">Indicative price</dt>
          <dd>{data ? <><Price cents={data.range.low} /> – <Price cents={data.range.high} /></> : "…"}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="label">Complexity</dt>
          <dd>{data ? `${data.complexity} / 5` : "…"}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line pb-2">
          <dt className="label">Feasibility</dt>
          <dd>{c.feasibility}</dd>
        </div>
      </dl>
      <button className="btn mt-6 self-start" onClick={onChoose}>
        Choose concept {c.id}
      </button>
    </article>
  );
}

function BudgetRow({ o, budget, onApply }: { o: BudgetOption; budget: number; onApply: () => void }) {
  const { data } = useEstimate(o.spec);
  return (
    <li className="border-b border-line py-4">
      <div className="flex justify-between gap-4 items-baseline">
        <p className="display d-sm">{o.title}</p>
        <p className="label label-ink whitespace-nowrap">{data ? <Price cents={data.price} /> : "…"}</p>
      </div>
      <p className="text-[0.85rem] mt-1" style={{ color: "var(--muted)" }}>{o.detail}</p>
      <div className="flex items-center justify-between mt-3">
        <span className="status" data-tone={data && budget && data.price <= budget ? "go" : "wait"}>{data && budget ? (data.price <= budget ? "Within budget" : "Closer") : "Option"}</span>
        <button className="btn btn-ghost btn-sm" onClick={onApply}>
          Apply
        </button>
      </div>
    </li>
  );
}

export default function Studio() {
  const sp = useSearchParams();
  const router = useRouter();
  const gate = useGate();
  const hydrated = useHydrated();
  const user = useStore((s) => s.user);
  const saveDesign = useStore((s) => s.saveDesign);
  const requestQuote = useStore((s) => s.requestQuote);
  const setIntent = useStore((s) => s.setIntent);

  const [step, setStep] = useState<Step>("brief");
  const [brief, setBrief] = useState("");
  const [occasion, setOccasion] = useState("");
  const [budget, setBudget] = useState<number | "">("");
  const [cur, setCur] = useState<Currency>("USD");
  const [refImg, setRefImg] = useState<string | null>(null);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [name, setName] = useState("Untitled design");
  const [versions, setVersions] = useState<Version[]>([]);
  const [at, setAt] = useState(0);
  const [view, setView] = useState<ViewName>("hero");
  const [tab, setTab] = useState<"tell" | "materials" | "budget" | "history">("tell");
  const [say, setSay] = useState("");
  const [reply, setReply] = useState<{ ok: boolean; text: string } | null>(null);
  const [designId, setDesignId] = useState<string | undefined>();
  const [basedOn, setBasedOn] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);
  const [deposit, setDeposit] = useState(false);
  const restored = useRef(false);

  const spec = versions[at]?.spec ?? null;
  const { data: est, loading } = useEstimate(spec);
  const budgetCents = budget ? Math.round((Number(budget) / FX[cur]) * 100) : 0;
  const over = !!(est && budgetCents && est.price > budgetCents);
  const guard = protectedMatch(brief);

  // restore work in progress (survives the registration round-trip)
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const from = sp.get("from");
    const ex = sp.get("brief");
    if (from && pieceById(from)) {
      const p = pieceById(from)!;
      setVersions([{ v: 1, spec: JSON.parse(JSON.stringify(p.spec)), note: `Started from ${p.name}` }]);
      setName(`${p.name} — my version`);
      setBasedOn(p.id);
      setBrief(`Starting from ${p.name}: ${p.story}`);
      setStep("refine");
      return;
    }
    const did = sp.get("design");
    const d = did ? useStore.getState().designs.find((x) => x.id === did) : null;
    if (d) {
      setVersions(d.versions.map((v) => ({ v: v.v, spec: v.spec, note: v.note })));
      setAt(Math.max(0, d.current - 1));
      setName(d.name);
      setBrief(d.prompt);
      setBasedOn(d.basedOn);
      setDesignId(d.id);
      setSaved(true);
      setStep("refine");
      return;
    }
    if (ex) {
      const e = EXAMPLE_BRIEFS.find((x) => x.id === ex);
      if (e) (setBrief(e.text), setBudget(e.budget), setCur(e.currency), setOccasion(e.id === "ten" ? "Anniversary" : ""));
      return;
    }
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (s) {
        setBrief(s.brief ?? "");
        setBudget(s.budget ?? "");
        setCur(s.cur ?? "USD");
        setOccasion(s.occasion ?? "");
        setVersions(s.versions ?? []);
        setAt(s.at ?? 0);
        setName(s.name ?? "Untitled design");
        setConcepts(s.concepts ?? []);
        setRead(s.read ?? []);
        setStep(s.step ?? "brief");
        setBasedOn(s.basedOn);
      }
    } catch {}
  }, [sp]);
  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ brief, budget, cur, occasion, versions, at, name, concepts, read, step, basedOn }));
    } catch {}
  }, [brief, budget, cur, occasion, versions, at, name, concepts, read, step, basedOn]);
  useEffect(() => {
    if (hydrated && user) setIntent(null);
  }, [hydrated, user, setIntent]);

  const draw = () =>
    gate(() => {
      const r = interpretBrief(`${brief} ${occasion}`);
      setConcepts(r.concepts);
      setRead(r.read);
      setStep("concepts");
      window.scrollTo({ top: 0 });
    }, "your design brief in the studio");

  const choose = (c: Concept) => {
    setVersions([{ v: 1, spec: c.spec, note: `Concept ${c.id} — ${c.title}` }]);
    setAt(0);
    setName(c.title);
    setDesignId(undefined);
    setSaved(false);
    setStep("refine");
    window.scrollTo({ top: 0 });
  };
  const push = (s: DesignSpec, note: string) => {
    const next = [...versions.slice(0, at + 1), { v: at + 2, spec: s, note }];
    setVersions(next);
    setAt(next.length - 1);
    setSaved(false);
  };
  const instruct = (text: string) => {
    if (!spec) return;
    const r = applyInstruction(spec, text);
    if ("error" in r) return setReply({ ok: false, text: r.error });
    push(r.spec, r.note);
    setReply({ ok: true, text: r.note });
    setSay("");
  };
  const patch = (fn: (s: DesignSpec) => void, note: string) => {
    if (!spec) return;
    const s: DesignSpec = JSON.parse(JSON.stringify(spec));
    fn(s);
    if (JSON.stringify(s) !== JSON.stringify(spec)) push(s, note);
  };

  const built = useMemo(() => (spec && step === "blueprint" ? buildPiece(spec) : null), [spec, step]);
  const blueprint = useMemo(
    () => (spec && built ? buildBlueprint({ id: designId ?? "WD-DRAFT", version: at + 1, createdAt: new Date().toISOString().slice(0, 10), creator: user?.name ?? "you", spec, built, stage: "estimated_spec" }) : null),
    [spec, built, designId, at, user],
  );
  const save = () =>
    gate(() => {
      if (!spec) return;
      const id = saveDesign({ id: designId, name, prompt: brief, basedOn, spec, note: versions[at].note });
      setDesignId(id);
      setSaved(true);
    }, "saving your design");
  const quote = () =>
    gate(() => {
      if (!spec || !est) return;
      const id = saveDesign({ id: saved ? undefined : designId, name, prompt: brief, basedOn, spec, note: versions[at].note });
      const did = saved && designId ? designId : id;
      const oid = requestQuote(did, est, basedOn ? pieceById(basedOn)!.creator : "house", deposit);
      sessionStorage.removeItem(KEY);
      router.push(`/account/orders/${oid}`);
    }, "requesting a confirmed quote");
  const exportJson = () => {
    if (!blueprint) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(blueprint, null, 2)], { type: "application/json" }));
    a.download = `${blueprint.id}-v${blueprint.version}-blueprint.json`;
    a.click();
  };

  const centre = spec?.stones.find((s) => s.role === "center");
  const accent = spec?.stones.find((s) => s.role === "accent");
  const canGo = (s: Step) => s === "brief" || (s === "concepts" && concepts.length > 0) || ((s === "refine" || s === "blueprint") && !!spec);

  return (
    <div className="pt-[4.25rem] min-h-screen">
      {/* step rail */}
      <div className="border-b border-line">
        <div className="wrap flex items-center justify-between gap-6 py-3 overflow-x-auto">
          <ol className="flex gap-7">
            {STEPS.map(([s, l], i) => (
              <li key={s}>
                <button className="label whitespace-nowrap" disabled={!canGo(s)} onClick={() => setStep(s)} aria-current={step === s ? "step" : undefined} style={{ color: step === s ? "var(--accent)" : canGo(s) ? "var(--ink)" : undefined, opacity: canGo(s) ? 1 : 0.5 }}>
                  {i + 1}. {l}
                </button>
              </li>
            ))}
          </ol>
          <span className="label whitespace-nowrap hidden md:inline">Prototype</span>
        </div>
      </div>

      {/* ───────── 01 Brief ───────── */}
      {step === "brief" && (
        <div className="wrap grid-12 gap-y-12 py-[clamp(2.5rem,6vw,6rem)]">
          <div className="col-span-12 lg:col-span-8">
            <p className="label mb-6">Describe the piece in your own words</p>
            <label htmlFor="brief" className="sr-only">
              Describe your piece
            </label>
            <textarea
              id="brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={6}
              placeholder="I want a ring for…"
              className="w-full bg-transparent resize-none focus:outline-none display"
              style={{ fontSize: "clamp(1.9rem, 4.4vw, 4.2rem)", lineHeight: 1.04, caretColor: "var(--accent)" }}
            />
            {guard && (
              <p role="alert" className="label mt-2" style={{ color: "var(--accent)" }}>
                We do not reproduce protected designs (“{guard}”). Tell us what you love about it — the proportion, the feeling — and we will draw something that is yours.
              </p>
            )}
            <div className="mt-10 grid sm:grid-cols-2 gap-x-10 gap-y-8 rule pt-8">
              <fieldset>
                <legend className="label mb-3">Occasion</legend>
                <div className="flex flex-wrap gap-2">
                  {["Anniversary", "Engagement", "Wedding", "Birth", "For myself", "Just because"].map((o) => (
                    <button key={o} className="chip" aria-pressed={occasion === o} onClick={() => setOccasion(occasion === o ? "" : o)}>
                      {o}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="label mb-3">Budget (optional)</legend>
                <div className="flex gap-3 items-end">
                  <input aria-label="Budget amount" className="field" inputMode="numeric" placeholder="e.g. 5000" value={budget} onChange={(e) => setBudget(e.target.value === "" ? "" : Number(e.target.value.replace(/\D/g, "")))} />
                  <div className="flex gap-1">
                    {(Object.keys(FX) as Currency[]).map((c) => (
                      <button key={c} className="chip" aria-pressed={cur === c} onClick={() => setCur(c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </fieldset>
              <fieldset>
                <legend className="label mb-3">Inspiration image: optional</legend>
                <label className="chip inline-block cursor-pointer">
                  {refImg ? "Replace image" : "Add an image"}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f && f.size < 8e6) setRefImg(URL.createObjectURL(f)); }} />
                </label>
                {refImg && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={refImg} alt="Your inspiration" className="mt-3 h-24 w-24 object-cover" />
                )}
                <p className="label mt-3">In this prototype the image stays on your device and is not analysed.</p>
              </fieldset>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <button className="btn" disabled={brief.trim().length < 12 || !!guard} onClick={draw}>
                Draw three directions
              </button>
              {hydrated && !user && <span className="label">You will be asked to create a verified account first. Your brief is kept.</span>}
            </div>
          </div>
          <aside className="col-span-12 lg:col-span-3 lg:col-start-10">
            <p className="label mb-4">Or begin from an example</p>
            <ul className="rule">
              {EXAMPLE_BRIEFS.map((e) => (
                <li key={e.id} className="border-b border-line">
                  <button className="py-4 text-left w-full group" onClick={() => (setBrief(e.text), setBudget(e.budget), setCur(e.currency), setOccasion(e.id === "ten" ? "Anniversary" : ""))}>
                    <span className="display d-sm block">{e.label}</span>
                    <span className="text-[0.85rem] block mt-1" style={{ color: "var(--muted)" }}>
                      “{e.text.slice(0, 84)}…”
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="label mt-8 leading-relaxed">
              What happens next: three distinct concepts, an indicative price for each, and a specification you can refine. A working jeweller reviews anything before it is made.
            </p>
          </aside>
        </div>
      )}

      {/* ───────── 02 Concepts ───────── */}
      {step === "concepts" && (
        <div className="wrap py-[clamp(2rem,4vw,4rem)]">
          <div className="grid-12 gap-y-6 mb-[clamp(2rem,4vw,4rem)]">
            <h1 className="display d-lg col-span-12 lg:col-span-7">Three concepts from your brief</h1>
            <div className="col-span-12 lg:col-span-4 lg:col-start-9">
              <p className="label mb-2">What we read in your brief</p>
              <p className="text-[0.9rem]">{read.join("; ")}</p>
              <p className="label mt-4">
                Prototype note: these concepts are assembled by a rule-based interpreter from our parametric library — they are not live output from a generative model. Each is a real 3D model; drag to turn it.
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-3">
            {concepts.map((c, i) => (
              <ConceptCard key={c.id} c={c} index={i} onChoose={() => choose(c)} />
            ))}
          </div>
          <button className="arrow-link mt-12" onClick={() => setStep("brief")}>
            Rewrite the brief
          </button>
        </div>
      )}

      {/* ───────── 03 Refine ───────── */}
      {step === "refine" && spec && (
        <div className="grid lg:grid-cols-[1.35fr_1fr] lg:h-[calc(100svh-4.25rem-2.6rem)]">
          <div className="relative min-h-[118vw] sm:min-h-[82vw] lg:min-h-0 border-b lg:border-b-0 border-line" style={{ background: "var(--paper-2)" }}>
            <div className="absolute inset-0">
              <Live spec={spec} controls view={view} />
            </div>
            <div className="absolute top-4 left-4 right-4 flex justify-between gap-4 pointer-events-none">
              <span className="label">
                <Hallmark metal={spec.metal} /> {name}, version {at + 1} of {versions.length}
              </span>
              <span className="label text-right">Live preview, not a CAD file</span>
            </div>
            {est && (
              <>
                <span className="dim max-md:!hidden" style={{ left: "1rem", top: "42%" }}>
                  Height {est.dims.height.toFixed(1)} mm (est.)
                </span>
                <span className="dim r max-md:!hidden" style={{ right: "1rem", top: "58%" }}>
                  Width {est.dims.width.toFixed(1)} mm (est.)
                </span>
                <span className="dim max-md:!hidden" style={{ left: "1rem", top: "74%" }}>
                  Metal about {est.metalGrams.toFixed(1)} g
                </span>
              </>
            )}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end gap-3 flex-wrap">
              <div className="flex gap-2 flex-wrap" role="group" aria-label="View">
                {VIEWS.map(([v, l]) => (
                  <button key={v} className="chip" style={{ background: view === v ? undefined : "color-mix(in srgb, var(--paper) 70%, transparent)" }} aria-pressed={view === v} onClick={() => setView(v)}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button className="chip" style={{ background: "color-mix(in srgb, var(--paper) 70%, transparent)" }} disabled={at === 0} onClick={() => setAt(at - 1)}>
                  Undo
                </button>
                <button className="chip" style={{ background: "color-mix(in srgb, var(--paper) 70%, transparent)" }} disabled={at >= versions.length - 1} onClick={() => setAt(at + 1)}>
                  Redo
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:overflow-hidden lg:border-l border-line">
            <div className="px-[clamp(1.1rem,2.4vw,2.5rem)] pt-6 pb-5 border-b border-line">
              <input aria-label="Design name" className="display d-md bg-transparent w-full focus:outline-none" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="flex items-end justify-between gap-4 mt-3" aria-live="polite">
                <div>
                  <p className="label">Indicative price</p>
                  <p className="display d-sm mt-1 pending" data-pending={loading}>
                    {est ? <><Price cents={est.range.low} /> – <Price cents={est.range.high} /></> : "…"}
                  </p>
                </div>
                {budgetCents > 0 && est && (
                  <span className="status" data-tone={over ? "stop" : "go"}>
                    {over ? "Over your budget" : "Within your budget"}
                  </span>
                )}
              </div>
              {est?.warnings.map((w) => (
                <p key={w} className="label mt-3" style={{ color: "var(--accent)" }}>
                  {w}
                </p>
              ))}
            </div>
            <div className="flex border-b border-line px-[clamp(1.1rem,2.4vw,2.5rem)] gap-6 overflow-x-auto" role="tablist">
              {([["tell", "Tell us"], ["materials", "Materials"], ["budget", `Budget${over ? " •" : ""}`], ["history", `Versions (${versions.length})`]] as const).map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} className="label py-3 whitespace-nowrap" style={{ color: tab === k ? "var(--ink)" : undefined, boxShadow: tab === k ? "inset 0 -2px 0 var(--ink)" : undefined }} onClick={() => setTab(k)}>
                  {l}
                </button>
              ))}
            </div>
            <div className="flex-1 lg:overflow-y-auto px-[clamp(1.1rem,2.4vw,2.5rem)] py-6">
              {tab === "tell" && (
                <div>
                  <form onSubmit={(e) => (e.preventDefault(), instruct(say))} className="flex gap-3 items-end">
                    <label className="flex-1">
                      <span className="label">What should change?</span>
                      <input className="field" value={say} onChange={(e) => setSay(e.target.value)} placeholder="Make the band thinner…" />
                    </label>
                    <button className="btn btn-sm">Apply</button>
                  </form>
                  {reply && (
                    <p role="status" className="mt-4 text-[0.9rem]" style={{ color: reply.ok ? "var(--ink)" : "var(--accent)" }}>
                      {reply.ok ? `Done — ${reply.text}. Saved as version ${at + 1}.` : reply.text}
                    </p>
                  )}
                  <p className="label mt-7 mb-3">Try</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGEST.map((s) => (
                      <button key={s} className="chip" onClick={() => instruct(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="label mt-8 leading-relaxed">Every change is checked against structural guidelines. We will not thin a band or shrink a setting past what a jeweller would sign.</p>
                </div>
              )}
              {tab === "materials" && (
                <div className="space-y-7">
                  <fieldset>
                    <legend className="label mb-3">Metal: {METALS[spec.metal].label}</legend>
                    <div className="flex flex-wrap gap-3">
                      {(Object.keys(METALS) as MetalId[]).map((m) => (
                        <button key={m} className="swatch" title={METALS[m].label} aria-label={METALS[m].label} aria-pressed={spec.metal === m} style={{ background: `linear-gradient(135deg, #fff8 0%, ${METALS[m].color} 40%, ${METALS[m].color} 60%, #0002 100%)` }} onClick={() => patch((s) => (s.metal = m), `Metal → ${METALS[m].label}`)} />
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="label mb-3">Finish</legend>
                    <div className="flex gap-2">
                      {(["polished", "satin"] as const).map((f) => (
                        <button key={f} className="chip" aria-pressed={spec.finish === f} onClick={() => patch((s) => (s.finish = f), `Finish → ${f}`)}>
                          {f}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="label mb-2">Band width: {spec.bandWidth.toFixed(1)} mm</legend>
                    <input type="range" className="w-full accent-[var(--ink)]" min={1.5} max={7} step={0.1} defaultValue={spec.bandWidth} key={`w${at}`} onPointerUp={(e) => patch((s) => (s.bandWidth = +(e.target as HTMLInputElement).value), `Band width → ${(e.target as HTMLInputElement).value} mm`)} onKeyUp={(e) => patch((s) => (s.bandWidth = +(e.target as HTMLInputElement).value), `Band width → ${(e.target as HTMLInputElement).value} mm`)} aria-label="Band width in millimetres" />
                  </fieldset>
                  <fieldset>
                    <legend className="label mb-2">Band thickness: {spec.bandThickness.toFixed(1)} mm</legend>
                    <input type="range" className="w-full accent-[var(--ink)]" min={0.9} max={3} step={0.1} defaultValue={spec.bandThickness} key={`t${at}`} onPointerUp={(e) => patch((s) => (s.bandThickness = +(e.target as HTMLInputElement).value), `Band thickness → ${(e.target as HTMLInputElement).value} mm`)} onKeyUp={(e) => patch((s) => (s.bandThickness = +(e.target as HTMLInputElement).value), `Band thickness → ${(e.target as HTMLInputElement).value} mm`)} aria-label="Band thickness in millimetres" />
                  </fieldset>
                  {centre && (
                    <>
                      <fieldset>
                        <legend className="label mb-3">Centre stone: {STONES[centre.kind].label}</legend>
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(STONES) as StoneKind[]).map((k) => (
                            <button key={k} className="chip" aria-pressed={centre.kind === k} onClick={() => patch((s) => (s.stones.find((x) => x.role === "center")!.kind = k), `Centre stone → ${STONES[k].label}`)}>
                              {STONES[k].label.replace("Laboratory-grown", "Lab-grown")}
                            </button>
                          ))}
                        </div>
                        <p className="label mt-3">Availability is confirmed with suppliers at quote stage. Treatments are disclosed before you commit.</p>
                      </fieldset>
                      <fieldset>
                        <legend className="label mb-2">Centre weight: {centre.carat} ct each</legend>
                        <input type="range" className="w-full accent-[var(--ink)]" min={0.2} max={2.5} step={0.05} defaultValue={centre.carat} key={`c${at}`} onPointerUp={(e) => patch((s) => (s.stones.find((x) => x.role === "center")!.carat = +(e.target as HTMLInputElement).value), `Centre → ${(e.target as HTMLInputElement).value} ct`)} onKeyUp={(e) => patch((s) => (s.stones.find((x) => x.role === "center")!.carat = +(e.target as HTMLInputElement).value), `Centre → ${(e.target as HTMLInputElement).value} ct`)} aria-label="Centre stone carat weight" />
                      </fieldset>
                      {spec.ringSize !== undefined && spec.archetype !== "signet" && (
                        <fieldset>
                          <legend className="label mb-3">Setting height</legend>
                          <div className="flex gap-2">
                            {(["low", "classic", "high"] as const).map((h) => (
                              <button key={h} className="chip" aria-pressed={spec.settingHeight === h} onClick={() => patch((s) => (s.settingHeight = h), `Setting height → ${h}`)}>
                                {h}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                      )}
                    </>
                  )}
                  {accent && (
                    <fieldset>
                      <legend className="label mb-3">Accent stones: {accent.qty}</legend>
                      <div className="flex gap-2">
                        <button className="chip" onClick={() => patch((s) => { const a = s.stones.find((x) => x.role === "accent")!; a.qty = Math.max(2, a.qty - 2); }, `Accent stones → ${Math.max(2, accent.qty - 2)}`)}>− 2</button>
                        <button className="chip" onClick={() => patch((s) => { const a = s.stones.find((x) => x.role === "accent")!; a.qty = Math.min(24, a.qty + 2); }, `Accent stones → ${Math.min(24, accent.qty + 2)}`)}>+ 2</button>
                      </div>
                    </fieldset>
                  )}
                </div>
              )}
              {tab === "budget" && (
                <div>
                  <label className="block">
                    <span className="label">Your budget ({cur})</span>
                    <input className="field" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value === "" ? "" : Number(e.target.value.replace(/\D/g, "")))} placeholder="Optional" />
                  </label>
                  {est && budgetCents > 0 && (
                    <p className="mt-4 text-[0.92rem]">
                      {over ? (
                        <>This design is estimated at <Price cents={est.price} />, about <Price cents={est.price - budgetCents} /> above your budget. Here are honest ways to close the gap.</>
                      ) : (
                        <>At an estimated <Price cents={est.price} /> this design sits within your budget.</>
                      )}
                    </p>
                  )}
                  <ul className="rule mt-6">
                    {budgetAlternatives(spec).map((o) => (
                      <BudgetRow key={o.id + at} o={o} budget={budgetCents} onApply={() => push(o.spec, o.title)} />
                    ))}
                  </ul>
                  {budgetAlternatives(spec).length === 0 && <p className="prose-body text-[0.9rem] mt-4">There is nothing left to trim without changing the character or the strength of the piece.</p>}
                  <p className="label mt-6 leading-relaxed">We never reduce cost by thinning metal past structural guidelines or by describing a material as something it is not.</p>
                </div>
              )}
              {tab === "history" && (
                <ol className="rule">
                  {versions.map((v, i) => (
                    <li key={i} className="border-b border-line py-3 flex justify-between gap-4 items-center">
                      <div>
                        <p className="label" style={{ color: i === at ? "var(--accent)" : undefined }}>
                          Version {i + 1}
                          {i === at ? ", current" : ""}
                        </p>
                        <p className="text-[0.9rem] mt-0.5">{v.note}</p>
                      </div>
                      {i !== at && (
                        <button className="btn btn-ghost btn-sm" onClick={() => setAt(i)}>
                          Restore
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="border-t border-line px-[clamp(1.1rem,2.4vw,2.5rem)] py-4 flex gap-3 flex-wrap items-center">
              <button className="btn" onClick={() => (setStep("blueprint"), window.scrollTo({ top: 0 }))}>
                See the blueprint
              </button>
              <button className="btn btn-ghost" onClick={save}>
                {saved ? "Saved" : "Save design"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────── 04 Blueprint ───────── */}
      {step === "blueprint" && spec && blueprint && (
        <div className="wrap py-[clamp(2rem,5vw,5rem)]">
          <div className="grid-12 gap-y-10">
            <div className="col-span-12 lg:col-span-5">
              <p className="label mb-4">Digital Jewelry Blueprint, {blueprint.id}, v{blueprint.version}</p>
              <h1 className="display d-lg">{name}</h1>
              <p className="status mt-6" data-tone="wait">
                {VALIDATION_LABEL[blueprint.validation.stage]}
              </p>
              <p className="prose-body mt-4 text-[0.92rem]">{blueprint.validation.note}</p>
              <div className="grid grid-cols-2 gap-px mt-8" style={{ background: "var(--line)", border: "1px solid var(--line)" }}>
                {(["front", "side", "top", "hero"] as ViewName[]).map((v) => (
                  <div key={v} className="relative aspect-square" style={{ background: "var(--paper)" }}>
                    <Live spec={spec} view={v} shadow={false} />
                    <span className="label absolute top-2 left-2">{v === "hero" ? "Perspective" : v}</span>
                  </div>
                ))}
              </div>
              <p className="label mt-3">Views rendered from the parametric preview — CAD-derived drawings replace these after professional modelling.</p>
            </div>
            <div className="col-span-12 lg:col-span-6 lg:col-start-7 space-y-10">
              <section>
                <h2 className="label label-ink mb-2">Dimensions</h2>
                <dl className="rule">
                  {blueprint.dimensions.map((d) => (
                    <div key={d.label} className="flex justify-between gap-4 border-b border-line py-2.5 text-[0.9rem]">
                      <dt>{d.label}</dt>
                      <dd className="text-right">
                        {d.value} <span className="label ml-2">{d.status}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section>
                <h2 className="label label-ink mb-2">Metal</h2>
                <dl className="rule">
                  {[["Alloy", blueprint.metal.alloy], ["Purity", blueprint.metal.purity], ["Finish", blueprint.metal.finish], ["Estimated weight", `${blueprint.metal.estimatedWeightG} g`], ["Confirmed manufacturing weight", "— pending CAD"], ["Final measured weight", "— recorded at QC"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-[0.9rem]">
                      <dt>{k}</dt>
                      <dd className="text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              {blueprint.stones.length > 0 && (
                <section>
                  <h2 className="label label-ink mb-2">Stones</h2>
                  <div className="rule">
                    {blueprint.stones.map((s, i) => (
                      <div key={i} className="border-b border-line py-3 text-[0.9rem]">
                        <div className="flex justify-between gap-4">
                          <span>
                            {s.qty} × {s.type}, {s.shape}, {s.caratEach} ct
                          </span>
                          <span className="label">
                            {s.role}, {s.setting}
                          </span>
                        </div>
                        <p className="label mt-1.5">
                          {s.approxMm} mm, {s.origin}, colour {s.colour}, {s.treatment}
                        </p>
                        <p className="label mt-1">No inventory SKU or report number assigned yet. {s.reportPolicy}.</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <section>
                <h2 className="label label-ink mb-2">Manufacturing</h2>
                <p className="text-[0.9rem] rule pt-3">{blueprint.manufacturing.method}</p>
                <p className="label mt-3">{blueprint.manufacturing.steps.join(", then ")}</p>
                <p className="label mt-3">Tolerances: {blueprint.manufacturing.tolerances}</p>
                <p className="label mt-3">CAD: {blueprint.cad.status} Target formats: {blueprint.cad.formats.join(", ")}.</p>
              </section>
              <section className="rule pt-6">
                <div className="flex items-end justify-between gap-6 flex-wrap">
                  <div>
                    <p className="label">Indicative price</p>
                    <p className="display d-md mt-1">{est ? <><Price cents={est.range.low} /> – <Price cents={est.range.high} /></> : "…"}</p>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={exportJson}>
                    Export specification (JSON)
                  </button>
                </div>
                <label className="flex gap-3 items-start mt-6 text-[0.9rem]">
                  <input type="checkbox" className="mt-1" checked={deposit} onChange={(e) => setDeposit(e.target.checked)} />
                  <span>
                    Hold my place with a refundable $49 reservation, credited to the order or returned in full.
                    <span className="label block mt-1">This policy is under evaluation. In the demo no charge is made.</span>
                  </span>
                </label>
                <div className="flex gap-3 flex-wrap mt-6">
                  <button className="btn" onClick={quote} disabled={!est}>
                    Request a confirmed quote
                  </button>
                  <button className="btn btn-ghost" onClick={save}>
                    {saved ? "Saved to your account" : "Save design"}
                  </button>
                  <button className="btn btn-ghost" onClick={() => setStep("refine")}>
                    Keep refining
                  </button>
                </div>
                <p className="label mt-4 leading-relaxed">A specialist reviews the design, confirms materials with a workshop and returns a fixed price and timeline. Your design stays private unless you choose to publish it.</p>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
