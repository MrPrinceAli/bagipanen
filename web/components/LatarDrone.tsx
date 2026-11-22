"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";
import { tr } from "@/lib/i18n";
import { cn } from "./ui";
import fotoSawah from "@/public/drone-sawah.jpg";
import fotoTerasering from "@/public/drone-terasering.jpg";
import fotoPetak from "@/public/drone-petak.jpg";
import fotoNgadas from "@/public/drone-ngadas.jpg";

type Foto = { src: StaticImageData; tempat: string; oleh: string; lisensi: string; gerak: string };

/** Empat rekaman udara lahan petani Indonesia, semuanya berlisensi bebas. */
const FOTO: Foto[] = [
  { src: fotoSawah, tempat: tr("Sawah Ubud, Bali", "Rice fields in Ubud, Bali"), oleh: "Artem Beliaikin", lisensi: "CC0", gerak: "lintas-kiri" },
  { src: fotoTerasering, tempat: tr("Terasering di kaki gunung", "Terraces at the foot of a mountain"), oleh: "RahmadHimawan Photography", lisensi: "CC BY-SA 4.0", gerak: "lintas-turun" },
  { src: fotoPetak, tempat: tr("Petak sayur berundak", "Stepped vegetable plots"), oleh: "Naila Fathinah", lisensi: "CC BY-SA 4.0", gerak: "lintas-kanan" },
  { src: fotoNgadas, tempat: tr("Ladang Ngadas, Jawa Timur", "Ngadas fields, East Java"), oleh: "Ivuvisual", lisensi: "CC BY-SA 4.0", gerak: "lintas-miring" },
];

const TAHAN_MS = 8000;

/**
 * Latar halaman masuk: rekaman udara lahan petani yang berganti sendiri.
 * Tiap foto didorong maju pelan seperti drone yang melayang, lalu menyilang
 * ke foto berikutnya. Kabut tipis di tepi layar menjaga kartu masuk tetap
 * terbaca, dan indikator di bawah memberi tahu ada berapa foto.
 */
export function LatarDrone() {
  const [ke, setKe] = useState(0);
  const [jalan, setJalan] = useState(true);
  // Foto dipasang satu per satu. Memasang keempatnya sekaligus berarti dua
  // megabyte gambar diunduh sebelum orang sempat menekan apa pun, dan halaman
  // masuk terasa berat justru karena hiasannya.
  const [siap, setSiap] = useState<number[]>([0]);

  useEffect(() => {
    if (!jalan) return;
    const t = setTimeout(() => setKe((i) => (i + 1) % FOTO.length), TAHAN_MS);
    return () => clearTimeout(t);
  }, [ke, jalan]);

  // Foto berikutnya disiapkan di pertengahan tayangan foto sekarang, jadi
  // silangnya tetap mulus tanpa mengunduh semuanya di muka.
  useEffect(() => {
    const pasang = (i: number) => setSiap((d) => (d.includes(i) ? d : [...d, i]));
    pasang(ke);
    if (!jalan) return;
    const t = setTimeout(() => pasang((ke + 1) % FOTO.length), TAHAN_MS / 2);
    return () => clearTimeout(t);
  }, [ke, jalan]);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cek = () => setJalan(!m.matches);
    cek();
    m.addEventListener("change", cek);
    return () => m.removeEventListener("change", cek);
  }, []);

  const kini = FOTO[ke];

  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        {FOTO.map((f, i) =>
          !siap.includes(i) ? null : (
          <div
            key={f.oleh}
            className={cn(
              "absolute inset-0 transition-opacity duration-[1400ms] ease-in-out",
              i === ke ? "opacity-100" : "opacity-0",
            )}
          >
            {/* Tiap foto punya geraknya sendiri — melintas ke kiri, turun,
                ke kanan, lalu memiring — dan semuanya memakai skala tetap,
                jadi tidak ada satu pun yang terbaca sebagai zoom. */}
            <div className={cn("absolute inset-0", i === ke && f.gerak)}>
              <Image src={f.src} alt="" fill priority={i === 0} quality={85} sizes="100vw" placeholder="blur" className="object-cover" />
            </div>
          </div>
          ),
        )}
        <div className="drone-awan absolute -inset-[25%]" />
        <div className="absolute inset-0 bg-[radial-gradient(130%_95%_at_50%_45%,transparent_30%,rgb(244_245_241/0.45)_72%,rgb(244_245_241/0.85)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-dasar/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-dasar/80 to-transparent" />
      </div>

      {/* Indikator foto + kredit pemotretnya. Di layar sempit didorong naik
          supaya tidak bertabrakan dengan tombol tanya di pojok kanan bawah. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-4 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/60 px-2.5 py-2 ring-1 ring-white/60 backdrop-blur-md">
          {FOTO.map((f, i) => (
            <button
              key={f.oleh}
              type="button"
              onClick={() => setKe(i)}
              aria-label={tr(`Foto ${i + 1}: ${f.tempat}`, `Photo ${i + 1}: ${f.tempat}`)}
              aria-current={i === ke}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                i === ke ? "w-7 bg-daun-tua" : "w-1.5 bg-daun-tua/25 hover:bg-daun-tua/50",
              )}
            />
          ))}
        </div>
        <p className="max-w-[min(100%,26rem)] rounded-full bg-white/55 px-3 py-1 text-center text-[10.5px] leading-snug text-balance text-redup backdrop-blur-sm">
          {kini.tempat} · {tr("foto", "photo")} {kini.oleh} ({kini.lisensi})
        </p>
      </div>
    </>
  );
}
