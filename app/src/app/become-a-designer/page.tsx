import Link from "next/link";
import { PageHead, Plate, Reveal } from "@/components/bits";

export const metadata = { title: "Become a designer" };

export default function Page() {
  return (
    <>
      <PageHead kicker="For creators" title={<>You bring the idea. <em>We bring the workshop.</em></>} lede="If you can describe a piece worth wearing, you can publish it here. No bench, no inventory, no minimum order — and a royalty each time it is made for someone." />
      <Reveal as="section" className="rule">
        <div className="wrap section grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-5 reveal">
            <Plate id="P01" hover="side" alt="Meander ribbon pendant" ground="stone" className="aspect-[4/5]" caption={<><span>Meander</span><span>Concept render</span></>} />
          </div>
          <ol className="col-span-12 md:col-span-6 md:col-start-7">
            {[
              ["Draw", "Use the studio to turn a description into a specified design. Refine it until it says what you mean."],
              ["Submit", "Send it for review. We check that it is yours to publish, that it can be made, and what it will cost."],
              ["Publish", "Approved designs appear in your own room of the gallery, under your name, with your words."],
              ["Earn", "Each time a piece is ordered we make it, deliver it, stand behind it — and credit your royalty."],
            ].map(([t, d], i) => (
              <li key={t} className="reveal rule py-7 grid grid-cols-[3rem_1fr] gap-x-4">
                <span className="label pt-2">0{i + 1}</span>
                <div>
                  <h2 className="display d-md">{t}</h2>
                  <p className="prose-body mt-3">{d}</p>
                </div>
              </li>
            ))}
            <li className="rule" />
          </ol>
        </div>
      </Reveal>
      <section className="on-dark" style={{ background: "var(--dark)", color: "var(--on-dark)" }}>
        <div className="wrap section grid-12 gap-y-10">
          <h2 className="display d-lg col-span-12 md:col-span-6">What we take off your hands.</h2>
          <ul className="col-span-12 md:col-span-5 md:col-start-8 columns-2 gap-8 text-[0.98rem] leading-loose">
            {["Engineering validation", "Materials & sourcing", "Manufacturing", "Pricing", "Payments", "Verification", "Packaging", "Insured shipping", "Customer care", "Returns & warranty", "Royalty statements", "Tax paperwork support"].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="wrap section grid-12 gap-y-10">
        <div className="col-span-12 md:col-span-5">
          <p className="label mb-4">The arrangement, plainly</p>
          <h2 className="display d-md">A royalty on every piece sold. Nothing to pay, ever.</h2>
        </div>
        <dl className="col-span-12 md:col-span-6 md:col-start-7">
          {[
            ["Royalty", "A percentage of the eligible net price of each piece sold from your design — higher when the buyer arrives through your own link. Rates are being finalised for launch."],
            ["When it is paid", "After a settlement period, so that cancelled or returned orders are not counted. Every order appears on a transparent statement."],
            ["Your design", "You keep authorship. You grant us the right to make and sell it; you choose whether that right is exclusive. Private designs never become public without your say."],
            ["What we check", "That the design is original to you, can be made soundly, and can be priced sensibly. A professional signs it off — you are not asked to be one."],
            ["Before your first payout", "Identity, tax details and a payout account, as the law requires."],
          ].map(([k, v]) => (
            <div key={k} className="rule py-5 grid md:grid-cols-[11rem_1fr] gap-2">
              <dt className="label pt-1">{k}</dt>
              <dd className="prose-body">{v}</dd>
            </div>
          ))}
          <div className="rule pt-8 flex flex-wrap gap-3">
            <Link href="/sign-in?next=/creator&need=creator" className="btn">
              Open your creator account
            </Link>
            <Link href="/designers" className="btn btn-ghost">
              See the gallery
            </Link>
          </div>
          <p className="label mt-5">Creator terms are in draft and subject to legal review. Nothing on this page is an offer.</p>
        </dl>
      </section>
    </>
  );
}
