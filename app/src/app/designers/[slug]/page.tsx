import Link from "next/link";
import { notFound } from "next/navigation";
import { Plate, Reveal } from "@/components/bits";
import { CREATORS, creatorBySlug } from "@/lib/creators";
import { GROUND, PIECES } from "@/lib/pieces";
import { METALS } from "@/lib/types";

export function generateStaticParams() {
  return CREATORS.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = creatorBySlug((await params).slug);
  return { title: c ? c.name : "Designer" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = creatorBySlug((await params).slug);
  if (!c) notFound();
  const works = PIECES.filter((p) => p.creator === c.slug);
  return (
    <>
      <header className="wrap pt-[clamp(7rem,13vw,12rem)] pb-[clamp(3rem,6vw,6rem)] grid-12 gap-y-10 items-end">
        <div className="col-span-12 lg:col-span-8">
          <p className="label mb-6">
            <Link href="/designers" className="link">The gallery</Link> / {c.discipline}, {c.city}
          </p>
          <h1 className="display d-xl rise">
            <span>{c.name.split(" ")[0]}</span>
            <span>
              <em>{c.name.split(" ").slice(1).join(" ")}</em>
            </span>
          </h1>
        </div>
        <p className="serif-quote col-span-12 lg:col-span-4">“{c.statement}”</p>
      </header>

      <Reveal as="section" className="rule">
        <div className="wrap section grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-4 reveal">
            <p className="label mb-4">About</p>
            <p className="prose-body">{c.bio}</p>
            <p className="label mt-10 mb-4">Working principles</p>
            <ol>
              {c.philosophy.map((p, i) => (
                <li key={p} className="rule py-3 flex gap-5">
                  <span className="label">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display d-sm">{p}</span>
                </li>
              ))}
              <li className="rule" />
            </ol>
            <p className="label mt-8">Sample profile — a fictional creator. {c.name.split(" ")[0]} is not a certified jewellery professional; every design is engineered and approved by qualified specialists before it is made.</p>
          </div>
          <div className="col-span-12 md:col-span-7 md:col-start-6">
            <p className="label mb-2 reveal">Collection</p>
            <h2 className="display d-lg reveal">{c.collection.title}</h2>
            <p className="label mt-3 reveal">{c.collection.note}</p>
            <ul className="mt-10 space-y-[clamp(3rem,6vw,6rem)]">
              {works.map((w, i) => (
                <li key={w.id} className="reveal">
                  <Link href={`/shop/${w.slug}`} className={`grid grid-cols-6 gap-[clamp(0.75rem,1.6vw,1.75rem)] items-end`}>
                    <Plate id={w.id} hover={w.spec.stones.length ? "macro" : "side"} alt={`${w.name} — ${w.line}`} ground={GROUND[w.id]} className={`aspect-[4/5] ${i % 2 ? "col-span-4 col-start-3 order-2" : "col-span-4"}`} />
                    <div className={`col-span-2 pb-2 ${i % 2 ? "order-1 row-start-1 col-start-1 text-right" : ""}`}>
                      <p className="label">No. {i + 1}</p>
                      <h3 className="display d-md mt-2">{w.name}</h3>
                      <p className="label mt-2">
                        {w.line}
                        <br />
                        {METALS[w.spec.metal].label}
                      </p>
                    </div>
                  </Link>
                  <p className="prose-body mt-5 max-w-[30em]">{w.story}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </>
  );
}
