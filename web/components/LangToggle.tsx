"use client";

import { Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { I18N_PUBLIC, tr } from "@/lib/i18n";
import { useLang } from "@/lib/lang";
import { cn } from "./ui";

const OPTIONS: { value: Lang; label: string; name: string }[] = [
  { value: "id", label: "ID", name: "Bahasa Indonesia" },
  { value: "en", label: "EN", name: "English" },
];

/**
 * Pemilih bahasa ID / EN di header, sengaja dibuat tenang (garis tipis, tanpa isi emas) supaya tidak
 * tertukar dengan tombol Login/dompet di sebelahnya.
 */
export function LangToggle({ className, terang = false }: { className?: string; terang?: boolean }) {
  const { lang, setLang } = useLang();
  if (!I18N_PUBLIC) return null;
  return (
    <div
      role="radiogroup"
      aria-label={tr("Bahasa", "Language")}
      className={cn(
        "flex h-9 shrink-0 items-center gap-1 rounded-lg border pr-1 pl-2 transition-colors duration-500",
        terang ? "border-white/40 bg-white/10 text-white/85 backdrop-blur-md" : "border-garis bg-dasar-kartu/60 text-redup",
        className,
      )}
    >
      <Globe className="size-3.5" aria-hidden />
      {OPTIONS.map((o, i) => {
        const active = lang === o.value;
        return (
          <span key={o.value} className="flex items-center">
            {i > 0 && <span className={terang ? "text-white/45" : "text-tinta/30"} aria-hidden>/</span>}
            <button
              type="button"
              role="radio"
              aria-checked={active}
              title={o.name}
              onClick={() => !active && setLang(o.value)}
              className={cn(
                "rounded-md px-1.5 py-1 text-xs font-semibold tracking-wide transition",
                active
                  ? terang
                    ? "text-white underline decoration-daun-terang decoration-2 underline-offset-4"
                    : "text-tinta underline decoration-daun decoration-2 underline-offset-4"
                  : terang
                    ? "text-white/70 hover:text-white"
                    : "text-tinta/60 hover:text-tinta",
              )}
            >
              {o.label}
            </button>
          </span>
        );
      })}
    </div>
  );
}
