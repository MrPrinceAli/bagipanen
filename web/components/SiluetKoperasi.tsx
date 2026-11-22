/**
 * Siluet deretan bangunan koperasi desa sebagai latar kepala halaman.
 *
 * Digambar sebagai SVG, bukan foto yang dihitamputihkan. Alasannya tiga:
 * siluet foto gedung mana pun akan terbaca sebagai gedung tertentu yang tidak
 * ada hubungannya dengan BagiPanen; berkasnya nol kilobyte dibanding ratusan;
 * dan warnanya ikut token halaman, jadi tetap serasi kalau palet berubah.
 *
 * Bentuknya sengaja bangunan desa, bukan menara kota: gudang beratap pelana,
 * kantor koperasi berpapan nama dan tiang bendera, lumbung padi berkolong,
 * silo, dan beberapa pohon. Semuanya satu warna, tanpa gradasi, supaya tetap
 * terbaca sebagai siluet.
 */
export function SiluetKoperasi({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYEnd slice" className={className} aria-hidden>
      <g fill="currentColor">
        {/* Pohon kiri */}
        <path d="M58 220v-46h8v46z" />
        <path d="M62 120c16 0 29 13 29 29 0 16-13 29-29 29s-29-13-29-29 13-29 29-29z" opacity="0.9" />

        {/* Gudang beratap pelana, pintu geser lebar */}
        <path d="M110 220v-74l62-34 62 34v74z" />
        <path d="M172 100 96 142h152z" />
        <rect x="140" y="168" width="64" height="52" fill="#fff" opacity="0.14" />
        <rect x="170" y="168" width="4" height="52" fill="#fff" opacity="0.2" />

        {/* Kantor koperasi: dua lantai, papan nama, tiang bendera */}
        <path d="M262 220v-98h150v98z" />
        <path d="M337 96l-86 28h172z" />
        <rect x="286" y="138" width="26" height="26" fill="#fff" opacity="0.16" />
        <rect x="324" y="138" width="26" height="26" fill="#fff" opacity="0.16" />
        <rect x="362" y="138" width="26" height="26" fill="#fff" opacity="0.16" />
        <rect x="320" y="180" width="34" height="40" fill="#fff" opacity="0.14" />
        {/* papan nama */}
        <rect x="282" y="116" width="110" height="10" rx="3" fill="#fff" opacity="0.22" />
        {/* tiang bendera */}
        <rect x="430" y="104" width="4" height="116" />
        <path d="M434 108h34l-10 11 10 11h-34z" opacity="0.85" />

        {/* Lumbung padi berkolong, atap tinggi khas */}
        <path d="M506 220v-40h96v40z" />
        <path d="M516 180v-26h76v26z" />
        <path d="M554 104l-58 52h116z" />
        <rect x="520" y="192" width="6" height="28" fill="#fff" opacity="0.18" />
        <rect x="582" y="192" width="6" height="28" fill="#fff" opacity="0.18" />

        {/* Silo kembar + rumah mesin */}
        <path d="M646 220v-96a26 26 0 0 1 52 0v96z" />
        <path d="M712 220v-78a22 22 0 0 1 44 0v78z" />
        <rect x="660" y="146" width="24" height="8" fill="#fff" opacity="0.16" />
        <rect x="724" y="162" width="20" height="8" fill="#fff" opacity="0.16" />
        <path d="M766 220v-44h58v44z" />
        <path d="M795 160l-35 18h70z" />

        {/* Gudang kedua, lebih rendah, berventilasi atap */}
        <path d="M848 220v-58h128v58z" />
        <path d="M912 128l-72 36h144z" />
        <rect x="900" y="118" width="24" height="12" rx="3" opacity="0.9" />
        <rect x="876" y="182" width="72" height="38" fill="#fff" opacity="0.13" />

        {/* Deret pohon kanan */}
        <path d="M1026 220v-40h7v40z" />
        <path d="M1030 136c14 0 25 11 25 25s-11 25-25 25-25-11-25-25 11-25 25-25z" opacity="0.9" />
        <path d="M1096 220v-32h6v32z" />
        <path d="M1099 154c12 0 21 9 21 21s-9 21-21 21-21-9-21-21 9-21 21-21z" opacity="0.85" />
        <path d="M1158 220v-26h5v26z" />
        <path d="M1160 166c10 0 18 8 18 18s-8 18-18 18-18-8-18-18 8-18 18-18z" opacity="0.8" />

        {/* Garis tanah tipis yang menyatukan semuanya */}
        <rect x="0" y="216" width="1200" height="4" opacity="0.55" />
      </g>
    </svg>
  );
}
