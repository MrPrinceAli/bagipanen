"use client";

import { tr, trTerm } from "@/lib/i18n";
import { ChevronRight, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { type Address, isAddressEqual } from "viem";
import { FarmerAvatar } from "@/components/FarmerAvatar";
import { Reveal } from "@/components/scroll";
import { Container, EmptyState, Loading, cn } from "@/components/ui";
import { useCampaignList } from "@/lib/campaigns";
import { formatPercent } from "@/lib/format";
import { useFarmerDirectory } from "@/lib/registry";
import type { CampaignSummary } from "@/lib/types";

/**
 * Halaman petani disusun sebagai buku catatan, bukan kisi kartu.
 *
 * Isinya satu jenis: deretan orang dengan angka yang sebanding, dan angka
 * sebanding paling mudah dibaca kalau berbaris pada kolom yang sama. Kartu
 * memaksa mata melompat dan menyembunyikan urutan peringkatnya. Halaman
 * koperasi sengaja dibuat berlawanan: lapang, terpusat, dan lambangnya yang
 * berbicara.
 */

type FarmerRow = NonNullable<ReturnType<typeof useFarmerDirectory>["data"]>["farmers"][number];

/** Satu baris catatan. Di layar lebar jadi satu garis kolom, di ponsel dua susun. */
function BarisPetani({ f, campaigns, no }: { f: FarmerRow; campaigns: CampaignSummary[]; no: number }) {
  const s = f.stats;
  const gagal = s.cropFailures + s.defaults;
  const tepat = s.harvestsCompleted > 0 ? s.onTimeHarvests / s.harvestsCompleted : null;
  const latest = campaigns[0];
  const komoditas = [...new Set(campaigns.map((c) => c.commodity))];
  const diblokir = s.defaults > 0;

  return (
    <Link
      href={`/petani/${f.address}`}
      className={cn(
        "group relative grid grid-cols-[1.75rem_auto_minmax(0,1fr)_1rem] items-center gap-x-3 gap-y-3 border-t border-garis py-4 transition",
        "hover:bg-dasar-lembut sm:gap-x-4 sm:px-2",
        "lg:grid-cols-[2.25rem_auto_minmax(0,1fr)_minmax(0,12.5rem)_4rem_7rem_3.5rem_1rem]",
      )}
    >
      {diblokir && <span className="absolute inset-y-0 left-0 w-[3px] rounded-full bg-red-500/70" aria-hidden />}

      <span className="font-mono text-[11px] tabular-nums text-redup/60">{String(no).padStart(2, "0")}</span>

      <FarmerAvatar
        name={f.name || tr("Petani", "Farmer")}
        seed={f.address}
        commodity={campaigns[0]?.commodity}
        className="size-11 shrink-0 rounded-2xl sm:size-12"
      />

      <div className="min-w-0">
        <p className="judul-kecil flex items-center gap-2 truncate text-[0.95rem] text-tinta transition group-hover:text-daun sm:text-base">
          {f.name || tr("Petani", "Farmer")}
          {diblokir && (
            <span className="shrink-0 rounded-full bg-red-50 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-red-700 uppercase">
              {tr("diblokir", "blocked")}
            </span>
          )}
        </p>
        <p className="truncate text-xs text-redup">{f.cooperativeName || tr("Koperasi", "Cooperative")}</p>
      </div>

      {/* Lahan terakhir dan komoditasnya: kolom sendiri di layar lebar. */}
      <div className="hidden min-w-0 lg:block">
        {latest && (
          <p className="flex items-center gap-1.5 text-xs text-redup">
            {/* truncate harus di anak teksnya: pada induk yang flex, ia tidak
                memotong apa pun dan teksnya meluber tanpa elipsis. */}
            <MapPin className="size-3.5 shrink-0 text-daun" aria-hidden />
            <span className="truncate">{latest.locationName}</span>
          </p>
        )}
        <p className="mt-0.5 truncate text-[11px] text-redup/70">{komoditas.map((c) => trTerm(c)).join(" · ") || "–"}</p>
      </div>

      {/* Tiga angka. Di layar lebar tiap angka punya kolomnya; di ponsel mereka
          turun ke baris kedua sebagai pasangan label dan nilai. */}
      <p className="hidden text-right font-mono text-base tabular-nums text-tinta lg:block">{s.campaignsFunded}</p>

      <div className="hidden lg:block">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-base tabular-nums text-tinta">{tepat === null ? "–" : formatPercent(tepat)}</span>
          <span className="font-mono text-[10px] tabular-nums text-redup/70">
            {s.onTimeHarvests}/{s.harvestsCompleted}
          </span>
        </div>
        <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-garis" aria-hidden>
          <span className="block h-full rounded-full bg-daun transition-[width] duration-700" style={{ width: `${(tepat ?? 0) * 100}%` }} />
        </span>
      </div>

      <p className={cn("hidden text-right font-mono text-base tabular-nums lg:block", gagal > 0 ? "text-red-700" : "text-redup/60")}>{gagal}</p>

      <ChevronRight className="size-4 justify-self-end text-redup/50 transition group-hover:translate-x-0.5 group-hover:text-daun" aria-hidden />

      {/* Baris kedua khusus layar sempit. */}
      <dl className="col-span-4 grid grid-cols-3 gap-2 border-t border-garis/70 pt-3 lg:hidden">
        {([
          [tr("Musim", "Seasons"), String(s.campaignsFunded), false],
          [tr("Tepat waktu", "On time"), tepat === null ? "–" : formatPercent(tepat), false],
          [tr("Gagal", "Failed"), String(gagal), gagal > 0],
        ] as [string, string, boolean][]).map(([label, nilai, merah]) => (
          <div key={label}>
            <dt className="font-mono text-[9.5px] tracking-[0.12em] text-redup/70 uppercase">{label}</dt>
            <dd className={cn("font-mono text-sm tabular-nums", merah ? "text-red-700" : "text-tinta")}>{nilai}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}

export default function FarmerDirectoryPage() {
  const { data, isLoading } = useFarmerDirectory();
  const { data: campaigns } = useCampaignList();

  const byFarmer = (a: Address) => (campaigns ?? []).filter((c) => isAddressEqual(c.farmer, a));
  const farmers = [...(data?.farmers ?? [])].sort(
    (a, b) => b.stats.harvestsCompleted - a.stats.harvestsCompleted || b.stats.campaignsFunded - a.stats.campaignsFunded,
  );
  const total = farmers.reduce(
    (acc, f) => ({
      harvests: acc.harvests + f.stats.harvestsCompleted,
      funded: acc.funded + f.stats.campaignsFunded,
      failures: acc.failures + f.stats.cropFailures + f.stats.defaults,
    }),
    { harvests: 0, funded: 0, failures: 0 },
  );

  const ringkas: [string, string | number, string][] = [
    [
      tr("Petani", "Farmers"),
      data ? farmers.length : "…",
      data ? tr(`didampingi ${data.cooperatives.length} koperasi`, `supported by ${data.cooperatives.length} cooperatives`) : "",
    ],
    [tr("Musim didanai", "Seasons funded"), data ? total.funded : "…", tr("sejak kontraknya dipasang", "since the contracts went live")],
    [tr("Panen selesai", "Harvests completed"), data ? total.harvests : "…", tr("hasilnya sudah disetor", "proceeds already deposited")],
    [tr("Gagal panen & gagal bayar", "Crop failures & defaults"), data ? total.failures : "…", tr("tetap tercatat apa adanya", "recorded as they happened")],
  ];

  return (
    <>
      {/* Kepala halaman bergaris seperti kertas buku besar. */}
      <section className="relative overflow-hidden bg-dasar">
        <div
          className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0px,transparent_35px,rgb(14_26_18/0.055)_35px,rgb(14_26_18/0.055)_36px)] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          aria-hidden
        />
        <Container className="relative pt-10 pb-8 sm:pt-14">
          <div className="label-baris mb-5">
            <span className="label-pil label-atas text-tinta">{tr("Mitra", "Partners")}</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-14">
            <h1 className="judul max-w-2xl text-[2.1rem] sm:text-[3rem]">
              {tr("Rapor Petani yang bisa dicek siapa saja", "Farmer report cards anyone can check")}
            </h1>
            <p className="text-pretty text-redup">
              {tr(
                "Banyak petani kecil tidak punya riwayat kredit di bank. Setiap musim yang didanai lewat BagiPanen tercatat di blockchain: berapa kali dapat modal, berapa panen yang tepat waktu, dan berapa yang gagal. Catatan ini tidak bisa diubah, termasuk oleh admin.",
                "Many small farmers have no credit history at a bank. Every season funded through BagiPanen is recorded on the blockchain: how often they were funded, how many harvests came in on time, and which ones failed. Nobody can change these records, not even the admin.",
              )}
            </p>
          </div>

          {/* Angka ringkas sebagai deret bergaris, bukan kotak hijau. */}
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-tinta/15 pt-6 sm:grid-cols-4 sm:gap-x-10">
            {ringkas.map(([label, nilai, sub]) => (
              <div key={label} className="min-w-0">
                <dt className="label-atas text-redup">{label}</dt>
                <dd className="judul mt-1 text-[2rem] tabular-nums text-tinta sm:text-[2.4rem]">{nilai}</dd>
                {sub && <p className="mt-0.5 text-[11px] leading-snug text-pretty text-redup/80">{sub}</p>}
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-dasar pb-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3 pb-3">
            <h2 className="judul-kecil text-lg text-tinta">{tr("Petani mitra BagiPanen", "BagiPanen partner farmers")}</h2>
            <p className="font-mono text-[11px] tracking-wide text-redup/80">{tr("diurutkan dari panen terbanyak", "sorted by most harvests")}</p>
          </div>

          {/* Kepala kolom hanya muncul kalau kolomnya memang tampil. */}
          <div className="hidden grid-cols-[2.25rem_auto_minmax(0,1fr)_minmax(0,12.5rem)_4rem_7rem_3.5rem_1rem] items-end gap-x-4 px-2 pb-2 lg:grid">
            <span />
            <span className="w-12" />
            <span className="font-mono text-[10px] tracking-[0.14em] text-redup/70 uppercase">{tr("Petani & koperasi", "Farmer & cooperative")}</span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-redup/70 uppercase">{tr("Lahan terakhir", "Latest field")}</span>
            <span className="text-right font-mono text-[10px] tracking-[0.14em] text-redup/70 uppercase">{tr("Musim", "Seasons")}</span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-redup/70 uppercase">{tr("Tepat waktu", "On time")}</span>
            <span className="text-right font-mono text-[10px] tracking-[0.14em] text-redup/70 uppercase">{tr("Gagal", "Failed")}</span>
            <span />
          </div>

          {isLoading || !data ? (
            <Loading>{tr("Membaca data petani dari blockchain…", "Reading farmer data from the blockchain…")}</Loading>
          ) : farmers.length === 0 ? (
            <EmptyState icon={Users} title={tr("Belum ada petani terdaftar", "No farmers registered yet")} />
          ) : (
            // Satu Reveal untuk seluruh daftar, bukan per baris: catatan
            // berkolom harus masuk sebagai satu blok, sebab baris yang muncul
            // satu per satu membuat kolomnya terbaca berkedip.
            <Reveal>
              <div className="border-b border-garis">
                {farmers.map((f, i) => (
                  <BarisPetani key={f.address} f={f} campaigns={byFarmer(f.address)} no={i + 1} />
                ))}
              </div>
            </Reveal>
          )}

          <p className="mt-5 max-w-2xl text-xs text-redup">
            {tr(
              "Angka di atas ditulis otomatis oleh kontrak ReputationBook tiap kali satu musim selesai. Klik satu baris untuk melihat Rapor lengkap dan riwayat setiap musimnya.",
              "The numbers above are written automatically by the ReputationBook contract whenever a season closes. Click a row to see the full report card and the history of every season.",
            )}
          </p>
        </Container>
      </section>
    </>
  );
}
