"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Hallmark, PageHead, Plate, Price } from "@/components/bits";
import { useCatalog } from "@/components/hooks";
import { CATEGORY_LABEL, GROUND, PIECES } from "@/lib/pieces";
import { creatorBySlug } from "@/lib/creators";
import { METALS, type Category } from "@/lib/types";

const TONES = ["yellow", "white", "rose"] as const;
const STONE_F = [
  ["lab", "Laboratory-grown diamond"],
  ["colour", "Coloured stone"],
  ["none", "No stone"],
] as const;
const PRICE_F = [
  [0, "Any price"],
  [100000, "Under $1,000"],
  [150000, "Under $1,500"],
  [250000, "Under $2,500"],
] as const;

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset>
    <legend className="label mb-3">{title}</legend>
    <div className="flex flex-wrap gap-2">{children}</div>
  </fieldset>
);

export default function Shop() {
  const cat = useCatalog();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Category | "all">("all");
  const [tone, setTone] = useState<string>("");
  const [stone, setStone] = useState<string>("");
  const [style, setStyle] = useState<string>("");
  const [occasion, setOccasion] = useState<string>("");
  const [max, setMax] = useState(0);
  const styles = useMemo(() => [...new Set(PIECES.map((p) => p.style))], []);
  const occasions = useMemo(() => [...new Set(PIECES.flatMap((p) => p.occasion))], []);
  const list = PIECES.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (tone && METALS[p.spec.metal].tone !== tone) return false;
    if (stone === "lab" && !p.spec.stones.some((s) => s.kind === "diamond_lab")) return false;
    if (stone === "colour" && !p.spec.stones.some((s) => !s.kind.startsWith("diamond"))) return false;
    if (stone === "none" && p.spec.stones.length) return false;
    if (style && p.style !== style) return false;
    if (occasion && !p.occasion.includes(occasion)) return false;
    if (max && cat && cat[p.id].price > max) return false;
    return true;
  });
  const active = [tone, stone, style, occasion, max ? "p" : ""].filter(Boolean).length;
  const clear = () => (setTone(""), setStone(""), setStyle(""), setOccasion(""), setMax(0), setCategory("all"));
  return (
    <>
      <PageHead kicker="The shop" title={<>The shop</>} lede="Every piece here is made to order in the metal, stones and size you choose. Prices are indicative until a specialist confirms your quote." />
      <div className="wrap">
        <div className="rule border-b border-line py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex gap-x-6 gap-y-2 flex-wrap" role="group" aria-label="Category">
            {(["all", ...Object.keys(CATEGORY_LABEL)] as (Category | "all")[]).map((c) => (
              <button key={c} onClick={() => setCategory(c)} className="label link-quiet" style={{ color: category === c ? "var(--accent)" : "var(--ink)" }} aria-pressed={category === c}>
                {c === "all" ? "Everything" : CATEGORY_LABEL[c]}
              </button>
            ))}
          </div>
          <button className="label label-ink" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Close filters" : `Filter${active ? ` (${active})` : ""}`} {open ? "−" : "+"}
          </button>
        </div>
        {open && (
          <div className="border-b border-line py-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
            <Group title="Metal colour">
              {TONES.map((t) => (
                <button key={t} className="chip" aria-pressed={tone === t} onClick={() => setTone(tone === t ? "" : t)}>
                  {t}
                </button>
              ))}
            </Group>
            <Group title="Stone">
              {STONE_F.map(([k, l]) => (
                <button key={k} className="chip" aria-pressed={stone === k} onClick={() => setStone(stone === k ? "" : k)}>
                  {l}
                </button>
              ))}
            </Group>
            <Group title="Style">
              {styles.map((t) => (
                <button key={t} className="chip" aria-pressed={style === t} onClick={() => setStyle(style === t ? "" : t)}>
                  {t}
                </button>
              ))}
            </Group>
            <Group title="Occasion">
              {occasions.map((t) => (
                <button key={t} className="chip" aria-pressed={occasion === t} onClick={() => setOccasion(occasion === t ? "" : t)}>
                  {t}
                </button>
              ))}
            </Group>
            <Group title="Indicative price">
              {PRICE_F.map(([v, l]) => (
                <button key={v} className="chip" aria-pressed={max === v} onClick={() => setMax(v)}>
                  {l}
                </button>
              ))}
            </Group>
            <p className="label md:col-span-3 lg:col-span-5">
              All pieces are made to order and customisable. Natural diamonds are available on request at quote stage; laboratory-grown stones are always disclosed as such.
            </p>
          </div>
        )}
        <p className="label py-5" aria-live="polite">
          {list.length} {list.length === 1 ? "piece" : "pieces"}, concept renders, not yet manufactured
        </p>
        {list.length === 0 ? (
          <div className="py-28 text-center">
            <p className="display d-md">No pieces match these filters</p>
            <p className="prose-body mx-auto mt-4">Loosen a filter, or describe what you are looking for and we will draw it.</p>
            <div className="mt-8 flex gap-3 justify-center">
              <button className="btn btn-ghost" onClick={clear}>
                Clear filters
              </button>
              <Link className="btn" href="/create">
                Design it instead
              </Link>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-2 lg:grid-cols-12 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-[clamp(2.5rem,5vw,5rem)] pb-[clamp(5rem,9vw,9rem)]">
            {list.map((p, i) => {
              const feature = list.length > 4 && i % 7 === 0;
              const c = creatorBySlug(p.creator);
              return (
                <li key={p.id} className={feature ? "col-span-2 lg:col-span-6" : "col-span-1 lg:col-span-3"}>
                  <Link href={`/shop/${p.slug}`} className="block">
                    <Plate id={p.id} hover={p.spec.stones.length ? "macro" : "side"} alt={`${p.name} — ${p.line} in ${METALS[p.spec.metal].label}`} ground={GROUND[p.id]} className={feature ? "aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[38vw]" : "aspect-[4/5]"} priority={i < 4} caption={feature ? <><span>{p.id}</span><span>{c ? `by ${c.name}` : "House collection"}</span></> : undefined} />
                    <div className="mt-4 flex justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="display d-sm">{p.name}</h2>
                        <p className="label mt-1">
                          <Hallmark metal={p.spec.metal} /> {p.line}
                          {c ? `, ${c.name}` : ""}
                        </p>
                      </div>
                      <p className="label label-ink text-right whitespace-nowrap">{cat ? <>from <Price cents={cat[p.id].range.low} /></> : "—"}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
