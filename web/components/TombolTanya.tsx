"use client";

import { ChevronDown, MessageCircleQuestion, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { kelompokFaq } from "@/lib/faq";
import { tr } from "@/lib/i18n";
import { cn } from "./ui";

/**
 * Tanya jawab sebagai tombol mengambang di pojok, bukan satu item menu. FAQ itu
 * halaman pendukung: orang mencarinya saat sedang ragu di tengah halaman lain,
 * bukan sebagai tujuan.
 *
 * Jendelanya ditutup lewat Escape, klik di luar, atau tombol silang. Fokus
 * keyboard dipindahkan ke dalam jendela saat dibuka dan dikembalikan ke
 * tombolnya saat ditutup, supaya tidak hilang di belakang halaman.
 */
export function TombolTanya() {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const panelId = useId();
  const tombolRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Komponennya hidup di layout dan tidak ikut terpasang ulang saat pindah
  // halaman, jadi jendelanya ditutup dengan menyesuaikan state saat render —
  // bukan lewat effect, yang memicu render berlapis.
  const [jalurTerakhir, setJalurTerakhir] = useState(pathname);
  if (jalurTerakhir !== pathname) {
    setJalurTerakhir(pathname);
    setBuka(false);
  }

  useEffect(() => {
    if (!buka) return;
    const padaTombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    const padaKlik = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !tombolRef.current?.contains(t)) setBuka(false);
    };
    document.addEventListener("keydown", padaTombol);
    document.addEventListener("mousedown", padaKlik);
    panelRef.current?.querySelector<HTMLElement>("[data-fokus-awal]")?.focus();
    return () => {
      document.removeEventListener("keydown", padaTombol);
      document.removeEventListener("mousedown", padaKlik);
    };
  }, [buka]);

  // Di halaman /faq isinya sudah terbentang, jadi tombolnya tidak perlu muncul.
  if (pathname === "/faq") return null;

  return (
    <>
      {buka && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-label={tr("Tanya jawab", "FAQ")}
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden border border-garis bg-dasar-kartu shadow-lift",
            // ponsel: lembar penuh dari bawah; layar lebar: jendela kecil di pojok
            "inset-x-[max(0.75rem,env(safe-area-inset-left))] bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] max-h-[70svh] rounded-[1.25rem]",
            "sm:inset-x-auto sm:right-[max(1.25rem,env(safe-area-inset-right))] sm:bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:w-[23rem] sm:max-h-[32rem]",
            "tanya-masuk",
          )}
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-garis px-4 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-daun-lembut text-daun" aria-hidden>
              <MessageCircleQuestion className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="judul-kecil truncate text-sm text-tinta">{tr("Ada yang mau ditanyakan?", "Anything you want to ask?")}</p>
              <p className="truncate text-xs text-redup">{tr("Jawaban singkat, apa adanya", "Short answers, plainly put")}</p>
            </div>
            <button
              type="button"
              onClick={() => setBuka(false)}
              aria-label={tr("Tutup tanya jawab", "Close FAQ")}
              className="grid size-8 shrink-0 place-items-center rounded-full text-redup transition hover:bg-dasar-lembut hover:text-tinta"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2">
            {kelompokFaq().map((g) => (
              <section key={g.title} className="py-2">
                <p className="label-atas flex items-center gap-2 py-1.5 text-redup">
                  <g.icon className="size-3.5 text-daun" aria-hidden /> {g.title}
                </p>
                {g.items.map((it) => (
                  <details key={it.q} className="group border-t border-garis py-2.5 first:border-t-0">
                    <summary className="flex cursor-pointer list-none items-start gap-3 text-sm font-medium text-tinta [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1 text-pretty">{it.q}</span>
                      <ChevronDown className="mt-0.5 size-4 shrink-0 text-daun transition group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="mt-2 pe-7 text-[0.8125rem] leading-relaxed text-pretty text-redup">{it.a}</div>
                  </details>
                ))}
              </section>
            ))}
          </div>

          <div className="shrink-0 border-t border-garis px-4 py-2.5">
            <Link href="/faq" className="text-xs font-semibold text-daun hover:text-daun-tua" data-fokus-awal>
              {tr("Buka halaman tanya jawab lengkap", "Open the full FAQ page")} →
            </Link>
          </div>
        </div>
      )}

      <button
        ref={tombolRef}
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-expanded={buka}
        aria-controls={buka ? panelId : undefined}
        aria-label={buka ? tr("Tutup tanya jawab", "Close FAQ") : tr("Buka tanya jawab", "Open FAQ")}
        className={cn(
          "fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-50",
          // `fixed` sudah jadi acuan posisi untuk riak ::before; jangan tambahkan
          // `relative` di sini, karena ia menimpa `fixed` dan tombolnya jatuh ke
          // dasar halaman.
          "group inline-flex h-12 items-center gap-2 rounded-full bg-daun pr-4 pl-3.5 font-semibold text-white shadow-lift",
          "transition hover:-translate-y-0.5 hover:bg-[#176c2d] hover:shadow-[0_16px_32px_-14px_rgb(11_29_21/0.6)]",
          "focus-visible:ring-2 focus-visible:ring-daun focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0 active:scale-[0.97]",
          // Saat panelnya tertutup, tombol berdenyut sekali tiap 13 detik:
          // satu riak tipis dan ikonnya menoleh sebentar. Cukup untuk
          // tertangkap sudut mata, terlalu jarang untuk mengganggu.
          !buka && "tanya-tombol",
        )}
      >
        {buka ? (
          <X className="size-5 shrink-0" aria-hidden />
        ) : (
          <MessageCircleQuestion className="tanya-ikon size-5 shrink-0 transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
        )}
        <span className="text-sm">{tr("Tanya", "Ask")}</span>
      </button>
    </>
  );
}
