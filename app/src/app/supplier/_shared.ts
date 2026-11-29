export const SUPPLIER_NAV: [string, string][] = [
  ["RFQs", "/supplier"],
  ["Price book", "/supplier/price-book"],
  ["Stone inventory", "/supplier/inventory"],
];
/** The demo supplier persona. Fictional. */
export const ME = "SUP-B";
export const ME_NAME = "Atelier Nord (sample)";
export const toCents = (v: string) => {
  const n = Number(String(v).replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
};
