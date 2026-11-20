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
  HandCoins,
  Landmark,
  Scale,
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
import { StepBadge, StepVisual } from "@/components/HowItWorksVisuals";
import { GeminiVisionCard, OpenMeteoCard } from "@/components/TechCards";
import { HeroLatar } from "@/components/HeroLatar";
import { Reveal, useReducedMotion, useScrollProgress } from "@/components/scroll";
import { ButtonLink, Card, Container, cn, EmptyState, Notice, PanelLanjut, PanelNomor, RelLangkah, SectionTitle, Skeleton, Stat } from "@/components/ui";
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

      {/* ------------------------------------------------------- Angka */}
      <section className="bg-dasar pb-16 text-tinta sm:pb-20">
        <Container className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              icon: HandCoins,
              label: tr("Dana tersalurkan", "Funds deployed"),
              value: campaigns ? formatUsdt(totalFunded) : "…",
              sub: campaigns ? `USDT · ${tr("sekitar", "about")} ${formatRupiah(totalFunded)}` : tr("memuat dari blockchain", "loading from the blockchain"),
            },
            {
              icon: Wheat,
              label: tr("Proyek aktif", "Active projects"),
              value: campaigns ? activeCount : "…",
              sub: campaigns
                ? tr(`cari dana atau berjalan, dari ${visible.length} proyek`, `funding or running, out of ${visible.length} projects`)
                : tr("memuat…", "loading…"),
            },
            {
              icon: Landmark,
              label: tr("Dana cadangan", "Reserve fund"),
              value: reserve === undefined ? "…" : formatUsdt(reserve),
              sub: tr("USDT untuk kompensasi gagal panen", "USDT to compensate crop failures"),
            },
            {
              icon: Users,
              label: tr("Petani", "Farmers"),
              value: regs ? regs.farmers.length : "…",
              sub: regs ? tr(`didampingi ${regs.cooperatives.length} koperasi`, `supported by ${regs.cooperatives.length} cooperatives`) : tr("memuat…", "loading…"),
            },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <Stat icon={s.icon} label={s.label} value={s.value} sub={s.sub} />
            </Reveal>
          ))}
        </Container>
        <Container className="mt-8">
          <Reveal>
            <ul
              aria-label={tr("Teknologi yang dipakai", "Technologies used")}
              className="flex flex-wrap justify-center gap-2"
            >
              {TECH_STACK.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-garis bg-dasar-kartu px-3 py-1.5 text-xs font-medium text-redup"
                >
                  <Icon className="size-3.5 text-daun" aria-hidden /> {label}
                </li>
              ))}
            </ul>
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
function SolusiSection() {
  const reduced = useReducedMotion();
  const [ref, progress] = useScrollProgress<HTMLElement>();
  const langkah = [
    { nama: tr("Dua kunci", "Two keys"), sub: tr("Agen AI + koperasi", "AI agent + cooperative") },
    { nama: tr("Bagi hasil", "Profit split"), sub: tr("Modal kembali dulu", "Capital returns first") },
    { nama: tr("Mata agen", "Agent's eyes"), sub: tr("Foto dinilai Gemini", "Photos judged by Gemini") },
    { nama: tr("Saksi cuaca", "Weather witness"), sub: tr("Data Open-Meteo", "Open-Meteo data") },
  ];
  const n = langkah.length;
  const jalan = Math.min(1, Math.max(0, (progress - 0.06) / 0.82));
  // Panel berhenti rata di tiap langkah, lalu meluncur di sepertiga tengah
  // segmennya. Tanpa jeda ini panel ikut bergeser terus dan jarang terlihat utuh.
  const pos = jalan * (n - 1);
  const ke = Math.min(n - 2, Math.floor(pos));
  const sisa = Math.min(1, Math.max(0, pos - ke));
  const luncur = sisa < 0.42 ? 0 : sisa > 0.78 ? 1 : (sisa - 0.42) / 0.36;
  const geser = reduced ? 0 : Math.min(n - 1, ke + luncur);
  const aktif = reduced ? 0 : Math.round(geser);

  return (
    <section ref={ref} className="relative h-[320svh] bg-dasar">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-hidden">
        <Container className="w-full">
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <div className="max-w-xl">
              <div className="label-baris mb-4">
                <span className="label-pil label-atas text-tinta">{tr("Pengaman", "Safeguards")}</span>
              </div>
              <h2 className="judul-sedang text-[1.9rem] sm:text-[2.4rem]">
                <span className="text-tinta">{tr("Dikunci. Diperiksa. Dibagi.", "Locked. Checked. Shared.")}</span>{" "}
                <span className="text-redup/55">{tr("Empat pengaman, satu kontrak.", "Four safeguards, one contract.")}</span>
              </h2>
            </div>
            <div className="w-full lg:max-w-md">
              <RelLangkah langkah={langkah} aktif={aktif} />
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-12">
            <div className="hidden flex-col justify-between lg:flex">
              <p className="text-pretty text-redup">
                {tr(
                  "Uangmu tidak dititipkan ke siapa pun. Tiap tahap punya pemeriksanya sendiri, dan tahap berikutnya baru terbuka setelah tahap sebelumnya lolos.",
                  "Your money is not handed to anyone. Each stage has its own checker, and the next stage only opens once the previous one passes.",
                )}
              </p>
              <div className="label-baris mt-10">
                <span className="label-atas shrink-0 text-redup">{tr("Gulir untuk mengikuti alurnya", "Scroll to follow the flow")}</span>
              </div>
            </div>

            {/* Rel panel yang bergeser ke kiri mengikuti posisi gulir. */}
            <div className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:overflow-hidden lg:px-0">
              <div
                className="flex snap-x snap-mandatory gap-6 lg:snap-none lg:transition-transform lg:duration-300 lg:ease-out"
                style={{ ["--i" as string]: geser }}
                data-geser
              >
          <div className="w-[min(46rem,86vw)] shrink-0 snap-start lg:w-[var(--panel)]">
            <Card className="flex h-full flex-col gap-6 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <PoweredBy items={[{ badge: "ERC-8004", label: tr("Agen #2544", "Agent #2544") }, { logo: "bnb", label: "BNB Smart Chain" }]} />
                <PanelNomor ke={1} dari={4} />
              </div>
              <div>
                <div className="label-baris"><span className="label-pil label-atas text-tinta">{tr("Dua kunci pencairan", "Two-key release")}</span></div>
                <h2 className="judul-sedang mt-3 text-[2.1rem] text-tinta sm:text-[2.6rem]">{tr("Uang baru keluar kalau dua pihak setuju", "Money only moves when both sides agree")}</h2>
                <p className="mt-2 text-pretty text-redup">
                  {tr(
                    "Agen AI memeriksa foto: lokasi GPS, tanggal, jenis tanaman, fase tumbuh, sampai cuaca 14 hari terakhir. Koperasi yang kenal lahannya ikut memastikan. Kalau salah satu menolak, dananya tetap terkunci.",
                    "The AI agent checks each photo: GPS location, date, crop type, growth stage, even the last 14 days of weather. The cooperative, who knows the land, confirms too. If either one says no, the funds stay locked.",
                  )}
                </p>
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex flex-col items-center gap-2 rounded-2xl bg-daun-lembut p-4 text-center">
                  <Bot className="size-6 text-daun" aria-hidden />
                  <p className="text-sm font-semibold text-tinta">{tr("Agen AI", "AI agent")}</p>
                </div>
                <span className="judul-kecil text-2xl text-daun">+</span>
                <div className="flex flex-col items-center gap-2 rounded-2xl bg-daun-lembut p-4 text-center">
                  <Users className="size-6 text-daun" aria-hidden />
                  <p className="text-sm font-semibold text-tinta">{tr("Koperasi", "Cooperative")}</p>
                </div>
              </div>
              <div className="mt-auto">
                <div className="grow-x flex h-12 overflow-hidden rounded-2xl text-sm font-semibold">
                  <div className="flex w-[40%] items-center justify-center bg-daun-tua text-white">{tr("Tanam", "Planting")} 40%</div>
                  <div className="flex w-[35%] items-center justify-center bg-daun text-white">{tr("Tumbuh", "Growing")} 35%</div>
                  <div className="flex w-[25%] items-center justify-center bg-daun-terang text-daun-tua">{tr("Pra-panen", "Pre-harvest")} 25%</div>
                </div>
                <p className="mt-2 text-xs text-pretty text-redup">
                  {tr(
                    "Kalau ditolak tiga kali berturut-turut, admin yang memutuskan, dan keputusannya tercatat publik.",
                    "If a stage is rejected three times in a row, the admin decides, and the decision is recorded publicly.",
                  )}
                </p>
              </div>
              <PanelLanjut judul={tr("Lalu bagi hasil.", "Next, the split.")}>
                {tr("Modal investor kembali utuh dulu, baru sisanya dibagi.", "Investor capital returns in full first, then the rest is shared.")}
              </PanelLanjut>
            </Card>
          </div>
          <div className="w-[min(46rem,86vw)] shrink-0 snap-start lg:w-[var(--panel)]">
            <Card className="flex h-full flex-col gap-6 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <PoweredBy items={[{ logo: "solidity" }, { logo: "openzeppelin", label: "OpenZeppelin v5" }, { logo: "bnb" }]} />
                <PanelNomor ke={2} dari={4} />
              </div>
              <div>
                <div className="label-baris"><span className="label-pil label-atas text-tinta">{tr("Bagi hasil", "Profit sharing")}</span></div>
                <h2 className="judul-sedang mt-3 text-[2.1rem] text-tinta sm:text-[2.6rem]">{tr("Modal kembali dulu, baru untung dibagi", "Capital comes back first, then profit is shared")}</h2>
                <p className="mt-2 text-pretty text-redup">
                  {tr(
                    "Contoh dari proyek demo cabai merah: modal 1.000\u00a0USDT, panen terjual 1.650\u00a0USDT, jadi untungnya 650\u00a0USDT.",
                    "Example from the red chili demo project: 1,000\u00a0USDT of capital, the harvest sold for 1,650\u00a0USDT, so the profit is 650\u00a0USDT.",
                  )}
                </p>
              </div>
              <SplitBar />
              <dl className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ["bg-daun-tua", tr("Modal investor", "Investor capital"), tr("1.000 USDT kembali utuh", "1,000 USDT returned in full")],
                  ["bg-daun", tr("Investor (40% untung)", "Investors (40% of profit)"), tr("260 USDT, imbal hasil 26%", "260 USDT, a 26% return")],
                  ["bg-daun-terang", tr("Petani (55% untung)", "Farmer (55% of profit)"), tr("357,5 USDT di luar modal kerja", "357.5 USDT on top of working capital")],
                  ["bg-daun/40", tr("Dana cadangan (5%)", "Reserve fund (5%)"), tr("32,5 USDT untuk musim gagal panen", "32.5 USDT for crop-failure seasons")],
                ].map(([color, label, value]) => (
                  <div key={label} className="flex gap-2.5">
                    <span className={cn("mt-1 size-3 shrink-0 rounded-full", color)} aria-hidden />
                    <div>
                      <dt className="font-semibold text-tinta">{label}</dt>
                      <dd className="text-redup">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <PanelLanjut judul={tr("Lalu mata agennya.", "Next, the agent's eyes.")}>
                {tr("Foto lahan dinilai Gemini sebelum dana tahap berikutnya cair.", "Field photos are judged by Gemini before the next stage is released.")}
              </PanelLanjut>
            </Card>
          </div>
          <div className="w-[min(46rem,86vw)] shrink-0 snap-start lg:w-[var(--panel)]">
            <GeminiVisionCard nomor={3} dari={4} />
          </div>
          <div className="w-[min(46rem,86vw)] shrink-0 snap-start lg:w-[var(--panel)]">
            <OpenMeteoCard nomor={4} dari={4} />
          </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}

/** Foto pil kecil yang menyatu di dalam kalimat besar, urut sesuai penanda [1] [2] [3]. */
const FOTO_KALIMAT = [fotoSawah, fotoSidrap, fotoJagung];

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

const facts = () => [
  { value: "55%", label: tr("untung untuk petani", "profit to the farmer") },
  { value: tr("3 tahap", "3 stages"), label: tr("pencairan terverifikasi", "verified releases") },
  { value: "100%", label: tr("refund jika target gagal", "refund if the target fails") },
];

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
  const factsShown = reduced || progress > 0.8;

  return (
    <section id="kenapa" ref={ref} className="relative h-[230svh] bg-dasar text-tinta">
      <div className="sticky top-28 flex h-[calc(100svh-7rem)] items-center overflow-hidden lg:top-16 lg:h-[calc(100svh-4rem)]">
        <div className="pola-bedengan absolute inset-0" aria-hidden />
        <Container className="relative">
          <div className="label-baris mb-6 max-w-5xl sm:mb-8">
            <span className="label-pil label-atas text-tinta">{tr("Kenapa BagiPanen", "Why BagiPanen")}</span>
          </div>
          {paragraphs.map((words, p) => (
            <p
              key={p}
              className={cn(
                "judul-sedang max-w-4xl text-[1.45rem] leading-[1.28] min-[400px]:text-[1.7rem] min-[400px]:leading-[1.3] sm:text-4xl sm:leading-[1.25] lg:text-[2.75rem]",
                p > 0 && "mt-4 sm:mt-6",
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
          <dl
            className={cn(
              "mt-6 grid max-w-3xl grid-cols-3 gap-3 transition duration-700 sm:mt-10 sm:gap-6",
              factsShown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
            )}
          >
            {facts().map((f) => (
              <div key={f.label} className="border-l border-daun/35 pl-3 sm:pl-4">
                <dt className="judul-sedang text-2xl tabular-nums text-daun sm:text-4xl">{f.value}</dt>
                <dd className="mt-1 text-xs leading-snug text-balance text-redup sm:text-sm">{f.label}</dd>
              </div>
            ))}
          </dl>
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
const SCENES = [
  { bg: "scene-paper", title: "text-[#2c1d0c]", body: "text-[#4a3418]", num: "text-[#2c1d0c]/[0.09]", nav: "dark" },
  { bg: "scene-neon", title: "text-white", body: "text-white/70", num: "text-daun-terang/[0.07]", nav: "light" },
  { bg: "scene-field", title: "text-tinta", body: "text-hutan-900/80", num: "text-hutan-900/[0.08]", nav: "dark" },
  { bg: "scene-brutal", title: "text-tinta", body: "text-tinta/80", num: "text-transparent [-webkit-text-stroke:3px_rgb(11_29_21/0.2)]", nav: "dark" },
] as const;

/**
 * Cara kerja sebagai pengalaman layar penuh: panggung menempel selama 4 layar gulir; tiap langkah
 * adalah adegan dengan latarnya sendiri yang menyapu naik menutupi adegan sebelumnya. Panel
 * bergerak sedikit mengikuti gulir, dan navigasi titik di kanan bisa diklik untuk lompat.
 */
function HowItWorks() {
  const reduced = useReducedMotion();
  const [ref, progress] = useScrollProgress<HTMLDivElement>(400);
  const STEPS = steps();
  const n = STEPS.length;
  const active = Math.min(n - 1, Math.floor(progress * n));
  const local = progress * n - active;
  const lightNav = SCENES[active].nav === "light";

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (span * (i + 0.2)) / n, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="cara-kerja" className="scroll-mt-24 bg-white">
      <Container className="pt-16 pb-10 sm:pt-24 sm:pb-14">
        <Reveal>
          <SectionTitle
            eyebrow={tr("Cara kerja", "How it works")}
            description={tr(
              "Tidak ada perantara yang memegang uangmu. Semua aturan main sudah ditulis di smart\u00a0contract sejak awal.",
              "No middleman holds your money. All the rules are written into the smart\u00a0contract from day one.",
            )}
          >
            {tr("Dari lahan sampai bagi hasil", "From the field to the profit split")}
          </SectionTitle>
        </Reveal>
      </Container>

      <div ref={ref} className="relative" style={{ height: `${n * 100}svh` }}>
        <div className="sticky top-28 h-[calc(100svh-7rem)] overflow-hidden lg:top-16 lg:h-[calc(100svh-4rem)]">
          {STEPS.map((s, i) => {
            const t = SCENES[i];
            const state = i === active ? "on" : i < active ? "past" : "next";
            return (
              <div
                key={s.title}
                data-state={state}
                aria-hidden={i !== active}
                className={cn("scene absolute inset-0", t.bg)}
                style={{ zIndex: i + 1 }}
              >
                <span
                  aria-hidden
                  className={cn("scene-number pointer-events-none absolute -right-2 -bottom-4 font-[family-name:var(--font-judul)] font-bold select-none sm:-right-6 sm:-bottom-10", t.num)}
                >
                  0{i + 1}
                </span>
                <Container className="relative grid h-full grid-cols-1 content-center items-center gap-5 py-5 pr-12 sm:gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:pr-20">
                  <div>
                    <StepBadge index={i} />
                    <h3 className={cn("judul mt-3 text-3xl sm:mt-5 sm:text-5xl xl:text-6xl", t.title)}>
                      {s.title}
                    </h3>
                    <p className={cn("mt-3 max-w-md text-sm leading-relaxed text-pretty sm:mt-5 sm:text-lg", t.body)}>{s.body}</p>
                  </div>
                  <div
                    className="mx-auto w-full max-w-xl transition-transform duration-300 ease-out max-sm:[&_.how-panel]:min-h-[20rem] max-sm:[&_.how-panel]:p-4"
                    style={i === active && !reduced ? { transform: `translateY(${(0.5 - local) * 48}px)` } : undefined}
                  >
                    <StepVisual index={i} active={i === active} />
                  </div>
                </Container>
              </div>
            );
          })}

          {/* Navigasi titik: posisi langkah & lompat langsung */}
          <nav aria-label={tr("Langkah cara kerja", "How-it-works steps")} className="absolute top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col gap-2.5 sm:right-6">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => jump(i)}
                aria-label={`${tr("Langkah", "Step")} ${i + 1}: ${s.title}`}
                aria-current={i === active ? "step" : undefined}
                className="group flex items-center justify-end gap-2"
              >
                <span
                  className={cn(
                    "hidden text-xs font-semibold whitespace-nowrap opacity-0 transition group-hover:opacity-100 lg:inline",
                    i === active && "opacity-100",
                    lightNav ? "text-white/80" : "text-tinta/70",
                  )}
                >
                  {s.title}
                </span>
                <span
                  className={cn(
                    "block rounded-full transition-all duration-500",
                    i === active ? "h-8 w-2.5" : "size-2.5",
                    lightNav ? (i === active ? "bg-daun-terang" : "bg-white/35") : i === active ? "bg-daun" : "bg-daun/30",
                  )}
                />
              </button>
            ))}
          </nav>

          {/* Garis progres di dasar panggung */}
          <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-black/10">
            <div className={cn("h-full transition-[width] duration-150", lightNav ? "bg-daun-terang" : "bg-daun")} style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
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


