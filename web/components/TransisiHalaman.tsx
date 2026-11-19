"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Peralihan antarhalaman. Kunci `key` ikut alamat halaman, jadi React melepas
 * isi lama dan memasang isi baru setiap kali rute berganti, dan animasi masuk
 * di `.transisi-halaman` berjalan ulang. Header dan footer berada di luar
 * pembungkus ini supaya tetap diam sebagai titik acuan.
 */
export function TransisiHalaman({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="transisi-halaman">
      {children}
    </div>
  );
}
