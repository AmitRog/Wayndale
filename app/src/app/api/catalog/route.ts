import { NextResponse } from "next/server";
import { buildPiece } from "@/engine/pieces";
import { PIECES } from "@/lib/pieces";
import { estimate, toPublic } from "@/lib/pricing";

let cache: Record<string, ReturnType<typeof toPublic> & { dims: { width: number; height: number; depth: number } }> | null = null;

/** Indicative prices for the demo catalogue, computed server-side from the sample price book. */
export async function GET() {
  if (!cache) {
    cache = {};
    for (const p of PIECES) {
      const built = buildPiece(p.spec);
      cache[p.id] = { ...toPublic(estimate(p.spec, built.metalVolume, { creatorDesign: p.creator !== "house" })), dims: built.dims };
    }
  }
  return NextResponse.json(cache);
}
