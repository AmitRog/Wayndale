"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { DesignSpec } from "@/lib/types";
import type { PublicEstimate } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export type Estimate = PublicEstimate & { dims: { width: number; height: number; depth: number } };

const noop = () => () => {};
/** true only after client hydration — avoids SSR/localStorage mismatches */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function useEstimate(spec: DesignSpec | null, creatorDesign = false) {
  const [data, setData] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(false);
  const key = spec ? JSON.stringify(spec) + creatorDesign : "";
  useEffect(() => {
    if (!spec) return;
    setLoading(true);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/estimate", { method: "POST", body: JSON.stringify({ spec, creatorDesign }), signal: ctl.signal, headers: { "content-type": "application/json" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setData(d);
          setLoading(false);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { data, loading };
}

let catalogCache: Record<string, Estimate> | null = null;
export function useCatalog() {
  const [data, setData] = useState<Record<string, Estimate> | null>(catalogCache);
  useEffect(() => {
    if (catalogCache) return;
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((d) => {
        catalogCache = d;
        setData(d);
      })
      .catch(() => {});
  }, []);
  return data;
}

/**
 * Account gate for meaningful actions. Returns a function that either runs the action
 * (verified user) or remembers the intent and sends the visitor to registration.
 */
export function useGate() {
  const user = useStore((s) => s.user);
  const setIntent = useStore((s) => s.setIntent);
  const router = useRouter();
  const path = usePathname();
  return (action: () => void, intent?: string) => {
    if (user && user.emailVerified && user.phoneVerified) return action();
    setIntent(intent ?? null);
    const next = typeof window !== "undefined" ? path + window.location.search : path;
    router.push(`/sign-in?next=${encodeURIComponent(next)}`);
  };
}

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    el.querySelectorAll(".reveal").forEach((n) => io.observe(n));
    if (el.classList.contains("reveal")) io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
