# Brand & creative direction

_Status: exploration. Name, logo and final palette are open decisions._ The three directions are **implemented** in the
product (`/directions`, and switchable site-wide from the footer), not only described here.

## What the previous prototype got wrong, and the rules that follow
Cheap, generic, schematic, dashboard-like. Therefore, on public pages: no rounded cards, no icon sets, no gradients, no glass,
no sparkle glyphs for "AI", no stock imagery, no testimonials or numbers we cannot stand behind, no black-and-gold cliché.
The technology is never the headline — the object is.

## Direction A — Bench (default)
_Replaced the earlier "Atelier" default on 2026-12-01. Atelier (cream paper, Instrument Serif, italic accent word, terracotta accent,
tracked uppercase eyebrows, numbered sections, scroll fades) matched almost every item on current lists of AI-generated design tells, so it was audited
against the `charles-unslop` rules (adapted from unslop by Damir Sokolovsky, CC BY 4.0) and rebuilt from the product instead of from taste defaults._

- **Product:** fine jewelry made to order from a customer's own description.
- **Character:** exact, warm, hand-finished.
- **World:** the jeweller's bench and the grading tray: white light, stamped metal, specification sheets, trade cards.
- **Concept:** everything on the page is either the piece or a fact about the piece. (This rules out decoration: tickers, ornaments, entrance effects, slogans.)
- **Moment:** the ring itself. It turns when you turn it and changes when you change it, with the price following.
- **Signature:** metal fineness shown as a hallmark stamp (585, 750, Pt950, Ag925), the way it is struck into the piece.
- **Palette:** grading-tray white `#F7F7F5`, true black `#111111`, neutral photographic greys for image grounds, one accent `#1D3A9E` taken from the hidden sapphire. Colour belongs to the gold and stones.
- **Type:** Besley (a Clarendon, the lettering of jewellers' trade cards) for headlines only; IBM Plex Sans for everything else. Sentence case, tabular figures, no monospace labels.
- **Rules:** no eyebrow labels above headings; no word set apart in italic or colour; no middle dots between facts; no arrows on links or buttons; numbers only on real sequences; no sparkle glyphs; no scroll fades; lines only inside lists and specifications; headlines say what the product does in its own nouns.

## Direction B — Specimen
*Experimental, art-driven.* Gallery poster wall: chalk, black, ultramarine, acid lime, vermilion, powder pink as whole planes;
Syne ExtraBold upper-case; hard rules; butt-jointed blocks. Strong for creator campaigns and social; risks reading as fashion-streetwear rather than fine jewelry.

## Direction C — Caliber
*Precision engineering meets craft.* The technical drawing as brand: drafting grey, graphite, signal orange dimensions;
Bricolage Grotesque Light + mono; visible construction grid; title blocks. Strong for trust and the blueprint; risks coldness on emotional pages.

## Recommendation
Lead with **Bench**. Specimen and Caliber remain switchable for comparison, but both lean on current template looks (acid accent, visible grid) and would need the same audit before use.

## Voice
Plain, warm, exact. We say "concept render", "estimate", "laboratory-grown", "not yet". We never say "revolutionary",
"certified" (alone) or "AI-powered" in a headline. A headline must fail the swap test: if a competitor could paste it unchanged, rewrite it with our nouns.
Avoid lines that only sound charming. Current hero: *Describe the ring you have in mind. We make it in gold.*

## Back office
Deliberately different: system sans, white panels, tables, tags. Efficient, not branded. It must never leak into public pages.

## Photography plan (after samples exist)
Replace renders with real macro photography and workshop documentation (casting, setting, QC) shot with permission.
Until then every image carries "concept render — not yet manufactured". See `assets/PROVENANCE.md`.

## References studied (inspiration only, nothing copied)
Bottega Veneta and Jil Sander (restraint, scale of type), Aesop (paper tones, editorial captions), Loewe and Jacquemus
(object-as-sculpture, colour grounds), Completedworks (sculptural jewelry on plain grounds), contemporary gallery sites (numbered works, wall-text voice).

## Motion
Reviewed against the `charles-ux-animation` rules (third-party skill by Charles Liu; used as guidance). One set of named tokens in
`app/src/app/globals.css`: `--ease-out` for anything entering or leaving, `--ease-in-out` for things that move while on screen,
`--t-press` 150 ms, `--t-open` 250 ms, `--t-image` 500 ms, `--t-reveal` 600 ms.
- No entrance animations and no scroll fades anywhere. Motion exists only where it explains a change.
- Buttons and chips press to 0.97. Hover effects exist only for real pointers, never on touch.
- Image hover: the second view cross-fades in place; nothing scales.
- Accordions open with grid rows (no height animation). A recalculating price dims only after 300 ms, so fast answers never flicker.
- Irreversible actions (reset demo data, decline a quote) name the action and ask once.
- `prefers-reduced-motion`: nothing moves or scales; fades remain; the 3D camera snaps instead of gliding.
Not yet done (polish): per-digit price roll, shared-element transition from shop card to product page, tooltip-free today so no tooltip rules apply.
