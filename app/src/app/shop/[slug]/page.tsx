import { notFound } from "next/navigation";
import { PIECES, pieceBySlug } from "@/lib/pieces";
import Product from "./Product";

export function generateStaticParams() {
  return PIECES.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = pieceBySlug((await params).slug);
  return { title: p ? `${p.name} — ${p.line}` : "Not found", description: p?.story };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!pieceBySlug(slug)) notFound();
  return <Product slug={slug} />;
}
