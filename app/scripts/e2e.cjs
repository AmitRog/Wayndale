/**
 * End-to-end smoke + screenshot run for the investor prototype.
 *   NODE_PATH=$(npm root -g) node scripts/e2e.cjs [baseUrl]
 * Exercises: route health, auth gates, Demonstration A (customer) end to end,
 * creator / supplier / ops / investor entry, mobile + tablet layouts.
 */
const { chromium } = require("playwright");
const path = require("node:path");
const base = process.argv[2] || "http://localhost:3000";
const OUT = path.resolve(__dirname, "../../assets/screenshots");
const results = [];
const ok = (name, cond, extra = "") => (results.push([cond ? "PASS" : "FAIL", name, extra]), cond);
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const persona = (roles, name = "Demo") => encodeURIComponent(JSON.stringify({ name, email: "demo@demo.invalid", roles, verified: true }));

(async () => {
  const browser = await chromium.launch({ args: GL });
  const errors = [];
  const mk = async (w, h, cookie) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    if (cookie) await ctx.addCookies([{ name: "wd_demo_session", value: cookie, url: base }]);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message.slice(0, 160)}`));
    page.on("console", (m) => m.type() === "error" && !/favicon|WebGL|GPU stall/i.test(m.text()) && errors.push(`${page.url()} :: console: ${m.text().slice(0, 160)}`));
    return { ctx, page };
  };
  const shot = async (page, name, full = false) => {
    if (full) {
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 600) (await page.evaluate((y) => window.scrollTo(0, y), y), await page.waitForTimeout(90));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
    }
    await page.screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 80, fullPage: full });
  };
  const noOverflow = async (page, name) => ok(`no horizontal overflow: ${name}`, (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1);

  // 1 ── public routes, desktop
  let { ctx, page } = await mk(1440, 900);
  for (const [r, name, full] of [["/", "01-home", true], ["/shop", "02-shop", true], ["/shop/the-ten", "03-product", false], ["/designers", "04-designers", true], ["/designers/ilan-varga", "05-creator-profile", true], ["/become-a-designer", "06-become-a-designer", true], ["/how-it-works", "07-how-it-works", true], ["/standards", "08-standards", true], ["/about", "09-about", false], ["/concierge", "10-concierge", false], ["/passport/WD-SAMPLE-0001", "11-passport", true], ["/directions", "12-art-directions", true]]) {
    const res = await page.goto(base + r, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    ok(`200 ${r}`, res.status() === 200);
    await noOverflow(page, r);
    await shot(page, name, full);
  }
  // 2 ── gates
  for (const r of ["/investor", "/ops", "/supplier", "/creator", "/account"]) {
    await page.goto(base + r, { waitUntil: "domcontentloaded" });
    ok(`guest is redirected from ${r}`, page.url().includes("/sign-in"));
  }
  const pub = await (await page.request.post(base + "/api/estimate", { data: { spec: { archetype: "solitaire", category: "engagement", metal: "au14y", finish: "polished", ringSize: 6, bandWidth: 1.9, bandThickness: 1.7, settingHeight: "classic", stones: [{ role: "center", kind: "diamond_lab", shape: "round", carat: 1, qty: 1, setting: "prong" }] }, detail: true } })).json();
  ok("guest estimate API returns a price but no cost detail", pub.price > 0 && pub.detail === undefined && pub.directCost === undefined);
  const bad = await page.request.post(base + "/api/estimate", { data: { spec: { metal: "unobtainium", stones: [] } } });
  ok("estimate API rejects invalid spec", bad.status() === 400);

  // 3 ── Demonstration A: customer journey
  await page.goto(base + "/create?brief=ten", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot(page, "20-studio-brief");
  await page.getByRole("button", { name: "Draw three directions" }).click();
  await page.waitForURL(/sign-in/);
  ok("guest drawing concepts is sent to registration", true);
  await page.getByLabel("Full name").fill("Dana Levi");
  await page.getByLabel("Email").fill("dana@example.com");
  await page.getByLabel("Mobile phone").fill("+972 50 555 0142");
  await page.getByRole("button", { name: "Continue" }).click();
  ok("terms are required", await page.getByRole("alert").first().isVisible());
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Continue" }).click();
  await shot(page, "21-verify");
  await page.getByLabel(/Code sent to/).fill("123456");
  await page.getByLabel(/Code sent by SMS/).fill("654321");
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await page.waitForURL(/\/create/);
  await page.waitForTimeout(800);
  ok("returned to the studio with the brief preserved", (await page.locator("#brief").inputValue()).includes("tenth wedding anniversary"));
  await page.getByRole("button", { name: "Draw three directions" }).click();
  await page.getByRole("heading", { name: "Meeting Branches" }).waitFor();
  await page.waitForTimeout(5000);
  await shot(page, "22-studio-concepts", true);
  ok("three concepts", (await page.getByRole("button", { name: /Choose concept/ }).count()) === 3);
  await page.getByRole("button", { name: "Choose concept A" }).click();
  await page.waitForTimeout(3500);
  await page.getByRole("button", { name: "Use rose gold" }).click();
  await page.getByRole("status").waitFor();
  ok("instruction creates version 2", (await page.getByRole("status").innerText()).includes("version 2"));
  await page.getByLabel("What should change?").fill("make it look like a Cartier love bracelet");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  ok("protected-design request is declined", (await page.getByRole("status").innerText()).includes("protected"));
  await page.getByRole("button", { name: "Undo" }).click();
  await page.waitForTimeout(3000);
  await shot(page, "23-studio-refine");
  await page.getByRole("tab", { name: /Budget/ }).click();
  await page.waitForTimeout(1500);
  await shot(page, "24-studio-budget");
  await page.getByRole("button", { name: "See the blueprint" }).click();
  await page.getByText("Digital Jewelry Blueprint").waitFor();
  await page.waitForTimeout(5000);
  await shot(page, "25-studio-blueprint", true);
  ok("blueprint labels spec as unreviewed estimate", await page.getByText("Estimated specification — unreviewed").isVisible());
  await page.getByRole("button", { name: "Request a confirmed quote" }).click();
  await page.waitForURL(/account\/orders\//);
  await page.waitForTimeout(1500);
  ok("order page opens after quote request", await page.getByText("What has happened").isVisible());
  await page.getByRole("button", { name: /Simulate specialist review/ }).click();
  await page.getByRole("button", { name: "Accept quote" }).click();
  await shot(page, "26-order-measurement");
  await page.getByLabel("US ring size").fill("6.25");
  await page.getByRole("button", { name: "Submit" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByRole("button", { name: "Simulate CAD preparation" }).click();
  await page.getByRole("button", { name: "Approve for production" }).click();
  await page.getByRole("button", { name: /Pay now/ }).click();
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: /Simulate workshop/ }).click();
  await page.getByRole("button", { name: /Simulate verification/ }).click();
  ok("passport issued after QC", await page.getByRole("link", { name: /this piece’s passport/ }).isVisible());
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /Simulate delivery/ }).click();
  ok("order reaches delivered", await page.getByText("Your piece has been delivered.").isVisible());
  await page.waitForTimeout(1500);
  await shot(page, "27-order-complete", true);
  await page.getByRole("link", { name: /this piece’s passport/ }).click();
  await page.waitForURL(/passport\/WD-ORD/);
  ok("passport page renders for the new order", await page.getByText("Digital Jewelry Passport").isVisible());
  await page.goto(base + "/account", { waitUntil: "networkidle" });
  ok("saved design listed in account", await page.getByText("Saved designs").isVisible());
  await shot(page, "28-account", true);
  await ctx.close();

  // 4 ── private areas by persona
  for (const [roles, routes] of [
    [["customer", "creator"], [["/creator", "30-creator-dashboard"]]],
    [["supplier"], [["/supplier", "31-supplier-rfq"], ["/supplier/price-book", "32-supplier-price-book"], ["/supplier/inventory", "33-supplier-inventory"]]],
    [["ops", "reviewer", "finance"], [["/ops", "34-ops-overview"], ["/ops/rfq", "35-ops-supplier-comparison"], ["/ops/quotes", "36-ops-quotes"], ["/ops/orders", "37-ops-orders"], ["/ops/orders/SMP-2001", "38-ops-order-detail"], ["/ops/review", "39-ops-design-review"], ["/ops/suppliers", "40-ops-suppliers"]]],
    [["investor", "customer"], [["/investor", "41-investor"]]],
  ]) {
    ({ ctx, page } = await mk(1440, 900, persona(roles)));
    for (const [r, name] of routes) {
      const res = await page.goto(base + r, { waitUntil: "networkidle" });
      await page.waitForTimeout(1500);
      ok(`${roles[0]} can open ${r}`, res.status() === 200 && !page.url().includes("sign-in"));
      await noOverflow(page, r);
      await shot(page, name, true);
    }
    if (roles[0] === "supplier") {
      await page.goto(base + "/ops", { waitUntil: "domcontentloaded" });
      ok("supplier cannot open /ops", page.url().includes("/sign-in"));
      await page.goto(base + "/investor", { waitUntil: "domcontentloaded" });
      ok("supplier cannot open /investor", page.url().includes("/sign-in"));
    }
    if (roles[0] === "investor") {
      const d = await (await page.request.post(base + "/api/estimate", { data: { spec: pubSpec(), detail: true } })).json();
      ok("investor role receives cost detail", d.detail && d.detail.directCost > 0);
    }
    await ctx.close();
  }

  // 5 ── responsive
  for (const [w, h, tag] of [[390, 844, "mobile"], [820, 1180, "tablet"]]) {
    ({ ctx, page } = await mk(w, h, persona(["customer", "investor"])));
    for (const [r, name] of [["/", "home"], ["/shop", "shop"], ["/shop/the-ten", "product"], ["/create?from=R02", "studio"], ["/designers/ilan-varga", "creator-profile"], ["/standards", "standards"], ["/investor", "investor"], ["/account/orders/SMP-2001", "order"]]) {
      await page.goto(base + r, { waitUntil: "networkidle" });
      await page.waitForTimeout(1500);
      await noOverflow(page, `${tag} ${r}`);
      await shot(page, `5${tag === "mobile" ? 0 : 5}-${tag}-${name}`, tag === "mobile" && ["home", "product", "studio"].includes(name));
    }
    if (tag === "mobile") {
      await page.goto(base + "/", { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Menu" }).click();
      ok("mobile menu opens", await page.getByRole("navigation", { name: "Mobile" }).isVisible());
      await shot(page, "50-mobile-menu");
    }
    await ctx.close();
  }

  await browser.close();
  for (const [s, n, e] of results) console.log(s, n, e);
  console.log(`\n${results.filter((r) => r[0] === "PASS").length}/${results.length} checks passed`);
  if (errors.length) console.log("\nBrowser errors:\n" + [...new Set(errors)].slice(0, 20).join("\n"));
  else console.log("No browser errors.");
  process.exit(results.some((r) => r[0] === "FAIL") || errors.length ? 1 : 0);
})().catch((e) => {
  for (const [s, n, x] of results) console.log(s, n, x);
  console.error("ABORTED:", e.message.split("\n")[0]);
  process.exit(2);
});

function pubSpec() {
  return { archetype: "solitaire", category: "engagement", metal: "au14y", finish: "polished", ringSize: 6, bandWidth: 1.9, bandThickness: 1.7, settingHeight: "classic", stones: [{ role: "center", kind: "diamond_lab", shape: "round", carat: 1, qty: 1, setting: "prong" }] };
}
