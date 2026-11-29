import RenderClient from "./RenderClient";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const { id } = await params;
  const sp = await searchParams;
  return <RenderClient id={id} view={sp.view ?? "hero"} metal={sp.metal} />;
}
