import Link from "next/link";
import { PageHead, Reveal } from "@/components/bits";

export const metadata = { title: "Our standards" };

const LAYERS: [string, string, string[]][] = [
  ["The people", "Professional verification", ["Gemologists, goldsmiths, stone setters, CAD specialists and inspectors are verified before they can approve anything.", "Their qualifications and the scope of what they may sign are kept on record.", "Designers in our gallery are creators, not certified jewellers — and we never suggest otherwise."]],
  ["The workshop", "Manufacturer verification", ["Business identity, capability, insurance and warranty terms are reviewed.", "A physical sample is made and inspected before a workshop receives a customer order.", "Reliability is tracked order by order."]],
  ["The design", "Professional design approval", ["Structure, setting integrity, dimensions and tolerances are confirmed by a qualified reviewer.", "A picture is not a plan: nothing is described as production-ready until CAD has been approved."]],
  ["The materials", "Material verification", ["Diamonds are identified as natural or laboratory-grown, always, in those words.", "Treatments to coloured stones are disclosed before you commit.", "Precious-metal purity is tested, not assumed.", "Origin is stated only where it is genuinely documented."]],
  ["The finished piece", "Quality control", ["Checked against the approved specification: dimensions, weight, stones, metal.", "Settings tested for security; surfaces inspected.", "Photographed and recorded before it is packed."]],
];
const TERMS: [string, string][] = [
  ["Supplier declaration", "What the supplier states in writing about a material. Useful, and exactly that — a statement."],
  ["Platform inspection", "What our own inspectors measured, weighed or tested on the finished piece."],
  ["Professional approval", "A named, qualified professional has reviewed and signed a specific thing: a design, a CAD model, a setting."],
  ["Independent laboratory report", "A report issued by a gemological laboratory for an individual stone. It describes the stone; it does not vouch for sourcing or for the finished jewel."],
  ["External accreditation", "A standard a company holds from an outside body. We will name any we hold when we hold them. Today we hold none."],
];

export default function Page() {
  return (
    <>
      <PageHead kicker="Trust centre" title={<>We would rather be <em>precise</em> than impressive.</>} lede="Fine jewelry is bought on trust. Ours is built in five layers, and described in plain words — including the words we refuse to use loosely." />
      <Reveal as="section" className="wrap pb-[clamp(3rem,6vw,6rem)]">
        <ol>
          {LAYERS.map(([t, s, pts], i) => (
            <li key={t} className="reveal rule grid-12 gap-y-4 py-[clamp(2rem,3.5vw,3.5rem)]">
              <span className="label col-span-12 md:col-span-1 pt-3">0{i + 1}</span>
              <div className="col-span-12 md:col-span-4">
                <h2 className="display d-md">{t}</h2>
                <p className="label mt-2">{s}</p>
              </div>
              <ul className="col-span-12 md:col-span-6 md:col-start-7 space-y-3">
                {pts.map((p) => (
                  <li key={p} className="prose-body flex gap-4">
                    <span style={{ color: "var(--accent)" }}>—</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
          <li className="rule" />
        </ol>
      </Reveal>
      <section className="on-dark" style={{ background: "var(--dark)", color: "var(--on-dark)" }}>
        <div className="wrap section grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <p className="label mb-4" style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>Five different things</p>
            <h2 className="display d-lg">There is no single badge that says “certified”.</h2>
            <p className="mt-6 leading-relaxed" style={{ color: "color-mix(in srgb, var(--on-dark) 75%, transparent)" }}>These five kinds of assurance are not interchangeable, so we never fold them into one stamp. Every record in a piece’s passport says which kind it is.</p>
          </div>
          <dl className="col-span-12 md:col-span-6 md:col-start-7">
            {TERMS.map(([k, v]) => (
              <div key={k} className="py-5" style={{ borderTop: "1px solid color-mix(in srgb, var(--on-dark) 22%, transparent)" }}>
                <dt className="display d-sm">{k}</dt>
                <dd className="mt-2 leading-relaxed" style={{ color: "color-mix(in srgb, var(--on-dark) 75%, transparent)" }}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="wrap section grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <p className="label mb-4">Stones & reports</p>
          <h2 className="display d-md">Not every stone needs a laboratory. The important ones get one.</h2>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 prose-body space-y-4">
          <p>Centre diamonds of 0.30 ct and above are supplied with a report from an independent gemological laboratory, and the report number is linked to that stone in the passport. Small accent stones are covered by supplier declaration and our own inspection — an individual report on each would cost more than the stone.</p>
          <p>Laboratories describe natural and laboratory-grown diamonds differently, and their report formats change. We show you the actual report for your stone rather than translating it into our own grades.</p>
          <p>A report describes a stone. It does not by itself establish where the stone was mined, how it was traded, or that it is the stone in a given jewel — which is why we keep our own chain linking report, stone, workshop and finished piece.</p>
        </div>
        <div className="col-span-12 md:col-span-5">
          <p className="label mb-4">The passport</p>
          <h2 className="display d-md">A record that travels with the piece.</h2>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 prose-body space-y-4">
          <p>Every finished piece receives its own serial number and a digital passport: materials, final measured weight, stones and any report numbers, who approved what, inspection records, care and service history.</p>
          <p>The public view never shows who owns the piece, what was paid, or which workshop’s prices lay behind it. A passport is documentation — a careful one — not a physical guarantee of authenticity.</p>
          <Link href="/passport/WD-SAMPLE-0001" className="arrow-link">
            See a sample passport
          </Link>
        </div>
        <div className="col-span-12 md:col-span-5">
          <p className="label mb-4">Delivery, care, warranty</p>
          <h2 className="display d-md">After it leaves us.</h2>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 prose-body space-y-4">
          <p>Pieces travel insured, in discreet outer packaging, and are released against a signature. Care guidance is written for the specific metals and stones in your piece.</p>
          <p>Warranty, resizing and return terms are being finalised with legal counsel ahead of launch and will be stated in full on every quote before you commit.</p>
          <p className="label">This page describes the standards we are building toward. We do not yet hold external accreditations and do not claim any.</p>
        </div>
      </section>
    </>
  );
}
