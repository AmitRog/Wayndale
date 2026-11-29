/**
 * Digital Jewelry Blueprint — the structured, versioned dossier behind a design.
 * Built from the DesignSpec and the parametric preview. Every dimension and weight
 * produced here is an ESTIMATE until a professional review says otherwise.
 */
import type { BuiltPiece } from "@/engine/pieces";
import type { DesignSpec, ValidationStage } from "./types";
import { METALS, STONES, VALIDATION_LABEL, usSizeToDiameter } from "./types";
import { caratToMm } from "@/engine/geometry";

export interface Blueprint {
  schema: "wayndale.blueprint/0.1";
  id: string;
  version: number;
  createdAt: string;
  creator: string;
  category: string;
  validation: { stage: ValidationStage; label: string; note: string };
  dimensions: { label: string; value: string; status: "estimated" | "specified" | "confirmed" }[];
  metal: { alloy: string; purity: string; colour: string; finish: string; estimatedWeightG: number; confirmedWeightG: null; finalMeasuredWeightG: null };
  stones: {
    role: string; type: string; origin: string; qty: number; shape: string; caratEach: number; totalCarat: number; approxMm: string;
    colour: string; clarity: string; treatment: string; setting: string; inventorySku: null; reportNumber: null; reportPolicy: string;
  }[];
  manufacturing: { method: string; steps: string[]; tolerances: string; qcChecklist: string[]; expectedTimeline: string };
  bom: { item: string; qty: string }[];
  cad: { formats: string[]; status: string };
  disclaimers: string[];
}

const mm = (n: number) => `${n.toFixed(1)} mm`;

export function buildBlueprint(o: { id: string; version: number; createdAt: string; creator: string; spec: DesignSpec; built: Pick<BuiltPiece, "dims" | "metalVolume">; stage: ValidationStage }): Blueprint {
  const { spec, built } = o;
  const m = METALS[spec.metal];
  const grams = (built.metalVolume / 1000) * m.density;
  const dims: Blueprint["dimensions"] = [
    { label: "Overall width", value: mm(built.dims.width), status: "estimated" },
    { label: "Overall height", value: mm(built.dims.height), status: "estimated" },
    { label: "Overall depth", value: mm(built.dims.depth), status: "estimated" },
  ];
  if (spec.ringSize) {
    const d = usSizeToDiameter(spec.ringSize);
    dims.push(
      { label: "Ring size", value: `US ${spec.ringSize} (unconfirmed)`, status: "specified" },
      { label: "Internal diameter", value: mm(d), status: "estimated" },
      { label: "Internal circumference", value: mm(d * Math.PI), status: "estimated" },
      { label: "Band width", value: mm(spec.bandWidth), status: "specified" },
      { label: "Band thickness", value: mm(spec.bandThickness), status: "specified" },
      { label: "Setting height", value: spec.settingHeight, status: "specified" },
    );
  }
  if (spec.chainLength) dims.push({ label: "Chain length", value: `${spec.chainLength} cm`, status: "specified" });
  const stones = spec.stones.map((s) => {
    const st = STONES[s.kind];
    const d = caratToMm(s.carat) * Math.cbrt(3.52 / st.density);
    const diamond = s.kind.startsWith("diamond");
    return {
      role: s.role,
      type: st.label,
      origin: st.origin,
      qty: s.qty,
      shape: s.shape,
      caratEach: s.carat,
      totalCarat: Math.round(s.carat * s.qty * 1000) / 1000,
      approxMm: s.shape === "round" ? `⌀ ${d.toFixed(2)}` : `${(d * 1.2).toFixed(1)} × ${(d * 0.85).toFixed(1)}`,
      colour: diamond ? "target F–G (to be confirmed at sourcing)" : "to be confirmed at sourcing",
      clarity: diamond ? "target VS (to be confirmed at sourcing)" : "eye-clean target",
      treatment: diamond ? (s.kind === "diamond_lab" ? "laboratory-grown — disclosed" : "none declared — to be confirmed") : "to be disclosed by supplier (heat/oil typical)",
      setting: s.setting,
      inventorySku: null,
      reportNumber: null,
      reportPolicy: s.carat >= 0.3 && diamond ? "Independent laboratory report required" : "Supplier declaration + platform inspection",
    };
  });
  const hasStones = stones.length > 0;
  return {
    schema: "wayndale.blueprint/0.1",
    id: o.id,
    version: o.version,
    createdAt: o.createdAt,
    creator: o.creator,
    category: spec.category,
    validation: {
      stage: o.stage,
      label: VALIDATION_LABEL[o.stage],
      note: o.stage === "creative_concept" || o.stage === "estimated_spec"
        ? "Dimensions, weights and stone grades are estimates generated from a parametric preview. They are not engineering measurements and this is not a production file."
        : "See approval history for the reviewer and scope of this approval.",
    },
    dimensions: dims,
    metal: { alloy: m.label, purity: `${(m.purity * 1000).toFixed(0)}‰`, colour: m.tone, finish: spec.finish, estimatedWeightG: Math.round(grams * 100) / 100, confirmedWeightG: null, finalMeasuredWeightG: null },
    stones,
    manufacturing: {
      method: "Lost-wax casting from printed resin/wax pattern (proposed — to be confirmed by manufacturer)",
      steps: ["Professional CAD modelling", "Pattern printing", "Casting", ...(hasStones ? ["Stone setting"] : []), `Finishing — ${spec.finish}`, "Quality control", "Documentation & passport"],
      tolerances: "±0.10 mm general; ring size ±¼ US size (proposed)",
      qcChecklist: ["Matches approved specification", "Final dimensions recorded", "Final weight recorded", ...(hasStones ? ["Stone identity & count verified", "Setting security tested"] : []), "Metal purity verified", "Surface & finish inspected", "Photographic record taken"],
      expectedTimeline: "Not yet quoted — depends on manufacturer confirmation",
    },
    bom: [
      { item: m.label, qty: `${(grams * 1.08).toFixed(2)} g incl. casting allowance (est.)` },
      ...stones.map((s) => ({ item: `${s.type}, ${s.shape}, ${s.caratEach} ct`, qty: `${s.qty}` })),
      ...(spec.chainLength ? [{ item: `Cable chain ${spec.chainLength} cm, ${m.short}`, qty: "1" }] : []),
    ],
    cad: { formats: ["3DM", "STEP", "STL"], status: "No CAD file exists yet. A parametric preview is not CAD." },
    disclaimers: [
      "AI-assisted concept. Not professionally reviewed unless the validation stage above says so.",
      "Estimated weights exclude sprues and may double-count overlapping volumes.",
      "Stone availability, grades and prices are confirmed only at quote stage.",
    ],
  };
}
