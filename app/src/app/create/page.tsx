import { Suspense } from "react";
import Studio from "./Studio";
export const metadata = { title: "Create — the design studio" };
export default function Page() {
  return (
    <Suspense>
      <Studio />
    </Suspense>
  );
}
