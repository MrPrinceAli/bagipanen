"use client";

import { tr } from "@/lib/i18n";
import { Bot, Lock, LockOpen, Sprout, Users } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import heroImage from "@/public/hero-lahan.jpg";
import { cn } from "./ui";

/**
 * Empat panel "Cara kerja", masing-masing bergaya berbeda (formulir kertas, neon fintech, tanah &
 * tunas, neo-brutalist). Animasi dikendalikan CSS di globals.css (.how-*): berjalan saat `on`
 * (visual menempel di desktop) atau saat panel muncul di layar (Reveal, di HP). Angka = contoh PRD.
 */
type PanelProps = { on: boolean; terbuka?: boolean };
const onAttr = (on: boolean) => (on ? "" : undefined);

/* ---------------------------------------------------------- 1 · Formulir kertas */
function ProposalPanel({ on }: PanelProps) {
  const rows = [
    [tr("Komoditas", "Crop"), tr("Cabai merah", "Red chili")],
    [tr("Lokasi", "Location"), "Cikajang, Garut"],
    [tr("Luas lahan", "Land area"), tr("0,5 ha", "0.5 ha")],
    [tr("Butuh modal", "Capital needed"), tr("1.000 USDT", "1,000 USDT")],
    [tr("Perkiraan jual", "Expected sales"), tr("1.650 USDT", "1,650 USDT")],
  ];
  return (
    <div data-on={onAttr(on)} className="how-panel how-paper relative h-full min-h-[22rem] rounded-[1.75rem] p-4 pl-10 text-[#3b2a14] sm:-rotate-1 sm:p-8 sm:pl-20 sm:min-h-[27rem]">
      <span className="how-clip absolute -top-4 left-9 rotate-[8deg]" aria-hidden />
      <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-[#6b5a35] uppercase">{tr("Formulir pengajuan · No. 007", "Proposal form · No. 007")}</p>
      <p className="mt-2 font-display text-2xl font-semibold">{tr("Modal tanam cabai merah", "Red chili crop funding")}</p>
      <div className="mt-5 grid grid-cols-[1fr_auto] items-start gap-4">
        <dl className="flex flex-col gap-2.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline gap-2">
              <dt className="w-16 shrink-0 font-mono text-[10px] tracking-wider text-[#6b5a35]/80 uppercase sm:w-28">{k}</dt>
              <dd className="flex-1 border-b border-dotted border-[#6b5a35]/50 pb-0.5 font-display text-lg leading-none italic">{v}</dd>
            </div>
          ))}
        </dl>
        <figure className="w-24 rotate-[5deg] bg-white p-1.5 pb-5 shadow-[0_12px_24px_-10px_rgb(0_0_0/0.45)] sm:w-32">
          <Image src={heroImage} alt="" sizes="128px" placeholder="blur" className="aspect-square w-full object-cover" />
          <figcaption className="mt-1 text-center font-display text-[11px] italic">{tr("lahan awal", "the field today")}</figcaption>
        </figure>
      </div>
      <p className="mt-6 font-display text-sm text-[#5c3b20] italic">
        {tr("Tanda tangan petani:", "Farmer's signature:")} <span className="ml-1 font-semibold not-italic [font-family:cursive]">Darto</span>
      </p>
      <div className="how-stamp absolute right-6 bottom-6 rounded-xl border-[3px] border-double border-red-700 px-3 py-1.5 text-center font-mono text-sm leading-tight font-black tracking-widest text-red-700 uppercase mix-blend-multiply">
        {tr("Direview", "Reviewed")}
        <br />
        {tr("admin", "by admin")}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- 2 · Neon fintech */
function FundingPanel({ on, terbuka }: PanelProps) {
  const investors = [
    { name: "Rina", amt: "500", hue: "from-emas-300 to-emas-600" },
    { name: "Budi", amt: "300", hue: "from-hutan-300 to-hutan-600" },
    { name: "Sari", amt: "200", hue: "from-sky-300 to-sky-600" },
  ];
  return (
    <div
      data-on={onAttr(on)}
      className={cn(
        "how-panel relative flex h-full flex-col overflow-hidden",
        terbuka ? "min-h-0 bg-transparent px-6 text-tinta shadow-none sm:px-8" : "how-neon min-h-[27rem] rounded-[1.75rem] p-6 text-white sm:p-8",
      )}
    >
      <p className={cn("flex items-center gap-2 font-mono text-[11px] tracking-[0.25em] uppercase", terbuka ? "text-redup" : "text-white/60")}>
        <span className="relative flex size-2">
          <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-70", terbuka ? "bg-daun-terang" : "bg-hutan-300")} />
          <span className={cn("relative inline-flex size-2 rounded-full", terbuka ? "bg-daun" : "bg-hutan-300")} />
        </span>
        {tr("Pool pendanaan · live onchain", "Funding pool · live onchain")}
      </p>
      <div className="my-auto grid items-center gap-7 py-6 sm:grid-cols-[auto_1fr]">
        <div className="relative mx-auto">
          <div className="how-ring grid size-48 place-items-center rounded-full">
            <div className={cn("grid size-[10.4rem] place-items-center rounded-full text-center", terbuka ? "bg-dasar" : "bg-[#04110b] shadow-[inset_0_0_30px_rgb(87_199_106/0.15)]")}>
              <div>
                <p className="font-display text-4xl font-semibold tracking-tight">{tr("1.000", "1,000")}</p>
                <p className={cn("font-mono text-[10px] tracking-widest uppercase", terbuka ? "text-redup" : "text-white/50")}>{tr("USDT terkumpul", "USDT raised")}</p>
                <p className={cn("mt-1 text-sm font-semibold", terbuka ? "text-daun" : "text-emas-300")}>100%</p>
              </div>
            </div>
          </div>
          {[
            { t: "+500 BPS", cls: "-top-3 left-0", d: "0s" },
            { t: "+300 BPS", cls: "top-[42%] -left-4", d: "0.8s" },
            { t: "+200 BPS", cls: "-bottom-3 left-6", d: "1.6s" },
          ].map((k) => (
            <span
              key={k.t}
              className={cn("how-token absolute rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold backdrop-blur", terbuka ? "border border-daun/30 bg-daun-lembut text-daun-tua" : "border border-emas-300/40 bg-emas-300/15 text-emas-200", k.cls)}
              style={{ animationDelay: k.d }}
            >
              {k.t}
            </span>
          ))}
        </div>
        <ul className="flex flex-col gap-2.5">
          {investors.map((v) => (
            <li key={v.name} className={cn("flex items-center justify-between rounded-2xl px-3.5 py-2.5", terbuka ? "border border-garis bg-dasar-kartu" : "border border-white/10 bg-white/[0.04] backdrop-blur")}>
              <span className="flex items-center gap-2.5">
                <span className={cn("grid size-7 place-items-center rounded-full bg-linear-to-br text-xs font-bold text-hutan-950", v.hue)}>{v.name[0]}</span>
                <span className="font-semibold">{v.name}</span>
              </span>
              <span className={cn("font-mono text-xs", terbuka ? "text-redup" : "text-white/70")}>
                {v.amt} USDT <span className={terbuka ? "text-redup/50" : "text-white/35"}>→</span> <span className={terbuka ? "text-daun" : "text-emas-300"}>{v.amt} BPS</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className={cn("font-mono text-[11px]", terbuka ? "text-redup" : "text-white/45")}>{tr("1 USDT = 1 token porsi (BPS) · tidak bisa dipindahtangankan", "1 USDT = 1 share token (BPS) · non-transferable")}</p>
    </div>
  );
}

/* ---------------------------------------------------------- 3 · Tanah & tunas */
function ReleasePanel({ on, terbuka }: PanelProps) {
  const rows = [
    { name: tr("Pra-panen", "Pre-harvest"), pct: "25%", ai: true, coop: false, delay: "1.5s" },
    { name: tr("Tumbuh", "Growing"), pct: "35%", ai: true, coop: true, delay: "1s" },
    { name: tr("Tanam", "Planting"), pct: "40%", ai: true, coop: true, delay: "0.5s" },
  ];
  const leaf = (y: number, d: string): CSSProperties => ({ transitionDelay: d, transformOrigin: `50px ${y}px` });
  return (
    <div
      data-on={onAttr(on)}
      className={cn(
        "how-panel relative h-full overflow-hidden",
        terbuka ? "min-h-0 bg-transparent shadow-none" : "how-soil min-h-[27rem] rounded-[1.75rem] p-5 sm:p-6",
      )}
    >
      <p className="relative font-mono text-[11px] font-bold tracking-[0.25em] text-hutan-800 uppercase">{tr("Lahan · pencairan bertahap", "Field · staged release")}</p>
      <svg viewBox="0 0 100 400" className="absolute top-12 bottom-4 left-3 h-[calc(100%-4rem)] w-20 sm:left-6 sm:w-24" aria-hidden>
        <g stroke="#c9a87a" strokeOpacity="0.55" strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M50 395 C40 400 30 410 22 420 M50 395 C60 402 70 410 80 418 M50 395 V425" />
        </g>
        <path className="how-stem" d="M50 398 C47 340 56 300 50 250 C44 200 57 160 50 115 C46 85 52 60 50 34" stroke="#2c6a48" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g fill="#3d855d">
          <path className="how-leaf" style={leaf(300, "0.6s")} d="M50 300 C34 288 20 294 12 310 C28 318 42 314 50 300 Z" />
          <path className="how-leaf" style={leaf(285, "0.75s")} d="M51 285 C66 272 80 276 88 292 C72 300 58 298 51 285 Z" />
          <path className="how-leaf" style={leaf(190, "1.1s")} d="M50 190 C34 178 20 184 12 200 C28 208 42 204 50 190 Z" />
          <path className="how-leaf" style={leaf(172, "1.25s")} d="M51 172 C66 160 80 164 88 180 C72 188 58 186 51 172 Z" />
          <path className="how-leaf" style={leaf(80, "1.6s")} d="M50 80 C36 70 24 74 18 88 C32 94 44 92 50 80 Z" />
        </g>
        <g>
          <path className="how-leaf" style={leaf(60, "1.9s")} d="M54 60 C62 62 66 72 63 84 C61 90 57 90 57 86 C58 78 57 70 52 66 Z" fill="#c0392b" />
          <path className="how-leaf" style={leaf(48, "2.05s")} d="M46 48 C38 50 34 60 37 72 C39 78 43 78 43 74 C42 66 43 58 48 54 Z" fill="#e05540" />
        </g>
      </svg>
      <ul className="relative ml-20 flex h-[calc(100%-2rem)] flex-col justify-around gap-2 pt-2 sm:ml-28">
        {rows.map((r) => (
          <li key={r.name} className="how-row rounded-2xl bg-white/90 px-3.5 py-2.5 shadow-[0_8px_20px_-12px_rgb(0_0_0/0.5)] backdrop-blur" style={{ transitionDelay: r.delay }}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-hutan-950">
                {r.name} <span className="font-normal text-stone-500">· {r.pct}</span>
              </p>
              <span className={cn("text-[11px] font-bold tracking-wide uppercase", r.coop ? "text-hutan-600" : "text-emas-700")}>{r.coop ? tr("Cair", "Released") : tr("Menunggu", "Waiting")}</span>
            </div>
            <div className="mt-1.5 flex gap-1.5 text-[11px] font-semibold">
              {[
                { icon: Bot, label: "AI", ok: r.ai },
                { icon: Users, label: tr("Koperasi", "Co-op"), ok: r.coop },
              ].map(({ icon: Icon, label, ok }) => (
                <span key={label} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5", ok ? "bg-hutan-100 text-hutan-800" : "bg-emas-100 text-emas-800")}>
                  <Icon className="size-3" aria-hidden /> {label}
                  {ok ? <LockOpen className="size-3" aria-hidden /> : <Lock className="size-3" aria-hidden />}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------- 4 · Neo-brutalist */
function SplitPanel({ on, terbuka }: PanelProps) {
  const tiles = [
    // Empat warna yang benar-benar berbeda rona, bukan empat tingkat hijau.
    // Satu bagian satu warna, jadi donat dan kepingnya bisa dibaca berpasangan.
    { label: tr("Modal investor", "Investor capital"), value: tr("1.000", "1,000"), cls: "bg-[#14532d] text-white", tilt: "-2deg", d: "0.35s" },
    { label: tr("Untung investor", "Investor profit"), value: "260", cls: "bg-[#0f766e] text-white", tilt: "1.5deg", d: "0.5s" },
    { label: tr("Untung petani", "Farmer profit"), value: tr("357,5", "357.5"), cls: "bg-[#eab308] text-[#2a1f02]", tilt: "1deg", d: "0.65s" },
    { label: tr("Dana cadangan", "Reserve fund"), value: tr("32,5", "32.5"), cls: "bg-[#c2410c] text-white", tilt: "-1.5deg", d: "0.8s" },
  ];
  return (
    <div
      data-on={onAttr(on)}
      className={cn(
        "how-panel relative flex h-full flex-col text-hutan-950",
        terbuka ? "min-h-0 bg-transparent shadow-none" : "how-brutal min-h-[27rem] rounded-[1.25rem] p-6 sm:p-7",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-3xl leading-none font-black tracking-tight uppercase">
          {tr("Bagi", "Profit")}
          <br />
          {tr("hasil", "split")}
        </p>
        <span className="rotate-6 border-[3px] border-hutan-950 bg-hutan-950 px-2.5 py-1 font-mono text-xs font-black tracking-widest text-[#eab308] uppercase shadow-[4px_4px_0_#eab308]">
          {tr("Otomatis!", "Automatic!")}
        </span>
      </div>
      <div className="my-auto grid items-center gap-7 py-6 sm:grid-cols-[auto_1fr]">
        <div
          className="how-donut relative mx-auto size-44 sm:size-48 rounded-full border-[3px] border-hutan-950 shadow-[6px_6px_0_#0b1d15]"
          style={{ background: "conic-gradient(#14532d 0 60.6%, #0f766e 0 76.4%, #eab308 0 98.1%, #c2410c 0)" }}
        >
          <div className="absolute inset-[24%] grid place-items-center rounded-full border-[3px] border-hutan-950 bg-[#f4f5f1] text-center">
            <div>
              <p className="font-display text-2xl leading-none font-black">{tr("1.650", "1,650")}</p>
              <p className="font-mono text-[9px] font-bold tracking-widest uppercase">USDT</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (
            <div key={t.label} className={cn("how-tile rounded-lg p-3", t.cls)} style={{ "--tilt": t.tilt, animationDelay: t.d } as CSSProperties}>
              <p className="font-mono text-[9px] font-black tracking-wider uppercase opacity-80">{t.label}</p>
              <p className="font-display text-[1.7rem] leading-tight font-black">{t.value}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="font-mono text-[11px] font-bold">{tr("Modal kembali dulu → untung: 55% petani · 40% investor · 5% cadangan", "Capital back first → profit: 55% farmer · 40% investors · 5% reserve")}</p>
    </div>
  );
}

const PANELS = [ProposalPanel, FundingPanel, ReleasePanel, SplitPanel];

export function StepVisual({ index, active, terbuka }: { index: number; active: boolean; terbuka?: boolean }) {
  const Panel = PANELS[index];
  // Panelnya dipasang ulang tiap tahap berganti, jadi kalau langsung ber-data-on
  // tidak ada perubahan yang bisa ditransisikan dan animasinya terlewat. Nyalakan
  // satu frame setelah terpasang supaya tumbuhnya benar-benar terlihat.
  // Pembungkusnya di halaman sudah ber-key per tahap, jadi komponen ini terpasang
  // ulang dan state-nya mulai dari false tanpa perlu direset di dalam effect.
  const [nyala, setNyala] = useState(false);
  useEffect(() => {
    let kedua = 0;
    const pertama = requestAnimationFrame(() => {
      kedua = requestAnimationFrame(() => setNyala(active));
    });
    return () => {
      cancelAnimationFrame(pertama);
      cancelAnimationFrame(kedua);
    };
  }, [index, active]);
  return <Panel on={nyala} terbuka={terbuka} />;
}

/** Lencana nomor langkah, bergaya sesuai panelnya. */
export function StepBadge({ index }: { index: number }) {
  const n = String(index + 1).padStart(2, "0");
  if (index === 0)
    return (
      <span className="inline-block -rotate-3 rounded-md border-2 border-dashed border-red-700/80 px-2.5 py-1 font-mono text-xs font-black tracking-[0.2em] text-red-700 uppercase">
        {tr("Langkah", "Step")} {n}
      </span>
    );
  if (index === 1)
    return (
      <span className="inline-block rounded-full bg-[#04110b] px-3 py-1 font-mono text-xs font-bold tracking-[0.2em] text-emas-300 uppercase shadow-[0_0_18px_rgb(237_197_106/0.45)] ring-1 ring-emas-300/40">
        {tr("Langkah", "Step")} {n}
      </span>
    );
  if (index === 2)
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-hutan-100 px-3 py-1 text-xs font-bold tracking-[0.15em] text-hutan-800 uppercase ring-1 ring-hutan-200">
        <Sprout className="size-3.5" aria-hidden /> {tr("Langkah", "Step")} {n}
      </span>
    );
  return (
    <span className="inline-block border-2 border-hutan-950 bg-emas-300 px-2.5 py-1 font-mono text-xs font-black tracking-[0.2em] text-hutan-950 uppercase shadow-[3px_3px_0_#0b1d15]">
      {tr("Langkah", "Step")} {n}
    </span>
  );
}
