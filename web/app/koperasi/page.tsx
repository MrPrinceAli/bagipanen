"use client";

import { tr } from "@/lib/i18n";
import { ArrowRight, Bot, Lock, ShieldCheck, Users } from "lucide-react";
import { isAddressEqual } from "viem";
import Image from "next/image";
import { KoperasiLogo } from "@/components/KoperasiLogo";
import lumbung from "@/public/hero/koperasi-lumbung.jpg";
import { AddressLink } from "@/components/common";
import { Reveal } from "@/components/scroll";
import { ButtonLink, Container, EmptyState, Loading } from "@/components/ui";
import { useCampaignList } from "@/lib/campaigns";
import { useFarmerDirectory } from "@/lib/registry";

/**
 * Halaman koperasi dibangun di sekitar lambangnya.
 *
 * Yang membedakan satu koperasi dari yang lain bukan angka, melainkan nama dan
 * lambangnya, jadi halaman ini lapang, terpusat, dan bergambar. Itu kebalikan
 * dari halaman petani, yang padat, rata kiri, dan penuh angka berkolom.
 *
 * Ruang kerja koperasi yang terkunci peran ada di /koperasi/ruang.
 */
export default function KoperasiPage() {
  const { data, isLoading } = useFarmerDirectory();
  const { data: campaigns } = useCampaignList();
  const koperasi = data?.cooperatives ?? [];
  const petani = data?.farmers ?? [];
  const totalProyek = koperasi.reduce(
    (n, c) => n + (campaigns ?? []).filter((x) => isAddressEqual(x.cooperative, c.address)).length,
    0,
  );

  const peran = [
    {
      ikon: Users,
      judul: tr("Mendaftarkan", "They register"),
      isi: tr("Petani anggotanya didaftarkan ke registri, lengkap dengan alamat dompetnya.", "Member farmers are registered on chain, wallet address and all."),
    },
    {
      ikon: ShieldCheck,
      judul: tr("Memeriksa", "They check"),
      isi: tr("Lahannya ditengok langsung, dan hasil pemeriksaannya jadi kunci kedua pencairan.", "They visit the field themselves, and their verdict becomes the second key for releasing funds."),
    },
    {
      ikon: ArrowRight,
      judul: tr("Menjual", "They sell"),
      isi: tr("Hasil panennya dibantu dijual, lalu notanya diunggah sebagai bukti.", "They help sell the harvest, then upload the receipt as proof."),
    },
  ];

  return (
    <>
      {/* Kepala halaman terpusat, dengan lambang sebagai pembukanya. */}
      <section className="relative overflow-hidden bg-dasar">
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_-10%,rgb(87_199_106/0.17),transparent_70%)]" aria-hidden />
        <Container className="relative flex flex-col items-center pt-12 pb-28 text-center sm:pt-16 sm:pb-32">
          <span className="label-pil label-atas text-tinta">{tr("Mitra", "Partners")}</span>
          <h1 className="judul mt-5 max-w-3xl text-[2.2rem] text-balance sm:text-[3.1rem]">
            {tr("Koperasi pendamping", "Partner cooperatives")}
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-redup">
            {tr(
              "Koperasi mendaftarkan petani anggotanya, memeriksa lahan sebagai kunci kedua pencairan setelah agen AI, lalu membantu penjualan hasil panennya.",
              "Cooperatives register their member farmers, check the field as the second key for releasing funds after the AI agent, then help sell the harvest.",
            )}
          </p>
          {koperasi.length > 0 && (
            <div className="mt-9 flex -space-x-3" aria-hidden>
              {koperasi.slice(0, 7).map((c) => (
                <KoperasiLogo key={c.address} nama={c.name} className="size-12 rounded-full bg-dasar-kartu shadow-soft ring-2 ring-dasar" />
              ))}
            </div>
          )}
          <div className="mt-7">
            <ButtonLink href="/petani" variant="garis">
              {tr("Lihat petani anggotanya", "See their member farmers")} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Pita gelap: perannya, diagram dua kunci, lalu angkanya. */}
      <section className="bg-dasar pb-14">
        <Container>
          <div className="relative">
            {/* Siluet lumbung desa menembus batas kartu: mulai di atas kartu,
                berhenti tepat di tengahnya. Tepi fotonya sengaja dibiarkan
                siku di atas kartu yang bersudut bulat — tabrakan bentuk itu
                yang membuatnya terbaca sebagai lapisan, bukan hiasan. */}
            <div
              className="pointer-events-none absolute inset-x-0 -top-[clamp(8rem,22vh,13rem)] z-10 h-[calc(50%+clamp(8rem,22vh,13rem))] [mask-image:linear-gradient(to_top,black_70%,transparent)]"
              aria-hidden
            >
              <Image
                src={lumbung}
                alt=""
                fill
                sizes="(min-width: 1280px) 1216px, 100vw"
                placeholder="blur"
                className="object-cover object-[50%_46%] opacity-[0.19] grayscale brightness-[0.9] contrast-[1.35]"
              />
            </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-daun-tua px-6 py-10 text-white sm:px-10 sm:py-12">
            {/* z-20: isi kartu duduk di atas lapisan foto, jadi tulisannya
                tetap tajam sementara fotonya tetap menembus batas kartu. */}
            <div className="relative z-20 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:items-center lg:gap-14">
              <div className="min-w-0">
                <p className="label-atas text-daun-terang">{tr("Perannya", "Their role")}</p>
                <h2 className="judul-sedang mt-3 text-[1.7rem] text-balance sm:text-[2.1rem]">
                  {tr("Kunci kedua pencairan ada di koperasi", "The second key for releasing funds sits with the cooperative")}
                </h2>
                <ol className="mt-7 grid gap-5 sm:grid-cols-3">
                  {peran.map((p, i) => (
                    <li key={p.judul} className="min-w-0 border-t border-white/15 pt-4">
                      <span className="flex items-center gap-2">
                        <p.ikon className="size-4 text-daun-terang" aria-hidden />
                        <span className="font-mono text-[10px] tracking-[0.16em] text-white/50 tabular-nums">0{i + 1}</span>
                      </span>
                      <p className="judul-kecil mt-2 text-base text-white">{p.judul}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-pretty text-white/65">{p.isi}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Diagram dua kunci: agen AI dan koperasi memutar satu gembok. */}
              <div className="flex items-stretch justify-center">
                <div className="flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.06] p-4 text-center">
                  <Bot className="size-5 text-daun-terang" aria-hidden />
                  <p className="text-sm font-semibold text-white">{tr("Agen AI", "AI agent")}</p>
                  <p className="font-mono text-[9px] tracking-[0.14em] text-white/45 uppercase">{tr("kunci pertama", "first key")}</p>
                </div>
                <div className="flex shrink-0 flex-col items-center justify-center px-3">
                  <span className="grid size-9 place-items-center rounded-full bg-daun-terang text-daun-tua">
                    <Lock className="size-4" aria-hidden />
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-bold text-white/70 tabular-nums">2/2</span>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-daun-terang/40 bg-daun-terang/15 p-4 text-center">
                  <ShieldCheck className="size-5 text-daun-terang" aria-hidden />
                  <p className="text-sm font-semibold text-white">{tr("Koperasi", "Cooperative")}</p>
                  <p className="font-mono text-[9px] tracking-[0.14em] text-white/45 uppercase">{tr("kunci kedua", "second key")}</p>
                </div>
              </div>
            </div>

            <dl className="relative z-20 mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
              {[
                [tr("Koperasi terdaftar", "Registered cooperatives"), data ? koperasi.length : "…"],
                [tr("Petani anggota", "Member farmers"), data ? petani.length : "…"],
                [tr("Proyek didampingi", "Projects supported"), campaigns ? totalProyek : "…"],
              ].map(([label, nilai]) => (
                <div key={label as string} className="min-w-0">
                  <dt className="label-atas text-white/50">{label}</dt>
                  <dd className="judul-sedang mt-1 text-[1.8rem] tabular-nums text-white sm:text-[2.2rem]">{nilai}</dd>
                </div>
              ))}
            </dl>
          </div>
          </div>
        </Container>
      </section>

      {/* Dinding lambang. */}
      <section className="bg-dasar pb-20">
        <Container>
          <div className="mb-6 flex flex-col items-center text-center">
            <h2 className="judul-sedang text-[1.6rem] text-tinta sm:text-[2rem]">{tr("Semua koperasi pendamping", "Every partner cooperative")}</h2>
            <p className="mt-2 max-w-md text-sm text-pretty text-redup">
              {tr(
                "Tiap koperasi memegang kunci kedua pencairan, dan alamat dompetnya bisa kamu cek sendiri di penjelajah blok.",
                "Each cooperative holds the second key for releasing funds, and you can check its wallet address yourself on the block explorer.",
              )}
            </p>
          </div>

          {isLoading ? (
            <Loading>{tr("Membaca registri koperasi…", "Reading the cooperative registry…")}</Loading>
          ) : koperasi.length === 0 ? (
            <EmptyState icon={ShieldCheck} title={tr("Belum ada koperasi terdaftar", "No cooperatives registered yet")} />
          ) : (
            <Reveal className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {koperasi.map((c) => {
                const anggota = petani.filter((f) => f.cooperative && isAddressEqual(f.cooperative, c.address)).length;
                const proyek = (campaigns ?? []).filter((x) => isAddressEqual(x.cooperative, c.address)).length;
                return (
                  <article
                    key={c.address}
                    className="group flex h-full flex-col items-center gap-3 rounded-[1.5rem] border border-garis bg-dasar-kartu p-5 text-center transition hover:-translate-y-0.5 hover:border-daun/35 hover:shadow-lift"
                  >
                    <KoperasiLogo nama={c.name} className="size-16 transition duration-500 group-hover:scale-105" />
                    <p className="judul-kecil text-[0.95rem] leading-snug text-balance text-tinta">{c.name}</p>
                    <p className="font-mono text-[10.5px] tracking-wide text-redup/80 tabular-nums">
                      {tr(`${anggota} anggota · ${proyek} proyek`, `${anggota} members · ${proyek} projects`)}
                    </p>
                    <AddressLink address={c.address} className="mt-auto pt-1 text-[11px] text-redup/70" />
                  </article>
                );
              })}
            </Reveal>
          )}
        </Container>
      </section>
    </>
  );
}
