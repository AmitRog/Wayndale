# Brand & creative direction

_Status: exploration. Name, logo and final palette are open decisions._ The three directions are **implemented** in the
product (`/directions`, and switchable site-wide from the footer), not only described here.

## What the previous prototype got wrong, and the rules that follow
Cheap, generic, schematic, dashboard-like. Therefore, on public pages: no rounded cards, no icon sets, no gradients, no glass,
no sparkle glyphs for "AI", no stock imagery, no testimonials or numbers we cannot stand behind, no black-and-gold cliché.
The technology is never the headline — the object is.

## Direction A — Atelier (default)
*Sculptural, editorial, contemporary luxury.* A museum catalogue for objects that do not exist yet.
- **Palette:** bone paper `#ECE8E0`, soft black `#181715`, cinnabar accent `#B4432B` used rarely; muted clay / moss / slate grounds for plates; one near-black ground for white metals.
- **Type:** Instrument Serif (display, with italics doing the emotional work) · Inter Tight (text) · JetBrains Mono (captions, facts).
- **Imagery:** one object per plate, long lens, soft key, floating on paper with a contact shadow; macro crops bleed to the frame; captions numbered like plates.
- **Composition:** 12-column asymmetric grid; images step down the page; hairline rules; generous but purposeful space.
- **Motion:** slow rises, cross-fades on hover to a second view, a hero piece you can turn by hand.
- **Navigation:** wordmark, five quiet mono links, concierge always one click away; full-screen serif menu on mobile.

## Direction B — Specimen
*Experimental, art-driven.* Gallery poster wall: chalk, black, ultramarine, acid lime, vermilion, powder pink as whole planes;
Syne ExtraBold upper-case; hard rules; butt-jointed blocks. Strong for creator campaigns and social; risks reading as fashion-streetwear rather than fine jewelry.

## Direction C — Caliber
*Precision engineering meets craft.* The technical drawing as brand: drafting grey, graphite, signal orange dimensions;
Bricolage Grotesque Light + mono; visible construction grid; title blocks. Strong for trust and the blueprint; risks coldness on emotional pages.

## Recommendation
Lead with **Atelier**; use **Caliber's** vocabulary wherever we show our work (studio annotations, blueprint, passport);
keep **Specimen** as a campaign voice for creator launches. All three share one component set and differ only in tokens.

## Voice
Plain, warm, exact. Short sentences. We say "concept render", "estimate", "laboratory-grown", "not yet". We never say
"revolutionary", "certified" (alone), "AI-powered" in a headline. Candidate lines (none final): *Your imagination, made precious.* ·
*Bring us a sentence. Leave with an heirloom.* · *Nothing here is called certified unless someone qualified has signed it.*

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
- **Marketing pages** (home, gallery, standards) may run up to 1.5× the product timing table — calm reads as luxury. **Product UI** (studio, order pages, back office) stays fast and mostly still.
- Entrances play only on the home hero. Inner pages do not replay an entrance on every navigation.
- Buttons and chips press to 0.97. Hover effects exist only for real pointers, never on touch.
- Image hover: the link stays still, the image inside scales; second view cross-fades in place.
- Accordions open with grid rows (no height animation). A recalculating price dims only after 300 ms, so fast answers never flicker.
- Irreversible actions (reset demo data, decline a quote) name the action and ask once.
- `prefers-reduced-motion`: nothing moves or scales; fades remain; the 3D camera snaps instead of gliding.
Not yet done (polish): per-digit price roll, shared-element transition from shop card to product page, tooltip-free today so no tooltip rules apply.
