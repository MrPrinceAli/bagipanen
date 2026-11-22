import { cn } from "./ui";

/**
 * Lambang koperasi contoh, dihitung dari nama koperasinya sendiri lewat hash,
 * jadi satu koperasi selalu mendapat lambang yang sama tanpa menyimpan berkas.
 *
 * Motifnya mengambil perbendaharaan lambang koperasi Indonesia: gigi roda,
 * rantai, padi dan kapas, timbangan, serta bintang dalam perisai dari lambang
 * 1947, ditambah bunga teratai yang menggantikannya lewat Permenkop 2012, dan
 * dua motif agraris yang lazim dipakai koperasi tani yaitu terasering dan
 * pohon beringin.
 *
 * Semua koperasi di sini fiktif. Lambangnya memakai kosakata umum itu, bukan
 * menyalin lambang resmi Koperasi Indonesia maupun organisasi yang nyata.
 */
const PALET = [
  { bg: "#e7f3e9", utama: "#1e8538", aksen: "#85cd96" }, // hijau daun
  { bg: "#fdf2db", utama: "#a35a09", aksen: "#efb73f" }, // emas padi
  { bg: "#fbe9e4", utama: "#a93520", aksen: "#e79478" }, // merah bata
  { bg: "#e4eef7", utama: "#1b5a8c", aksen: "#84b4d9" }, // biru laut
  { bg: "#ddf0ed", utama: "#0f766e", aksen: "#6cc6bc" }, // tosca
  { bg: "#f2ece0", utama: "#73562f", aksen: "#c4a775" }, // cokelat tanah
  { bg: "#f6e6ec", utama: "#882c46", aksen: "#cf8a9f" }, // maroon
  { bg: "#eaeaf7", utama: "#403bbd", aksen: "#a3a1e6" }, // nila
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function Motif({ jenis, utama, aksen }: { jenis: number; utama: string; aksen: string }) {
  switch (jenis) {
    case 0: // gigi roda
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="30.2" y="8" width="3.6" height="7" rx="1.2" fill={aksen} transform={`rotate(${i * 36} 32 32)`} />
          ))}
          <circle cx="32" cy="32" r="16" fill="none" stroke={utama} strokeWidth="5" />
          <circle cx="32" cy="32" r="5" fill={aksen} />
        </g>
      );
    case 1: // padi dan kapas
      return (
        <g>
          <path d="M32 50V26" stroke={utama} strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <ellipse cx={26 - i * 0.6} cy={42 - i * 6} rx="4.6" ry="2.6" fill={aksen} transform={`rotate(-32 ${26 - i * 0.6} ${42 - i * 6})`} />
              <ellipse cx={38 + i * 0.6} cy={42 - i * 6} rx="4.6" ry="2.6" fill={utama} transform={`rotate(32 ${38 + i * 0.6} ${42 - i * 6})`} />
            </g>
          ))}
          <circle cx="32" cy="18" r="4" fill={aksen} />
        </g>
      );
    case 2: // timbangan
      return (
        <g stroke={utama} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M32 16v30M20 46h24M16 22h32" />
          <path d="M8 22l8 12h-16z" fill={aksen} stroke="none" />
          <path d="M56 22l8 12h-16z" fill={aksen} stroke="none" transform="translate(-8 0)" />
          <circle cx="32" cy="16" r="3" fill={utama} stroke="none" />
        </g>
      );
    case 3: // bintang dalam perisai
      return (
        <g>
          <path d="M32 10l18 6v14c0 12-8 19-18 24-10-5-18-12-18-24V16z" fill="none" stroke={utama} strokeWidth="3.5" />
          <path d="M32 21l3.2 9.6h10.1l-8.2 5.9 3.2 9.6-8.3-6-8.3 6 3.2-9.6-8.2-5.9h10.1z" fill={aksen} />
        </g>
      );
    case 4: // rantai
      return (
        <g fill="none" stroke={utama} strokeWidth="4">
          <rect x="8" y="24" width="22" height="16" rx="8" />
          <rect x="34" y="24" width="22" height="16" rx="8" stroke={aksen} />
          <rect x="21" y="24" width="22" height="16" rx="8" strokeOpacity="0.55" />
        </g>
      );
    case 5: // bunga teratai
      return (
        <g>
          <path d="M32 14c5 7 5 15 0 22-5-7-5-15 0-22z" fill={utama} />
          <path d="M32 36C25 32 20 25 19 17c7 2 12 7 13 15z" fill={aksen} />
          <path d="M32 36c7-4 12-11 13-19-7 2-12 7-13 15z" fill={aksen} />
          <path d="M32 38C23 38 15 34 10 28c3 11 11 18 22 18s19-7 22-18c-5 6-13 10-22 10z" fill={utama} />
        </g>
      );
    case 6: // pohon beringin
      return (
        <g>
          <path d="M32 12c11 0 19 7 19 15 0 7-6 12-14 13v8h-10v-8c-8-1-14-6-14-13 0-8 8-15 19-15z" fill={aksen} />
          <path d="M28 40h8v12h-8z" fill={utama} />
          <path d="M18 52h28" stroke={utama} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    default: // terasering dan matahari
      return (
        <g>
          <circle cx="32" cy="18" r="8" fill={aksen} />
          <path d="M12 50h40M16 42h32M21 34h22" stroke={utama} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
  }
}

export function KoperasiLogo({ nama, className }: { nama: string; className?: string }) {
  const h = hash(nama);
  const p = PALET[h % PALET.length];
  // Hash terpisah untuk motif dan bentuk. Menurunkannya dari hash yang sama
  // membuat sebarannya mengelompok dan banyak varian tidak pernah muncul.
  const jenis = hash(`${nama}|motif`) % 8;
  const bentuk = hash(`${nama}|bentuk`) % 3;

  return (
    <span className={cn("grid size-12 shrink-0 place-items-center overflow-hidden", className)} aria-hidden>
      <svg viewBox="0 0 64 64" className="size-full">
        {bentuk === 0 ? (
          <circle cx="32" cy="32" r="31" fill={p.bg} stroke={p.utama} strokeOpacity="0.25" strokeWidth="2" />
        ) : bentuk === 1 ? (
          <path d="M32 1l29 9.5v22C61 50 48 59.5 32 63 16 59.5 3 50 3 32.5v-22z" fill={p.bg} stroke={p.utama} strokeOpacity="0.25" strokeWidth="2" />
        ) : (
          <rect x="1" y="1" width="62" height="62" rx="16" fill={p.bg} stroke={p.utama} strokeOpacity="0.25" strokeWidth="2" />
        )}
        <g transform="translate(32 33) scale(0.76) translate(-32 -33)">
          <Motif jenis={jenis} utama={p.utama} aksen={p.aksen} />
        </g>
      </svg>
    </span>
  );
}
