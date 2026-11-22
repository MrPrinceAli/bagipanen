import Image from "next/image";
import droneImage from "@/public/drone-sawah.jpg";

/**
 * Latar halaman masuk: foto udara hamparan sawah, digerakkan pelan seperti
 * rekaman drone yang sedang melayang maju. Gerakannya ditumpuk tiga lapis
 * (dorong maju, geser menyamping, miring sedikit) supaya tidak terbaca
 * sebagai zoom datar, lalu ditutup kabut tipis dan bayangan awan yang
 * lewat agar kartu masuk tetap terbaca di atasnya.
 */
export function LatarDrone() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="drone-terbang absolute inset-0">
        <Image
          src={droneImage}
          alt=""
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          className="object-cover"
        />
      </div>
      {/* Bayangan awan melintas di atas petak sawah */}
      <div className="drone-awan absolute -inset-[25%]" />
      {/* Kabut ketinggian: tepi layar memutih, tengah tetap jernih */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_95%_at_50%_45%,transparent_30%,rgb(244_245_241/0.45)_72%,rgb(244_245_241/0.85)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-dasar/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-dasar/80 to-transparent" />
    </div>
  );
}
