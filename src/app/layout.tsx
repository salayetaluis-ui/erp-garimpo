import type { Metadata } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "@fontsource/barlow-semi-condensed/700.css";
import "@fontsource/caveat/400.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { getLang } from "@/lib/ctx";

export const metadata: Metadata = {
  title: "ERP Garimpo · Salayeta Tech",
  description: "Sistema de gestão para operação de garimpo",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "pt" ? "pt-BR" : "en"}>
      <body>{children}</body>
    </html>
  );
}
