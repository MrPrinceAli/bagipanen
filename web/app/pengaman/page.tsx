"use client";

import { tr } from "@/lib/i18n";
import { ArrowRight, Bot, Check, CloudRain, KeyRound, Lock, PieChart, ScanEye, Users } from "lucide-react";
import { PoweredBy } from "@/components/BrandLogos";
import { GeminiVisionCard, OpenMeteoCard } from "@/components/TechCards";
import { useEffect, useState } from "react";
import { useReducedMotion, useScrollProgress } from "@/components/scroll";
import { ButtonLink, Container, cn, RelLangkah } from "@/components/ui";

/**
 * Halaman Pengaman. Sebelumnya panggung ini tinggal di beranda, tapi empat
 * layar gulir terkunci di tengah beranda membuat orang yang cuma ingin melihat
 * proyek harus melewatinya dulu. Sebagai halaman sendiri ia tetap utuh, dan
 * beranda kembali ringkas.
 */
export default function PengamanPage() {
  return (
    <>
      <SolusiSection />
      <section className="bg-dasar py-14 sm:py-20">
        <Container>
          <div className="flex flex-col gap-5 border-t border-garis pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <h2 className="judul-sedang text-[1.75rem] text-tinta sm:text-[2.25rem]">
                {tr("Aturannya begitu. Angkanya bisa kamu cek sendiri.", "Those are the rules. You can check the numbers yourself.")}
              </h2>
              <p className="mt-3 text-pretty text-redup">
                {tr(
                  "Tiap pencairan, putusan agen, dan pembagian hasil tercatat di kontrak. Halaman transparansi membacanya langsung dari chain.",
                  "Every release, agent verdict, and profit split is recorded in the contract. The transparency page reads them straight from the chain.",
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <ButtonLink href="/transparansi" variant="daun">
                {tr("Lihat aliran dana", "See the fund flow")} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/agent" variant="garis">
                {tr("Agen pemeriksa", "Verifier agent")}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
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
/**
 * Tinggi header situs. Panggung ini melekat di `top: 0`, sementara header
 * juga melekat di sana, jadi tanpa ukuran yang benar layar pertamanya
 * menggantung di bawah tepi layar sebanyak tinggi header.
 */
function useTinggiHeader() {
  const [tinggi, setTinggi] = useState(0);
  useEffect(() => {
    const el = document.querySelector("header");
    if (!el) return;
    const ukur = () => setTinggi(el.getBoundingClientRect().height);
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return tinggi;
}

function SolusiSection() {
  const atas = useTinggiHeader();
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
    <section id="pengaman" ref={ref} className="relative bg-dasar" style={{ height: `${n * 100}svh`, marginTop: -atas }}>
      <div
        className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-[clamp(1rem,3vh,2rem)]"
        style={{ paddingTop: `calc(${atas}px + clamp(0.75rem, 2.5vh, 1.5rem))` }}
      >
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
