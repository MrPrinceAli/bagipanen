"use client";

import { useEffect, useState } from "react";

/** Garis tipis di puncak layar yang memanjang mengikuti posisi gulir. */
export function ScrollProgress() {
  const [p, setP] = useState(0);

  useEffect(() => {
    const hitung = () => {
      const bisa = document.documentElement.scrollHeight - window.innerHeight;
      setP(bisa <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / bisa)));
    };
    hitung();
    window.addEventListener("scroll", hitung, { passive: true });
    window.addEventListener("resize", hitung);
    return () => {
      window.removeEventListener("scroll", hitung);
      window.removeEventListener("resize", hitung);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-linear-to-r from-daun-terang via-daun to-daun-tua transition-transform duration-150 ease-out"
      style={{ transform: `scaleX(${p})` }}
      aria-hidden
    />
  );
}
