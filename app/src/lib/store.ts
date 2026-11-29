"use client";
/**
 * Demo data store (browser localStorage). Stands in for the Postgres schema described in
 * DATABASE_SCHEMA.md so every role can be demonstrated on one device.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DesignSpec, ValidationStage } from "./types";
import type { PublicEstimate } from "./pricing";
import { canTransition, type MachineName, type OrderStates } from "./machines";
import { accrue, payout, release, reverse, type LedgerEntry } from "./royalties";
import { SAMPLE_QUOTES, SAMPLE_STONES, type StoneRow, type SupplierQuote } from "./suppliers";
import { DEMO_PRICE_BOOK } from "./pricing";
import { PIECES } from "./pieces";

export interface User {
  name: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  marketing: boolean;
  roles: string[];
}
export interface DesignVersion {
  v: number;
  spec: DesignSpec;
  note: string;
  at: string;
}
export interface Design {
  id: string;
  name: string;
  prompt: string;
  basedOn?: string;
  versions: DesignVersion[];
  current: number;
  validation: ValidationStage;
  visibility: "private" | "submitted" | "published";
  createdAt: string;
}
export interface TimelineEvent {
  at: string;
  track: MachineName | "note";
  text: string;
  by: string;
}
export interface Order {
  id: string;
  designId: string;
  designName: string;
  version: number;
  spec: DesignSpec;
  creator: string;
  estimate: PublicEstimate;
  confirmedPrice?: number;
  quoteExpires?: string;
  depositCents: number;
  states: OrderStates;
  timeline: TimelineEvent[];
  measurement?: { value: string; method: string };
  passportSerial?: string;
  sample?: boolean;
}
export interface Submission {
  designId: string;
  status: "submitted" | "content_review" | "technical_review" | "pricing_review" | "approved" | "published" | "changes_requested";
  at: string;
  notes: string[];
}
export interface CreatorProfile {
  active: boolean;
  displayName: string;
  slug: string;
  bio: string;
  aesthetic: string;
  termsAccepted: boolean;
  payoutVerified: boolean;
}
export interface PriceRow {
  id: string;
  item: string;
  basis: string;
  cents: number;
  validUntil: string;
  history: { cents: number; at: string }[];
}
export interface Message {
  from: "you" | "concierge" | "specialist";
  text: string;
  at: string;
}

const now = () => new Date().toISOString();
let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36).toUpperCase().slice(-5)}${(seq++).toString(36).toUpperCase()}`;

const freshStates = (needsFit: boolean): OrderStates => ({
  design: "submitted",
  quote: "requested",
  deposit: "not_required",
  kit: needsFit ? "offered" : "not_needed",
  measurement: needsFit ? "missing" : "not_needed",
  payment: "none",
  production: "not_started",
  qc: "pending",
  shipping: "not_ready",
});

const seedPriceRows = (): PriceRow[] => [
  { id: "PR-1", item: "14K yellow gold — casting grain", basis: "per gram", cents: 8280, validUntil: "2026-12-06", history: [{ cents: 8110, at: "2026-11-15" }] },
  { id: "PR-2", item: "18K yellow gold — casting grain", basis: "per gram", cents: 10610, validUntil: "2026-12-06", history: [{ cents: 10390, at: "2026-11-15" }] },
  { id: "PR-3", item: "Casting — per flask position", basis: "fixed", cents: 3000, validUntil: "2027-01-31", history: [] },
  { id: "PR-4", item: "Setting — round, prong, 0.3–1.0 ct", basis: "per stone", cents: 2500, validUntil: "2027-01-31", history: [] },
  { id: "PR-5", item: "Setting — melee, bezel/bead", basis: "per stone", cents: 500, validUntil: "2027-01-31", history: [] },
  { id: "PR-6", item: "CAD — ring, standard complexity", basis: "fixed", cents: 4500, validUntil: "2027-01-31", history: [] },
  { id: "PR-7", item: "Rush production (≤5 working days)", basis: "surcharge %", cents: 2500, validUntil: "2027-01-31", history: [] },
];

const seedLedger = (): LedgerEntry[] => {
  let l: LedgerEntry[] = [];
  const sales: [string, string, string, number, boolean, string][] = [
    ["SMP-1041", "S01", "ilan-varga", 184000, false, "2026-10-02"],
    ["SMP-1047", "A01", "ilan-varga", 62000, true, "2026-10-19"],
    ["SMP-1052", "C01", "ilan-varga", 78000, false, "2026-11-04"],
    ["SMP-1058", "S01", "ilan-varga", 184000, false, "2026-11-18"],
    ["SMP-1060", "A01", "ilan-varga", 62000, false, "2026-11-21"],
  ];
  for (const [orderId, designId, creator, eligibleCents, referred, at] of sales) l = accrue(l, { orderId, designId, creator, eligibleCents, referred, at });
  l = release(l, "SMP-1041", "2026-11-01");
  l = release(l, "SMP-1047", "2026-11-18");
  l = reverse(l, "SMP-1060", "2026-11-26", "Order cancelled before production");
  l = payout(l, "ilan-varga", "2026-11-05", "PO-0001");
  return l;
};

interface State {
  user: User | null;
  intent: string | null;
  theme: "atelier" | "specimen" | "caliber";
  currency: "USD" | "ILS" | "EUR";
  designs: Design[];
  orders: Order[];
  creator: CreatorProfile;
  submissions: Submission[];
  ledger: LedgerEntry[];
  supplierQuotes: SupplierQuote[];
  stones: StoneRow[];
  priceRows: PriceRow[];
  weights: Record<string, number>;
  messages: Message[];
  // actions
  signIn: (u: User) => void;
  signOut: () => void;
  addRole: (r: string) => void;
  setIntent: (s: string | null) => void;
  setTheme: (t: State["theme"]) => void;
  setCurrency: (c: State["currency"]) => void;
  saveDesign: (d: { id?: string; name: string; prompt: string; basedOn?: string; spec: DesignSpec; note: string }) => string;
  restoreVersion: (id: string, v: number) => void;
  requestQuote: (designId: string, estimate: PublicEstimate, creator: string, deposit: boolean) => string;
  move: (orderId: string, track: MachineName, to: string, by: string, text?: string) => boolean;
  patchOrder: (orderId: string, patch: Partial<Order>) => void;
  note: (orderId: string, text: string, by: string) => void;
  setCreator: (p: Partial<CreatorProfile>) => void;
  submitDesign: (designId: string) => void;
  advanceSubmission: (designId: string, status: Submission["status"], note?: string) => void;
  addSupplierQuote: (q: SupplierQuote) => void;
  addStone: (s: StoneRow) => void;
  updatePrice: (id: string, cents: number) => void;
  setWeight: (k: string, v: number) => void;
  say: (m: Message) => void;
  reset: () => void;
}

const sampleOrder = (): Order => {
  const p = PIECES.find((x) => x.id === "V01")!;
  return {
    id: "SMP-2001",
    designId: "V01",
    designName: "Halcyon (sample order)",
    version: 1,
    spec: p.spec,
    creator: p.creator,
    estimate: { level: "estimate", currency: "USD", price: 249000, range: { low: 224000, high: 274000 }, metalGrams: 3.1, complexity: 2, warnings: [], priceBookStatus: "sample" },
    confirmedPrice: 243500,
    depositCents: 4900,
    states: { design: "cad_approved", quote: "accepted", deposit: "credited", kit: "delivered", measurement: "confirmed", payment: "paid", production: "setting", qc: "pending", shipping: "not_ready" },
    measurement: { value: "US 6¼", method: "Perfect Fit Kit" },
    timeline: [
      { at: "2026-11-06T10:02:00Z", track: "quote", text: "Confirmed quote requested", by: "customer" },
      { at: "2026-11-06T11:40:00Z", track: "quote", text: "Quote confirmed at $2,435 — valid 7 days", by: "operations" },
      { at: "2026-11-07T08:15:00Z", track: "quote", text: "Quote accepted", by: "customer" },
      { at: "2026-11-12T16:30:00Z", track: "measurement", text: "Measurement confirmed: US 6¼", by: "customer" },
      { at: "2026-11-14T09:00:00Z", track: "design", text: "CAD approved by customer", by: "customer" },
      { at: "2026-11-14T09:05:00Z", track: "payment", text: "Balance paid (demo — no charge made)", by: "system" },
      { at: "2026-11-19T13:20:00Z", track: "production", text: "Cast and cleaned; moved to setting", by: "workshop" },
    ],
    sample: true,
  };
};

const initial = () => ({
  user: null as User | null,
  intent: null as string | null,
  theme: "atelier" as const,
  currency: "USD" as const,
  designs: [] as Design[],
  orders: [sampleOrder()],
  creator: { active: false, displayName: "", slug: "", bio: "", aesthetic: "", termsAccepted: false, payoutVerified: false } as CreatorProfile,
  submissions: [] as Submission[],
  ledger: seedLedger(),
  supplierQuotes: SAMPLE_QUOTES,
  stones: SAMPLE_STONES,
  priceRows: seedPriceRows(),
  weights: {} as Record<string, number>,
  messages: [] as Message[],
});

const setCookie = (u: User | null) => {
  if (typeof document === "undefined") return;
  if (!u) document.cookie = "wd_demo_session=; path=/; max-age=0";
  else
    document.cookie = `wd_demo_session=${encodeURIComponent(JSON.stringify({ name: u.name, email: u.email, roles: u.roles, verified: u.emailVerified && u.phoneVerified }))}; path=/; max-age=604800; samesite=lax`;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial(),
      signIn: (u) => {
        setCookie(u);
        set({ user: u });
      },
      signOut: () => {
        setCookie(null);
        set({ user: null });
      },
      addRole: (r) => {
        const u = get().user;
        if (!u || u.roles.includes(r)) return;
        const nu = { ...u, roles: [...u.roles, r] };
        setCookie(nu);
        set({ user: nu });
      },
      setIntent: (intent) => set({ intent }),
      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      saveDesign: ({ id, name, prompt, basedOn, spec, note }) => {
        const designs = get().designs;
        const ex = id ? designs.find((d) => d.id === id) : undefined;
        if (ex) {
          const v = ex.versions.length + 1;
          set({ designs: designs.map((d) => (d.id === ex.id ? { ...d, name, versions: [...d.versions, { v, spec, note, at: now() }], current: v } : d)) });
          return ex.id;
        }
        const nid = uid("WD");
        set({ designs: [{ id: nid, name, prompt, basedOn, versions: [{ v: 1, spec, note, at: now() }], current: 1, validation: "estimated_spec", visibility: "private", createdAt: now() }, ...designs] });
        return nid;
      },
      restoreVersion: (id, v) => set({ designs: get().designs.map((d) => (d.id === id ? { ...d, current: v } : d)) }),
      requestQuote: (designId, estimate, creator, deposit) => {
        const d = get().designs.find((x) => x.id === designId)!;
        const ver = d.versions.find((x) => x.v === d.current)!;
        const needsFit = ["ring", "engagement", "band", "mens", "bracelet"].includes(ver.spec.category);
        const id = uid("ORD");
        const states = freshStates(needsFit);
        if (deposit) {
          states.deposit = "held";
          states.payment = "deposit_held";
        }
        const o: Order = {
          id,
          designId,
          designName: d.name,
          version: ver.v,
          spec: ver.spec,
          creator,
          estimate,
          depositCents: deposit ? 4900 : 0,
          states,
          timeline: [
            { at: now(), track: "quote", text: "Confirmed quote requested", by: "customer" },
            ...(deposit ? [{ at: now(), track: "deposit" as const, text: "Refundable $49 reservation held (demo — no charge made)", by: "system" }] : []),
          ],
        };
        set({ orders: [o, ...get().orders] });
        return id;
      },
      move: (orderId, track, to, by, text) => {
        const o = get().orders.find((x) => x.id === orderId);
        if (!o || !canTransition(track, o.states[track], to)) return false;
        set({
          orders: get().orders.map((x) =>
            x.id === orderId
              ? { ...x, states: { ...x.states, [track]: to }, timeline: [...x.timeline, { at: now(), track, text: text ?? `${track}: ${to.replace(/_/g, " ")}`, by }] }
              : x,
          ),
        });
        return true;
      },
      patchOrder: (orderId, patch) => set({ orders: get().orders.map((x) => (x.id === orderId ? { ...x, ...patch } : x)) }),
      note: (orderId, text, by) =>
        set({ orders: get().orders.map((x) => (x.id === orderId ? { ...x, timeline: [...x.timeline, { at: now(), track: "note", text, by }] } : x)) }),
      setCreator: (p) => set({ creator: { ...get().creator, ...p } }),
      submitDesign: (designId) => {
        if (get().submissions.some((s) => s.designId === designId)) return;
        set({
          submissions: [{ designId, status: "submitted", at: now(), notes: [] }, ...get().submissions],
          designs: get().designs.map((d) => (d.id === designId ? { ...d, visibility: "submitted" } : d)),
        });
      },
      advanceSubmission: (designId, status, note) =>
        set({
          submissions: get().submissions.map((s) => (s.designId === designId ? { ...s, status, notes: note ? [...s.notes, note] : s.notes } : s)),
          designs: get().designs.map((d) =>
            d.id === designId ? { ...d, visibility: status === "published" ? "published" : d.visibility, validation: status === "approved" || status === "published" ? "professionally_reviewed" : d.validation } : d,
          ),
        }),
      addSupplierQuote: (q) => set({ supplierQuotes: [...get().supplierQuotes.filter((x) => !(x.supplierId === q.supplierId && x.ref === q.ref)), q] }),
      addStone: (s) => set({ stones: [s, ...get().stones] }),
      updatePrice: (id, cents) =>
        set({ priceRows: get().priceRows.map((r) => (r.id === id ? { ...r, history: [...r.history, { cents: r.cents, at: now().slice(0, 10) }], cents } : r)) }),
      setWeight: (k, v) => set({ weights: { ...get().weights, [k]: v } }),
      say: (m) => set({ messages: [...get().messages, m] }),
      reset: () => {
        setCookie(null);
        set(initial());
      },
    }),
    { name: "wd-demo-v1", version: 1 },
  ),
);

export const PRICE_BOOK_META = { id: DEMO_PRICE_BOOK.id, asOf: DEMO_PRICE_BOOK.asOf, status: DEMO_PRICE_BOOK.status };
