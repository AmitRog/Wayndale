"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { money, type Cents } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { useHydrated, useReveal } from "./hooks";

export type Ground = "paper" | "stone" | "dark" | "clay" | "moss" | "slate" | "default";

/** Transparent concept render from the parametric engine, placed on a coloured ground. */
export function Plate({
  id,
  view = "hero",
  alt,
  hover,
  ground = "default",
  className = "",
  caption,
  children,
  priority,
  pad = "8%",
}: {
  id: string;
  view?: string;
  alt: string;
  hover?: string;
  ground?: Ground;
  className?: string;
  caption?: ReactNode;
  children?: ReactNode;
  priority?: boolean;
  pad?: string;
}) {
  return (
    <div className={`plate ${className}`} data-ground={ground}>
      <div style={{ position: "absolute", inset: view === "macro" ? 0 : pad }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`still ${hover ? "has-alt" : ""}`} style={view === "macro" ? { objectFit: "cover", objectPosition: "50% 70%" } : undefined} src={`/renders/${id}-${view}.webp`} alt={alt} loading={priority ? "eager" : "lazy"} />
      </div>
      {hover && (
        <div style={{ position: "absolute", inset: hover === "macro" ? 0 : pad }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="still alt" style={hover === "macro" ? { objectFit: "cover", objectPosition: "50% 70%" } : undefined} src={`/renders/${id}-${hover}.webp`} alt="" aria-hidden loading="lazy" />
        </div>
      )}
      {caption && <div className="plate-cap label">{caption}</div>}
      {children}
    </div>
  );
}

export function Price({ cents, className }: { cents: Cents; className?: string }) {
  const cur = useStore((s) => s.currency);
  const hydrated = useHydrated();
  return <span className={className}>{money(cents, hydrated ? cur : "USD")}</span>;
}

export function Reveal({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "ul" }) {
  const ref = useReveal<HTMLDivElement>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const T = Tag as any;
  return (
    <T ref={ref} className={className}>
      {children}
    </T>
  );
}

export const ConceptNote = ({ className = "" }: { className?: string }) => (
  <span className={`label ${className}`}>Concept render · not yet manufactured</span>
);

export function PageHead({ kicker, title, lede, children }: { kicker: string; title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="wrap pt-[clamp(7rem,13vw,12rem)] pb-[clamp(2.5rem,5vw,5rem)]">
      <p className="label mb-6">{kicker}</p>
      <h1 className="display d-lg max-w-[14em] rise">
        <span>{title}</span>
      </h1>
      {lede && <p className="lede mt-8">{lede}</p>}
      {children}
    </header>
  );
}

export const ArrowLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="arrow-link">
    {children}
  </Link>
);
