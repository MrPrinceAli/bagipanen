import Image, { type StaticImageData } from "next/image";
import lahan from "@/public/hero/proyek-panen.jpg";

/**
 * Siluet dari foto sungguhan untuk latar kepala halaman.
 *
 * Fotonya dibuat kelabu, kontrasnya dinaikkan sampai tinggal bentuknya, lalu
 * dipudarkan ke atas, jadi ia membawa suasana tanpa ikut bersaing dengan
 * judul di depannya. Dipakai halaman proyek (petani sedang memanen padi) dan
 * halaman koperasi (lumbung desa): foto berbeda, perlakuan sama persis.
 *
 * Sosok petani yang membungkuk di petak sawah sengaja dipilih — siluet lahan
 * kosong tidak menunjukkan siapa yang mengerjakannya.
 */
export function SiluetLahan({
  foto = lahan,
  fokus = "50% 72%",
  kuat = 0.22,
}: {
  foto?: StaticImageData;
  /** Titik fokus object-position; dipakai memilih bagian foto yang terbaca. */
  fokus?: string;
  /** Kepekatan siluet. Foto berlangit luas perlu angka lebih tinggi. */
  kuat?: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(11rem,32vh,18rem)] [mask-image:linear-gradient(to_top,black_42%,transparent)]"
      aria-hidden
    >
      <Image
        src={foto}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        style={{ objectPosition: fokus, opacity: kuat }}
        className="object-cover grayscale brightness-[0.88] contrast-[1.35]"
      />
    </div>
  );
}
