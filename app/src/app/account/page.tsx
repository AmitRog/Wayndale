"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Price } from "@/components/bits";
import { useHydrated } from "@/components/hooks";
import { customerSummary, human } from "@/lib/machines";
import { useStore } from "@/lib/store";
import { METALS } from "@/lib/types";

export default function Account() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { user, orders, designs, signOut, addRole, restoreVersion } = useStore();
  if (!hydrated || !user) return <div className="min-h-screen" />;
  return (
    <div className="wrap pt-[clamp(7rem,12vw,10rem)] pb-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label mb-4">Your account</p>
          <h1 className="display d-lg">{user.name}</h1>
          <p className="label mt-3">
            {user.email} · email {user.emailVerified ? "verified" : "unverified"} · phone {user.phoneVerified ? "verified" : "unverified"} · demo session
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          {user.roles.includes("creator") ? (
            <Link href="/creator" className="btn btn-ghost">Creator dashboard</Link>
          ) : (
            <button className="btn btn-ghost" onClick={() => (addRole("creator"), (window.location.href = "/creator"))}>
              Activate creator mode
            </button>
          )}
          <button className="btn btn-ghost" onClick={() => (signOut(), router.push("/"))}>
            Sign out
          </button>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="label label-ink mb-3">Orders & quotes</h2>
        <ul className="rule">
          {orders.map((o) => {
            const s = customerSummary(o.states);
            return (
              <li key={o.id} className="border-b border-line">
                <Link href={`/account/orders/${o.id}`} className="grid md:grid-cols-[1.2fr_1.6fr_auto] gap-x-8 gap-y-2 py-6 items-baseline">
                  <div>
                    <p className="display d-sm">{o.designName}</p>
                    <p className="label mt-1">
                      {o.id} · {METALS[o.spec.metal].short}
                      {o.sample ? " · sample order" : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.95rem]">{s.happened}</p>
                    {s.needsYou && <p className="status mt-1" data-tone="stop">{s.needsYou}</p>}
                  </div>
                  <p className="label label-ink md:text-right">
                    {o.confirmedPrice ? <Price cents={o.confirmedPrice} /> : <>est. <Price cents={o.estimate.price} /></>}
                    <br />
                    Quote {human(o.states.quote).toLowerCase()}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="label label-ink mb-3">Saved designs — private to you</h2>
        {designs.length === 0 ? (
          <div className="rule border-b border-line py-12">
            <p className="display d-md">Nothing saved yet.</p>
            <p className="prose-body mt-3">Designs you save in the studio appear here with every version you have made.</p>
            <Link href="/create" className="btn mt-6">Open the studio</Link>
          </div>
        ) : (
          <ul className="rule">
            {designs.map((d) => (
              <li key={d.id} className="border-b border-line py-6 grid md:grid-cols-[1.2fr_1.6fr_auto] gap-x-8 gap-y-3">
                <div>
                  <p className="display d-sm">{d.name}</p>
                  <p className="label mt-1">{d.id} · {d.visibility} · {d.validation.replace(/_/g, " ")}</p>
                </div>
                <ol className="text-[0.88rem] space-y-1">
                  {d.versions.map((v) => (
                    <li key={v.v} className="flex gap-3 items-baseline">
                      <span className="label" style={{ color: v.v === d.current ? "var(--accent)" : undefined }}>v{v.v}</span>
                      <span className="flex-1">{v.note}</span>
                      {v.v !== d.current && (
                        <button className="label link" onClick={() => restoreVersion(d.id, v.v)}>restore</button>
                      )}
                    </li>
                  ))}
                </ol>
                <Link href={`/create?design=${d.id}`} className="btn btn-ghost btn-sm self-start">Open in studio</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
