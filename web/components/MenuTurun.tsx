"use client";

import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "./ui";

export type ItemTurun = { href: string; label: string; sub: string; icon: LucideIcon };

/**
 * Menu bertingkat satu level. Dipakai untuk kelompok yang isinya menjawab satu
 * pertanyaan yang sama, supaya bilah menu tidak memanjang.
 *
 * Terbuka lewat klik maupun fokus keyboard, tertutup lewat Escape, klik di luar,
 * atau saat fokus meninggalkan kelompoknya. Sengaja tidak terbuka saat kursor
 * sekadar lewat: menu yang muncul sendiri sulit ditutup di layar sentuh.
 */
export function MenuTurun({
  judul,
  item,
  aktif,
  terang,
}: {
  judul: string;
  item: ItemTurun[];
  aktif: boolean;
  terang: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const panelId = useId();
  const wadahRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const padaTombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    const padaKlik = (e: MouseEvent) => {
      if (!wadahRef.current?.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener("keydown", padaTombol);
    document.addEventListener("mousedown", padaKlik);
    return () => {
      document.removeEventListener("keydown", padaTombol);
      document.removeEventListener("mousedown", padaKlik);
    };
  }, [buka]);

  return (
    <div
      ref={wadahRef}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setBuka(false);
      }}
    >
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-expanded={buka}
        aria-haspopup="true"
        aria-controls={buka ? panelId : undefined}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full py-1.5 pr-2.5 pl-3.5 text-sm font-medium transition",
          terang
            ? aktif || buka
              ? "bg-white/20 text-white"
              : "text-white/75 hover:bg-white/10 hover:text-white"
            : aktif || buka
              ? "bg-dasar-kartu/85 text-tinta shadow-sm"
              : "text-tinta/70 hover:bg-dasar-kartu/60 hover:text-tinta",
        )}
      >
        {judul}
        <ChevronDown className={cn("size-3.5 transition-transform duration-200", buka && "rotate-180")} aria-hidden />
      </button>

      {buka && (
        <div
          id={panelId}
          className="tanya-masuk absolute top-[calc(100%+0.5rem)] left-0 z-50 w-[19rem] overflow-hidden rounded-[1rem] border border-garis bg-dasar-kartu p-1.5 shadow-lift"
        >
          {item.map((x) => (
            <Link
              key={x.href}
              href={x.href}
              onClick={() => setBuka(false)}
              className="flex gap-3 rounded-[0.75rem] px-3 py-2.5 transition hover:bg-dasar-lembut"
            >
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-daun-lembut text-daun" aria-hidden>
                <x.icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-tinta">{x.label}</span>
                <span className="block text-xs leading-snug text-pretty text-redup">{x.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
