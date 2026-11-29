/**
 * Creator royalty ledger: append-only, idempotent, integer cents.
 * Royalties accrue as PENDING on a paid order, become AVAILABLE after the settlement
 * window, and are reversed by refunds/cancellations. Entries are never edited.
 */
export type LedgerType = "royalty_accrued" | "royalty_reversed" | "royalty_released" | "payout";
export interface LedgerEntry {
  id: string;
  /** idempotency key — a repeated event with the same key is ignored */
  key: string;
  creator: string;
  type: LedgerType;
  cents: number;
  orderId?: string;
  designId?: string;
  rate?: number;
  eligibleCents?: number;
  at: string;
  memo: string;
}

export interface RoyaltyRule {
  organic: number;
  referred: number;
  settlementDays: number;
}
/** Provisional. See DECISIONS.md — royalty percentages are an open decision. */
export const DEFAULT_RULE: RoyaltyRule = { organic: 0.05, referred: 0.1, settlementDays: 30 };

export function append(ledger: readonly LedgerEntry[], e: Omit<LedgerEntry, "id">): LedgerEntry[] {
  if (ledger.some((x) => x.key === e.key)) return ledger as LedgerEntry[];
  return [...ledger, { ...e, id: `LE-${String(ledger.length + 1).padStart(5, "0")}` }];
}

/** Eligible revenue = product revenue net of tax, shipping and discounts. */
export function accrue(
  ledger: readonly LedgerEntry[],
  o: { orderId: string; designId: string; creator: string; eligibleCents: number; referred: boolean; at: string },
  rule: RoyaltyRule = DEFAULT_RULE,
) {
  const rate = o.referred ? rule.referred : rule.organic;
  return append(ledger, {
    key: `accrue:${o.orderId}`,
    creator: o.creator,
    type: "royalty_accrued",
    cents: Math.round(o.eligibleCents * rate),
    orderId: o.orderId,
    designId: o.designId,
    rate,
    eligibleCents: o.eligibleCents,
    at: o.at,
    memo: o.referred ? "Creator-referred sale" : "Marketplace sale",
  });
}

export function reverse(ledger: readonly LedgerEntry[], orderId: string, at: string, reason: string) {
  const a = ledger.find((e) => e.key === `accrue:${orderId}`);
  if (!a) return ledger as LedgerEntry[];
  return append(ledger, { key: `reverse:${orderId}`, creator: a.creator, type: "royalty_reversed", cents: -a.cents, orderId, designId: a.designId, at, memo: reason });
}

export function release(ledger: readonly LedgerEntry[], orderId: string, at: string) {
  const a = ledger.find((e) => e.key === `accrue:${orderId}`);
  if (!a || ledger.some((e) => e.key === `reverse:${orderId}`)) return ledger as LedgerEntry[];
  return append(ledger, { key: `release:${orderId}`, creator: a.creator, type: "royalty_released", cents: a.cents, orderId, designId: a.designId, at, memo: "Settlement window passed" });
}

export function payout(ledger: readonly LedgerEntry[], creator: string, at: string, ref: string) {
  const b = balances(ledger, creator);
  if (b.available <= 0) return ledger as LedgerEntry[];
  return append(ledger, { key: `payout:${ref}`, creator, type: "payout", cents: -b.available, at, memo: `Payout ${ref}` });
}

export function balances(ledger: readonly LedgerEntry[], creator: string) {
  const mine = ledger.filter((e) => e.creator === creator);
  const sum = (t: LedgerType) => mine.filter((e) => e.type === t).reduce((n, e) => n + e.cents, 0);
  const accrued = sum("royalty_accrued");
  const reversed = sum("royalty_reversed"); // negative
  const released = sum("royalty_released");
  const paid = 0 - sum("payout");
  // a reversal after release claws back from available
  const releasedOrders = new Set(mine.filter((e) => e.type === "royalty_released").map((e) => e.orderId));
  const reversedAfterRelease = mine.filter((e) => e.type === "royalty_reversed" && releasedOrders.has(e.orderId)).reduce((n, e) => n + e.cents, 0);
  const reversedPending = reversed - reversedAfterRelease;
  return {
    earned: accrued + reversed,
    pending: accrued - released + reversedPending,
    available: released + reversedAfterRelease - paid,
    paid,
    adjustments: reversed,
  };
}
