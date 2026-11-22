"use client";

import { tr } from "@/lib/i18n";
import { ArrowRight, Bot, Check, CloudRain, KeyRound, Lock, PieChart, ScanEye, Users } from "lucide-react";
import { PoweredBy } from "@/components/BrandLogos";
import { GeminiVisionCard, OpenMeteoCard } from "@/components/TechCards";
import { Reveal } from "@/components/scroll";
import { ButtonLink, Container, cn } from "@/components/ui";

/**
 * Halaman Pengaman sebagai berkas teknis, bukan panggung gulir.
 *
 * Versi sebelumnya mewarisi panggung sticky dari beranda: empat layar penuh
 * yang gulirnya dikunci, dan di layar sempit berubah jadi korsel mendatar.
 * Untuk halaman yang berdiri sendiri itu memaksa orang menggulir empat layar
 * hanya untuk membaca empat hal, dan tampilannya kembar dengan panggung Proses
 * bisnis di beranda.
 *
 * Susunan sekarang: kepala gelap seperti sampul berkas, lalu empat lapis yang
 * digulir biasa dengan kolom teks yang melekat dan visual bergantian sisi, dan
 * ditutup tabel ringkasan yang menjejerkan keempatnya untuk dibandingkan.
 */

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
    rincian: [
      [tr("Pemeriksa", "Checker"), tr("Gemini Vision", "Gemini Vision")],
      [tr("Ambang", "Threshold"), tr("Keyakinan minimal 70%", "At least 70% confidence")],
      [tr("Kalau tidak cocok", "If it does not match"), tr("Komoditas atau fase salah, ditolak", "Wrong crop or stage, rejected")],
    ],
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
    rincian: [
      [tr("Sumber", "Source"), tr("Open-Meteo, 14 hari terakhir", "Open-Meteo, the last 14 days")],
      [tr("Ambang", "Threshold"), tr("Hujan di atas 100 mm sehari", "More than 100 mm of rain in a day")],
      [tr("Dipakai untuk", "Used for"), tr("Menguji klaim gagal panen", "Testing crop-failure claims")],
    ],
    judul: tr("Klaim gagal panen dicek dengan data", "Crop-failure claims are checked against data"),
    isi: tr(
      "Agen membaca curah hujan dan suhu 14 hari di koordinat lahan dari Open-Meteo, gratis dan tanpa API key. Hujan di atas 100\u00a0mm sehari ditandai ekstrem, jadi alasan gagal panen bisa diuji dengan data.",
      "The agent reads 14 days of rainfall and temperature at the field's coordinates from Open-Meteo, free and without an API key. More than 100\u00a0mm of rain in a day is flagged as extreme, so a crop-failure claim can be tested against data.",
    ),
    visual: <OpenMeteoCard ringkas />,
  },
];

export default function PengamanPage() {
  const daftar = pengaman();
  const n = daftar.length;

  return (
    <>
      {/* Sampul berkas: gelap, karena halaman ini soal mengunci. */}
      <section className="relative overflow-hidden bg-daun-tua text-white">
        <div
          className="absolute inset-0 bg-[radial-gradient(45%_60%_at_85%_-10%,rgb(87_199_106/0.22),transparent_70%),repeating-linear-gradient(90deg,transparent_0,transparent_63px,rgb(255_255_255/0.04)_63px,rgb(255_255_255/0.04)_64px)]"
          aria-hidden
        />
        <Container className="relative pt-14 pb-14 sm:pt-20 sm:pb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-daun-terang uppercase">
            <Lock className="size-3" aria-hidden /> {tr("Pengaman", "Safeguards")}
          </span>
          <h1 className="judul mt-6 max-w-3xl text-[2.3rem] text-balance sm:text-[3.3rem]">
            {tr("Dikunci. Diperiksa. Dibagi.", "Locked. Checked. Shared.")}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-white/70">
            {tr(
              "Uangmu tidak dititipkan ke siapa pun. Tiap tahap punya pemeriksanya sendiri, dan tahap berikutnya baru terbuka setelah tahap sebelumnya lolos.",
              "Your money is not handed to anyone. Each stage has its own checker, and the next stage only opens once the previous one passes.",
            )}
          </p>

          {/* Daftar isi berkas. Tiap butir melompat ke lapisnya. */}
          <ol className="mt-10 grid gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {daftar.map((d, i) => (
              <li key={d.eyebrow} className="min-w-0">
                <a href={`#lapis-${i + 1}`} className="group block">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-white/40 tabular-nums">
                    {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  </span>
                  <span className="judul-kecil mt-1.5 flex items-center gap-2 text-base text-white transition group-hover:text-daun-terang">
                    <d.ikon className="size-4 shrink-0 text-daun-terang" aria-hidden /> {d.eyebrow}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-white/55">{d.ringkas}</span>
                </a>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Empat lapis, digulir biasa. Kolom teks melekat selama visualnya lewat. */}
      {daftar.map((d, i) => (
        <section key={d.eyebrow} id={`lapis-${i + 1}`} className="scroll-mt-20 border-b border-garis bg-dasar py-12 sm:py-16">
          <Container>
            <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
              <div className={cn("min-w-0 lg:sticky lg:top-24", i % 2 === 1 && "lg:order-last")}>
                <div className="flex items-baseline gap-4">
                  <span className="judul text-[3.2rem] leading-none text-daun/25 tabular-nums sm:text-[4rem]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-daun-lembut px-3 py-1 text-xs font-medium text-daun-tua">
                    <d.ikon className="size-3.5 text-daun" aria-hidden /> {d.eyebrow}
                  </span>
                </div>
                <h2 className="judul-sedang mt-5 text-[1.7rem] text-balance text-tinta sm:text-[2.2rem]">{d.judul}</h2>
                <p className="mt-4 max-w-xl text-pretty text-redup">{d.isi}</p>
                <div className="mt-6">{d.chip}</div>

                {d.rincian && (
                  <dl className="mt-7 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-garis pt-5 sm:grid-cols-3">
                    {d.rincian.map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="font-mono text-[9.5px] tracking-[0.14em] text-redup/70 uppercase">{k}</dt>
                        <dd className="mt-1 text-sm leading-snug text-pretty text-tinta">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <p className="mt-6 flex items-start gap-2.5 text-sm leading-relaxed text-redup">
                  <ArrowRight className="mt-1 size-3.5 shrink-0 text-daun" aria-hidden />
                  <span>
                    <span className="font-semibold text-tinta">
                      {i < n - 1 ? `${tr("Lalu", "Next")}, ${daftar[i + 1].eyebrow}.` : `${tr("Tutup", "End")}.`}
                    </span>{" "}
                    {d.lanjut}
                  </span>
                </p>
              </div>

              <Reveal className="min-w-0">
                <figure
                  className={cn(
                    "overflow-hidden rounded-[1.5rem] border",
                    d.gelap ? "border-daun-tua bg-daun-tua" : "border-garis bg-dasar-kartu",
                  )}
                >
                  <div className="h-[clamp(19rem,48vh,27rem)]">{d.visual}</div>
                  <figcaption
                    className={cn(
                      "border-t px-5 py-3 font-mono text-[10.5px] tracking-wide",
                      d.gelap ? "border-white/15 text-white/50" : "border-garis text-redup/80",
                    )}
                  >
                    {d.lampiran}
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </Container>
        </section>
      ))}

      {/* Ringkasan: keempat lapis dijejerkan supaya bisa dibandingkan sekaligus.
          Di bawah sm tabelnya runtuh jadi tumpukan yang isinya mengulang empat
          lapis di atasnya, jadi di layar sempit ia disembunyikan saja. */}
      <section className="hidden bg-dasar py-14 sm:block sm:py-16">
        <Container>
          <h2 className="judul-sedang text-[1.6rem] text-tinta sm:text-[2rem]">
            {tr("Empat pengaman, satu kontrak", "Four safeguards, one contract")}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-pretty text-redup">
            {tr(
              "Keempatnya berlaku di tiap proyek, tanpa kecuali, dan aturannya tertulis di kontrak yang sama.",
              "All four apply to every project, without exception, and the rules are written into the same contract.",
            )}
          </p>

          <div className="mt-7 overflow-hidden rounded-[1.25rem] border border-garis bg-dasar-kartu">
            {daftar.map((d, i) => (
              <div
                key={d.eyebrow}
                className={cn(
                  "grid gap-x-6 gap-y-3 px-5 py-5 sm:grid-cols-[minmax(0,11rem)_repeat(3,minmax(0,1fr))] sm:items-start",
                  i > 0 && "border-t border-garis",
                )}
              >
                <p className="judul-kecil flex items-center gap-2 text-sm text-tinta">
                  <span className="font-mono text-[10px] text-redup/60 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <d.ikon className="size-4 text-daun" aria-hidden />
                  {d.eyebrow}
                </p>
                {(d.rincian ?? []).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-redup/70 uppercase">{k}</p>
                    <p className="mt-0.5 text-sm leading-snug text-pretty text-tinta">{v}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-dasar pb-16 sm:pb-20">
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
