import Link from "next/link";
import { PageHead, Plate, Reveal } from "@/components/bits";
import { CREATORS } from "@/lib/creators";
import { GROUND, PIECES } from "@/lib/pieces";

export const metadata = { title: "Designers" };

export default function Page() {
  return (
    <>
      <PageHead kicker="The gallery" title={<>People with something to say <em>in gold.</em></>} lede="None of them trained as jewellers. Each arrived with a way of seeing — we supplied the engineering, the workshop and the stones." />
      <div className="wrap">
        <p className="label pb-6">Sample creator profiles — fictional, written to demonstrate the marketplace</p>
      </div>
      {CREATORS.map((c, i) => {
        const works = PIECES.filter((p) => p.creator === c.slug);
        const flip = i % 2 === 1;
        return (
          <Reveal as="section" key={c.slug} className="rule">
            <div className="wrap section grid-12 gap-y-10 items-end">
              <div className={`col-span-12 md:col-span-5 reveal ${flip ? "md:col-start-8 md:order-2" : ""}`}>
                <p className="label mb-4">
                  Room {String(i + 1).padStart(2, "0")} · {c.discipline}, {c.city}
                </p>
                <h2 className="display d-lg">
                  <Link href={`/designers/${c.slug}`}>{c.name}</Link>
                </h2>
                <p className="serif-quote mt-6" style={{ fontSize: "clamp(1.25rem, 2vw, 1.9rem)" }}>
                  “{c.statement}”
                </p>
                <p className="label mt-8">
                  {c.collection.title} — {c.collection.note} · {works.length} works
                </p>
                <Link href={`/designers/${c.slug}`} className="arrow-link mt-6">
                  Enter the room
                </Link>
              </div>
              <div className={`col-span-12 md:col-span-6 reveal ${flip ? "md:col-start-1 md:order-1" : "md:col-start-7"}`}>
                <div className="grid grid-cols-5 gap-[clamp(0.75rem,1.6vw,1.75rem)] items-end">
                  <Link href={`/shop/${works[0].slug}`} className="col-span-3">
                    <Plate id={works[0].id} hover="side" alt={works[0].name} ground={GROUND[works[0].id]} className="aspect-[4/5]" caption={<span>{works[0].name}</span>} />
                  </Link>
                  {works[1] && (
                    <Link href={`/shop/${works[1].slug}`} className="col-span-2">
                      <Plate id={works[1].id} hover="side" alt={works[1].name} ground={GROUND[works[1].id]} className="aspect-square" caption={<span>{works[1].name}</span>} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        );
      })}
      <section className="rule">
        <div className="wrap section text-center">
          <p className="label mb-6">The next room is empty</p>
          <h2 className="display d-lg mx-auto max-w-[12em]">
            It could be <em>yours.</em>
          </h2>
          <Link href="/become-a-designer" className="btn mt-10">
            Become a designer
          </Link>
        </div>
      </section>
    </>
  );
}
