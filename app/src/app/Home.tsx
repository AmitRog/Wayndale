"use client";
import Link from "next/link";
import { ArrowLink, Plate, Price, Reveal } from "@/components/bits";
import Live from "@/components/Live";
import { useCatalog } from "@/components/hooks";
import { CREATORS } from "@/lib/creators";
import { PIECES, pieceById } from "@/lib/pieces";

const ten = pieceById("R02")!;

export default function Home() {
  const cat = useCatalog();
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden pt-[54svh] md:pt-0">
        <div className="absolute right-[-10vw] top-[3.5rem] w-[120vw] h-[54svh] md:right-[-6vw] md:top-[2vh] md:w-[68vw] md:h-[96svh] lg:w-[60vw]" aria-label="The Ten — live concept preview. Drag to turn.">
          <Live spec={ten.spec} controls view="hero" />
        </div>
        <div className="wrap relative pointer-events-none pb-[clamp(2rem,5vw,4.5rem)]">
          <p className="label mb-[clamp(1rem,2vw,2rem)]">A new kind of jewelry house</p>
          <h1 className="display d-xl rise rise-play max-w-[9em]">
            <span>Your imagination,</span>
            <span>
              <em>made precious.</em>
            </span>
          </h1>
          <div className="mt-[clamp(1.5rem,3vw,3rem)] grid-12 items-end gap-y-8">
            <p className="lede col-span-12 md:col-span-5">
              Describe the piece you have always pictured. We draw it with you, have it reviewed by working jewellers, and make it in gold and stone — one at a time.
            </p>
            <div className="col-span-12 md:col-span-4 md:col-start-7 flex flex-wrap gap-3 pointer-events-auto">
              <Link href="/create" className="btn">
                Begin a design
              </Link>
              <Link href="/shop" className="btn btn-ghost">
                Enter the shop
              </Link>
            </div>
            <p className="label col-span-12 md:col-span-2 md:col-start-11 md:text-right">
              Pl. 01 — The Ten
              <br />
              Drawn from one sentence
              <br />
              Concept · drag to turn
            </p>
          </div>
        </div>
      </section>

      {/* ── Ticker ── */}
      <div className="rule border-b border-line overflow-hidden py-4" aria-hidden>
        <div className="marquee label label-ink">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex">
              {["Imagined by you", "Drawn together", "Reviewed by a jeweller", "Cast in solid gold", "Set by hand", "Documented stone by stone", "Delivered insured"].map((t) => (
                <span key={t} className="px-8 flex items-center gap-16">
                  {t} <span style={{ color: "var(--accent)" }}>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── Three doors ── */}
      <Reveal as="section" className="wrap section">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 md:col-span-7 reveal">
            <Link href="/create" className="block group">
              <Plate id="R02" view="macro" hover="side" alt="The Ten, close view of the centre stone and branch detail" ground="stone" className="aspect-[5/4]" caption={<><span>I.</span><span>Concept render</span></>} />
              <div className="mt-5 flex justify-between items-baseline gap-6">
                <h2 className="display d-md">Create</h2>
                <span className="arrow-link">Open the studio</span>
              </div>
              <p className="prose-body mt-3">Tell us about the person, the day, the shape in your head. See it take form, change the gold, move a stone, watch the price follow.</p>
            </Link>
          </div>
          <div className="col-span-12 md:col-span-4 md:col-start-9 md:pt-[14vw] reveal">
            <Link href="/shop" className="block group">
              <Plate id="E01" view="hero" hover="macro" alt="The Pair, diamond studs" ground="dark" className="aspect-[3/4]" caption={<><span>II.</span><span>Concept render</span></>} />
              <div className="mt-5 flex justify-between items-baseline gap-6">
                <h2 className="display d-md">Shop</h2>
                <span className="arrow-link">See the collection</span>
              </div>
              <p className="prose-body mt-3">Pieces already drawn and specified — made to order, in the metal and stones you choose.</p>
            </Link>
          </div>
          <div className="col-span-12 md:col-span-5 md:col-start-2 md:-mt-[6vw] reveal">
            <Link href="/designers" className="block group">
              <Plate id="A01" view="hero" hover="side" alt="Béton block earrings by Ilan Varga" ground="moss" className="aspect-[4/3]" caption={<><span>III.</span><span>Concept render</span></>} />
              <div className="mt-5 flex justify-between items-baseline gap-6">
                <h2 className="display d-md">Discover</h2>
                <span className="arrow-link">Meet the designers</span>
              </div>
              <p className="prose-body mt-3">An architect, a colourist, a ceramicist. None of them jewellers. All of them with something to say in gold.</p>
            </Link>
          </div>
        </div>
      </Reveal>

      {/* ── The sentence ── */}
      <section className="on-dark" style={{ background: "var(--dark)", color: "var(--on-dark)" }}>
        <Reveal className="wrap section grid-12 gap-y-12">
          <p className="label col-span-12 md:col-span-2 reveal" style={{ color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>
            It began as
            <br />
            one sentence
          </p>
          <blockquote className="col-span-12 md:col-span-9 serif-quote reveal" style={{ fontSize: "clamp(1.7rem, 4.1vw, 4.2rem)", lineHeight: 1.05 }}>
            “A ring for our tenth anniversary. Two delicate branches meeting, a centre diamond, ten small diamonds — <em>and a sapphire hidden where only she will find it.</em>”
          </blockquote>
          <div className="col-span-12 grid-12 gap-y-10 mt-6">
            {[
              ["01", "Concept", "Three directions drawn from the brief. One chosen.", "R02", "hero"],
              ["02", "Blueprint", "Every stone counted, every millimetre written down — as estimates, until a jeweller signs.", "R02", "front"],
              ["03", "Review", "A specialist checks the structure, the settings, the wearability.", "R02", "side"],
              ["04", "Passport", "The finished ring leaves with its own record: metal, stones, hands it passed through.", "R02", "top"],
            ].map(([n, t, d, id, v]) => (
              <div key={n} className="col-span-6 md:col-span-3 reveal">
                <div className="aspect-square relative" style={{ border: "1px solid color-mix(in srgb, var(--on-dark) 22%, transparent)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/renders/${id}-${v}.webp`} alt="" loading="lazy" className="absolute inset-[10%] w-[80%] h-[80%] object-contain" />
                  <span className="label absolute top-3 left-3" style={{ color: "inherit" }}>
                    {n}
                  </span>
                </div>
                <h3 className="display d-sm mt-4">{t}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed" style={{ color: "color-mix(in srgb, var(--on-dark) 72%, transparent)" }}>
                  {d}
                </p>
              </div>
            ))}
          </div>
          <div className="col-span-12 flex flex-wrap gap-3 reveal">
            <Link href="/create?brief=ten" className="btn">
              Follow this ring through the studio
            </Link>
            <Link href="/how-it-works" className="btn btn-ghost">
              How it works
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ── Selected pieces ── */}
      <Reveal as="section" className="wrap section">
        <div className="flex items-end justify-between gap-6 mb-[clamp(2rem,4vw,4rem)]">
          <h2 className="display d-lg reveal">
            Drawn, specified,
            <br />
            <em>ready to be made.</em>
          </h2>
          <div className="hidden md:block">
            <ArrowLink href="/shop">All pieces</ArrowLink>
          </div>
        </div>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] gap-y-12">
          {(["R01", "T01", "N01", "S01"] as const).map((id, i) => {
            const p = pieceById(id)!;
            return (
              <li key={id} className="reveal" style={{ transitionDelay: `${i * 60}ms`, marginTop: i % 2 ? "clamp(0rem, 4vw, 4rem)" : 0 }}>
                <Link href={`/shop/${p.slug}`} className="block">
                  <Plate id={id} hover="macro" alt={`${p.name} — ${p.line}`} ground={(["stone", "clay", "default", "slate"] as const)[i]} className="aspect-[4/5]" />
                  <div className="mt-4 flex justify-between gap-4">
                    <div>
                      <h3 className="display d-sm">{p.name}</h3>
                      <p className="label mt-1">{p.line}</p>
                    </div>
                    <p className="label label-ink text-right whitespace-nowrap">{cat ? <>from <Price cents={cat[id].range.low} /></> : "—"}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="label mt-10">Indicative prices from a sample price book · {PIECES.length} concept pieces · none yet manufactured</p>
      </Reveal>

      {/* ── Designers ── */}
      <Reveal as="section" className="rule">
        <div className="wrap section grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-4 reveal">
            <p className="label mb-5">The designers</p>
            <h2 className="display d-md">You do not need to be a jeweller to have something worth making.</h2>
            <p className="prose-body mt-6">Anyone with an eye can publish here. We handle the engineering, the gold, the stones, the making and the delivery — and pay a royalty on every piece sold.</p>
            <div className="mt-8 flex flex-col gap-4">
              <ArrowLink href="/designers">Visit the gallery</ArrowLink>
              <ArrowLink href="/become-a-designer">Become a designer</ArrowLink>
            </div>
          </div>
          <ul className="col-span-12 md:col-span-7 md:col-start-6">
            {CREATORS.map((c) => {
              const first = PIECES.find((p) => p.creator === c.slug)!;
              return (
                <li key={c.slug} className="reveal rule">
                  <Link href={`/designers/${c.slug}`} className="grid grid-cols-[1fr_auto] md:grid-cols-[1.1fr_1fr_8rem] items-center gap-6 py-6 group">
                    <span className="display d-md">{c.name}</span>
                    <span className="hidden md:block prose-body text-[0.92rem]">“{c.statement}”</span>
                    <Plate id={first.id} alt={first.name} ground="paper" className="w-24 md:w-32 aspect-square" pad="0%" />
                  </Link>
                </li>
              );
            })}
            <li className="rule" />
          </ul>
        </div>
      </Reveal>

      {/* ── Standards ── */}
      <Reveal as="section" className="rule" >
        <div className="wrap section grid-12 gap-y-10">
          <h2 className="display d-lg col-span-12 md:col-span-8 reveal">
            Nothing here is called <em>certified</em> unless someone qualified has signed it.
          </h2>
          <ol className="col-span-12 md:col-span-7 md:col-start-6 mt-4">
            {[
              ["The people", "Gemologists, setters and CAD specialists are verified before they approve anything."],
              ["The workshop", "Manufacturers are assessed on identity, capability, insurance and a physical sample."],
              ["The design", "A professional confirms the structure will hold before metal is poured."],
              ["The materials", "Stones and metal are documented — by supplier declaration, our inspection, or an independent laboratory, and we say which."],
              ["The finished piece", "Measured, weighed, photographed and recorded in its own passport."],
            ].map(([t, d], i) => (
              <li key={t} className="reveal rule py-6 grid grid-cols-[3rem_1fr] md:grid-cols-[4rem_14rem_1fr] gap-x-4 items-baseline">
                <span className="label">0{i + 1}</span>
                <span className="display d-sm">{t}</span>
                <span className="prose-body col-start-2 md:col-start-3 mt-2 md:mt-0">{d}</span>
              </li>
            ))}
            <li className="rule pt-8">
              <ArrowLink href="/standards">Read our standards</ArrowLink>
            </li>
          </ol>
        </div>
      </Reveal>
    </>
  );
}
