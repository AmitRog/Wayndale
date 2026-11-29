import QRCode from "qrcode";
import Passport from "./Passport";

export const metadata = { title: "Jewelry passport", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const qr = await QRCode.toString(`https://wayndale.example/passport/${serial}`, { type: "svg", margin: 0, color: { dark: "#181715", light: "#0000" } });
  return <Passport serial={serial} qr={qr} />;
}
