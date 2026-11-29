import { cookies } from "next/headers";

/**
 * DEMO session. A plain cookie stands in for real authentication (Supabase Auth in
 * production — see ARCHITECTURE.md). No email or SMS is ever sent in demo mode.
 */
export const SESSION_COOKIE = "wd_demo_session";
export type Role = "customer" | "creator" | "supplier" | "reviewer" | "ops" | "finance" | "admin" | "investor";
export interface DemoSession {
  name: string;
  email: string;
  roles: string[];
  verified: boolean;
}

export function parseSession(raw: string | undefined): DemoSession | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(decodeURIComponent(raw));
    if (typeof s?.email === "string" && Array.isArray(s.roles)) return s as DemoSession;
  } catch {}
  return null;
}

export async function readSession(): Promise<DemoSession | null> {
  const jar = await cookies();
  return parseSession(jar.get(SESSION_COOKIE)?.value);
}
