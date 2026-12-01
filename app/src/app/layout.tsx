import type { Metadata, Viewport } from "next";
import "@fontsource-variable/besley";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/syne";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import Chrome from "@/components/Chrome";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — ${BRAND.descriptor}`, template: `%s — ${BRAND.name}` },
  description: "Describe a piece of jewelry and we make it to order in solid gold and stones, reviewed by a jeweller and documented stone by stone.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f7f7f5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="atelier">
      <body>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
