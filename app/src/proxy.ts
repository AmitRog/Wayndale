import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Server-side gate for private areas. Role names mirror src/lib/session.ts. */
const RULES: [string, string[]][] = [
  ["/investor", ["investor", "admin"]],
  ["/ops", ["ops", "finance", "admin", "reviewer"]],
  ["/supplier", ["supplier", "admin"]],
  ["/creator", ["creator", "admin"]],
  ["/account", ["customer", "creator", "admin"]],
];

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const rule = RULES.find(([p]) => path === p || path.startsWith(p + "/"));
  if (!rule) return NextResponse.next();
  let roles: string[] = [];
  try {
    const raw = req.cookies.get("wd_demo_session")?.value;
    if (raw) roles = JSON.parse(decodeURIComponent(raw)).roles ?? [];
  } catch {}
  if (rule[1].some((r) => roles.includes(r))) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/sign-in";
  url.search = `?next=${encodeURIComponent(path)}&need=${rule[1][0]}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/investor/:path*", "/ops/:path*", "/supplier/:path*", "/creator/:path*", "/account/:path*"] };
