import Image from "next/image";
import foto from "@/public/hero/sidrap.jpg";

/**
 * Siluet lahan dari foto sungguhan, untuk latar kepala halaman proyek.
 *
 * Bedanya dengan siluet di halaman koperasi: yang itu digambar sebagai SVG
 * karena bangunannya generik, sedangkan di sini yang ingin ditunjukkan adalah
 * lahan nyata, lengkap dengan petani dan sapinya. Fotonya sumber yang sama
 * dengan sampul proyek Sidrap (Wikimedia Commons, lihat docs/demo-photos).
 *
 * Supaya tetap jadi latar dan bukan gambar utama, fotonya dibuat kelabu,
 * kontrasnya dinaikkan sampai tinggal bentuknya, lalu dipudarkan ke atas.
 */
export function SiluetLahan() {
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
        className="object-cover object-[50%_65%] opacity-[0.22] grayscale contrast-[1.35] brightness-[0.88]"
      />
    </div>
  );
}
