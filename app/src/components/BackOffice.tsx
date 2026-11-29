"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BRAND } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { useHydrated } from "./hooks";

/** Plain, data-first shell for private areas. Intentionally unlike the public site. */
export default function BackOffice({ area, nav, title, actions, children }: { area: string; nav: [string, string][]; title: string; actions?: ReactNode; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const user = useStore((s) => s.user);
  const signOut = useStore((s) => s.signOut);
  const hydrated = useHydrated();
  return (
    <div className="bo md:grid md:grid-cols-[220px_1fr]">
      <aside className="md:min-h-screen md:sticky md:top-0 md:self-start p-4 border-b md:border-b-0 md:border-r" style={{ borderColor: "var(--bo-line)" }}>
        <Link href="/" className="font-semibold tracking-tight text-[1.05rem]">
          {BRAND.name} <span className="muted font-normal">/ {area}</span>
        </Link>
        <nav className="bo-nav mt-4 flex md:block gap-1 overflow-x-auto" aria-label={`${area} sections`}>
          {nav.map(([l, h]) => (
            <Link key={h} href={h} aria-current={path === h ? "page" : undefined} className="whitespace-nowrap">
              {l}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block mt-8 text-[0.75rem] muted space-y-2">
          <p>
            <span className="tag" data-tone="demo">
              DEMO
            </span>{" "}
            Sample data. No supplier, payment or message here is real.
          </p>
          {hydrated && user && (
            <p>
              Signed in as {user.name}
              <br />
              <button className="underline" onClick={() => (signOut(), router.push("/sign-in"))}>
                Switch persona
              </button>
            </p>
          )}
        </div>
      </aside>
      <div className="p-4 md:p-7 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h1>{title}</h1>
          <div className="flex gap-2 flex-wrap">{actions}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export const usd = (cents: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits }).format(cents / 100);
