"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "./ui";

/**
 * Peralihan berasap. Satu kanvas penuh layar di luar rute, jadi ia selamat
 * melewati pergantian halaman: asap mengepul dari titik tombol yang diklik
 * sampai menutup layar, halaman diganti di balik asap, lalu asapnya menipis
 * dan menyingkap halaman baru. Tombol kembali memakai jalur yang sama, jadi
 * gerakannya terbaca sebagai kebalikannya.
 */

type Titik = { x: number; y: number };
type Selimut = (asal: Titik, lalu: () => void) => void;

const AsapCtx = createContext<Selimut | null>(null);

export function useAsap() {
  return useContext(AsapCtx);
}

// Sengaja lambat. Asap yang menutup layar dalam setengah detik hanya terbaca
// sebagai kilatan putih; pada tempo ini kepulannya sempat terlihat tumbuh,
// berguling, dan naik sebelum halaman berganti.
const MAJU_MS = 1250;
const TAHAN_MS = 260;
const MUNDUR_MS = 1500;

type Kepul = {
  tx: number;
  ty: number;
  r: number;
  goyang: number;
  arah: number;
  tunda: number;
  gelap: boolean;
  fase: number;
  putar: number;
  naik: number;
  olak: number;
};

function mulus(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Kepulan disebar sebagai kisi berjitter supaya layar benar-benar tertutup. */
function bikinKepul(w: number, h: number): Kepul[] {
  const langkah = Math.max(104, Math.min(w, h) / 5);
  const kolom = Math.ceil(w / langkah) + 2;
  const baris = Math.ceil(h / langkah) + 2;
  const out: Kepul[] = [];
  for (let i = 0; i < kolom; i++) {
    for (let j = 0; j < baris; j++) {
      out.push({
        tx: (i - 0.5) * langkah + (Math.random() - 0.5) * langkah * 0.9,
        ty: (j - 0.5) * langkah + (Math.random() - 0.5) * langkah * 0.9,
        r: langkah * (0.95 + Math.random() * 0.8),
        goyang: Math.random() * langkah * 1.2,
        arah: Math.random() * Math.PI * 2,
        tunda: Math.random() * 0.34,
        gelap: Math.random() > 0.7,
        fase: Math.random() * Math.PI * 2,
        putar: (Math.random() - 0.5) * 1.6,
        naik: 6 + Math.random() * 14,
        olak: langkah * (0.06 + Math.random() * 0.1),
      });
    }
  }
  return out;
}

function gambar(ctx: CanvasRenderingContext2D, kepul: Kepul[], asal: Titik, t: number, detik: number, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  for (const p of kepul) {
    const lokal = Math.min(1, Math.max(0, (t - p.tunda) / (1 - p.tunda)));
    if (lokal <= 0) continue;
    const e = mulus(lokal);
    const simpang = Math.sin(e * Math.PI) * p.goyang;
    // Olakan berjalan menurut waktu, bukan menurut kemajuan, jadi kepulannya
    // tetap berguling walau gerak majunya sudah berhenti.
    const olakX = Math.sin(detik * 0.9 + p.fase) * p.olak;
    const olakY = Math.cos(detik * 0.75 + p.fase * 1.7) * p.olak * 0.8 - detik * p.naik * e;
    const x = asal.x + (p.tx - asal.x) * e + Math.cos(p.arah) * simpang + olakX;
    const y = asal.y + (p.ty - asal.y) * e + Math.sin(p.arah) * simpang + olakY;
    const r = Math.max(1, p.r * (0.18 + 0.82 * e));
    const a = Math.min(1, e * 1.5);
    const warna = p.gelap ? "223,227,219" : "246,247,243";
    // Tiga gumpal kecil per kepulan, diputar pelan. Satu lingkaran mulus
    // terbaca sebagai titik cahaya; tiga gumpal yang bertindih memberi tepi
    // bergelombang seperti asap sungguhan.
    const sudut = p.fase + detik * p.putar * 0.4;
    for (let k = 0; k < 3; k++) {
      const su = sudut + (k * Math.PI * 2) / 3;
      const jarak = r * 0.3;
      const gx = x + Math.cos(su) * jarak;
      const gy = y + Math.sin(su) * jarak * 0.85;
      const gr = r * (0.72 + k * 0.1);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, `rgba(${warna},${0.5 * a})`);
      g.addColorStop(0.5, `rgba(${warna},${0.28 * a})`);
      g.addColorStop(1, `rgba(${warna},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lapis rata di puncak gerakan: menjamin halaman lama benar-benar tertutup
  // saat rutenya diganti, tanpa menghilangkan tekstur asap di tepi waktu.
  const rata = Math.max(0, (t - 0.72) / 0.28);
  if (rata > 0) {
    ctx.fillStyle = `rgba(246,247,243,${rata})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export function AsapProvider({ children }: { children: ReactNode }) {
  const kanvas = useRef<HTMLCanvasElement | null>(null);
  const jalan = useRef(false);
  const [aktif, setAktif] = useState(false);

  const selimuti = useCallback<Selimut>((asal, lalu) => {
    const c = kanvas.current;
    const kurangGerak = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!c || kurangGerak || jalan.current) {
      lalu();
      return;
    }
    const ctx = c.getContext("2d");
    if (!ctx) {
      lalu();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const kepul = bikinKepul(w, h);
    jalan.current = true;
    setAktif(true);

    const mulai = performance.now();
    let pindah = false;
    const langkah = (saat: number) => {
      const dt = saat - mulai;
      let t: number;
      if (dt < MAJU_MS) {
        t = dt / MAJU_MS;
      } else if (dt < MAJU_MS + TAHAN_MS) {
        t = 1;
      } else {
        t = 1 - (dt - MAJU_MS - TAHAN_MS) / MUNDUR_MS;
      }
      if (!pindah && dt >= MAJU_MS) {
        pindah = true;
        lalu();
      }
      if (t <= 0) {
        ctx.clearRect(0, 0, w, h);
        jalan.current = false;
        setAktif(false);
        return;
      }
      gambar(ctx, kepul, asal, Math.min(1, t), dt / 1000, w, h);
      requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  }, []);

  return (
    <AsapCtx.Provider value={selimuti}>
      {children}
      <canvas
        ref={kanvas}
        aria-hidden
        className={cn("fixed inset-0 z-[95]", aktif ? "pointer-events-auto" : "pointer-events-none opacity-0")}
      />
    </AsapCtx.Provider>
  );
}

/** Tautan yang berpindah halaman lewat asap, bukan potong langsung. */
export function TautanAsap({
  href,
  className,
  children,
  "aria-label": label,
  title,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  title?: string;
}) {
  const router = useRouter();
  const selimuti = useAsap();
  return (
    <Link
      href={href}
      className={className}
      aria-label={label}
      title={title}
      onClick={(e) => {
        if (!selimuti || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        selimuti({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, () => router.push(href));
      }}
    >
      {children}
    </Link>
  );
}
