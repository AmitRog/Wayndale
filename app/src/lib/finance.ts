/**
 * Configurable financial model. Every input is a PLANNING ASSUMPTION from the project
 * brief — none is validated unit economics. Amounts in whole USD.
 */
export interface UnitEconomics {
  aov: number;
  directCost: number;
  paymentRate: number;
  royaltyRate: number;
  reserveRate: number;
  serviceCost: number;
}
export const contributionPerOrder = (u: UnitEconomics) =>
  u.aov - u.directCost - u.aov * (u.paymentRate + u.royaltyRate + u.reserveRate) - u.serviceCost;

export interface Scenario {
  id: string;
  label: string;
  unit: UnitEconomics;
  marketing: number;
  cpc: number;
  /** if set, orders are derived from clicks × conversion; otherwise `orders` is used */
  conversion?: number;
  orders?: number;
  leadHandling: number;
  otherLaunch: number;
}
const RATES = { paymentRate: 0.03, royaltyRate: 0.05, reserveRate: 0.05, serviceCost: 30 };

export const SCENARIOS_10K: Scenario[] = [
  { id: "zero", label: "Zero sales", unit: { aov: 1300, directCost: 650, ...RATES }, marketing: 4000, cpc: 2.5, orders: 0, leadHandling: 300, otherLaunch: 5000 },
  { id: "pess", label: "Pessimistic", unit: { aov: 1100, directCost: 600, ...RATES }, marketing: 4000, cpc: 2.5, conversion: 0.0025, leadHandling: 400, otherLaunch: 5000 },
  { id: "base", label: "Base", unit: { aov: 1300, directCost: 650, ...RATES }, marketing: 4000, cpc: 1.8, orders: 17, leadHandling: 700, otherLaunch: 5000 },
  { id: "opt", label: "Optimistic", unit: { aov: 1400, directCost: 680, ...RATES }, marketing: 4000, cpc: 1.2, orders: 30, leadHandling: 1000, otherLaunch: 5000 },
];

export function runScenario(s: Scenario) {
  const clicks = Math.round(s.marketing / s.cpc);
  const orders = s.orders ?? Math.round(clicks * (s.conversion ?? 0));
  const cpo = contributionPerOrder(s.unit);
  const gmv = orders * s.unit.aov;
  const contribution = orders * cpo;
  const result = contribution - s.marketing - s.leadHandling - s.otherLaunch;
  return {
    clicks,
    orders,
    contributionPerOrder: cpo,
    gmv,
    cogs: orders * s.unit.directCost,
    grossProfit: gmv - orders * s.unit.directCost,
    contribution,
    cac: orders ? s.marketing / orders : null,
    result,
    impliedConversion: clicks ? orders / clicks : 0,
  };
}

/** $20k plan: fixed launch spend, result as a function of orders. */
export function ordersCurve(launchSpend: number, unit: UnitEconomics, orders: number[]) {
  const cpo = contributionPerOrder(unit);
  return orders.map((n) => ({ orders: n, result: n * cpo - launchSpend }));
}
export const breakEvenOrders = (launchSpend: number, unit: UnitEconomics) => Math.ceil(launchSpend / contributionPerOrder(unit));

export const BUDGETS = {
  "10k": [
    ["Marketing", 4000],
    ["Physical samples", 1800],
    ["Website, AI & automation", 1200],
    ["Branding, packaging, fit kits", 700],
    ["Legal & administration", 600],
    ["Professional services", 700],
    ["Cash reserve", 1000],
  ],
  "20k": [
    ["Physical jewelry samples", 4000],
    ["Photography & video", 3000],
    ["Website & platform", 3000],
    ["Branding & packaging", 1500],
    ["Professional, legal, quality", 1500],
    ["Marketing", 4000],
    ["Working capital reserve", 3000],
  ],
  "50k": [
    ["Physical samples (12 pieces, two suppliers)", 9000],
    ["Photography, video & content", 6000],
    ["Platform & AI/CAD pilot", 7000],
    ["Branding, packaging, fit kits", 3500],
    ["Legal, compliance, insurance", 6000],
    ["Marketing (staged, gated on conversion)", 10500],
    ["Working capital reserve", 8000],
  ],
} as const;

/** Month-by-month cash projection for longer horizons. Deliberately simple and transparent. */
export function project(o: {
  months: number;
  startingCash: number;
  ordersMonth1: number;
  monthlyGrowth: number;
  unit: UnitEconomics;
  cac: number;
  fixedMonthly: number;
  /** share of supplier cost paid before customer cash settles */
  supplierPrepay: number;
  refundRate: number;
}) {
  const rows: { month: number; orders: number; gmv: number; contribution: number; marketing: number; fixed: number; net: number; cash: number }[] = [];
  let cash = o.startingCash;
  const cpo = contributionPerOrder(o.unit);
  for (let m = 1; m <= o.months; m++) {
    const orders = Math.round(o.ordersMonth1 * Math.pow(1 + o.monthlyGrowth, m - 1));
    const kept = orders * (1 - o.refundRate);
    const gmv = Math.round(kept * o.unit.aov);
    const contribution = Math.round(kept * cpo);
    const marketing = Math.round(orders * o.cac);
    const net = contribution - marketing - o.fixedMonthly;
    cash += net;
    rows.push({ month: m, orders, gmv, contribution, marketing, fixed: o.fixedMonthly, net, cash: Math.round(cash) });
  }
  return rows;
}
