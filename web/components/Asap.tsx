"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "./ui";

/**
 * Peralihan berasap. Satu kanvas penuh layar di luar rute, jadi ia selamat
 * melewati pergantian halaman: asap mengepul dari titik tombol yang diklik
 * sampai menutup layar, halaman diganti di balik asap, lalu asapnya menipis
 * dan menyingkap halaman baru. Tombol kembali memakai jalur yang sama, jadi
 * gerakannya terbaca sebagai kebalikannya.
 *
 * Asapnya tidak digambar sebagai lingkaran bergradien. Lingkaran selalu
 * terbaca sebagai bola kabut yang membesar, bukan asap. Yang dipakai di sini:
 *
 *   1. butirannya berupa gumpalan bernoise (fbm) yang dibuat sekali di awal,
 *      jadi tepinya compang-camping dan tiap putarannya terlihat;
 *   2. butirannya disemburkan bertahap dari titik klik, bukan dipasang
 *      sekaligus di seluruh layar, sehingga terbaca sebagai kepulan yang
 *      merambat;
 *   3. lajunya ditekuk medan olak yang berubah menurut waktu, ditambah daya
 *      apung ke atas dan gesekan, jadi jalurnya berkelok dan melambat sendiri;
 *   4. tiap butir berputar dan membesar sepanjang umurnya.
 */

type Titik = { x: number; y: number };
type Selimut = (asal: Titik, lalu: () => void) => void;

const AsapCtx = createContext<Selimut | null>(null);

export function useAsap() {
  return useContext(AsapCtx);
}

const SEMBUR_MS = 900;
const MAJU_MS = 1250;
// Cukup untuk menutupi pemasangan halaman baru, tapi tidak lebih. Layar
// putih rata yang bertahan lebih dari setengah detik terbaca sebagai
// halaman yang membeku, bukan sebagai asap.
const TAHAN_MS = 480;
const MUNDUR_MS = 1650;

/* ------------------------------------------------------------------ */
/* Gumpalan asap: tekstur noise yang dibuat sekali, lalu dipakai ulang  */
/* ------------------------------------------------------------------ */

function acak(i: number, j: number, s: number) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function halus(t: number) {
  return t * t * (3 - 2 * t);
}

function nilai(x: number, y: number, s: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = halus(x - xi);
  const v = halus(y - yi);
  const a = acak(xi, yi, s);
  const b = acak(xi + 1, yi, s);
  const c = acak(xi, yi + 1, s);
  const d = acak(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Noise berlapis: lapisan kasar memberi bentuk, lapisan halus memberi serat. */
function fbm(x: number, y: number, s: number) {
  let total = 0;
  let amp = 0.5;
  let frek = 1;
  for (let o = 0; o < 5; o++) {
    total += amp * nilai(x * frek, y * frek, s + o * 101);
    amp *= 0.5;
    frek *= 2;
  }
  return total;
}

const SISI = 160;

function bikinGumpal(benih: number, warna: [number, number, number]) {
  const c = document.createElement("canvas");
  c.width = SISI;
  c.height = SISI;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const gambar = ctx.createImageData(SISI, SISI);
  const d = gambar.data;
  const tengah = SISI / 2;
  for (let y = 0; y < SISI; y++) {
    for (let x = 0; x < SISI; x++) {
      const jarak = Math.hypot(x - tengah, y - tengah) / tengah;
      if (jarak >= 1) continue;
      // Tepi gumpal dibuat bergerigi: ambang redupnya sendiri digoyang noise,
      // jadi batasnya tidak pernah berupa lingkaran.
      const n = fbm((x / SISI) * 3.4, (y / SISI) * 3.4, benih);
      const tepi = Math.pow(1 - jarak, 1.35) * (0.55 + n * 0.9);
      const a = Math.max(0, Math.min(1, (n * 1.35 - 0.22) * tepi * 2.3));
      const i = (y * SISI + x) * 4;
      d[i] = warna[0];
      d[i + 1] = warna[1];
      d[i + 2] = warna[2];
      d[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(gambar, 0, 0);
  return c;
}

let gumpal: HTMLCanvasElement[] | null = null;
function ambilGumpal() {
  if (!gumpal) {
    gumpal = [
      bikinGumpal(7, [247, 248, 244]),
      bikinGumpal(23, [240, 242, 236]),
      bikinGumpal(41, [221, 226, 218]),
      bikinGumpal(59, [250, 251, 248]),
    ];
  }
  return gumpal;
}

/* ------------------------------------------------------------------ */
/* Butiran asap                                                        */
/* ------------------------------------------------------------------ */

type Butir = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tumbuh: number;
  sudut: number;
  putar: number;
  benih: number;
  rupa: number;
  puncak: number;
  pudar: number;
};

/** Medan olak: dua gelombang sinus bersilang yang bergeser menurut waktu. */
function olak(x: number, y: number, t: number) {
  return [
    Math.sin(y * 0.0062 + t * 1.15) * 46 + Math.cos(y * 0.0151 - t * 0.73) * 22,
    Math.cos(x * 0.0058 - t * 0.97) * 40 + Math.sin(x * 0.0171 + t * 0.61) * 20,
  ];
}

export function AsapProvider({ children }: { children: ReactNode }) {
  const kanvas = useRef<HTMLCanvasElement | null>(null);
  const jalan = useRef(false);
  const [aktif, setAktif] = useState(false);
  // Kanvas hanya menadah klik sampai rutenya benar-benar berganti. Kalau ia
  // menadah sepanjang animasi, halaman baru sudah terlihat tapi menolak
  // disentuh selama lebih dari tiga detik, dan itu terasa berat.
  const [menadah, setMenadah] = useState(false);

  // Tekstur gumpal dibuat sekali, di waktu senggang setelah halaman siap.
  // Dulu ia dibuat di dalam penangan klik: ratusan ribu perhitungan noise
  // tepat saat orang menekan tombol, dan kalau sesuatu gagal di sana seluruh
  // peralihan ikut mati tanpa jejak.
  useEffect(() => {
    const siapkan = () => {
      try {
        ambilGumpal();
      } catch {
        /* dibiarkan: peralihan tetap jalan tanpa tekstur, lihat penjaga di selimuti */
      }
    };
    const w = window as typeof window & { requestIdleCallback?: (cb: () => void) => number };
    if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(siapkan);
    else setTimeout(siapkan, 1200);
  }, []);

  const selimuti = useCallback<Selimut>((asal, lalu) => {
    const c = kanvas.current;
    const kurangGerak = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Sedang berjalan: pindah saat itu juga, tanpa asap baru. Menelan kliknya
    // membuat tombol terasa mati selama dua detik — orang mengira kliknya
    // tidak masuk lalu menekan dua kali.
    if (jalan.current) {
      lalu();
      return;
    }
    if (!c || kurangGerak) {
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
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rupa: HTMLCanvasElement[];
    try {
      rupa = ambilGumpal();
    } catch {
      // Tanpa tekstur tidak ada asap, tetapi pindah halaman jauh lebih penting
      // daripada hiasannya.
      lalu();
      return;
    }
    const diagonal = Math.hypot(w, h);
    const butir: Butir[] = [];
    // Jumlahnya mengikuti luas layar: layar ponsel tidak perlu dibebani
    // butiran sebanyak layar desktop untuk tertutup penuh.
    const target = Math.round(Math.min(340, Math.max(120, (w * h) / 5200)));

    const lahir = (saat: number) => {
      const arah = Math.random() * Math.PI * 2;
      // Sebagian besar butir harus sampai tepi layar sebelum lapisan rata
      // menutup. Lajunya dihitung dari situ, bukan dikira-kira.
      const laju = (diagonal / 2 / (SEMBUR_MS / 1000)) * (0.55 + Math.random() * 1.05);
      butir.push({
        x: asal.x + (Math.random() - 0.5) * 26,
        y: asal.y + (Math.random() - 0.5) * 26,
        vx: Math.cos(arah) * laju,
        vy: Math.sin(arah) * laju * 0.86,
        r: 30 + Math.random() * 40,
        tumbuh: 130 + Math.random() * 190,
        sudut: Math.random() * Math.PI * 2,
        putar: (Math.random() - 0.5) * 1.5,
        benih: Math.random(),
        rupa: Math.floor(Math.random() * rupa.length),
        puncak: 0.5 + Math.random() * 0.45,
        // Tiap butir memudar pada temponya sendiri, jadi asapnya menipis
        // compang-camping, bukan serentak seperti lampu diredupkan.
        pudar: 0.62 + Math.random() * 0.95,
        // `saat` tidak disimpan: umur butir diurus lewat tahap keseluruhan.
      });
      void saat;
    };

    jalan.current = true;
    setAktif(true);
    setMenadah(true);

    const mulai = performance.now();
    let sebelum = mulai;
    let lahirTertunda = 0;
    let pindah = false;

    // rAF bisa tersendat atau berhenti (tab disembunyikan, main thread penuh
    // saat layar pembuka). Perpindahan halaman tidak boleh ikut tergantung
    // padanya, jadi ada pengaman berbasis timer.
    const pindahSekali = () => {
      if (pindah) return;
      pindah = true;
      lalu();
      setMenadah(false);
    };
    const pengaman = setTimeout(pindahSekali, MAJU_MS + 400);

    const langkah = (saat: number) => {
      const dt = Math.min(0.05, (saat - sebelum) / 1000);
      sebelum = saat;
      const lewat = saat - mulai;
      const detik = lewat / 1000;

      // Tahap: 0 → 1 menutup, bertahan sebentar, lalu 1 → 0 menyingkap.
      let tahap: number;
      if (lewat < MAJU_MS) tahap = lewat / MAJU_MS;
      else if (lewat < MAJU_MS + TAHAN_MS) tahap = 1;
      else tahap = 1 - (lewat - MAJU_MS - TAHAN_MS) / MUNDUR_MS;

      if (!pindah && lewat >= MAJU_MS) {
        // Halaman tujuan dipasang di sini, dan tadahan kliknya dilepas saat
        // itu juga — tidak menunggu asapnya habis.
        clearTimeout(pengaman);
        pindahSekali();
      }
      if (tahap <= 0) {
        clearTimeout(pengaman);
        ctx.clearRect(0, 0, w, h);
        jalan.current = false;
        setAktif(false);
        setMenadah(false);
        return;
      }

      // Semburan: deras di awal lalu mereda, seperti kepulan yang kehabisan
      // dorongan. Butir lama tetap hidup dan terus melayang.
      if (lewat < SEMBUR_MS) {
        const sisa = 1 - lewat / SEMBUR_MS;
        lahirTertunda += target * (0.6 + sisa * 1.9) * dt;
        while (lahirTertunda >= 1 && butir.length < target * 1.6) {
          lahirTertunda -= 1;
          lahir(lewat);
        }
      }

      // Saat menyingkap, asap tidak boleh berhenti di tempat lalu hilang. Daya
      // apungnya dinaikkan dan gesekannya dikurangi, jadi kepulannya terangkat
      // dan membuyar seperti asap yang ditinggal apinya.
      const membuyar = lewat >= MAJU_MS + TAHAN_MS;
      for (const b of butir) {
        const [ox, oy] = olak(b.x, b.y, detik);
        b.vx += ox * (membuyar ? 1.5 : 1) * dt;
        b.vy += (oy - (membuyar ? 120 : 34)) * dt; // daya apung: asap naik
        const rem = Math.pow(membuyar ? 0.62 : 0.34, dt); // gesekan udara
        b.vx *= rem;
        b.vy *= rem;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.tumbuh * dt;
        b.sudut += b.putar * dt;
      }

      ctx.clearRect(0, 0, w, h);
      // Butiran saling bertumpuk, jadi kepekatan yang terlihat jauh lebih
      // tinggi daripada alfa satu butir. Saat menyingkap, alfanya diturunkan
      // mengikuti pangkat 2,6: kalau lurus, layar bertahan putih sampai detik
      // terakhir lalu hilang sekaligus — persis patahan yang terlihat.
      const lemah = membuyar ? Math.pow(tahap, 2.6) : Math.min(1, tahap * 1.8);
      for (const b of butir) {
        const a = b.puncak * Math.min(1, lemah * b.pudar);
        if (a <= 0.01) continue;
        ctx.globalAlpha = a;
        ctx.translate(b.x, b.y);
        ctx.rotate(b.sudut);
        ctx.drawImage(rupa[b.rupa], -b.r, -b.r, b.r * 2, b.r * 2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      ctx.globalAlpha = 1;

      // Lapisan rata hanya menutup detik pergantian rute: muncul di 12%
      // terakhir gerakan menutup, dan surut dalam 18% pertama gerakan
      // menyingkap. Sisanya murni asap.
      const rata = membuyar ? Math.max(0, (tahap - 0.82) / 0.18) : Math.max(0, (tahap - 0.88) / 0.12);
      if (rata > 0) {
        ctx.fillStyle = `rgba(246,247,243,${rata})`;
        ctx.fillRect(0, 0, w, h);
      }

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
        className={cn("fixed inset-0 z-[95]", aktif ? "" : "opacity-0", menadah ? "pointer-events-auto" : "pointer-events-none")}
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
