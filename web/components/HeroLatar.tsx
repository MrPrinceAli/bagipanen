"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { CampaignCover, fundedPercent } from "@/components/CampaignCard";
import { useIpfsJson } from "@/lib/campaigns";
import { heroPhoto } from "@/lib/heroPhotos";
import { tr, trTerm } from "@/lib/i18n";
import { STATUS_LABEL, type CampaignMetadata, type CampaignSummary } from "@/lib/types";
import { useReducedMotion } from "@/components/scroll";
import { cn, Container } from "@/components/ui";

const JEDA_MS = 6000;

/** Satu foto latar. Komponennya terpisah supaya tiap kampanye memanggil hook IPFS-nya sendiri. */
function Lembar({ c, aktif }: { c: CampaignSummary; aktif: boolean }) {
  const hd = heroPhoto(c.address);
  const { data: meta } = useIpfsJson<CampaignMetadata>(c.metadataCID);
  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-[2200ms] ease-[cubic-bezier(0.33,0,0.2,1)]",
        aktif ? "opacity-100" : "opacity-0",
      )}
      aria-hidden
    >
      {/* Gerakan sangat pelan supaya foto terasa hidup tanpa menarik perhatian dari teks. */}
      <div className="latar-hanyut h-full w-full">
        {/* Sampul IPFS hanya 1.280 px — cukup untuk kartu, lembek untuk latar
            penuh layar. Kalau ada salinan HD-nya di repo, itu yang dipakai. */}
        {hd ? (
          <Image src={hd} alt="" fill priority={aktif} sizes="100vw" placeholder="blur" className="object-cover" />
        ) : (
          <CampaignCover cid={meta?.coverImageCID} commodity={c.commodity} className="object-cover" />
        )}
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
      <div className="absolute inset-0 -z-20" aria-hidden>
        {items.map((c, idx) => (
          <Lembar key={c.address} c={c} aktif={idx === i % n} />
        ))}
      </div>

      {/* Selubung hijau tua dari kiri. Teks terang duduk di bagian pekatnya,
          lalu selubung memudar ke kanan supaya fotonya tetap terlihat utuh.
          Beda terang-gelap inilah yang membuat teks terbaca, bukan pilihan warnanya. */}
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(11_36_20/0.93)_0%,rgb(11_36_20/0.86)_26%,rgb(11_36_20/0.56)_46%,rgb(11_36_20/0.22)_64%,rgb(11_36_20/0.04)_80%,transparent_92%)]"
        aria-hidden
      />
      {/* Sedikit gelap di puncak supaya header kaca tetap punya kontras. */}
      <div
        className="absolute inset-x-0 top-0 -z-10 h-28 bg-[linear-gradient(to_bottom,rgb(11_36_20/0.45),transparent)]"
        aria-hidden
      />
      {/* Dasar digelapkan sedikit, bukan diputihkan: pudar ke terang membuat
          bagian bawah foto menyilaukan. */}
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-[linear-gradient(to_bottom,transparent,rgb(11_36_20/0.55))]"
        aria-hidden
      />

      {children}

      {/* Pita proyek: menandai foto mana yang sedang tampil. */}
      <Container className="pointer-events-none relative z-10 pb-12 lg:absolute lg:inset-x-0 lg:bottom-[7%] lg:pb-0">
      <div
        className="pointer-events-auto flex w-full max-w-full items-center gap-4 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-md sm:w-[30rem] sm:px-5 lg:-me-6 lg:ms-auto lg:w-[34rem] xl:-me-10"
        onMouseEnter={() => setBerhenti(true)}
        onMouseLeave={() => setBerhenti(false)}
      >
        <Link
          href={`/campaign/${kini.address}`}
          className="group flex min-w-0 flex-1 items-center gap-2.5 text-sm"
          onFocus={() => setBerhenti(true)}
          onBlur={() => setBerhenti(false)}
        >
          <span className="size-1.5 shrink-0 rounded-full bg-daun-terang" aria-hidden />
          <span key={`n${kini.address}`} className="tukar-teks min-w-0 flex-1 truncate font-medium text-white group-hover:text-daun-terang">
            {trTerm(kini.commodity)} {tr("di", "in")} {kini.locationName}
          </span>
          <span key={`s${kini.address}`} className="tukar-teks hidden shrink-0 items-center gap-1 text-xs whitespace-nowrap text-white/70 sm:flex">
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
                idx === i % n ? "w-6 bg-daun-terang" : "w-1.5 bg-white/35 hover:bg-white/60",
              )}
            />
          ))}
        </div>
      </div>
      </Container>
    </>
  );
}
