import { describe, expect, it } from "vitest";
import { buildPiece } from "@/engine/pieces";
import { PIECES } from "./pieces";
import { DEFAULT_RATES, budgetAlternatives, estimate, priceFromDirectCost, structuralWarnings, toPublic } from "./pricing";
import { SCENARIOS_10K, breakEvenOrders, contributionPerOrder, ordersCurve, runScenario } from "./finance";
import { accrue, balances, payout, release, reverse, type LedgerEntry } from "./royalties";
import { canTransition, productionBlockers, shippingBlockers, type OrderStates } from "./machines";
import { buildBlueprint } from "./blueprint";
import { isStale } from "./suppliers";

describe("pricing engine", () => {
  it("applies revenue-based rates in the denominator, not as cost add-ons", () => {
    const { price, denominator } = priceFromDirectCost(65000, DEFAULT_RATES);
    expect(denominator).toBeCloseTo(0.53);
    expect(price).toBe(123000); // 650 / 0.53 = 1226.4 → rounded up to $5
  });
  it("rejects rate sets that leave no room for cost", () => {
    expect(() => priceFromDirectCost(1000, { ...DEFAULT_RATES, targetContributionMargin: 0.9 })).toThrow();
  });
  it("distinguishes markup from gross margin", () => {
    const p = PIECES[0];
    const r = estimate(p.spec, buildPiece(p.spec).metalVolume);
    expect(r.markupPct).toBeGreaterThan(r.grossMarginPct);
    expect(r.grossMarginPct).toBeCloseTo((r.price - r.directCost) / r.price);
    expect(r.contribution / r.price).toBeGreaterThanOrEqual(DEFAULT_RATES.targetContributionMargin - 0.005);
  });
  it("prices every demo piece with a sane positive range", () => {
    for (const p of PIECES) {
      const r = estimate(p.spec, buildPiece(p.spec).metalVolume, { creatorDesign: p.creator !== "house" });
      expect(r.price).toBeGreaterThan(10000);
      expect(r.range.low).toBeLessThan(r.price);
      expect(r.range.high).toBeGreaterThan(r.price);
      expect(Number.isInteger(r.price)).toBe(true);
    }
  });
  it("never exposes cost or margin in the customer-facing estimate", () => {
    const p = PIECES[1];
    const pub = toPublic(estimate(p.spec, buildPiece(p.spec).metalVolume));
    const s = JSON.stringify(pub);
    for (const k of ["directCost", "lines", "contribution", "grossMarginPct", "markupPct", "rates"]) expect(s).not.toContain(k);
  });
  it("natural diamonds cost more than laboratory-grown, and budget options reduce price", () => {
    const base = PIECES[1].spec;
    const nat = JSON.parse(JSON.stringify(base));
    nat.stones[0].kind = "diamond_natural";
    const v = buildPiece(base).metalVolume;
    const pNat = estimate(nat, v).price;
    expect(pNat).toBeGreaterThan(estimate(base, v).price);
    for (const alt of budgetAlternatives(nat)) {
      expect(estimate(alt.spec, buildPiece(alt.spec).metalVolume).price).toBeLessThan(pNat);
      expect(structuralWarnings(alt.spec)).toEqual([]);
    }
  });
  it("flags structurally thin bands", () => {
    expect(structuralWarnings({ ...PIECES[0].spec, bandThickness: 1 }).length).toBe(1);
  });
});

describe("financial model reproduces the brief's illustrations", () => {
  const unit = { aov: 1300, directCost: 650, paymentRate: 0.03, royaltyRate: 0.05, reserveRate: 0.05, serviceCost: 30 };
  it("contribution per order", () => expect(contributionPerOrder(unit)).toBeCloseTo(451));
  it("$10k scenarios", () => {
    const r = Object.fromEntries(SCENARIOS_10K.map((s) => [s.id, runScenario(s)]));
    expect(r.pess.orders).toBe(4);
    expect(Math.round(r.pess.result)).toBe(-8092);
    expect(Math.round(r.base.result)).toBe(-2033);
    expect(Math.round(r.opt.result)).toBe(5240);
    expect(r.zero.result).toBe(-9300);
  });
  it("$20k curve and break-even", () => {
    const c = ordersCurve(17000, unit, [10, 25, 40, 75, 100]).map((x) => Math.round(x.result));
    expect(c).toEqual([-12490, -5725, 1040, 16825, 28100]);
    expect(breakEvenOrders(17000, unit)).toBe(38);
  });
});

describe("royalty ledger", () => {
  const sale = { orderId: "O1", designId: "D1", creator: "c", eligibleCents: 100000, referred: false, at: "2026-01-01" };
  it("is idempotent", () => {
    let l: LedgerEntry[] = accrue([], sale);
    l = accrue(l, sale);
    expect(l.length).toBe(1);
    expect(balances(l, "c").pending).toBe(5000);
  });
  it("pays 10% on referred sales", () => expect(accrue([], { ...sale, referred: true })[0].cents).toBe(10000));
  it("does not pay on refunded orders", () => {
    let l = accrue([], sale);
    l = reverse(l, "O1", "2026-01-05", "refund");
    l = release(l, "O1", "2026-02-01");
    const b = balances(l, "c");
    expect(b.pending).toBe(0);
    expect(b.available).toBe(0);
    expect(b.earned).toBe(0);
  });
  it("releases after settlement and pays out once", () => {
    let l = accrue([], sale);
    l = release(l, "O1", "2026-02-01");
    expect(balances(l, "c").available).toBe(5000);
    l = payout(l, "c", "2026-02-02", "P1");
    l = payout(l, "c", "2026-02-02", "P1");
    const b = balances(l, "c");
    expect(b.available).toBe(0);
    expect(b.paid).toBe(5000);
  });
  it("claws back a refund that arrives after release", () => {
    let l = accrue([], sale);
    l = release(l, "O1", "2026-02-01");
    l = reverse(l, "O1", "2026-02-10", "late refund");
    expect(balances(l, "c").available).toBe(0);
  });
});

describe("order state machines", () => {
  const s: OrderStates = { design: "submitted", quote: "requested", deposit: "not_required", kit: "offered", measurement: "missing", payment: "none", production: "not_started", qc: "pending", shipping: "not_ready" };
  it("rejects illegal jumps", () => {
    expect(canTransition("production", "not_started", "complete")).toBe(false);
    expect(canTransition("quote", "requested", "accepted")).toBe(false);
    expect(canTransition("quote", "confirmed", "accepted")).toBe(true);
  });
  it("blocks production without measurements, CAD approval and payment", () => {
    expect(productionBlockers(s).length).toBe(4);
    expect(productionBlockers({ ...s, quote: "accepted", design: "cad_approved", measurement: "confirmed", payment: "paid" })).toEqual([]);
  });
  it("blocks shipping before QC passes", () => {
    expect(shippingBlockers({ ...s, production: "complete" }).length).toBe(1);
  });
});

describe("blueprint & supplier data", () => {
  it("marks generated dimensions as estimates and never claims CAD", () => {
    const p = PIECES[1];
    const bp = buildBlueprint({ id: "X", version: 1, createdAt: "2026-01-01", creator: "house", spec: p.spec, built: buildPiece(p.spec), stage: "estimated_spec" });
    expect(bp.dimensions.find((d) => d.label === "Overall width")!.status).toBe("estimated");
    expect(bp.cad.status).toMatch(/No CAD file/);
    expect(bp.stones.find((x) => x.role === "accent")!.qty).toBe(10);
    expect(bp.stones.every((x) => x.reportNumber === null)).toBe(true);
    expect(bp.metal.estimatedWeightG).toBeGreaterThan(1);
  });
  it("treats old inventory as stale", () => {
    const now = new Date("2026-11-29T12:00:00Z").getTime();
    expect(isStale("2026-11-20T09:30:00Z", now)).toBe(true);
    expect(isStale("2026-11-29T08:10:00Z", now)).toBe(false);
  });
});
