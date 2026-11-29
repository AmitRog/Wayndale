# Investor demonstration script (≈15 minutes)

**Before you start:** `cd app && npm run build && npm start`, open `http://localhost:3000`, scroll to the footer and click
**Reset demo data**. Use a laptop with a real GPU (the 3D is smoother than in screenshots). Say once, early: *"Everything you
will see is a working prototype on sample data — nothing has been made or sold yet."*

## 1 · The house (1 min) — `/`
Turn the ring in the hero with the mouse. "This ring did not exist until someone typed one sentence." Scroll: three doors
(Create / Shop / Discover), the sentence, the standards.

## 2 · Demonstration A — the customer (5 min)
1. Home → **Follow this ring through the studio** (`/create?brief=ten`). Read the brief aloud; note the ₪5,000 budget.
2. **Draw three directions** → you are sent to registration (guests cannot generate). Register with any name/email/phone, tick terms, enter any six digits twice. You return to your brief.
3. **Draw three directions** again → three distinct 3D concepts with price ranges. Point at the honesty note. Choose **A — Meeting Branches**.
4. Refine: click **Use rose gold**, then type `make the band thinner`, then `replace the centre diamond with a sapphire`. Watch the model and price move. Type `make it like a Cartier love bracelet` → declined. **Undo**. Open **Versions**.
5. **Budget** tab: shows honest alternatives and never thins the metal past the guard rail.
6. **See the blueprint**: four views, dimensions marked *estimated*, stones, BOM, "No CAD file exists yet". Export JSON.
7. **Request a confirmed quote** → the order page: *what happened / what's next / what we need from you*.
8. Use the dashed **Prototype control** to simulate the specialist; **Accept quote**; enter ring size `6.25` → **Confirm**; simulate CAD → **Approve**; **Pay (demo)**; step the workshop; simulate inspection → **passport**.

## 3 · Demonstration D — operations (3 min)
Footer → Account → Sign out → `/sign-in` → **Operations**.
- **Quotes**: the same order's full cost waterfall — markup vs gross margin, revenue-based rates in the denominator.
- **Supplier quotes**: five reference products × three suppliers; move the weight sliders; scores are internal and say so.
- **Orders → SMP-2001**: nine separate state machines; try to ship before QC — blocked with reasons.

## 4 · Demonstration C — supplier (1.5 min)
Switch persona → **Supplier**. Submit a quotation on R02; edit a price (history is kept); paste a CSV row; add a stone; note the *stale* flag.

## 5 · Demonstration B — creator (2 min)
Switch persona → **Creator**. Onboard (terms, name, bio). Open the studio, save a design, **Submit for review**.
Show the sample royalty statement: accrued → released → paid, and a reversed order paying nothing.
(Optional: as Operations, approve it under **Design review**.) Then `/designers/ilan-varga` — the gallery treatment.

## 6 · Demonstration E — the partner view (3 min)
Switch persona → **Strategic partner**, phrase `meridian`. Walk: what we are building → who wants it → seven layers
(live / simulated / not built) → live pricing engine → creator economics vs Arcade → financial scenarios (move the sliders;
show the zero-sales case) → what is hard → the partnership ask → what would invalidate it.

## If asked
- *"Is the AI real?"* — The geometry, pricing, blueprint and workflow are real code. The language understanding is rule-based in this prototype and is replaced by a model behind the same contract.
- *"Can this be manufactured?"* — Not from this file. A CAD professional models from the blueprint; see `research/CAD_TECHNOLOGY.md`.
- *"Who are the suppliers?"* — None yet. `research/SUPPLIER_DATABASE.md` lists candidates; `suppliers/RFQ_PACKAGE.md` is ready to send.
