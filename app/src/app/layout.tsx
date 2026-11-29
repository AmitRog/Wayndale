import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/syne";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import Chrome from "@/components/Chrome";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — ${BRAND.descriptor}`, template: `%s — ${BRAND.name}` },
  description: "Describe the piece you have always imagined. We turn it into real fine jewelry — reviewed by professionals, made in gold, documented stone by stone.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ece8e0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="atelier">
      <body>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
