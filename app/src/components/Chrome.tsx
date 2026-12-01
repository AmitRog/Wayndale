"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { useHydrated } from "./hooks";

const NAV = [
  ["Create", "/create"],
  ["Shop", "/shop"],
  ["Designers", "/designers"],
  ["How it works", "/how-it-works"],
  ["Standards", "/standards"],
] as const;

const PRIVATE = ["/ops", "/supplier", "/investor", "/render"];

export function ThemeSync() {
  const theme = useStore((s) => s.theme);
  const hydrated = useHydrated();
  useEffect(() => {
    if (hydrated) document.documentElement.dataset.theme = theme;
  }, [theme, hydrated]);
  return null;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`display ${className}`} style={{ fontSize: "1.65rem", lineHeight: 1, letterSpacing: "-0.03em" }} aria-label={`${BRAND.name} — home`}>
      {BRAND.name.toLowerCase()}
    </Link>
  );
}

export default function Chrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hydrated = useHydrated();
  const user = useStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  if (PRIVATE.some((p) => path.startsWith(p)))
    return (
      <>
        <ThemeSync />
        {children}
      </>
    );
  const u = hydrated ? user : null;
  return (
    <>
      <ThemeSync />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 btn btn-sm">
        Skip to content
      </a>
      <header
        className="fixed top-0 inset-x-0 z-50 transition-[background,border-color] duration-300"
        style={{ background: scrolled || open ? "color-mix(in srgb, var(--paper) 94%, transparent)" : "transparent", borderBottom: `1px solid ${scrolled ? "var(--line)" : "transparent"}`, backdropFilter: scrolled ? "blur(10px)" : undefined }}
      >
        <div className="wrap flex items-center justify-between h-[4.25rem]">
          <Wordmark />
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-9">
            {NAV.map(([l, h]) => (
              <Link key={h} href={h} className="label label-ink link-quiet hit" aria-current={path.startsWith(h) ? "page" : undefined} style={path.startsWith(h) ? { color: "var(--accent)" } : undefined}>
                {l}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/concierge" className="label label-ink link-quiet hidden md:inline">
              Concierge
            </Link>
            {u ? (
              <Link href="/account" className="label label-ink link-quiet hidden sm:inline">
                {u.name.split(" ")[0]}
              </Link>
            ) : (
              <Link href="/sign-in" className="label label-ink link-quiet hidden sm:inline">
                Sign in
              </Link>
            )}
            <button className="lg:hidden label label-ink hit" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen(!open)}>
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div id="mnav" className="menu-in fixed inset-0 z-40 lg:hidden flex flex-col justify-between pt-24 pb-8 wrap" style={{ background: "var(--paper)" }}>
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {[...NAV, ["Become a designer", "/become-a-designer"], ["Concierge", "/concierge"], ["About", "/about"]].map(([l, h]) => (
              <Link key={h} href={h} className="display" style={{ fontSize: "clamp(2.2rem, 10vw, 3.4rem)", lineHeight: 1.08 }}>
                {l}
              </Link>
            ))}
          </nav>
          <div className="flex justify-between label label-ink">
            <Link href={u ? "/account" : "/sign-in"}>{u ? `Account — ${u.name}` : "Sign in / Register"}</Link>
            <span>Demo</span>
          </div>
        </div>
      )}
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

function Footer() {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const currency = useStore((s) => s.currency);
  const setCurrency = useStore((s) => s.setCurrency);
  const reset = useStore((s) => s.reset);
  const hydrated = useHydrated();
  const [confirmReset, setConfirmReset] = useState(false);
  const cols: [string, [string, string][]][] = [
    ["House", [["Create", "/create"], ["Shop", "/shop"], ["Designers", "/designers"], ["Become a designer", "/become-a-designer"]]],
    ["Assurance", [["How it works", "/how-it-works"], ["Our standards", "/standards"], ["Sample passport", "/passport/WD-SAMPLE-0001"], ["Concierge", "/concierge"]]],
    ["Company", [["About", "/about"], ["Art directions", "/directions"], ["Account", "/account"], ["Partner access", "/sign-in?next=/investor"]]],
  ];
  return (
    <footer className="on-dark" style={{ background: "var(--dark)", color: "var(--on-dark)" }}>
      <div className="wrap pt-[clamp(4rem,8vw,8rem)] pb-8">
        <p className="display d-lg max-w-[14em]">
          Tell us about the piece you want made
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/create" className="btn">
            Begin a design
          </Link>
          <Link href="/concierge" className="btn btn-ghost">
            Speak to the concierge
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6 mt-[clamp(4rem,8vw,7rem)]">
          {cols.map(([h, links]) => (
            <div key={h}>
              <p className="label mb-4" style={{ color: "color-mix(in srgb, var(--on-dark) 55%, transparent)" }}>
                {h}
              </p>
              <ul className="space-y-2">
                {links.map(([l, href]) => (
                  <li key={href}>
                    <Link href={href} className="link text-[0.95rem]">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="label mb-4" style={{ color: "color-mix(in srgb, var(--on-dark) 55%, transparent)" }}>
              Prototype controls
            </p>
            <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Art direction">
              {(["atelier", "specimen", "caliber"] as const).map((t) => (
                <button key={t} className="chip" style={{ color: "inherit", borderColor: "color-mix(in srgb, var(--on-dark) 35%, transparent)" }} data-on={hydrated && theme === t} onClick={() => setTheme(t)}>
                  {t === "atelier" ? "bench" : t}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Display currency">
              {(["USD", "ILS", "EUR"] as const).map((c) => (
                <button key={c} className="chip" style={{ color: "inherit", borderColor: "color-mix(in srgb, var(--on-dark) 35%, transparent)" }} data-on={hydrated && currency === c} onClick={() => setCurrency(c)}>
                  {c}
                </button>
              ))}
            </div>
            {confirmReset ? (
              <span className="flex flex-wrap gap-2 items-center text-[0.85rem]">
                <button className="chip" style={{ color: "inherit", borderColor: "currentColor" }} onClick={() => (reset(), (window.location.href = "/"))}>
                  Erase all demo data
                </button>
                <button className="link" autoFocus onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </span>
            ) : (
              <button className="link text-[0.85rem]" onClick={() => setConfirmReset(true)}>
                Reset demo data
              </button>
            )}
          </div>
        </div>
        <div className="mt-16 pt-6 flex flex-col md:flex-row justify-between gap-3 label" style={{ borderTop: "1px solid color-mix(in srgb, var(--on-dark) 22%, transparent)", color: "color-mix(in srgb, var(--on-dark) 60%, transparent)" }}>
          <span>
            {BRAND.name} — working name. {BRAND.demoNotice}
          </span>
          <span>Imagery: parametric concept renders</span>
        </div>
      </div>
    </footer>
  );
}
