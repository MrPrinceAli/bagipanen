import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, Fraunces, Space_Grotesk } from "next/font/google";
import { AsapProvider } from "@/components/Asap";
import { Kerangka } from "@/components/Kerangka";
import { InitialLoader, NavigationLoader } from "@/components/PageLoader";
import "./globals.css";
import { Providers } from "./providers";

// Tiga peran, tiga font: Space Grotesk untuk judul besar, DM Sans untuk isi,
// Fraunces italic khusus klausa penekanan (maksimal satu per halaman).
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"] });
// Hanya untuk satu klausa: kalimat kuning di judul hero. Sengaja bukan salah
// satu dari tiga font lain, supaya klausa itu benar-benar terbaca terpisah.
const bricolage = Bricolage_Grotesque({ variable: "--font-aksen", subsets: ["latin"], weight: ["700"] });

export const metadata: Metadata = {
  title: "BagiPanen · Modal tanam tanpa ijon",
  description:
    "Danai satu musim tanam petani Indonesia. Dana dikunci di smart contract, cair per tahap setelah lahan dicek agen AI dan koperasi, lalu hasil panen dibagi terbuka di BNB Chain.",
};

export const viewport: Viewport = {
  themeColor: "#f4f5f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${grotesk.variable} ${dmSans.variable} ${fraunces.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* Tanpa JavaScript, layar pembuka tidak pernah selesai → sembunyikan. */}
        <noscript>
          <style>{"#page-loader{display:none}"}</style>
        </noscript>
        <InitialLoader />
        <NavigationLoader />
        <Providers>
          <AsapProvider>
            <Kerangka>{children}</Kerangka>
          </AsapProvider>
        </Providers>
      </body>
    </html>
  );
}
