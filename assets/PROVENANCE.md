# Asset provenance

| Asset | Source | Rights | Notes |
|---|---|---|---|
| `app/public/renders/*.webp` (60 stills: 12 pieces × 5 views) | Rendered by this repository's parametric engine (`app/src/engine`) via `app/scripts/render-stills.mjs` | Ours | **Concept renders.** No piece shown has been manufactured. Regenerate with `npm run stills`. |
| Live 3D previews | Same engine, in the browser (three.js) | Ours | Parametric preview, not CAD. |
| Lighting environment | Procedural (no HDRI files) | Ours | — |
| Fonts: Besley, IBM Plex Sans (default); Inter Tight, Syne, Bricolage Grotesque (alternate directions) | `@fontsource` npm packages | SIL Open Font License | Self-hosted; no third-party font requests. |
| `assets/screenshots/*.jpg` | Captured by `app/scripts/e2e.cjs` | Ours | Software-rendered (SwiftShader), so 3D looks rougher than on a real GPU. |
| Creator names, bios, supplier names, orders, royalty entries | Written for this prototype | Ours | **Fictional sample data**, labelled as such in the UI. |

No stock photography, no third-party logos, no generated photographs of people, no laboratory report numbers.
Add inspiration images and designs you like to `assets/inspiration/` with their source noted here.
