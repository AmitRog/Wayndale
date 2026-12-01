"use client";
import Link from "next/link";
import { Plate } from "@/components/bits";
import { useHydrated } from "@/components/hooks";
import { useStore } from "@/lib/store";

const DIRS = [
  {
    id: "atelier" as const,
    n: "A",
    name: "Bench",
    idea: "Exact, warm, hand-finished",
    notes: [
      ["Idea", "Everything on the page is either the piece or a fact about the piece."],
      ["Palette", "The white of a grading tray, true black, neutral photographic greys. One accent, the blue of the hidden sapphire. Colour belongs to the gold and the stones."],
      ["Typography", "Besley, a Clarendon like the lettering on jewellers’ trade cards, for headlines only. IBM Plex Sans for everything else, sentence case, tabular figures."],
      ["Imagery", "One piece per frame on a neutral ground. The second view replaces the first on hover."],
      ["Layout", "Sized by content. Lines only inside lists and specifications."],
      ["Motion", "Almost none. The piece turns when you turn it and changes when you change it."],
      ["Signature", "Metal fineness shown as a hallmark stamp: 585, 750, Pt950, Ag925."],
    ],
    hero: ["Describe the ring you have in mind.", "We make it in gold."],
    grounds: ["stone", "clay", "default"] as const,
  },
  {
    id: "specimen" as const,
    n: "B",
    name: "Specimen",
    idea: "Experimental, art-driven creative luxury",
    notes: [
      ["Art direction", "A contemporary gallery poster wall. Jewelry treated as pop sculpture on flat saturated fields."],
      ["Palette", "Chalk white, true black, ultramarine, acid lime, vermilion and a powder pink — used as whole planes."],
      ["Typography", "Syne ExtraBold, upper-case, tight; hard black rules; mono for facts."],
      ["Photography", "Object cut out on colour, hard shadow, cropped aggressively, sometimes oversized."],
      ["Composition", "Blocks butt against each other with no gutters; type overlaps image."],
      ["Motion", "Snappy cuts, colour swaps on hover."],
      ["Texture", "Flat ink. Feels printed."],
    ],
    hero: ["Wear what", "you imagine."],
    grounds: ["moss", "clay", "slate"] as const,
  },
  {
    id: "caliber" as const,
    n: "C",
    name: "Caliber",
    idea: "Precision engineering meets fine craftsmanship",
    notes: [
      ["Art direction", "The jeweller’s technical drawing as the brand. Every image carries its measurements."],
      ["Palette", "Drafting-film grey, graphite, signal orange for dimensions and tolerances."],
      ["Typography", "Bricolage Grotesque Light for titles; JetBrains Mono everywhere a number appears."],
      ["Photography", "Orthographic views, neutral light, dimension lines and leader notes drawn over the render."],
      ["Composition", "A visible construction grid; frames with hairline borders; title blocks like drawing sheets."],
      ["Motion", "Lines draw in; values count up."],
      ["Texture", "Vellum and machined metal."],
    ],
    hero: ["Designed by you.", "Engineered by us."],
    grounds: ["default", "default", "dark"] as const,
  },
];

export default function Directions() {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const hydrated = useHydrated();
  return (
    <div>
      <header className="wrap pt-[clamp(7rem,12vw,10rem)] pb-12">
        <h1 className="display d-lg max-w-[13em]">Three art directions, each applied to the live site</h1>
        <p className="lede mt-6">Each panel is the same site under a different direction. Apply one and every page follows. Bench is the working default.</p>
      </header>
      {DIRS.map((d) => (
        <section key={d.id} data-theme={d.id} style={{ background: "var(--paper)", color: "var(--ink)", fontFamily: "var(--font-sans)", borderTop: "1px solid var(--line)", backgroundImage: d.id === "caliber" ? "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)" : undefined, backgroundSize: "96px 96px" }}>
          <div className="wrap py-[clamp(3rem,6vw,6rem)]">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
              <p className="label label-ink">Direction {d.n} — {d.name}, {d.idea}</p>
              <button className="btn btn-sm" onClick={() => (setTheme(d.id), window.scrollTo({ top: 0, behavior: "smooth" }))}>
                {hydrated && theme === d.id ? "Currently applied" : `Apply ${d.name} site-wide`}
              </button>
            </div>
            {/* homepage treatment */}
            <div className="grid-12 gap-y-8 items-end">
              <h2 className="display d-xl col-span-12 lg:col-span-8" style={{ fontSize: "clamp(2.8rem, 8.5vw, 9rem)" }}>
                {d.hero[0]}
                <br />
                <em>{d.hero[1]}</em>
              </h2>
              <div className="col-span-12 lg:col-span-4 relative">
                <Plate id="R02" alt="The Ten" ground={d.id === "specimen" ? "moss" : d.id === "caliber" ? "default" : "paper"} className="aspect-square" pad={d.id === "specimen" ? "-4%" : "6%"}>
                  {d.id === "caliber" && (
                    <>
                      <span className="dim" style={{ left: "4%", top: "30%", color: "var(--accent)" }}>⌀ 5.2 est.</span>
                      <span className="dim r" style={{ right: "4%", top: "62%", color: "var(--accent)" }}>US 6, 16.5 ID</span>
                      <span className="label absolute left-3 bottom-3">Sheet 01 / R02 / perspective</span>
                    </>
                  )}
                </Plate>
              </div>
            </div>
            {/* shop + marketplace + studio treatments */}
            <div className={`grid grid-cols-3 mt-10 ${d.id === "specimen" ? "gap-0" : "gap-[clamp(0.75rem,1.6vw,1.75rem)]"}`}>
              {(["T01", "A01", "E01"] as const).map((id, i) => (
                <div key={id}>
                  <Plate id={id} alt="" ground={d.grounds[i]} className="aspect-[4/5]" caption={d.id === "caliber" ? <span>{id}, front, 1:1</span> : undefined} />
                  <div className={`flex justify-between gap-3 ${d.id === "specimen" ? "p-3 border-b border-r border-line" : "mt-3"}`}>
                    <span className="display d-sm">{["Twofold", "Béton", "The Pair"][i]}</span>
                    <span className="label label-ink">{["Shop", "Designers", "Shop"][i]}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid-12 gap-y-8 mt-12">
              <div className="col-span-12 md:col-span-5">
                <p className="label mb-3">Studio treatment</p>
                <p className="display d-md">“Two delicate branches meeting, a centre diamond…”</p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {["Make the band thinner", "Use rose gold", "Lower the setting"].map((c, i) => (
                    <span key={c} className="chip" data-on={i === 1}>{c}</span>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <Link href="/create?brief=ten" className="btn">Begin a design</Link>
                  <span className="btn btn-ghost">Secondary</span>
                </div>
              </div>
              <dl className="col-span-12 md:col-span-6 md:col-start-7">
                {d.notes.map(([k, v]) => (
                  <div key={k} className="rule py-3 grid grid-cols-[8rem_1fr] gap-4">
                    <dt className="label pt-1">{k}</dt>
                    <dd className="text-[0.93rem] leading-relaxed">{v}</dd>
                  </div>
                ))}
                <div className="rule pt-4 flex gap-2">
                  {["--paper", "--paper-2", "--paper-3", "--ink", "--accent", "--dark"].map((c) => (
                    <span key={c} title={c} className="h-9 flex-1" style={{ background: `var(${c})`, border: "1px solid var(--line)" }} />
                  ))}
                </div>
              </dl>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
