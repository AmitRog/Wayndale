/**
 * Separate state machines per concern. An order is never described by one ambiguous
 * status field: each track below moves independently and is validated on transition.
 */
export const MACHINES = {
  design: {
    label: "Design approval",
    states: ["concept", "submitted", "in_review", "changes_requested", "reviewed", "cad_in_progress", "cad_ready", "cad_approved"],
    transitions: {
      concept: ["submitted"],
      submitted: ["in_review"],
      in_review: ["reviewed", "changes_requested"],
      changes_requested: ["submitted"],
      reviewed: ["cad_in_progress"],
      cad_in_progress: ["cad_ready"],
      cad_ready: ["cad_approved", "cad_in_progress"],
      cad_approved: [],
    },
  },
  quote: {
    label: "Quote",
    states: ["estimated", "requested", "supplier_pricing", "awaiting_approval", "confirmed", "accepted", "declined", "expired"],
    transitions: {
      estimated: ["requested"],
      requested: ["supplier_pricing"],
      supplier_pricing: ["awaiting_approval"],
      awaiting_approval: ["confirmed", "supplier_pricing"],
      confirmed: ["accepted", "declined", "expired"],
      accepted: [],
      declined: [],
      expired: ["requested"],
    },
  },
  deposit: {
    label: "Reservation deposit",
    states: ["not_required", "pending", "held", "credited", "refunded"],
    transitions: { not_required: ["pending"], pending: ["held"], held: ["credited", "refunded"], credited: [], refunded: [] },
  },
  kit: {
    label: "Perfect Fit Kit",
    states: ["not_needed", "offered", "requested", "shipped", "delivered", "skipped"],
    transitions: { not_needed: [], offered: ["requested", "skipped"], requested: ["shipped"], shipped: ["delivered"], delivered: [], skipped: ["requested"] },
  },
  measurement: {
    label: "Measurements",
    states: ["not_needed", "missing", "submitted", "confirmed"],
    transitions: { not_needed: [], missing: ["submitted"], submitted: ["confirmed", "missing"], confirmed: [] },
  },
  payment: {
    label: "Payment",
    states: ["none", "deposit_held", "balance_due", "paid", "refunded"],
    transitions: { none: ["deposit_held", "balance_due"], deposit_held: ["balance_due", "refunded"], balance_due: ["paid"], paid: ["refunded"], refunded: [] },
  },
  production: {
    label: "Production",
    states: ["not_started", "materials_reserved", "casting", "setting", "finishing", "complete"],
    transitions: { not_started: ["materials_reserved"], materials_reserved: ["casting"], casting: ["setting"], setting: ["finishing"], finishing: ["complete"], complete: [] },
  },
  qc: {
    label: "Verification & QC",
    states: ["pending", "material_verification", "inspection", "passed", "failed"],
    transitions: { pending: ["material_verification"], material_verification: ["inspection"], inspection: ["passed", "failed"], failed: ["inspection"], passed: [] },
  },
  shipping: {
    label: "Delivery",
    states: ["not_ready", "packaged", "in_transit", "delivered"],
    transitions: { not_ready: ["packaged"], packaged: ["in_transit"], in_transit: ["delivered"], delivered: [] },
  },
} as const;

export type MachineName = keyof typeof MACHINES;
export type OrderStates = { [K in MachineName]: (typeof MACHINES)[K]["states"][number] };

export function canTransition<M extends MachineName>(machine: M, from: string, to: string): boolean {
  const t = MACHINES[machine].transitions as Record<string, readonly string[]>;
  return !!t[from]?.includes(to);
}
export function nextStates<M extends MachineName>(machine: M, from: string): readonly string[] {
  return (MACHINES[machine].transitions as Record<string, readonly string[]>)[from] ?? [];
}

/** Cross-machine guards: the reasons an order may not move forward. */
export function productionBlockers(s: OrderStates): string[] {
  const b: string[] = [];
  if (s.quote !== "accepted") b.push("The confirmed quote has not been accepted.");
  if (s.design !== "cad_approved") b.push("The final design and CAD have not been approved.");
  if (s.measurement !== "confirmed" && s.measurement !== "not_needed") b.push("Required measurements are missing or unconfirmed.");
  if (s.payment !== "paid") b.push("Payment has not been completed under the agreed terms.");
  return b;
}
export function shippingBlockers(s: OrderStates): string[] {
  const b: string[] = [];
  if (s.production !== "complete") b.push("Production is not complete.");
  if (s.qc !== "passed") b.push("Finished-piece quality control has not passed.");
  return b;
}

export const human = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** What the customer should understand right now. */
export function customerSummary(s: OrderStates): { happened: string; next: string; needsYou: string | null } {
  if (s.shipping === "delivered") return { happened: "Your piece has been delivered.", next: "We will check in after a few days of wear.", needsYou: null };
  if (s.shipping === "in_transit") return { happened: "Your piece is on its way by insured courier.", next: "A signature is required on delivery.", needsYou: null };
  if (s.qc === "passed") return { happened: "Your piece passed inspection.", next: "We are preparing its passport and packaging.", needsYou: null };
  if (s.production !== "not_started") return { happened: `In the workshop — ${human(s.production).toLowerCase()}.`, next: "Material verification and inspection follow.", needsYou: null };
  if (s.quote === "confirmed") return { happened: "Your confirmed quote is ready.", next: "Once accepted we prepare your design for CAD.", needsYou: "Review and accept your quote." };
  if (s.quote === "accepted") {
    if (s.measurement === "missing") return { happened: "Quote accepted.", next: "We cannot begin until your measurements are confirmed.", needsYou: "Submit your measurements, or request a Perfect Fit Kit." };
    if (s.design === "cad_ready") return { happened: "Your CAD model is ready.", next: "Production begins after your approval and payment.", needsYou: "Approve the final design." };
    if (s.design !== "cad_approved") return { happened: "Measurements received.", next: "Our CAD specialist is preparing the production model.", needsYou: null };
    if (s.payment !== "paid") return { happened: "Final design approved.", next: "Materials are reserved once payment is complete.", needsYou: "Complete payment." };
    return { happened: "Everything is confirmed.", next: "Materials are being reserved for production.", needsYou: null };
  }
  if (s.quote === "requested" || s.quote === "supplier_pricing" || s.quote === "awaiting_approval")
    return { happened: "A specialist is reviewing your design.", next: "You will receive a confirmed price and timeline.", needsYou: null };
  return { happened: "You have an estimated price.", next: "Request a confirmed quote when you are ready.", needsYou: null };
}
