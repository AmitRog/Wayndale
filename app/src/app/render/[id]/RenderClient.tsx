"use client";
import dynamic from "next/dynamic";
import { pieceById } from "@/lib/pieces";
import type { MetalId } from "@/lib/types";
import type { ViewName } from "@/engine/PieceCanvas";

const PieceCanvas = dynamic(() => import("@/engine/PieceCanvas"), { ssr: false });

/** Internal still-render stage used by scripts/render-stills.mjs. */
export default function RenderClient({ id, view, metal }: { id: string; view: string; metal?: string }) {
  const piece = pieceById(id);
  if (!piece) return <p>unknown piece</p>;
  const spec = metal ? { ...piece.spec, metal: metal as MetalId } : piece.spec;
  return (
    <div id="stage" style={{ width: 1200, height: 1200, background: "transparent" }}>
      <style>{`html,body{background:transparent!important}`}</style>
      <PieceCanvas spec={spec} view={view as ViewName} onReady={() => ((window as unknown as { __ready: boolean }).__ready = true)} />
    </div>
  );
}
