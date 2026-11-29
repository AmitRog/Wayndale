import Link from "next/link";
import { PageHead, Plate } from "@/components/bits";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "About" };

export default function Page() {
  return (
    <>
      <PageHead kicker="About the house" title={<>Most people have imagined a piece of jewelry. <em>Almost none have had it made.</em></>} />
      <section className="wrap grid-12 gap-y-12 pb-[clamp(4rem,8vw,8rem)]">
        <div className="col-span-12 md:col-span-5">
          <Plate id="T01" hover="macro" alt="Twofold two-stone ring" ground="clay" className="aspect-[4/5]" caption={<><span>Twofold</span><span>Concept render</span></>} />
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 space-y-6">
          <p className="serif-quote">Between the idea and the object there has always been a wall: you had to know a jeweller, speak the language, and trust a process you could not see.</p>
          <p className="prose-body">{BRAND.name} takes the wall down. You bring taste, a story, a shape in your head. We bring the drawing tools, the engineers, the goldsmiths and the stones — and we show our work at every step.</p>
          <p className="prose-body">We hold no warehouse of finished stock. Each piece is made once, for the person who asked for it, by a workshop chosen for that piece. What we keep instead is knowledge: what every workshop can make, what every material costs today, and a precise record of every piece that leaves us.</p>
          <p className="prose-body">And because good ideas are not limited to professionals, anyone can publish a design here and be paid when it is made for someone else.</p>
          <p className="label">We are at the beginning. This site is a working prototype; the pieces shown are concepts awaiting their first making.</p>
          <div className="flex gap-3 flex-wrap pt-4">
            <Link href="/create" className="btn">Begin a design</Link>
            <Link href="/standards" className="btn btn-ghost">Our standards</Link>
          </div>
        </div>
      </section>
      <section className="rule">
        <div className="wrap section grid md:grid-cols-3 gap-x-[clamp(1rem,3vw,4rem)] gap-y-10">
          {[
            ["Creativity belongs to everyone.", "The studio is built for people who have never held a loupe."],
            ["Craft belongs to professionals.", "Nothing is made until someone qualified has put their name to it."],
            ["Honesty is the luxury.", "Real metal, disclosed stones, plain words, and a record you can keep."],
          ].map(([t, d]) => (
            <div key={t}>
              <h2 className="display d-md">{t}</h2>
              <p className="prose-body mt-4">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
