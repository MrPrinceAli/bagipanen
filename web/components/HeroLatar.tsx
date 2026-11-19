"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { CampaignCover, fundedPercent } from "@/components/CampaignCard";
import { useIpfsJson } from "@/lib/campaigns";
import { tr, trTerm } from "@/lib/i18n";
import { STATUS_LABEL, type CampaignMetadata, type CampaignSummary } from "@/lib/types";
import { useReducedMotion } from "@/components/scroll";
import { cn, Container } from "@/components/ui";

const JEDA_MS = 6000;

/** Satu foto latar. Komponennya terpisah supaya tiap kampanye memanggil hook IPFS-nya sendiri. */
function Lembar({ c, aktif }: { c: CampaignSummary; aktif: boolean }) {
  const { data: meta } = useIpfsJson<CampaignMetadata>(c.metadataCID);
  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-[1600ms] ease-[cubic-bezier(0.4,0,0.2,1)]",
        aktif ? "opacity-100" : "opacity-0",
      )}
      aria-hidden
    >
      {/* Gerakan sangat pelan supaya foto terasa hidup tanpa menarik perhatian dari teks. */}
      <div className={cn("h-full w-full", aktif && "latar-hanyut")}>
        <CampaignCover cid={meta?.coverImageCID} commodity={c.commodity} className="object-cover" />
      </div>
    </div>
  );
}

/**
 * Latar hero: foto proyek sungguhan berganti pelan selebar halaman, ditutup kabut
 * warna latar supaya teks tetap terbaca. Pita di bawah menyebut proyek yang sedang
 * tampil, jadi fotonya bukan hiasan melainkan tetap menunjuk ke data.
 */
export function HeroLatar({ items, children }: { items: CampaignSummary[]; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [berhenti, setBerhenti] = useState(false);
  const n = items.length;
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (reduced || berhenti || n < 2) return;
    timer.current = window.setTimeout(() => setI((v) => (v + 1) % n), JEDA_MS);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [i, reduced, berhenti, n]);

  if (n === 0) return null;
  const kini = items[i % n];

  return (
    <>
      <div className="lebur-pita absolute inset-0 -z-20" aria-hidden>
        {items.map((c, idx) => (
          <Lembar key={c.address} c={c} aktif={idx === i % n} />
        ))}
      </div>

      {/* Kabut warna latar: pekat di atas dan bawah, tipis di tengah supaya foto tetap terbaca. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-dasar)_0%,rgb(244_245_241/0.90)_22%,rgb(244_245_241/0.60)_52%,rgb(244_245_241/0.93)_88%,var(--color-dasar)_100%)]"
        aria-hidden
      />
      {/* Kabut lembut tepat di belakang kolom teks supaya paragraf tetap terbaca
          di atas foto, tanpa membuat seluruh foto ikut pudar. */}
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(46%_42%_at_50%_46%,rgb(244_245_241/0.72),transparent_72%)]"
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_-8%,rgb(87_199_106/0.12),transparent_70%)]"
        aria-hidden
      />

      {children}

      {/* Pita proyek: menandai foto mana yang sedang tampil. */}
      <Container className="relative z-10 pb-10">
      <div
        className="mx-auto flex w-full max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-3 rounded-full border border-garis bg-dasar-kartu/85 px-4 py-2.5 backdrop-blur-sm sm:px-5"
        onMouseEnter={() => setBerhenti(true)}
        onMouseLeave={() => setBerhenti(false)}
      >
        <Link
          href={`/campaign/${kini.address}`}
          className="group flex min-w-0 items-center gap-2.5 text-sm"
          onFocus={() => setBerhenti(true)}
          onBlur={() => setBerhenti(false)}
        >
          <span className="size-1.5 shrink-0 rounded-full bg-daun" aria-hidden />
          <span className="truncate font-medium text-tinta group-hover:text-daun">
            {trTerm(kini.commodity)} {tr("di", "in")} {kini.locationName}
          </span>
          <span className="hidden shrink-0 items-center gap-1 text-xs text-redup sm:flex">
            <MapPin className="size-3" aria-hidden /> {STATUS_LABEL[kini.status]} · {fundedPercent(kini)}%
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5" role="tablist" aria-label={tr("Proyek di latar", "Projects in the background")}>
          {items.map((c, idx) => (
            <button
              key={c.address}
              type="button"
              role="tab"
              aria-selected={idx === i % n}
              aria-label={`${trTerm(c.commodity)} ${tr("di", "in")} ${c.locationName}`}
              onClick={() => setI(idx)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                idx === i % n ? "w-6 bg-daun" : "w-1.5 bg-garis hover:bg-redup/60",
              )}
            />
          ))}
        </div>
      </div>
      </Container>
    </>
  );
}
