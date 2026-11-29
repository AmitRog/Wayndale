import Link from "next/link";
import { PageHead, Plate, Reveal } from "@/components/bits";

export const metadata = { title: "How it works" };

const STEPS: [string, string, string, string][] = [
  ["You describe it", "A sentence is enough. A story is better. Add a picture if you have one, and a budget if you like.", "R02", "hero"],
  ["We draw it together", "Three directions appear, each a real three-dimensional model with an indicative price. Choose one and change anything: the gold, the stones, the proportions.", "R02", "front"],
  ["A specialist reviews it", "A working jeweller checks that the piece is sound and can be made as drawn. Materials are confirmed with a workshop, and you receive one fixed price and a timeline to accept or decline.", "R02", "side"],
  ["We confirm the fit", "For rings and bracelets we confirm your size before any metal is cast — with a measurement you already trust, or our Perfect Fit Kit sent to your door.", "K01", "hero"],
  ["It is made, once, for you", "Modelled in CAD for your approval, cast in solid precious metal, set by hand, finished and inspected. Stones and metal are verified along the way.", "R02", "macro"],
  ["It arrives with its passport", "Delivered insured and signed for, with a digital record of what it is made of, who approved it and how to care for it.", "V01", "hero"],
];

export default function Page() {
  return (
    <>
      <PageHead kicker="How it works" title={<>From a sentence <em>to something you can hold.</em></>} lede="Six steps. You are involved in the first four; we carry the rest and tell you where things stand at every turn." />
      <Reveal as="section" className="wrap pb-[clamp(4rem,8vw,8rem)]">
        <ol>
          {STEPS.map(([t, d, id, v], i) => (
            <li key={t} className="reveal rule grid-12 gap-y-6 py-[clamp(2rem,4vw,4rem)] items-center">
              <span className="display d-lg col-span-3 md:col-span-2" style={{ color: "var(--accent)" }}>
                {i + 1}
              </span>
              <div className="col-span-9 md:col-span-5">
                <h2 className="display d-md">{t}</h2>
                <p className="prose-body mt-4">{d}</p>
              </div>
              <div className={`col-span-12 md:col-span-3 ${i % 2 ? "md:col-start-9" : "md:col-start-10"}`}>
                <Plate id={id} view={v} alt="" ground={i % 3 === 0 ? "stone" : i % 3 === 1 ? "default" : "moss"} className="aspect-square" />
              </div>
            </li>
          ))}
          <li className="rule" />
        </ol>
      </Reveal>
      <section className="rule">
        <div className="wrap section grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <p className="label mb-4">The Perfect Fit Kit</p>
            <h2 className="display d-md">A small parcel that saves a great deal of trouble.</h2>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7 prose-body space-y-4">
            <p>A ring sizer with width guidance, a wrist tape with fit notes, a chain-length guide and true-scale reference cards for earrings and pendants — with a card that links straight to your order.</p>
            <p>If you already know your size, simply confirm it and we move on. Either way, nothing is cast until your measurement is confirmed.</p>
            <p className="label">The kit is in design; contents and availability will be confirmed at launch.</p>
          </div>
        </div>
      </section>
      <section className="rule">
        <div className="wrap section grid-12 gap-y-8">
          <h2 className="display d-md col-span-12 md:col-span-5">What we promise, and what we do not — yet.</h2>
          <div className="col-span-12 md:col-span-6 md:col-start-7 prose-body space-y-4">
            <p>We are a young house. Until our workshops have a record we can stand on, we quote timelines order by order rather than advertise a number. Your quote states the price, the materials and the date; if anything changes you hear it from us first, with the choice to wait or be refunded.</p>
            <div className="flex gap-3 flex-wrap pt-3">
              <Link href="/create" className="btn">
                Begin a design
              </Link>
              <Link href="/standards" className="btn btn-ghost">
                Our standards
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
