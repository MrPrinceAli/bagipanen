import { cn } from "./ui";

/**
 * Lambang koperasi contoh. Dibuat dari nama koperasinya sendiri lewat hash
 * sederhana, jadi satu koperasi selalu mendapat lambang yang sama tanpa perlu
 * menyimpan berkas gambar apa pun.
 *
 * Motifnya mengambil perbendaharaan lambang koperasi Indonesia: roda gigi,
 * untaian padi, terasering, pohon, matahari terbit, dan aliran air. Semuanya
 * fiktif dan tidak meniru lambang organisasi yang benar-benar ada.
 */
const PALET = [
  { tua: "#0b2414", muda: "#57c76a", dasar: "#ddf3d9" },
  { tua: "#135526", muda: "#85cd96", dasar: "#e8f3e4" },
  { tua: "#176c2d", muda: "#b4e2be", dasar: "#f0f8f2" },
  { tua: "#0e3a1c", muda: "#2f9c49", dasar: "#e2efe3" },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Dua huruf dari kata bermakna pada nama koperasi, melewati kata umum. */
function inisial(nama: string) {
  const lewati = new Set(["koperasi", "tani", "kelompok", "unit", "desa"]);
  const kata = nama
    .replace(/,.*$/, "")
    .split(/\s+/)
    .filter((k) => k && !lewati.has(k.toLowerCase()));
  const pakai = kata.length ? kata : nama.split(/\s+/);
  return (pakai[0][0] + (pakai[1]?.[0] ?? pakai[0][1] ?? "")).toUpperCase();
}

function Motif({ jenis, tua, muda }: { jenis: number; tua: string; muda: string }) {
  switch (jenis) {
    case 0: // roda gigi — lambang koperasi yang paling lazim
      return (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="30.4" y="3" width="3.2" height="6" rx="1" fill={muda} transform={`rotate(${i * 30} 32 32)`} />
          ))}
          <circle cx="32" cy="32" r="22" fill="none" stroke={muda} strokeWidth="3" />
        </g>
      );
    case 1: // untaian padi di kiri dan kanan
      return (
        <g stroke={muda} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M20 50c-3-10-2-20 3-28" />
          <path d="M44 50c3-10 2-20-3-28" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M${21 + i * 0.9} ${44 - i * 7}c-4-1-6-4-6-7 3 0 6 2 7 5`} />
              <path d={`M${43 - i * 0.9} ${44 - i * 7}c4-1 6-4 6-7-3 0-6 2-7 5`} />
            </g>
          ))}
        </g>
      );
    case 2: // terasering
      return (
        <g fill={muda}>
          <path d="M10 44h44v4H10z" opacity="0.9" />
          <path d="M15 36h34v4H15z" opacity="0.75" />
          <path d="M21 28h22v4H21z" opacity="0.6" />
          <path d="M27 20h10v4H27z" opacity="0.45" />
        </g>
      );
    case 3: // pohon
      return (
        <g>
          <path d="M32 14c9 0 15 7 15 14s-6 13-15 13-15-6-15-13 6-14 15-14z" fill={muda} />
          <rect x="30" y="38" width="4" height="14" rx="2" fill={tua} />
          <path d="M22 52h20" stroke={tua} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 4: // matahari terbit di atas lahan
      return (
        <g>
          <circle cx="32" cy="30" r="11" fill={muda} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="31" y="10" width="2" height="5" rx="1" fill={muda} transform={`rotate(${i * 45} 32 30)`} />
          ))}
          <path d="M12 46h40" stroke={tua} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    default: // aliran air irigasi
      return (
        <g stroke={muda} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M12 26c5-5 10-5 15 0s10 5 15 0 7-4 10-1" />
          <path d="M12 36c5-5 10-5 15 0s10 5 15 0 7-4 10-1" />
          <path d="M12 46c5-5 10-5 15 0s10 5 15 0 7-4 10-1" />
        </g>
      );
  }
}

export function KoperasiLogo({ nama, className }: { nama: string; className?: string }) {
  const h = hash(nama);
  const p = PALET[h % PALET.length];
  // Hash terpisah untuk motif. Menurunkannya dari hash yang sama membuat
  // sebarannya mengelompok: pada sepuluh koperasi contoh hanya tiga dari enam
  // motif yang pernah muncul.
  const jenis = hash(`${nama}|motif`) % 6;
  const kode = inisial(nama);

  return (
    <span
      className={cn("grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl", className)}
      style={{ backgroundColor: p.dasar }}
      aria-hidden
    >
      <svg viewBox="0 0 64 64" className="size-full">
        <Motif jenis={jenis} tua={p.tua} muda={p.muda} />
        <text
          x="32"
          y="60"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          letterSpacing="0.5"
          fill={p.tua}
          fontFamily="var(--font-judul), sans-serif"
        >
          {kode}
        </text>
      </svg>
    </span>
  );
}
