import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partner briefing (private)",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default function InvestorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
