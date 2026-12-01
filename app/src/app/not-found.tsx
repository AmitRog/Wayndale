import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap pt-48 pb-48">
      <h1 className="display d-lg">Page not found</h1>
      <p className="lede mt-6">The address may be mistyped, or the page has moved.</p>
      <Link href="/" className="btn mt-10">Return home</Link>
    </div>
  );
}
