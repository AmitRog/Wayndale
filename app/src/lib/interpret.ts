/**
 * PROTOTYPE brief interpreter — deterministic rules, not a language model.
 *
 * In production this module is replaced by an LLM adapter that must return the same
 * structured output (DesignSpec + narrative), validated against the same schema.
 * Keeping the contract identical means the studio UI, pricing and blueprint do not change.
 */
import { pieceById } from "./pieces";
import { LIMITS } from "./pricing";
import type { DesignSpec, MetalId, StoneKind, StoneShape } from "./types";
import { METALS } from "./types";

export interface Concept {
  id: string;
  title: string;
  narrative: string;
  materials: string;
  feasibility: "Likely feasible — unreviewed" | "Needs specialist review";
  spec: DesignSpec;
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const base = (id: string) => clone(pieceById(id)!.spec);

/** Famous protected designs / houses. The studio declines to imitate them. */
const PROTECTED = /\b(cartier|tiffany|van cleef|arpels|bulgari|bvlgari|harry winston|chopard|graff|david yurman|love bracelet|juste un clou|alhambra|serpenti|trinity ring|panth[eè]re|b\.?zero|return to tiffany|hermes|hermès|chanel|dior|pandora)\b/i;
export const protectedMatch = (text: string) => text.match(PROTECTED)?.[0] ?? null;

const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
const toNum = (s: string) => NUM[s.toLowerCase()] ?? parseFloat(s);

function metalFrom(text: string, fallback: MetalId): MetalId {
  const t = text.toLowerCase();
  const k = /\b18\s?k/.test(t) ? "18" : /\b14\s?k/.test(t) ? "14" : null;
  let tone: "y" | "w" | "r" | null = null;
  if (/rose|pink gold|red gold/.test(t)) tone = "r";
  else if (/white gold/.test(t)) tone = "w";
  else if (/yellow|warm gold|\bgold\b/.test(t)) tone = "y";
  if (/platinum/.test(t)) return "pt950";
  if (/silver/.test(t)) return "ag925";
  const m = METALS[fallback];
  if (!tone && !k) return fallback;
  const karat = k ?? (m.karat ? String(m.karat) : "14");
  const tn = tone ?? (m.family === "gold" ? (m.tone === "yellow" ? "y" : m.tone === "white" ? "w" : "r") : "y");
  return `au${karat}${tn}` as MetalId;
}
const stoneFrom = (t: string): StoneKind | null =>
  /sapphire/.test(t) ? "sapphire" : /emerald(?! cut)/.test(t) ? "emerald" : /ruby|rubies/.test(t) ? "ruby" : /natural diamond|mined/.test(t) ? "diamond_natural" : /lab|diamond/.test(t) ? "diamond_lab" : null;

function tune(spec: DesignSpec, text: string): DesignSpec {
  const t = text.toLowerCase();
  spec.metal = metalFrom(t, spec.metal);
  if (/delicate|fine|thin|dainty|slender/.test(t)) {
    spec.bandWidth = Math.max(LIMITS.minBandWidth, +(spec.bandWidth * 0.9).toFixed(1));
    spec.bandThickness = Math.max(LIMITS.minBandThickness, +(spec.bandThickness * 0.95).toFixed(1));
  }
  if (/bold|heavy|chunky|substantial/.test(t)) spec.bandWidth = +(spec.bandWidth * 1.2).toFixed(1);
  if (/satin|matte|brushed/.test(t)) spec.finish = "satin";
  if (/natural diamond/.test(t)) spec.stones.forEach((s) => s.kind === "diamond_lab" && (s.kind = "diamond_natural"));
  return spec;
}

export function interpretBrief(text: string): { concepts: Concept[]; read: string[] } {
  const t = text.toLowerCase();
  const read: string[] = [];
  const cat = /earring|stud|ear cuff/.test(t) ? "earrings" : /necklace|pendant|chain/.test(t) ? "necklace" : /bracelet|bangle/.test(t) ? "bracelet" : /signet/.test(t) ? "signet" : /wedding band|\bband\b(?! width)/.test(t) && !/branch/.test(t) ? "band" : "ring";
  read.push(`Category: ${cat}`);
  const botanical = /branch|botanical|leaf|leaves|vine|twig|floral|nature/.test(t);
  const arch = /brutalis|architect|geometric|concrete|modernis|bauhaus|angular/.test(t);
  const anniversary = /anniversar/.test(t);
  const hidden = t.match(/hidden\s+(sapphire|ruby|emerald|diamond)/)?.[1] ?? (/hidden|secret/.test(t) ? "sapphire" : null);
  const small = t.match(/(\w+)\s+(?:tiny|small|little|accent)\s+diamonds?/);
  const accents = small ? Math.min(20, Math.max(2, toNum(small[1]) || 10)) : null;
  if (botanical) read.push("Motif: botanical / branches");
  if (arch) read.push("Language: architectural");
  if (anniversary) read.push("Occasion: anniversary");
  if (accents) read.push(`Accent stones: exactly ${accents}`);
  if (hidden) read.push(`Hidden stone: ${hidden}`);
  const colour = stoneFrom(t.replace(/hidden\s+\w+/, ""));
  if (colour && !colour.startsWith("diamond")) read.push(`Colour: ${colour}`);
  read.push(`Metal: ${METALS[metalFrom(t, "au14y")].label}`);

  const out: Concept[] = [];
  const add = (id: string, title: string, narrative: string, spec: DesignSpec, review = false) =>
    out.push({ id, title, narrative, spec: tune(spec, text), materials: "", feasibility: review ? "Needs specialist review" : "Likely feasible — unreviewed" });

  if (cat === "ring") {
    if (botanical || anniversary) {
      const a = base("R02");
      const acc = a.stones.find((s) => s.role === "accent")!;
      if (accents) acc.qty = accents % 2 ? accents + 1 : accents;
      const h = a.stones.find((s) => s.role === "hidden")!;
      if (hidden) h.kind = (hidden === "diamond" ? "diamond_lab" : hidden) as StoneKind;
      else a.stones = a.stones.filter((s) => s.role !== "hidden");
      add("A", "Meeting Branches", `Two fine branches rise from a single band and close around the centre stone. ${acc.qty} small diamonds sit between them, ${acc.qty / 2} to a side${hidden ? `; a ${hidden} is set beneath the gallery, out of sight` : ""}.`, a, true);

      const b = base("R01");
      b.stones[0].carat = 0.5;
      b.bandWidth = 1.8;
      b.stones.push({ role: "accent", kind: "diamond_lab", shape: "round", carat: 0.01, qty: accents ? (accents % 2 ? accents + 1 : accents) : 10, setting: "flush" });
      add("B", "Ten on the Shoulders", `A plain solitaire with the count kept on its shoulders: ${b.stones[1].qty} flush-set diamonds, half on each side, almost invisible until the hand moves.`, b);

      const c = base("T01");
      c.stones[1] = { role: "center", kind: (hidden && hidden !== "diamond" ? hidden : "sapphire") as StoneKind, shape: "emerald", carat: 0.45, qty: 1, setting: "bezel" };
      c.stones[0].carat = 0.5;
      add("C", "Side by Side", "Two stones for two people — a round diamond and a step-cut coloured stone set close, a little off-axis. The colour is in plain view rather than hidden.", c);
    } else if (colour && !colour.startsWith("diamond")) {
      const a = base("V01");
      a.stones[0].kind = colour;
      add("A", "The Collar", `An oval ${colour} turned east–west and wrapped low in a full collar of gold.`, a);
      const b = base("T01");
      b.stones[1].kind = colour;
      add("B", "Side by Side", `A round diamond beside a step-cut ${colour}, set close and slightly askew.`, b);
      const c = base("R01");
      c.stones[0].kind = colour;
      c.stones[0].shape = "oval";
      add("C", "Held High", `A single oval ${colour} lifted on four claws so light enters from every side.`, c);
    } else {
      add("A", "The Essential", "One stone, four claws, a band that narrows as it climbs.", base("R01"));
      const b = base("R01");
      b.stones[0].setting = "bezel";
      b.settingHeight = "low";
      add("B", "The Low Collar", "The same stone set low inside a full rim of gold — smooth to the touch, hard to catch on anything.", b);
      add("C", "Side by Side", "Two stones in conversation: a round diamond and a step-cut emerald.", base("T01"));
    }
  } else if (cat === "signet") {
    add("A", "Plinth", "An eight-sided face on a band that swells to meet it. Nothing engraved.", base("S01"));
    const b = base("S01");
    b.bandWidth = 3.2;
    b.finish = "polished";
    add("B", "Small Plinth", "The same idea at three-quarter scale, mirror polished, for a smaller hand or a little finger.", b);
    const c = base("K01");
    c.bandWidth = 4.2;
    add("C", "Edge", "No face at all: a broad knife-edged band that reads as a signet from across a table.", c);
  } else if (cat === "band") {
    add("A", "Tide", "A knife edge that drifts from side to side as it circles the finger.", base("K01"));
    const b = base("K01");
    b.bandWidth = 2.2;
    b.bandThickness = 1.6;
    add("B", "Low Tide", "The same movement in a finer gauge, made to sit against an engagement ring.", b);
    const c = base("R01");
    c.stones = [{ role: "accent", kind: "diamond_lab", shape: "round", carat: 0.015, qty: 10, setting: "flush" }];
    add("C", "Counted", "A plain rounded band with ten flush diamonds across the top.", c);
  } else if (cat === "earrings") {
    if (arch) {
      add("A", "Béton", "Three cast volumes stacked slightly out of true, with one baguette set flush.", base("A01"), true);
      add("B", "Lintel", "An ear cuff: a wide plane and a fine rail joined by three posts.", base("C01"));
      const c = base("A01");
      c.bandWidth = 4.6;
      c.finish = "polished";
      add("C", "Petit Béton", "The block study at a smaller scale, polished rather than satin.", c, true);
    } else {
      add("A", "The Pair", "Two matched stones, four claws each.", base("E01"));
      add("B", "Lintel", "An ear cuff — no piercing needed — with three flush diamonds.", base("C01"));
      add("C", "Béton", "A sculptural drop in three stacked volumes.", base("A01"), true);
    }
  } else if (cat === "necklace") {
    add("A", "The Orbit", "A single stone held at the edge of an open circle.", base("N01"));
    add("B", "Meander", "A ribbon of gold turned through itself. No stone.", base("P01"), true);
    const c = base("N01");
    c.stones[0].kind = colour && !colour.startsWith("diamond") ? colour : "sapphire";
    add("C", "Orbit in Colour", "The open circle again, with a coloured stone at its edge.", c);
  } else {
    add("A", "The Line", "Five bezel-set diamonds spaced along a fine chain.", base("B01"));
    const b = base("B01");
    b.stones[0].qty = 3;
    b.stones[0].carat = 0.15;
    add("B", "Three Points", "Three larger stones instead of five.", b);
    const c = base("B01");
    c.stones[0].kind = colour && !colour.startsWith("diamond") ? colour : "sapphire";
    add("C", "The Line in Colour", "The same rhythm in coloured stones.", c);
  }
  for (const c of out) {
    const st = c.spec.stones.map((s) => `${s.qty > 1 ? s.qty + " × " : ""}${s.carat} ct ${s.kind.replace("diamond_lab", "lab-grown diamond").replace("diamond_natural", "natural diamond")}`).join(", ");
    c.materials = `${METALS[c.spec.metal].label}${st ? " · " + st : ""}`;
  }
  return { concepts: out, read };
}

/** Conversational refinement: one instruction → one spec change (+ a human note). */
export function applyInstruction(input: DesignSpec, text: string): { spec: DesignSpec; note: string } | { error: string } {
  const t = text.toLowerCase().trim();
  if (!t) return { error: "Tell us what to change." };
  if (protectedMatch(t)) return { error: "We cannot imitate a protected design. Tell us what you like about it — the proportion, the mood — and we will find our own way there." };
  const spec = clone(input);
  const notes: string[] = [];
  const centre = spec.stones.find((s) => s.role === "center");
  const accent = spec.stones.find((s) => s.role === "accent");
  const r1 = (n: number) => Math.round(n * 10) / 10;

  // metal
  const m = metalFrom(t, spec.metal);
  if (m !== spec.metal && /gold|platinum|silver|14\s?k|18\s?k/.test(t)) {
    spec.metal = m;
    notes.push(`Metal → ${METALS[m].label}`);
  }
  // finish
  if (/satin|matte|brushed/.test(t)) (spec.finish = "satin"), notes.push("Finish → satin");
  else if (/polish|shiny|mirror/.test(t)) (spec.finish = "polished"), notes.push("Finish → polished");
  // band
  if (/(band|ring|shank).*(thinner|finer|slimmer|narrower|more delicate)|thinner|more delicate|daintier/.test(t)) {
    const w = Math.max(LIMITS.minBandWidth, r1(spec.bandWidth - 0.3));
    const th = Math.max(LIMITS.minBandThickness, r1(spec.bandThickness - 0.1));
    if (w === spec.bandWidth && th === spec.bandThickness) return { error: `The band is already at our structural minimum (${LIMITS.minBandWidth} × ${LIMITS.minBandThickness} mm). We will not go thinner without a specialist's sign-off.` };
    spec.bandWidth = w;
    spec.bandThickness = th;
    notes.push(`Band → ${w} × ${th} mm`);
  } else if (/thicker|wider|bolder|heavier|more substantial/.test(t)) {
    spec.bandWidth = r1(Math.min(8, spec.bandWidth + 0.4));
    spec.bandThickness = r1(Math.min(3, spec.bandThickness + 0.1));
    notes.push(`Band → ${spec.bandWidth} × ${spec.bandThickness} mm`);
  }
  // setting height
  if (/lower|low profile|flatter|closer to the finger/.test(t)) {
    spec.settingHeight = spec.settingHeight === "high" ? "classic" : "low";
    notes.push(`Setting height → ${spec.settingHeight}`);
  } else if (/higher|raise|taller|lift/.test(t)) {
    spec.settingHeight = spec.settingHeight === "low" ? "classic" : "high";
    notes.push(`Setting height → ${spec.settingHeight}`);
  }
  if (/bezel/.test(t) && centre && centre.setting !== "bezel") (centre.setting = "bezel"), notes.push("Centre setting → bezel");
  if (/prong|claw/.test(t) && centre && centre.shape !== "emerald" && centre.setting !== "prong") (centre.setting = "prong"), notes.push("Centre setting → prong");
  // centre stone kind / shape
  const replace = t.match(/(?:replace|swap|change|make).*(?:cent(?:er|re)|main|stone|diamond).*(?:with|to|for|into|a|an)\s+(sapphire|ruby|emerald|natural diamond|lab(?:oratory)?[- ]grown diamond|lab diamond|diamond)/) ?? t.match(/^(sapphire|ruby|emerald)\s+(?:cent(?:er|re)|instead)/);
  if (replace && centre) {
    const k = replace[1];
    centre.kind = (k.includes("natural") ? "diamond_natural" : k.includes("diamond") ? "diamond_lab" : k) as StoneKind;
    notes.push(`Centre stone → ${k}`);
  } else if (/natural diamond|mined diamond/.test(t)) {
    spec.stones.forEach((s) => s.kind === "diamond_lab" && (s.kind = "diamond_natural"));
    notes.push("Diamonds → natural");
  } else if (/lab[- ]?grown|laboratory/.test(t)) {
    spec.stones.forEach((s) => s.kind === "diamond_natural" && (s.kind = "diamond_lab"));
    notes.push("Diamonds → laboratory-grown");
  }
  const shape = t.match(/\b(oval|round)\b/);
  if (shape && centre && centre.shape !== "emerald" && centre.shape !== shape[1] && ["solitaire"].includes(spec.archetype)) {
    centre.shape = shape[1] as StoneShape;
    notes.push(`Centre shape → ${shape[1]}`);
  }
  // size
  if (centre && /(bigger|larger|increase).*(stone|diamond|gem|carat)|bigger stone|more carat/.test(t)) {
    centre.carat = Math.min(3, Math.round(centre.carat * 1.25 * 20) / 20);
    notes.push(`Centre → ${centre.carat} ct`);
  } else if (centre && /(smaller|reduce|decrease).*(stone|diamond|gem|carat)|smaller stone/.test(t)) {
    centre.carat = Math.max(0.2, Math.round(centre.carat * 0.8 * 20) / 20);
    notes.push(`Centre → ${centre.carat} ct`);
  }
  const ct = t.match(/(\d(?:\.\d+)?)\s?(?:ct|carat)/);
  if (ct && centre) {
    centre.carat = Math.min(3, Math.max(0.2, parseFloat(ct[1])));
    notes.push(`Centre → ${centre.carat} ct`);
  }
  // accents
  const addAcc = t.match(/add\s+(\w+)\s+(?:more\s+)?(?:accent|small|tiny|side)?\s*(?:diamonds?|stones?)/);
  const fewer = /fewer (accent|stones|diamonds)|remove.*accent|no accent/.test(t);
  if (addAcc && ["solitaire", "branches", "cuff"].includes(spec.archetype)) {
    const n = Math.max(1, toNum(addAcc[1]) || 2);
    if (accent) accent.qty = Math.min(24, accent.qty + n);
    else spec.stones.push({ role: "accent", kind: "diamond_lab", shape: "round", carat: 0.01, qty: n, setting: "flush" });
    notes.push(`Accent stones → ${(accent?.qty ?? n)}`);
  } else if (addAcc) {
    return { error: "This form has no place for accent stones without redrawing it — that is a question for a specialist. You can ask the concierge." };
  } else if (fewer && accent) {
    if (/remove|no accent/.test(t)) spec.stones = spec.stones.filter((s) => s.role !== "accent");
    else accent.qty = Math.max(2, accent.qty - 2);
    notes.push(`Accent stones → ${spec.stones.find((s) => s.role === "accent")?.qty ?? 0}`);
  }
  if (/hidden|secret/.test(t) && spec.archetype === "branches") {
    const k = stoneFrom(t) ?? "sapphire";
    const h = spec.stones.find((s) => s.role === "hidden");
    if (/remove|no hidden/.test(t)) (spec.stones = spec.stones.filter((s) => s.role !== "hidden")), notes.push("Hidden stone removed");
    else if (h) (h.kind = k), notes.push(`Hidden stone → ${k}`);
    else spec.stones.push({ role: "hidden", kind: k, shape: "round", carat: 0.02, qty: 1, setting: "bezel" }), notes.push(`Hidden ${k} added`);
  }
  // architectural / price intents map to concrete moves
  if (/more architectural|more geometric|sharper/.test(t) && centre && centre.setting !== "bezel") {
    centre.setting = "bezel";
    spec.settingHeight = "low";
    notes.push("Centre → low bezel for a harder, more graphic outline");
  }
  if (/cheaper|reduce the price|lower the price|less expensive|under budget|bring.*price/.test(t) && notes.length === 0) {
    if (spec.stones.some((s) => s.kind === "diamond_natural")) {
      spec.stones.forEach((s) => s.kind === "diamond_natural" && (s.kind = "diamond_lab"));
      notes.push("Diamonds → laboratory-grown");
    } else if (METALS[spec.metal].karat === 18) {
      spec.metal = spec.metal.replace("18", "14") as MetalId;
      notes.push(`Metal → ${METALS[spec.metal].label}`);
    } else if (centre && centre.carat > 0.3) {
      centre.carat = Math.max(0.25, Math.round(centre.carat * 0.8 * 20) / 20);
      notes.push(`Centre → ${centre.carat} ct`);
    } else return { error: "There is little left to trim without changing the character of the piece. See the budget options, or ask the concierge." };
  }
  const size = t.match(/size\s+(\d{1,2}(?:\.\d+)?)/);
  if (size && spec.ringSize !== undefined) (spec.ringSize = Math.min(13, Math.max(3, parseFloat(size[1])))), notes.push(`Ring size → US ${spec.ringSize}`);

  if (notes.length === 0)
    return { error: "I could not turn that into a change to this design. Try: “make the band thinner”, “use rose gold”, “replace the centre diamond with a sapphire”, “lower the setting”, “add two accent diamonds”." };
  return { spec, note: notes.join(" · ") };
}

export const EXAMPLE_BRIEFS = [
  { id: "ten", label: "Anniversary ring", text: "I want a ring for our tenth wedding anniversary. Elegant yellow gold. Two delicate branches meeting, a center diamond, ten small diamonds — five on each side — and a hidden sapphire. No engraving. Timeless proportions.", budget: 5000, currency: "ILS" as const },
  { id: "brutalist", label: "Brutalist earrings", text: "I want earrings inspired by brutalist architecture.", budget: 900, currency: "USD" as const },
  { id: "signet", label: "Men’s signet", text: "A minimalist men's signet ring with a modern geometric shape, in satin yellow gold.", budget: 2500, currency: "USD" as const },
];
