"use client";

import { getLang, tr } from "@/lib/i18n";
import {
  ArrowRight,
  BadgeCheck,
  Blocks,
  Bot,
  Boxes,
  CloudSun,
  Coins,
  Scale,
  ScanEye,
  ShieldCheck,
  Wheat,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { StepVisual } from "@/components/HowItWorksVisuals";
import { HeroLatar } from "@/components/HeroLatar";
import { PetaProyek } from "@/components/PetaProyek";
import { Reveal, useReducedMotion, useScrollProgress } from "@/components/scroll";
import { ButtonLink, Container, cn, Stat } from "@/components/ui";
import { useCampaignList, useReserveBalance } from "@/lib/campaigns";
import { HIDDEN_FROM_HOME, IS_LOCAL } from "@/lib/config";
import { formatPercent, formatRupiah, formatUsdt } from "@/lib/format";
import { identityIsMock, useAgentProfile, useRegistrations } from "@/lib/registry";
import { useRole } from "@/lib/role";
import { FailType, Status } from "@/lib/types";
import heroImage from "@/public/hero-lahan.jpg";
import fotoSawah from "@/public/hero-lahan.jpg";
import fotoSidrap from "@/public/demo/sidrap-pra-panen.jpg";
import fotoJagung from "@/public/demo/foto-contoh/2-tumbuh-jagung.jpg";

/** Teknologi utama di hero; di mode lokal adapter AI & penyimpanan memakai mock. */
const TECH_STACK = [
  { icon: Wheat, label: "Real World Asset" },
  { icon: Blocks, label: IS_LOCAL ? "Anvil (local)" : "BSC Testnet" },
  { icon: BadgeCheck, label: "ERC-8004 Identity + Reputation" },
  { icon: ScanEye, label: IS_LOCAL ? "AI Vision (mock)" : "Gemini Vision" },
  { icon: CloudSun, label: "Open-Meteo" },
  { icon: Boxes, label: IS_LOCAL ? "Local storage" : "IPFS · Pinata" },
  { icon: Coins, label: "Stablecoin" },
];


export default function HomePage() {
  const { data: campaigns } = useCampaignList();
  const { data: reserve } = useReserveBalance();
  const { data: regs } = useRegistrations();
  const { role } = useRole();

  const all = (campaigns ?? []).filter((c) => !HIDDEN_FROM_HOME.has(c.address.toLowerCase()));
  // Peta memakai daftar yang sama dengan halaman proyek: tanpa proyek demo juri.
  const petaItems = all;
  const petaProvinsi = new Set(all.map((c) => c.locationName.split(",").map((x) => x.trim()).at(-1) ?? c.locationName)).size;
  const funded = all.filter(
    (c) =>
      c.status === Status.Active ||
      c.status === Status.Harvested ||
      c.status === Status.Defaulted ||
      (c.status === Status.Failed && c.failType === FailType.Crop),
  );
  const totalFunded = funded.reduce((sum, c) => sum + c.raisedAmount, 0n);
  const visible = all.filter((c) => c.status !== Status.Draft && c.status !== Status.Cancelled);
  const activeCount = all.filter((c) => c.status === Status.Funding || c.status === Status.Active).length;
  // Komposisi status proyek, dihitung dari daftar yang sama dengan yang ditampilkan.
  const komposisi = [
    { label: tr("Cari dana", "Funding"), warna: "bg-daun-terang", jumlah: visible.filter((c) => c.status === Status.Funding).length },
    { label: tr("Berjalan", "Running"), warna: "bg-daun", jumlah: visible.filter((c) => c.status === Status.Active).length },
    { label: tr("Sudah panen", "Harvested"), warna: "bg-daun-tua", jumlah: visible.filter((c) => c.status === Status.Harvested).length },
    { label: tr("Gagal", "Failed"), warna: "bg-redup/35", jumlah: visible.filter((c) => c.status === Status.Failed || c.status === Status.Defaulted).length },
  ];

  const featured = [Status.Funding, Status.Active].flatMap((st) => visible.filter((c) => c.status === st));
  featured.push(...visible.filter((c) => !featured.includes(c)));

  return (
    <>
      {/* ------------------------------------------------------------ Hero
          Satu layar penuh: foto proyek sungguhan berganti pelan sebagai latar,
          teks di tengah, dan pita di bawah yang menyebut proyek yang sedang
          tampil. Foto dan daftar proyek tidak lagi jadi dua bagian terpisah. */}
      <section className="relative isolate -mt-16 flex min-h-[100svh] flex-col overflow-hidden bg-dasar pt-16 text-tinta">
        {featured.length > 0 ? (
          <HeroLatar items={featured.slice(0, 5)}>
            <HeroTeks />
          </HeroLatar>
        ) : (
          <>
            <div className="lebur-pita absolute inset-0 -z-20">
              <Image src={heroImage} alt="" fill sizes="100vw" placeholder="blur" loading="eager" fetchPriority="high" className="object-cover object-center" />
            </div>
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-dasar)_0%,rgb(244_245_241/0.94)_26%,rgb(244_245_241/0.74)_58%,rgb(244_245_241/0.97)_92%,var(--color-dasar)_100%)]" aria-hidden />
          </>
        )}
      </section>

      {/* ------------------------------------------- Kenapa (gulir) */}
      <ProblemStatement />

      {/* ------------------------------------------------ Peta sebaran lahan */}
      <section className="bg-dasar pt-10 pb-12 sm:pt-14 sm:pb-16">
        <Container>
          <Reveal>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <div className="label-baris mb-4">
                  <span className="label-pil label-atas text-tinta">{tr("Sebaran", "Spread")}</span>
                </div>
                <h2 className="judul-sedang text-[1.8rem] text-balance sm:text-[2.4rem]">
                  {tr("Lahannya tersebar di berbagai penjuru Indonesia", "The fields are spread across Indonesia")}
                </h2>
              </div>
              <p className="max-w-sm text-pretty text-redup">
                {tr(
                  "Tiap pin satu musim tanam satu petani. Arahkan kursor untuk melihat proyeknya, atau klik untuk membukanya.",
                  "Each pin is one growing season of one farmer. Hover to preview a project, or click to open it.",
                )}
              </p>
            </div>
          </Reveal>

          <Reveal className="mt-7">
            <div className="relative overflow-hidden rounded-3xl bg-[#f3e7cb] shadow-lift ring-1 ring-[#d9c08c]">
              <div className="p-2 sm:p-4">
                <PetaProyek items={petaItems} highlight={() => true} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#5c3d16]/25 bg-[#f6ecd4] px-4 py-3 font-[family-name:var(--font-fraunces)] text-xs text-[#5c3d16] italic sm:absolute sm:bottom-9 sm:left-9 sm:flex-col sm:items-start sm:gap-y-1 sm:rounded-xl sm:border sm:border-[#5c3d16]/40 sm:bg-[#f6ecd4]/90">
                <span className="w-full font-semibold not-italic">
                  {tr(`${petaItems.length} proyek · ${petaProvinsi} provinsi`, `${petaItems.length} projects · ${petaProvinsi} provinces`)}
                </span>
                {[
                  ["#edc56a", tr("Cari dana", "Funding")],
                  ["#5fa27b", tr("Berjalan", "Running")],
                  ["#f8f3e8", tr("Sudah panen", "Harvested")],
                  ["#ef6b5b", tr("Gagal", "Failed")],
                ].map(([color, label]) => (
                  <span key={label} className="inline-flex items-center gap-1.5">
                    <svg viewBox="-10 -27 20 28" className="h-3.5 w-2.5" aria-hidden>
                      <path d="M0 0 C-1.5 -5 -9 -9.5 -9 -16.5 A9 9 0 1 1 9 -16.5 C9 -9.5 1.5 -5 0 0 Z" fill={color} stroke="#0b1d15" strokeWidth="2" />
                    </svg>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ------------------------------------------- Angka: ringkasan rantai */}
      <section className="bg-dasar pb-16 text-tinta sm:pb-20">
        <Container>
          <Reveal>
            <div className="overflow-hidden rounded-[1.25rem] border border-garis bg-dasar-kartu">
              <div className="grid lg:grid-cols-[1.25fr_minmax(0,1fr)]">
                {/* Kiri: angka utama + komposisi status proyek sebagai bar bertumpuk. */}
                <div className="border-b border-garis p-5 sm:p-7 lg:border-r lg:border-b-0">
                  <p className="label-atas text-redup">{tr("Dana tersalurkan", "Funds deployed")}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="judul-sedang text-[2.6rem] tabular-nums text-tinta sm:text-[3.2rem]">
                      {campaigns ? formatUsdt(totalFunded) : "…"}
                    </p>
                    <span className="font-mono text-sm text-redup">USDT</span>
                  </div>
                  <p className="mt-1 text-sm text-redup">
                    {campaigns ? `${tr("sekitar", "about")} ${formatRupiah(totalFunded)}` : tr("memuat dari blockchain", "loading from the blockchain")}
                  </p>

                  <div className="mt-6">
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-dasar-lembut" role="img" aria-label={tr("Komposisi status proyek", "Project status mix")}>
                      {komposisi.map((k) =>
                        k.jumlah === 0 ? null : (
                          <span
                            key={k.label}
                            className={k.warna}
                            style={{ width: `${(k.jumlah / Math.max(1, visible.length)) * 100}%` }}
                            title={`${k.label}: ${k.jumlah}`}
                          />
                        ),
                      )}
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-4">
                      {komposisi.map((k) => (
                        <div key={k.label} className="flex items-baseline gap-2">
                          <span className={cn("mt-1 size-2 shrink-0 rounded-full", k.warna)} aria-hidden />
                          <div className="min-w-0">
                            <dt className="truncate text-xs text-redup">{k.label}</dt>
                            <dd className="text-sm font-semibold tabular-nums text-tinta">{k.jumlah}</dd>
                          </div>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                {/* Kanan: tiga metrik, masing-masing dengan visualnya sendiri. */}
                <div className="grid">
                  {/* Proyek aktif — cincin perbandingan terhadap seluruh proyek */}
                  <div className="flex items-center gap-4 border-b border-garis px-5 py-4 sm:px-6">
                    <span
                      className="grid size-14 shrink-0 place-items-center rounded-full"
                      style={{
                        background: `conic-gradient(var(--color-daun) ${(activeCount / Math.max(1, visible.length)) * 360}deg, var(--color-dasar-lembut) 0)`,
                      }}
                      aria-hidden
                    >
                      <span className="grid size-10 place-items-center rounded-full bg-dasar-kartu font-mono text-xs font-bold tabular-nums text-tinta">
                        {campaigns ? activeCount : "…"}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="label-atas text-redup">{tr("Proyek aktif", "Active projects")}</p>
                      <p className="mt-0.5 text-sm text-pretty text-redup">
                        {campaigns
                          ? tr(`cari dana atau berjalan, dari ${visible.length} proyek`, `funding or running, out of ${visible.length} projects`)
                          : tr("memuat…", "loading…")}
                      </p>
                    </div>
                  </div>

                  {/* Dana cadangan — batang kecil */}
                  <div className="flex items-center gap-4 border-b border-garis px-5 py-4 sm:px-6">
                    <span className="flex h-14 w-14 shrink-0 items-end justify-center gap-1" aria-hidden>
                      {[0.45, 0.7, 1].map((h, i) => (
                        <span key={h} className={cn("w-2.5 rounded-t-sm", i === 2 ? "bg-daun" : "bg-daun/30")} style={{ height: `${h * 100}%` }} />
                      ))}
                    </span>
                    <div className="min-w-0">
                      <p className="label-atas text-redup">{tr("Dana cadangan", "Reserve fund")}</p>
                      <p className="mt-0.5 text-lg font-semibold tabular-nums text-tinta">
                        {reserve === undefined ? "…" : `${formatUsdt(reserve)} USDT`}
                      </p>
                      <p className="text-xs text-redup">{tr("untuk kompensasi gagal panen", "to compensate crop failures")}</p>
                    </div>
                  </div>

                  {/* Petani — kisi titik, satu titik satu petani */}
                  <div className="flex items-center gap-4 px-5 py-4 sm:px-6">
                    <span className="grid w-14 shrink-0 grid-cols-4 gap-1" aria-hidden>
                      {Array.from({ length: 12 }, (_, i) => (
                        <span key={i} className={cn("size-2.5 rounded-full", i < (regs?.farmers.length ?? 0) ? "bg-daun" : "bg-dasar-lembut")} />
                      ))}
                    </span>
                    <div className="min-w-0">
                      <p className="label-atas text-redup">{tr("Petani terdaftar", "Registered farmers")}</p>
                      <p className="mt-0.5 text-lg font-semibold tabular-nums text-tinta">{regs ? regs.farmers.length : "…"}</p>
                      <p className="text-xs text-redup">
                        {regs ? tr(`didampingi ${regs.cooperatives.length} koperasi`, `supported by ${regs.cooperatives.length} cooperatives`) : tr("memuat…", "loading…")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ------------------------------------------------- Pita teknologi */}
      <PitaTeknologi />

      {/* ------------------------------------------------------ Cara kerja */}
      <HowItWorks />

      {/* ------------------------------------------------------- Agen AI */}
      <AgentSection />

      {/* ----------------------------------------------------------- Ajakan */}
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-daun-tua via-[#123d22] to-daun px-6 py-12 text-white sm:px-12 sm:py-16">
              <Wheat className="absolute -right-6 -bottom-8 size-48 text-white/10" aria-hidden />
              <h2 className="judul-sedang max-w-2xl text-[2rem] sm:text-[2.6rem]">{tr("Siap ikut menanam bersama petani?", "Ready to grow with farmers?")}</h2>
              <p className="mt-3 max-w-xl text-pretty text-white/75">
                {tr(
                  "Mulai dari nominal kecil. Semua langkahnya bisa kamu pantau sendiri, dari foto lahan sampai nota penjualan.",
                  "Start small. You can follow every step yourself, from field photos to the sales receipt.",
                )}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/proyek" variant="primary" size="lg">
                  {tr("Pilih proyek tanam", "Choose a crop project")} <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                {role === "petani" && (
                  <ButtonLink href="/create" variant="secondary" size="lg">
                    {tr("Ajukan proyek tanam", "Propose a crop project")}
                  </ButtonLink>
                )}
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

/* ================================================================ Kenapa */

/** Teks hero di sisi kiri layar, di atas latar foto yang berjalan. */
function HeroTeks() {
  const { role } = useRole();
  return (
    <>
      <Container className="hero-exit relative flex flex-1 items-center py-12 sm:py-14">
        <div className="flex max-w-2xl flex-col items-start text-left animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-daun-terang opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-daun" />
            </span>
            {IS_LOCAL ? tr("Mode demo lokal", "Local demo mode") : tr("Sudah berjalan di BNB Smart Chain Testnet", "Live on BNB Smart Chain Testnet")}
          </span>

          <h1 className="judul-warisan mt-6 text-[2.1rem] text-balance sm:text-[2.9rem] xl:text-[3.4rem]">
            <span className="text-white">{tr("Tanpa ijon, tanpa tengkulak.", "No ijon, no middlemen.")}</span>{" "}
            {/* Tiga hal membedakan klausa kedua dari yang pertama: jenis huruf
                (Bricolage Grotesque lawan Fraunces), beratnya, dan warnanya —
                kuning yang sama dengan tombol Login dan lambang BagiPanen. */}
            <span className="pe-[0.08em] font-[family-name:var(--font-aksen)] font-bold tracking-[-0.03em] text-[#e6b043]">
              {tr("Panen dibagi smart\u00a0contract.", "The harvest is split by smart\u00a0contract.")}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-white/80 sm:text-lg">
            {tr(
              "Investor mendanai petani sejak awal musim tanam dan menerima bagian hasil saat panen berhasil. Agen AI beridentitas ERC-8004 bersama koperasi memeriksa tiap tahap, jadi aliran modal sampai pembagian hasil tercatat terbuka di BNB\u00a0Chain.",
              "Investors back farmers from the first day of the season and share the harvest when it succeeds. An ERC-8004 AI agent and the cooperative check every stage, so the money and the split stay in the open on BNB\u00a0Chain.",
            )}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/proyek" variant="daun" size="lg">
              {tr("Lihat proyek tanam", "See crop projects")} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            {role === "petani" ? (
              <ButtonLink href="/create" variant="light" size="lg">
                {tr("Ajukan proyek tanam", "Propose a crop project")}
              </ButtonLink>
            ) : (
              <ButtonLink href="/#cara-kerja" variant="light" size="lg">
                {tr("Begini cara kerjanya", "See how it works")}
              </ButtonLink>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}


/** Foto pil kecil yang menyatu di dalam kalimat besar, urut sesuai penanda [1] [2] [3]. */
const FOTO_KALIMAT = [fotoSawah, fotoSidrap, fotoJagung];

/**
 * Pita teknologi yang berjalan mendatar. Daftarnya dirender dua kali dan relnya
 * digeser setengah lebar, sehingga perulangannya mulus. Salinan kedua ditandai
 * agar disembunyikan dari pembaca layar dan dari mode gerak-dikurangi.
 */
function PitaTeknologi() {
  return (
    <section className="pita-wadah relative overflow-hidden py-8 sm:py-12" aria-label={tr("Teknologi yang dipakai", "Technologies used")}>
      <div className="[mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]">
        <ul className="pita-jalan flex w-max items-center gap-10 sm:gap-14">
          {[0, 1].map((salinan) =>
            TECH_STACK.map(({ icon: Icon, label }) => (
              <li
                key={`${salinan}-${label}`}
                data-salinan={salinan === 1 ? "" : undefined}
                aria-hidden={salinan === 1}
                className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-redup/70"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="judul-kecil text-[1.05rem] sm:text-[1.25rem]">{label}</span>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}

const STATEMENT = {
  id: [
    "Selama ini modal tanam petani kecil datang dari *tengkulak.* [1] Panen dibeli *murah sebelum waktunya,* dan kalau gagal, petani yang *terjerat utang.* Semua risikonya ditanggung petani sendirian.",
    "BagiPanen menggantinya dengan modal yang transparan: dikunci di kontrak, [2] cair per tahap, *risikonya ditanggung bersama investor,* [3] dan *untungnya dibagi adil.*",
  ],
  en: [
    "Until now, small farmers' working capital has come from *middlemen.* [1] The harvest is bought *cheap, before it's even grown,* and when it fails, the farmer is *left in debt.* All the risk falls on the farmer alone.",
    "BagiPanen replaces that with transparent capital: locked in a contract, [2] released stage by stage, *with the risk shared by investors,* [3] and *the profit split fairly.*",
  ],
};

function statementParagraphs() {
  let index = 0;
  return STATEMENT[getLang()].map((paragraph) => {
    let accent = false;
    return paragraph.split(" ").map((raw) => {
      if (raw.startsWith("*")) accent = true;
      const bersih = raw.replaceAll("*", "");
      const foto = /^\[(\d)\]$/.exec(bersih);
      const word = { text: bersih, accent, index: index++, foto: foto ? Number(foto[1]) : 0 };
      if (/\*[.,]?$/.test(raw)) accent = false;
      return word;
    });
  });
}


/**
 * Paragraf masalah lalu paragraf solusi, menyala kata demi kata mengikuti gulir
 * (berlanjut dari paragraf pertama ke kedua). `*kata*` = klausa penekanan.
 */
function ProblemStatement() {
  const reduced = useReducedMotion();
  const [ref, progress] = useScrollProgress<HTMLElement>();
  const [paragraphs] = useState(statementParagraphs);
  const n = paragraphs.flat().length;
  const lit = reduced ? n : Math.round(Math.min(1, Math.max(0, (progress - 0.06) / 0.72)) * n);

  return (
    <section id="kenapa" ref={ref} className="relative bg-dasar text-tinta lg:h-[230svh]">
      <div className="flex items-center py-14 lg:sticky lg:top-16 lg:min-h-[calc(100svh-4rem)] lg:py-[clamp(1rem,2.5vh,1.75rem)]">
        <div className="pola-bedengan absolute inset-0" aria-hidden />
        <Container className="relative">
          <div className="label-baris mb-[clamp(1rem,3vh,2.25rem)] max-w-6xl">
            <span className="label-pil label-atas text-tinta">{tr("Kenapa BagiPanen", "Why BagiPanen")}</span>
          </div>
          {paragraphs.map((words, p) => (
            <p
              key={p}
              className={cn(
                "judul-sedang max-w-6xl text-[clamp(1.1rem,4.4vw,1.75rem)] leading-[1.25] lg:text-[clamp(1.75rem,4.9vh+0.5rem,4.5rem)] lg:leading-[1.18]",
                p > 0 && "mt-[clamp(0.9rem,2.8vh,2rem)]",
              )}
            >
              {words.map((w) =>
                w.foto ? (
                  <span
                    key={w.index}
                    className={cn(
                      "relative mx-1.5 inline-block h-[0.74em] w-[2.3em] shrink-0 overflow-hidden rounded-full align-middle ring-1 ring-garis transition-opacity duration-500",
                      w.index < lit ? "opacity-100" : "opacity-15",
                    )}
                    aria-hidden
                  >
                    <Image src={FOTO_KALIMAT[w.foto - 1]} alt="" fill sizes="96px" placeholder="blur" className="object-cover" />
                  </span>
                ) : (
                  <span
                    key={w.index}
                    className={cn(
                      "transition-colors duration-300",
                      w.index < lit ? (w.accent ? "tekan" : "text-tinta") : w.accent ? "tekan opacity-15" : "text-tinta/15",
                    )}
                  >
                    {w.text}{" "}
                  </span>
                ),
              )}
            </p>
          ))}
        </Container>
      </div>
    </section>
  );
}

/* ============================================================ Cara kerja */

const steps = (): { title: string; body: string }[] => [
  {
    title: tr("Petani mengajukan", "A farmer proposes"),
    body: tr(
      "Petani anggota koperasi menulis kebutuhan modal, rencana biaya, dan perkiraan panennya. Admin memeriksa dulu sebelum pendanaan dibuka.",
      "A cooperative member farmer writes down the capital needed, a cost plan, and the harvest estimate. The admin reviews it before funding opens.",
    ),
  },
  {
    title: tr("Kamu ikut mendanai", "You fund it"),
    body: tr(
      "Danai berapa pun yang kamu mau. Setiap 1 USDT jadi 1 token porsi yang mencatat bagianmu dan tidak bisa dipindahtangankan.",
      "Fund any amount you like. Every 1 USDT becomes 1 non-transferable share token that records your portion.",
    ),
  },
  {
    title: tr("Dana cair per tahap", "Funds released in stages"),
    body: tr(
      "Tanam, tumbuh, pra-panen. Tiap tahap baru cair setelah foto lahan terbaru lolos pengecekan agen AI dan koperasi.",
      "Planting, growing, pre-harvest. Each stage is released only after a fresh field photo passes the AI agent and the cooperative.",
    ),
  },
  {
    title: tr("Panen dibagi otomatis", "Harvest split automatically"),
    body: tr(
      "Hasil penjualan disetor ke kontrak. Modal investor kembali dulu, sisanya dibagi ke petani, investor, dan dana cadangan.",
      "Sales proceeds are deposited into the contract. Investors get their capital back first, and the rest is split between the farmer, investors, and the reserve fund.",
    ),
  },
];

/** Latar & warna teks tiap adegan layar penuh (selaras dengan gaya panelnya). */

/**
 * Cara kerja sebagai pengalaman layar penuh: panggung menempel selama 4 layar gulir; tiap langkah
 * adalah adegan dengan latarnya sendiri yang menyapu naik menutupi adegan sebelumnya. Panel
 * bergerak sedikit mengikuti gulir, dan navigasi titik di kanan bisa diklik untuk lompat.
 */
/**
 * Cara kerja sebagai satu halaman penuh yang digerakkan gulir: panggung menempel
 * selama empat layar, dan tiap gulir memajukan satu tahap musim tanam.
 *
 * Arah rupa brutalis-editorial: kertas berkisi, bingkai tinta tebal, angka tahap
 * raksasa di belakang, label mono huruf besar, dan bilah musim bersekat di dasar
 * yang terisi saat tahapnya terlewati. Semua ukuran memakai clamp berbasis vh dan
 * barisnya min-h-0, supaya tidak pernah terpotong di layar pendek — pelajaran dari
 * panggung sebelumnya yang patah pada zoom 100%.
 */
/**
 * Cara kerja — panggung penuh layar yang digerakkan gulir, disusun sebagai garis
 * waktu mendatar. Nadanya sengaja tenang: tanpa kisi kertas, tanda potong, atau
 * bayangan padat. Yang tersisa hanya garis rambut, satu garis waktu, dan
 * peralihan yang halus.
 */
function HowItWorks() {
  const reduced = useReducedMotion();
  const [ref, progress] = useScrollProgress<HTMLElement>(400);
  const STEPS = steps();
  const n = STEPS.length;
  const musim = [
    tr("Pengajuan", "Proposal"),
    tr("Pendanaan", "Funding"),
    tr("Pencairan", "Release"),
    tr("Panen", "Harvest"),
  ];
  const aktif = Math.min(n - 1, Math.floor(progress * n * 0.999));
  const s = STEPS[aktif];

  const lompat = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const atas = el.getBoundingClientRect().top + window.scrollY;
    const rentang = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: atas + (rentang * (i + 0.35)) / n, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="cara-kerja" ref={ref} className="relative bg-dasar" style={{ height: `${n * 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <Container className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-[clamp(0.75rem,2.5vh,2rem)] pt-[clamp(4.5rem,8vh,5.5rem)] pb-[clamp(1rem,3vh,2rem)]">
          {/* Kepala tetap */}
          <div className="flex items-baseline justify-between gap-6 border-b border-garis pb-[clamp(0.5rem,1.4vh,1rem)]">
            <div className="label-baris min-w-0 flex-1">
              <span className="label-pil label-atas shrink-0 text-tinta">{tr("Proses bisnis", "Business process")}</span>
            </div>
            <p className="shrink-0 font-mono text-[clamp(0.55rem,1.2vh,0.7rem)] tracking-[0.2em] text-redup tabular-nums">
              {String(aktif + 1).padStart(2, "0")} <span className="text-redup/40">/</span> {String(n).padStart(2, "0")}
            </p>
          </div>

          {/* Isi: teks kiri, visual kanan */}
          <div className="grid min-h-0 items-center gap-[clamp(1rem,3vh,2.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[clamp(2rem,4vw,4rem)]">
            <div key={`teks-${aktif}`} className="tahap-masuk flex min-h-0 flex-col justify-center overflow-hidden">
              <p className="label-atas text-daun">{musim[aktif]}</p>
              <h3 className="judul mt-[clamp(0.5rem,1.6vh,1rem)] text-[clamp(1.6rem,5vh,3.2rem)] text-tinta">{s.title}</h3>
              <p className="mt-[clamp(0.5rem,1.4vh,1rem)] max-w-md text-[clamp(0.78rem,1.65vh,1rem)] leading-relaxed text-pretty text-redup">
                {s.body}
              </p>
            </div>

            {/* Tanpa bingkai kartu luar. Tiap visual sudah punya bentuknya
                sendiri, jadi membungkusnya sekali lagi membuatnya terasa kaku
                dan terpisah dari halaman. Kemiringan dan sudut tumpul bawaan
                panelnya dibiarkan apa adanya. */}
            <div
              key={`visual-${aktif}`}
              className="tahap-masuk relative mx-auto hidden h-full max-h-[min(100%,56vh)] w-full max-w-[40rem] min-h-0 lg:block [&_.how-panel]:h-full [&_.how-panel]:min-h-0"
            >
              <StepVisual index={aktif} active terbuka={aktif > 0} />
            </div>
          </div>

          {/* Garis waktu: satu garis, empat simpul, label di bawahnya */}
          <div className="relative">
            <span className="absolute top-[0.3125rem] right-0 left-0 h-px bg-garis" aria-hidden />
            <span
              className="absolute top-[0.3125rem] left-0 h-px bg-daun transition-[width] duration-700 ease-out"
              style={{ width: `${(aktif / (n - 1)) * 100}%` }}
              aria-hidden
            />
            <ol className="relative grid grid-cols-4">
              {musim.map((m, i) => (
                <li key={m} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => lompat(i)}
                    aria-current={i === aktif ? "step" : undefined}
                    aria-label={`${tr("Tahap", "Stage")} ${i + 1}: ${m}`}
                    className="group flex w-full flex-col items-start gap-[clamp(0.5rem,1.4vh,0.9rem)] text-left"
                  >
                    <span
                      className={cn(
                        "block rounded-full transition-all duration-500 ease-out",
                        i === aktif
                          ? "size-2.5 bg-daun ring-4 ring-daun/15"
                          : i < aktif
                            ? "size-2.5 bg-daun"
                            : "size-2.5 bg-dasar ring-1 ring-garis group-hover:ring-redup/50",
                      )}
                      aria-hidden
                    />
                    <span
                      className={cn(
                        "truncate pe-3 text-[clamp(0.65rem,1.4vh,0.82rem)] transition-colors duration-500",
                        i === aktif ? "font-semibold text-tinta" : i < aktif ? "text-redup" : "text-redup/55 group-hover:text-redup",
                      )}
                    >
                      {m}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </div>
    </section>
  );
}


/* =============================================================== Agen AI */

function AgentSection() {
  const { data: agent } = useAgentProfile();
  return (
    <section className="relative overflow-hidden bg-daun-tua py-16 text-white sm:py-24">
      <div className="pola-bedengan absolute inset-0" aria-hidden />
      <Container className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <div className="label-baris [&::after]:bg-white/20"><span className="label-pil label-atas border-white/20 bg-white/5 text-white">{tr("Agen AI verifikator", "AI verifier agent")}</span></div>
          <h2 className="judul-sedang mt-3 text-[2rem] sm:text-[2.6rem]">{tr("Pemeriksa lapangan yang punya identitas dan rekam jejak", "A field inspector with an identity and a track record")}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-pretty text-white/70">
            {tr(
              "Agen kami terdaftar di registri identitas ERC-8004 dan memakai dompetnya sendiri, terpisah dari admin, koperasi, dan petani. Setiap putusan disertai alasan yang bisa dibaca siapa saja, dan statistiknya tidak bisa dihapus.",
              "Our agent is registered in the ERC-8004 identity registry and uses its own wallet, separate from the admin, cooperatives, and farmers. Every verdict comes with reasons anyone can read, and its statistics can't be erased.",
            )}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/agent" variant="gold">
              {tr("Lihat profil agen", "View agent profile")} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              icon: BadgeCheck,
              label: tr("Identitas", "Identity"),
              value: agent?.configured ? `#${agent.agentId.toString()}` : "…",
              sub: agent?.configured
                ? identityIsMock(agent.identityRegistry)
                  ? tr("registri cadangan (lokal)", "fallback registry (local)")
                  : tr("registri ERC-8004", "ERC-8004 registry")
                : undefined,
            },
            {
              icon: ShieldCheck,
              label: tr("Tingkat terima", "Approval rate"),
              value: agent?.configured && agent.stats.verdicts > 0 ? formatPercent(agent.stats.approvals / agent.stats.verdicts) : "–",
              sub: agent?.configured ? tr(`dari ${agent.stats.verdicts} foto`, `of ${agent.stats.verdicts} photos`) : undefined,
            },
            {
              icon: Bot,
              label: tr("Foto dicek", "Photos checked"),
              value: agent?.configured ? agent.stats.verdicts : "…",
              sub: agent?.configured
                ? tr(`${agent.stats.approvals} diterima · ${agent.stats.rejections} ditolak`, `${agent.stats.approvals} approved · ${agent.stats.rejections} rejected`)
                : undefined,
            },
            {
              icon: Scale,
              label: tr("Dikoreksi admin", "Overruled by admin"),
              value: agent?.configured ? agent.stats.overturned : "…",
              sub: tr("putusan AI yang dikoreksi", "AI verdicts corrected"),
            },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <Stat icon={s.icon} label={s.label} value={s.value} sub={s.sub} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ======================================================= Kartu unggulan */


