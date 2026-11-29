import { MACHINES, human, type MachineName, type OrderStates } from "@/lib/machines";

export const OPS_NAV: [string, string][] = [
  ["Overview", "/ops"],
  ["Supplier quotes", "/ops/rfq"],
  ["Design review", "/ops/review"],
  ["Quotes", "/ops/quotes"],
  ["Orders", "/ops/orders"],
  ["Suppliers", "/ops/suppliers"],
];
export const TRACKS = Object.keys(MACHINES) as MachineName[];
export const OPEN_QUOTE = ["requested", "supplier_pricing", "awaiting_approval", "confirmed"];
export const IN_PRODUCTION = ["materials_reserved", "casting", "setting", "finishing"];

const DONE = new Set(["cad_approved", "accepted", "credited", "delivered", "confirmed", "paid", "complete", "passed", "not_needed", "not_required"]);
const BAD = new Set(["changes_requested", "declined", "expired", "failed", "refunded", "missing"]);
const IDLE = new Set(["not_started", "pending", "not_ready", "none", "concept", "estimated", "offered", "skipped"]);
export const toneOf = (state: string, track?: MachineName): "go" | "wait" | "stop" | undefined => {
  if (track === "quote" && state === "confirmed") return "wait";
  if (track === "measurement" && state === "confirmed") return "go";
  if (DONE.has(state)) return "go";
  if (BAD.has(state)) return "stop";
  if (IDLE.has(state)) return undefined;
  return "wait";
};

export function TrackTags({ states, only }: { states: OrderStates; only?: MachineName[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {(only ?? TRACKS).map((t) => (
        <span key={t} className="tag" data-tone={toneOf(states[t], t)} title={MACHINES[t].label}>
          {t}: {human(states[t]).toLowerCase()}
        </span>
      ))}
    </div>
  );
}
export const when = (iso: string) => iso.slice(0, 16).replace("T", " ");
export const toCentsSafe = (v: string) => {
  const n = Number(String(v).replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};
