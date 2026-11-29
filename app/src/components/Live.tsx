"use client";
import dynamic from "next/dynamic";

/** Client-only live 3D preview (WebGL). */
const Live = dynamic(() => import("@/engine/PieceCanvas"), { ssr: false });
export default Live;
