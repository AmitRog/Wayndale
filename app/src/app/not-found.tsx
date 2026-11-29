import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap pt-48 pb-48">
      <p className="label mb-5">404</p>
      <h1 className="display d-lg">This page was never made.</h1>
      <p className="lede mt-6">Unlike everything else here, we cannot make it to order.</p>
      <Link href="/" className="btn mt-10">Return home</Link>
    </div>
  );
}
