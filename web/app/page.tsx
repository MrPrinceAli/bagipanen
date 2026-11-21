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
  Lock,
  Scale,
  Check,
  CloudRain,
  KeyRound,
  PieChart,
  ScanEye,
  ShieldCheck,
  Sprout,
  Users,
  Wheat,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CampaignCard } from "@/components/CampaignCard";
import { PoweredBy } from "@/components/BrandLogos";
import { CardSlider } from "@/components/CardSlider";
import { StepVisual } from "@/components/HowItWorksVisuals";
import { GeminiVisionCard, OpenMeteoCard } from "@/components/TechCards";
import { HeroLatar } from "@/components/HeroLatar";
import { Reveal, useReducedMotion, useScrollProgress } from "@/components/scroll";
import { ButtonLink, Container, cn, EmptyState, Notice, RelLangkah, SectionTitle, Skeleton, Stat } from "@/components/ui";
import { useCampaignList, useReserveBalance } from "@/lib/campaigns";
import { HIDDEN_FROM_HOME, IS_LOCAL } from "@/lib/config";
import { formatPercent, formatRupiah, formatUsdt } from "@/lib/format";
import { identityIsMock, useAgentProfile, useRegistrations } from "@/lib/registry";
import { useRole } from "@/lib/role";
import { type CampaignSummary, FailType, Status } from "@/lib/types";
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

const FILTERS = [
  { key: "all", label: ["Semua", "All"] },
  { key: "funding", label: ["Cari dana", "Funding"] },
  { key: "active", label: ["Berjalan", "Running"] },
  { key: "done", label: ["Selesai", "Done"] },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

function matches(c: CampaignSummary, f: FilterKey) {
  if (f === "funding") return c.status === Status.Funding;
  if (f === "active") return c.status === Status.Active;
  if (f === "done") return c.status !== Status.Funding && c.status !== Status.Active;
  return true;
}

export default function HomePage() {
  const { data: campaigns, isLoading, isError } = useCampaignList();
  const { data: reserve } = useReserveBalance();
  const { data: regs } = useRegistrations();
  const { role } = useRole();
  const [filter, setFilter] = useState<FilterKey>("all");

  const all = (campaigns ?? []).filter((c) => !HIDDEN_FROM_HOME.has(c.address.toLowerCase()));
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
  const drafts = all.filter((c) => c.status === Status.Draft);
  const shown = visible.filter((c) => matches(c, filter));
  // Slide hero: cari dana dulu, lalu berjalan, lalu yang sudah selesai.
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

      {/* ------------------------------------------------- Kenapa (gulir) */}
      <ProblemStatement />

      {/* ------------------------------------------- Angka: ringkasan rantai */}
      <section className="bg-dasar pb-16 text-tinta sm:pb-20">
        <Container>
          <Reveal>
            <div className="overflow-hidden rounded-[1.25rem] border border-garis bg-dasar-kartu">
              {/* Kepala panel: penanda sumber data. */}
              <div className="flex items-center gap-3 border-b border-garis px-5 py-3 sm:px-6">
                <span className="relative flex size-2 shrink-0" aria-hidden>
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-daun-terang opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-daun" />
                </span>
                <p className="label-atas text-redup">{tr("Dibaca langsung dari kontrak", "Read straight from the contract")}</p>
                <span className="hidden h-px flex-1 bg-garis sm:block" aria-hidden />
                <p className="ms-auto shrink-0 font-mono text-[0.65rem] tracking-widest text-redup/70 uppercase sm:ms-0">
                  {IS_LOCAL ? tr("Jaringan lokal", "Local network") : "BSC Testnet"}
                </p>
              </div>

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

      {/* ------------------------------------------------------- Proyek */}
      <section id="proyek" className="scroll-mt-24 py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow={tr("Proyek tanam", "Crop projects")}
              description={tr(
                "Setiap proyek adalah satu musim tanam satu petani, lengkap dengan rencana biaya dan perkiraan panennya.",
                "Each project is one growing season of one farmer, complete with a cost plan and a harvest estimate.",
              )}
              action={
                <div className="flex flex-wrap gap-1 rounded-full border border-garis bg-white p-1 shadow-soft">
                  {FILTERS.map((f) => {
                    const n = visible.filter((c) => matches(c, f.key)).length;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setFilter(f.key)}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                          filter === f.key ? "bg-tinta text-white" : "text-redup hover:bg-dasar-lembut",
                        )}
                      >
                        {tr(f.label[0], f.label[1])} <span className={cn("ml-0.5 text-xs tabular-nums", filter === f.key ? "text-daun-terang" : "text-redup/70")}>{n}</span>
                      </button>
                    );
                  })}
                </div>
              }
            >
              {tr("Pilih petani yang mau kamu dukung", "Choose a farmer to support")}
            </SectionTitle>
          </Reveal>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[26rem] rounded-3xl" />
              ))}
            </div>
          ) : isError ? (
            <Notice tone="error">
              {tr(
                "Data proyek belum bisa dibaca dari blockchain. Cek koneksi internetmu, lalu muat ulang halaman.",
                "Project data can't be read from the blockchain yet. Check your internet connection, then reload the page.",
              )}
            </Notice>
          ) : shown.length === 0 ? (
            <EmptyState icon={Sprout} title={
                visible.length === 0
                  ? tr("Belum ada proyek tanam yang dibuka", "No crop projects are open yet")
                  : tr("Belum ada proyek di kategori ini", "No projects in this category yet")
              }>
              {role === "petani" ? (
                <Link href="/create" className="font-semibold text-daun underline">
                  {tr("Ajukan proyek tanam pertamamu", "Propose your first crop project")}
                </Link>
              ) : (
                tr(
                  "Proyek baru muncul di sini setelah petani mengajukan dan admin menyetujuinya.",
                  "New projects appear here after a farmer proposes them and the admin approves.",
                )
              )}
            </EmptyState>
          ) : (
            <CardSlider
              key={filter}
              label={tr("Daftar proyek tanam", "Crop projects")}
              footer={
                <Link href="/proyek" className="inline-flex items-center gap-1 text-sm font-semibold text-daun hover:text-daun-tua">
                  {tr("Lihat semua di peta", "See all on the map")} <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            >
              {shown.map((c, i) => (
                <Reveal key={c.address} delay={(i % 3) * 90} className="h-full">
                  <CampaignCard c={c} />
                </Reveal>
              ))}
            </CardSlider>
          )}

          {drafts.length > 0 && (role === "admin" || role === "petani") && (
            <div className="mt-12">
              <h3 className="judul-kecil mb-4 text-xl text-tinta">{tr("Menunggu review admin", "Awaiting admin review")} ({drafts.length})</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {drafts.map((c) => (
                  <CampaignCard key={c.address} c={c} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* ------------------------------------------------------ Cara kerja */}
      <HowItWorks />

      {/* --------------------------------------------- Cara kerjanya (4 panel) */}
      <SolusiSection />

      {/* ------------------------------------------------------- Agen AI */}
      <AgentSection />

      {/* ------------------------------------------------- Pita teknologi */}
      <PitaTeknologi />

      {/* ----------------------------------------------------------- Ajakan */}
      <section className="pb-16 sm:pb-24">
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
                <ButtonLink href="/#proyek" variant="primary" size="lg">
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

          <h1 className="judul mt-6 text-[2.1rem] text-balance sm:text-[2.9rem] xl:text-[3.5rem]">
            <span className="text-white">{tr("Tanpa ijon, tanpa tengkulak.", "No ijon, no middlemen.")}</span>{" "}
            <span className="tekan pe-[0.08em] text-[#9fdcae]">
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
            <ButtonLink href="/#proyek" variant="daun" size="lg">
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

/**
 * Empat panel cara kerja, bergaya bagian "Solutions" situs acuan: kepala dengan
 * judul dua warna dan rel langkah bertitik di kanan, lalu panel-panel yang
 * masing-masing membawa chip, penghitung, dan baris penunjuk panel berikutnya.
 * Rel-nya mengikuti posisi gulir, jadi titiknya menyala saat panelnya terlewati.
 */
/**
 * Empat pengaman sebagai korsel mendatar. Sengaja TIDAK memakai panggung sticky
 * bertinggi tetap: isinya lebih tinggi daripada layar pendek (mis. laptop 14"
 * pada zoom 100%) sehingga panelnya terpotong. Korsel biasa tidak terikat tinggi
 * layar sama sekali, jadi aman di semua ukuran dan tingkat zoom.
 */
/**
 * Empat pengaman sebagai panggung penuh layar yang digerakkan gulir, sekeluarga
 * dengan panggung Cara kerja tapi bernada lebih tenang: tanpa kisi kertas, garis
 * tipis, angka padat, dan bingkai berbayang lembut.
 *
 * Teksnya sengaja hidup di kolom kiri dan hanya visualnya yang dibingkai. Versi
 * sebelumnya menaruh judul, isi, dan visual di dalam satu panel, dan itulah yang
 * membuatnya tidak pernah muat satu layar.
 */
/** Empat pengaman: teks untuk kolom kiri, visual untuk bingkai kanan. */
const pengaman = () => [
  {
    chip: <PoweredBy items={[{ badge: "ERC-8004", label: tr("Agen #2544", "Agent #2544") }, { logo: "bnb", label: "BNB Smart Chain" }]} />,
    eyebrow: tr("Dua kunci", "Two keys"),
    ringkas: tr("Agen AI + koperasi", "AI agent + cooperative"),
    ikon: KeyRound,
    lanjut: tr("Begitu tahapnya lolos, hasil panennya dibagi menurut urutan yang sudah ditulis.", "Once a stage passes, the harvest is split in the order already written down."),
    lampiran: tr("Urutan pencairan per tahap", "Stage-by-stage release order"),
    rincian: [
      [tr("Pemeriksa", "Checkers"), tr("Agen AI + koperasi", "AI agent + cooperative")],
      [tr("Ambang", "Threshold"), tr("2 dari 2 setuju", "2 of 2 must agree")],
      [tr("Kalau ditolak", "If rejected"), tr("Dana tetap terkunci", "Funds stay locked")],
    ],
    judul: tr("Uang baru keluar kalau dua pihak setuju", "Money only moves when both sides agree"),
    isi: tr(
      "Agen AI memeriksa foto: lokasi GPS, tanggal, jenis tanaman, fase tumbuh, sampai cuaca 14 hari terakhir. Koperasi yang kenal lahannya ikut memastikan. Kalau salah satu menolak, dananya tetap terkunci.",
      "The AI agent checks each photo: GPS location, date, crop type, growth stage, even the last 14 days of weather. The cooperative, who knows the land, confirms too. If either one says no, the funds stay locked.",
    ),
    visual: (
      <div className="flex h-full min-h-0 flex-col justify-center gap-[clamp(0.75rem,2.5vh,1.75rem)] overflow-hidden p-[clamp(1rem,3vh,2rem)]">
        {/* Dua kunci memutar satu gembok: dua kartu pemeriksa dengan status
            setuju, dihubungkan garis ke gembok di tengah. Lebih terbaca sebagai
            mekanisme daripada dua kotak bersebelahan. */}
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-stretch gap-0">
          <span className="absolute inset-x-[18%] top-1/2 h-px -translate-y-1/2 bg-garis" aria-hidden />
          {[
            { ikon: Bot, nama: tr("Agen AI", "AI agent"), peran: tr("Kunci pertama", "First key") },
            null,
            { ikon: Users, nama: tr("Koperasi", "Cooperative"), peran: tr("Kunci kedua", "Second key") },
          ].map((sisi) =>
            sisi === null ? (
              <div key="gembok" className="relative z-10 flex flex-col items-center justify-center px-[clamp(0.5rem,1.6vw,1.25rem)]">
                <span className="grid size-[clamp(2.1rem,5.5vh,3rem)] place-items-center rounded-full bg-daun-tua text-white">
                  <Lock className="size-[clamp(0.85rem,2.2vh,1.15rem)]" aria-hidden />
                </span>
                <span className="mt-1.5 font-mono text-[clamp(0.5rem,1.1vh,0.62rem)] font-bold tracking-[0.14em] text-daun-tua tabular-nums">2/2</span>
              </div>
            ) : (
              <div
                key={sisi.nama}
                className="relative z-10 flex flex-col items-center gap-1.5 rounded-2xl border border-daun/25 bg-daun-lembut p-[clamp(0.55rem,1.8vh,1.1rem)] text-center"
              >
                <sisi.ikon className="size-[clamp(1rem,2.8vh,1.6rem)] text-daun" aria-hidden />
                <p className="text-[clamp(0.68rem,1.45vh,0.88rem)] leading-tight font-semibold text-tinta">{sisi.nama}</p>
                <p className="font-mono text-[clamp(0.45rem,1vh,0.58rem)] tracking-[0.14em] text-daun-tua/60 uppercase">{sisi.peran}</p>
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-daun px-2 py-0.5 text-[clamp(0.48rem,1.05vh,0.6rem)] font-semibold text-white">
                  <Check className="size-2.5" aria-hidden /> {tr("Setuju", "Approved")}
                </span>
              </div>
            ),
          )}
        </div>
        <div className="flex h-[clamp(2.25rem,6vh,3.25rem)] overflow-hidden rounded-2xl text-[clamp(0.65rem,1.5vh,0.875rem)] font-semibold">
          <div className="flex w-[40%] items-center justify-center bg-daun-tua text-white">{tr("Tanam", "Planting")} 40%</div>
          <div className="flex w-[35%] items-center justify-center bg-daun text-white">{tr("Tumbuh", "Growing")} 35%</div>
          <div className="flex w-[25%] items-center justify-center bg-daun-terang text-daun-tua">{tr("Pra-panen", "Pre-harvest")} 25%</div>
        </div>
        <p className="text-[clamp(0.6rem,1.3vh,0.75rem)] text-pretty text-redup">
          {tr(
            "Kalau ditolak tiga kali berturut-turut, admin yang memutuskan, dan keputusannya tercatat publik.",
            "If a stage is rejected three times in a row, the admin decides, and the decision is recorded publicly.",
          )}
        </p>
      </div>
    ),
  },
  {
    chip: <PoweredBy items={[{ logo: "solidity" }, { logo: "openzeppelin", label: "OpenZeppelin v5" }, { logo: "bnb" }]} />,
    eyebrow: tr("Bagi hasil", "Profit split"),
    ringkas: tr("Modal kembali dulu", "Capital returns first"),
    ikon: PieChart,
    lanjut: tr("Pembagian itu hanya berlaku kalau bukti lapangannya lolos penilaian agen.", "That split only applies if the field evidence passes the agent's check."),
    lampiran: tr("Simulasi proyek cabai merah", "Red chili project simulation"),
    rincian: [
      [tr("Urutan", "Order"), tr("Modal dulu, untung kemudian", "Capital first, profit after")],
      [tr("Pembagian", "Split"), tr("55% petani · 40% investor · 5% cadangan", "55% farmer · 40% investors · 5% reserve")],
      [tr("Ditulis di", "Written in"), tr("Smart contract, bukan perjanjian", "The smart contract, not a side deal")],
    ],
    judul: tr("Modal kembali dulu, baru untung dibagi", "Capital comes back first, then profit is shared"),
    isi: tr(
      "Contoh dari proyek demo cabai merah: modal 1.000\u00a0USDT, panen terjual 1.650\u00a0USDT, jadi untungnya 650\u00a0USDT.",
      "Example from the red chili demo project: 1,000\u00a0USDT of capital, the harvest sold for 1,650\u00a0USDT, so the profit is 650\u00a0USDT.",
    ),
    visual: (
      <div
        data-shown
        className="flex h-full min-h-0 flex-col justify-center gap-[clamp(0.75rem,2.5vh,1.75rem)] overflow-hidden p-[clamp(1rem,3vh,2rem)]"
      >
        {/* data-shown wajib: .grow-x menyusut ke scaleX(0) sampai leluhurnya
            ditandai, dan di panggung ini tidak ada komponen Reveal. */}
        <SplitBar />
        <dl className="grid grid-cols-2 gap-[clamp(0.5rem,1.8vh,1rem)] text-[clamp(0.65rem,1.5vh,0.875rem)]">
          {[
            ["bg-daun-tua", tr("Modal investor", "Investor capital"), tr("1.000 USDT kembali utuh", "1,000 USDT returned in full")],
            ["bg-daun", tr("Investor (40% untung)", "Investors (40% of profit)"), tr("260 USDT, imbal hasil 26%", "260 USDT, a 26% return")],
            ["bg-daun-terang", tr("Petani (55% untung)", "Farmer (55% of profit)"), tr("357,5 USDT di luar modal kerja", "357.5 USDT on top of working capital")],
            ["bg-daun/40", tr("Dana cadangan (5%)", "Reserve fund (5%)"), tr("32,5 USDT untuk musim gagal panen", "32.5 USDT for crop-failure seasons")],
          ].map(([warna, label, nilai]) => (
            <div key={label} className="flex gap-2.5">
              <span className={cn("mt-1 size-2.5 shrink-0 rounded-full", warna)} aria-hidden />
              <div className="min-w-0">
                <dt className="font-semibold text-tinta">{label}</dt>
                <dd className="text-redup">{nilai}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    ),
  },
  {
    chip: <PoweredBy items={[{ logo: "gemini", label: "Google Gemini" }]} />,
    eyebrow: tr("Mata agen", "Agent's eyes"),
    ringkas: tr("Foto dinilai Gemini", "Photos judged by Gemini"),
    ikon: ScanEye,
    gelap: true,
    lanjut: tr("Kalau petani mengaku gagal panen, alasannya diuji ke data cuaca.", "If a farmer reports a crop failure, the reason is tested against weather data."),
    lampiran: tr("Putusan Gemini atas foto bukti", "Gemini verdict on a proof photo"),
    judul: tr("Foto lahan dinilai, bukan sekadar diunggah", "Field photos are judged, not just uploaded"),
    isi: tr(
      "Agen mengirim foto bukti beserta konteks proyek ke Gemini dan meminta jawaban JSON yang ketat. Keputusan tetap di tangan aturan BagiPanen: keyakinan minimal 70%, komoditas dan fase harus cocok, ditambah cek GPS, tanggal, dan foto daur ulang.",
      "The agent sends the proof photo and the project context to Gemini and asks for a strict JSON answer. The decision still follows BagiPanen's rules: at least 70% confidence, the crop and stage must match, plus GPS, date, and recycled-photo checks.",
    ),
    visual: <GeminiVisionCard ringkas />,
  },
  {
    chip: <PoweredBy items={[{ logo: "openmeteo", label: "Open-Meteo" }]} />,
    eyebrow: tr("Saksi cuaca", "Weather witness"),
    ringkas: tr("Data Open-Meteo", "Open-Meteo data"),
    ikon: CloudRain,
    lanjut: tr("Keempat pengaman ini berlaku di tiap proyek, tanpa kecuali.", "All four safeguards apply to every project, without exception."),
    lampiran: tr("Curah hujan 14 hari dari Open-Meteo", "14 days of rainfall from Open-Meteo"),
    judul: tr("Klaim gagal panen dicek dengan data", "Crop-failure claims are checked against data"),
    isi: tr(
      "Agen membaca curah hujan dan suhu 14 hari di koordinat lahan dari Open-Meteo, gratis dan tanpa API key. Hujan di atas 100\u00a0mm sehari ditandai ekstrem, jadi alasan gagal panen bisa diuji dengan data.",
      "The agent reads 14 days of rainfall and temperature at the field's coordinates from Open-Meteo, free and without an API key. More than 100\u00a0mm of rain in a day is flagged as extreme, so a crop-failure claim can be tested against data.",
    ),
    visual: <OpenMeteoCard ringkas />,
  },
];

/**
 * Pengaman — panggung penuh layar digerakkan gulir, bergaya brutalis sesuai
 * arahan skill ui-ux-pro-max: sudut tajam, garis 2px yang terlihat, kisi kolom
 * tidak disembunyikan, tipografi tebal, dan blok pekat berkontras tinggi.
 *
 * Ruang kosong pada versi sebelumnya diisi dengan isi, bukan hiasan: tiap
 * pengaman kini membawa tiga baris rincian verifikasi. Itu sekaligus menutup
 * anti-pola "no verification, hidden progress" yang ditandai skill tersebut.
 */
/**
 * Pengaman — mengikuti susunan bagian Solutions situs acuan.
 *
 * Tiga hal yang membuat susunan itu bekerja, dan sebelumnya tidak ada di sini:
 * kepalanya diam (judul dua warna + rel langkah, hanya titik aktifnya yang
 * bergerak), panelnya meluncur ke kiri alih-alih bertukar di tempat, dan judul
 * beserta isinya hidup DI DALAM panel — kolom kiri hanya pengantar statis.
 */
function SolusiSection() {
  const reduced = useReducedMotion();
  const [ref, progress] = useScrollProgress<HTMLElement>(400);
  const daftar = pengaman();
  const n = daftar.length;
  const langkah = daftar.map((d) => ({ nama: d.eyebrow, sub: d.ringkas }));

  const jalan = Math.min(1, Math.max(0, (progress - 0.05) / 0.84));
  // Panel berhenti rata di tiap langkah lalu meluncur di sepertiga tengahnya.
  const pos = jalan * (n - 1);
  const ke = Math.min(n - 2, Math.floor(pos));
  const sisa = Math.min(1, Math.max(0, pos - ke));
  const luncur = sisa < 0.4 ? 0 : sisa > 0.78 ? 1 : (sisa - 0.4) / 0.38;
  const geser = reduced ? 0 : Math.min(n - 1, ke + luncur);
  const aktif = reduced ? 0 : Math.round(geser);

  return (
    <section id="pengaman" ref={ref} className="relative bg-dasar" style={{ height: `${n * 100}svh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[clamp(4.5rem,8vh,5.5rem)] pb-[clamp(1rem,3vh,2rem)]">
        {/* Kepala tetap: judul dua warna di kiri, rel langkah di kanan. */}
        <Container className="shrink-0">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <div className="max-w-xl">
              <div className="label-baris mb-4 lg:mb-5">
                <span className="label-pil label-atas text-tinta">{tr("Pengaman", "Safeguards")}</span>
              </div>
              <h2 className="judul-sedang text-[clamp(1.6rem,4.2vh,2.6rem)]">
                <span className="text-tinta">{tr("Dikunci. Diperiksa. Dibagi.", "Locked. Checked. Shared.")}</span>{" "}
                <span className="text-redup/55">{tr("Empat pengaman, satu kontrak.", "Four safeguards, one contract.")}</span>
              </h2>
            </div>
            <div className="hidden w-full lg:block lg:max-w-lg">
              <RelLangkah langkah={langkah} aktif={aktif} />
            </div>
          </div>
        </Container>

        <Container className="mt-[clamp(1rem,3vh,2.25rem)] grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12">
          {/* Kolom kiri statis: pengantar dan penanda alur. */}
          <div className="hidden min-h-0 flex-col justify-between lg:flex">
            <p className="text-[clamp(0.78rem,1.6vh,0.95rem)] leading-relaxed text-pretty text-redup">
              {tr(
                "Uangmu tidak dititipkan ke siapa pun. Tiap tahap punya pemeriksanya sendiri, dan tahap berikutnya baru terbuka setelah tahap sebelumnya lolos.",
                "Your money is not handed to anyone. Each stage has its own checker, and the next stage only opens once the previous one passes.",
              )}
            </p>
            <div className="label-baris">
              <span className="label-atas shrink-0 text-redup">{tr("Gulir untuk mengikuti alurnya", "Scroll to follow the flow")}</span>
            </div>
          </div>

          {/* Rel panel yang meluncur. Panel terakhir sengaja menjorok ke kanan. */}
          <div className="-mx-4 min-h-0 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            <div
              data-rel-pengaman
              className="flex h-full min-h-0 snap-x snap-mandatory gap-6 lg:snap-none lg:transition-transform lg:duration-500 lg:ease-out"
              style={{ ["--i" as string]: geser }}
            >
              {daftar.map((d, i) => (
                <article
                  key={d.eyebrow}
                  aria-hidden={i !== aktif}
                  className={cn(
                    // Panel yang keluar tetap pekat. Kalau diredupkan, teks kolom
                    // kiri menembus panel saat relnya meluncur dan terlihat kotor.
                    "flex h-full w-[min(44rem,88vw)] min-h-0 shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] border p-[clamp(1rem,2.6vh,1.75rem)]",
                    d.gelap ? "border-daun-tua bg-daun-tua text-white" : "border-garis bg-dasar-kartu",
                  )}
                >
                  <div className="flex shrink-0 items-center justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[clamp(0.62rem,1.3vh,0.78rem)] font-medium",
                        d.gelap ? "bg-white/10 text-white" : "bg-daun-lembut text-daun-tua",
                      )}
                    >
                      <d.ikon className={cn("size-3.5", d.gelap ? "text-daun-terang" : "text-daun")} aria-hidden /> {d.eyebrow}
                    </span>
                    <span className={cn("shrink-0 font-mono text-[clamp(0.58rem,1.2vh,0.72rem)] tracking-widest tabular-nums", d.gelap ? "text-white/45" : "text-redup/70")}>
                      {String(i + 1).padStart(2, "0")} <span className="opacity-50">/</span> {String(n).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className={cn("judul-sedang mt-[clamp(0.6rem,1.8vh,1.25rem)] shrink-0 text-[clamp(1.3rem,3.6vh,2.25rem)]", d.gelap ? "text-white" : "text-tinta")}>
                    {d.judul}
                  </h3>
                  <p className={cn("mt-[clamp(0.3rem,1vh,0.75rem)] max-w-2xl shrink-0 text-[clamp(0.72rem,1.5vh,0.92rem)] leading-relaxed text-pretty", d.gelap ? "text-white/70" : "text-redup")}>
                    {d.isi}
                  </p>

                  <div className="mt-[clamp(0.5rem,1.6vh,1.25rem)] min-h-0 flex-1 overflow-hidden">{d.visual}</div>

                  {/* Tiga fakta verifikasi, hanya pada panel yang visualnya longgar.
                      Panel 3 dan 4 visualnya sudah padat, jadi dilewati. */}
                  {d.rincian && (
                    <dl className={cn("mt-[clamp(0.4rem,1.3vh,1rem)] grid shrink-0 grid-cols-3 gap-[clamp(0.5rem,1.5vw,1.25rem)] border-t pt-[clamp(0.4rem,1.2vh,0.85rem)]", d.gelap ? "border-white/15" : "border-garis")}>
                      {d.rincian.map(([k, v]) => (
                        <div key={k} className="min-w-0">
                          <dt className={cn("truncate font-mono text-[clamp(0.45rem,1vh,0.6rem)] tracking-[0.14em] uppercase", d.gelap ? "text-white/45" : "text-redup/80")}>{k}</dt>
                          <dd className={cn("mt-0.5 text-[clamp(0.65rem,1.35vh,0.82rem)] leading-snug font-medium text-pretty", d.gelap ? "text-white" : "text-tinta")}>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className={cn("mt-[clamp(0.5rem,1.4vh,1rem)] flex shrink-0 items-start gap-3 border-t pt-[clamp(0.4rem,1.2vh,0.85rem)]", d.gelap ? "border-white/15" : "border-garis")}>
                    <span
                      className={cn(
                        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                        d.gelap ? "bg-white/10 text-daun-terang" : "bg-daun-lembut text-daun",
                      )}
                      aria-hidden
                    >
                      <ArrowRight className="size-3" />
                    </span>
                    <p className={cn("text-[clamp(0.68rem,1.4vh,0.85rem)] leading-relaxed", d.gelap ? "text-white/65" : "text-redup")}>
                      <span className={cn("font-semibold", d.gelap ? "text-white" : "text-tinta")}>
                        {i < n - 1 ? `${tr("Lalu", "Next")}, ${daftar[i + 1].eyebrow}.` : `${tr("Tutup", "End")}.`}
                      </span>{" "}
                      {d.lanjut}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </section>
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
    <section className="pita-wadah relative overflow-hidden py-10 sm:py-14" aria-label={tr("Teknologi yang dipakai", "Technologies used")}>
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
    <section id="kenapa" ref={ref} className="relative h-[230svh] bg-dasar text-tinta">
      <div className="sticky top-20 flex min-h-[calc(100svh-5rem)] items-center py-[clamp(1rem,2.5vh,1.75rem)] lg:top-16 lg:min-h-[calc(100svh-4rem)]">
        <div className="pola-bedengan absolute inset-0" aria-hidden />
        <Container className="relative">
          <div className="label-baris mb-[clamp(0.75rem,2vh,1.5rem)] max-w-5xl">
            <span className="label-pil label-atas text-tinta">{tr("Kenapa BagiPanen", "Why BagiPanen")}</span>
          </div>
          {paragraphs.map((words, p) => (
            <p
              key={p}
              className={cn(
                "judul-sedang max-w-5xl text-[clamp(1.6rem,3.5vh+0.65rem,3.5rem)] leading-[1.24]",
                p > 0 && "mt-[clamp(0.75rem,2.2vh,1.5rem)]",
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
              <span className="label-pil label-atas shrink-0 text-tinta">{tr("Cara kerja", "How it works")}</span>
            </div>
            <p className="shrink-0 font-mono text-[clamp(0.55rem,1.2vh,0.7rem)] tracking-[0.2em] text-redup tabular-nums">
              {String(aktif + 1).padStart(2, "0")} <span className="text-redup/40">/</span> {String(n).padStart(2, "0")}
            </p>
          </div>

          {/* Isi: teks kiri, visual kanan */}
          <div className="grid min-h-0 items-center gap-[clamp(1rem,3vh,2.5rem)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-[clamp(2rem,4vw,4rem)]">
            <div key={`teks-${aktif}`} className="tahap-masuk flex min-h-0 flex-col justify-center overflow-hidden">
              <p className="label-atas text-daun">{musim[aktif]}</p>
              <h3 className="judul mt-[clamp(0.5rem,1.6vh,1rem)] text-[clamp(1.6rem,5vh,3.2rem)] text-tinta">{s.title}</h3>
              <p className="mt-[clamp(0.5rem,1.4vh,1rem)] max-w-md text-[clamp(0.78rem,1.65vh,1rem)] leading-relaxed text-pretty text-redup">
                {s.body}
              </p>
            </div>

            <div
              key={`visual-${aktif}`}
              className="tahap-masuk relative hidden h-full min-h-0 w-full overflow-hidden rounded-[1.25rem] border border-garis bg-dasar-kartu lg:block [&_.how-panel]:h-full [&_.how-panel]:min-h-0 [&_.how-panel]:rounded-none [&_.how-panel]:rotate-0"
            >
              <StepVisual index={aktif} active />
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

/** Bar pembagian hasil (contoh PRD); memanjang saat induk ber-`data-shown`. */
function SplitBar() {
  return (
    <div className="grow-x flex h-12 overflow-hidden rounded-2xl text-xs font-semibold sm:text-sm">
      <div className="flex w-[60.6%] items-center justify-center bg-daun-tua text-white">{tr("Modal 1.000", "Capital 1,000")}</div>
      <div className="flex w-[15.8%] items-center justify-center bg-daun text-white">260</div>
      <div className="flex w-[21.7%] items-center justify-center bg-daun-terang text-daun-tua">{tr("357,5", "357.5")}</div>
      <div className="w-[1.9%] bg-daun/40" title={tr("Dana cadangan 32,5", "Reserve fund 32.5")} />
    </div>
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


