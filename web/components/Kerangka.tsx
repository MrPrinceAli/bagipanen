"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ScrollProgress } from "./ScrollProgress";
import { TombolTanya } from "./TombolTanya";
import { TransisiHalaman } from "./TransisiHalaman";

/** Halaman yang berdiri sendiri: tanpa header, footer, dan tombol tanya. */
const POLOS = ["/masuk"];

export function Kerangka({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (POLOS.includes(pathname)) return <main className="flex-1">{children}</main>;

  return (
    <>
      <ScrollProgress />
      <Header />
      <main className="flex-1">
        <TransisiHalaman>{children}</TransisiHalaman>
      </main>
      <Footer />
      <TombolTanya />
    </>
  );
}
