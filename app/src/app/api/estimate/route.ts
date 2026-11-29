import { NextResponse } from "next/server";
import { buildPiece } from "@/engine/pieces";
import { estimate, toPublic } from "@/lib/pricing";
import { readSession } from "@/lib/session";
import type { DesignSpec } from "@/lib/types";
import { METALS, STONES } from "@/lib/types";

/**
 * Server-authoritative pricing. The browser never computes a price; it sends a spec and
 * receives a customer-safe estimate. Cost lines and margins are returned only to
 * operations / finance / investor-demo roles.
 */
export async function POST(req: Request) {
  let body: { spec?: DesignSpec; creatorDesign?: boolean; detail?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const spec = body.spec;
  if (!spec || !METALS[spec.metal] || !Array.isArray(spec.stones) || spec.stones.some((s) => !STONES[s.kind] || !(s.carat > 0 && s.carat <= 10) || !(s.qty >= 0 && s.qty <= 60)))
    return NextResponse.json({ error: "invalid_spec" }, { status: 400 });
  if (!(spec.bandWidth >= 0.8 && spec.bandWidth <= 14) || !(spec.bandThickness >= 0.6 && spec.bandThickness <= 5))
    return NextResponse.json({ error: "invalid_dimensions" }, { status: 400 });
  try {
    const built = buildPiece(spec);
    const result = estimate(spec, built.metalVolume, { creatorDesign: body.creatorDesign });
    const pub = { ...toPublic(result), dims: built.dims };
    const session = await readSession();
    const privileged = session && ["ops", "finance", "admin", "investor"].some((r) => session.roles.includes(r));
    if (body.detail && privileged) return NextResponse.json({ ...pub, detail: result });
    return NextResponse.json(pub);
  } catch (e) {
    return NextResponse.json({ error: "estimate_failed", message: (e as Error).message }, { status: 422 });
  }
}
