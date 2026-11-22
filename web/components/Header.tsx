"use client";

import { useQuery } from "@tanstack/react-query";
import { Coins, Landmark, Lock, ScanEye, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAccount, usePublicClient, useSwitchChain } from "wagmi";
import { mockUSDTAbi } from "@/lib/abi/MockUSDT";
import { addresses, CONTRACTS_READY } from "@/lib/addresses";
import { useUsdtBalance } from "@/lib/campaigns";
import { FAUCET_AMOUNT, IS_LOCAL, REFRESH_MS, targetChain } from "@/lib/config";
import { formatUsdt } from "@/lib/format";
import { tr } from "@/lib/i18n";
import { ROLE_LABEL, useRole } from "@/lib/role";
import { useTx } from "@/lib/tx";
import { Button, Container, cn, Spinner } from "./ui";
import { LangToggle } from "./LangToggle";
import { MenuTurun, type ItemTurun } from "./MenuTurun";
import { JudgeBanner, WalletButton } from "./wallet";

/** Logo BagiPanen: petani bercaping memikul dua keranjang hasil panen. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="20" fill="#e6b043" />
      <path d="M7 27 Q32 22.5 57 27" stroke="#0b1d15" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M10.5 27 L7.5 40 M14.5 27 L17.5 40 M49.5 27 L46.5 40 M53.5 27 L56.5 40" stroke="#0b1d15" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5 40 H20 L17.8 50 H7.2 Z" fill="#0b1d15" />
      <path d="M44 40 H59 L56.8 50 H46.2 Z" fill="#0b1d15" />
      <path d="M23 17.5 L32 9 L41 17.5 C37 19.6 27 19.6 23 17.5 Z" fill="#0b1d15" />
      <circle cx="32" cy="21.6" r="3.4" fill="#0b1d15" />
      <path d="M27 26.5 H37 L35.4 42 H28.6 Z" fill="#0b1d15" />
      <path d="M29.6 42 L27.4 55.5 M34.4 42 L36.6 55.5" stroke="#0b1d15" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, terang = false }: { className?: string; terang?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", terang ? "text-white" : "text-tinta", className)}>
      <LogoMark className="size-8" />
      <span className="judul-kecil text-xl font-semibold">BagiPanen</span>
    </Link>
  );
}

export function Header() {
  const { role } = useRole();
  const pathname = usePathname();
  // Di beranda, hero berupa foto gelap. Selama header masih berada di atasnya,
  // kaca terang justru terlihat kusam, jadi headernya dibuat bening berteks putih
  // dan baru berubah jadi kaca terang setelah digulir ke konten yang terang.
  const [diAtas, setDiAtas] = useState(true);
  useEffect(() => {
    const cek = () => setDiAtas(window.scrollY < 40);
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    return () => window.removeEventListener("scroll", cek);
  }, []);
  const diHero = pathname === "/" && diAtas;
  // Menu publik untuk semua orang + satu pintu ke ruang kerja sesuai peran dompet.
  const roleHome =
    role === "petani" || role === "investor"
      ? { href: "/dashboard", label: "Dashboard" }
      : role === "koperasi"
        ? { href: "/koperasi/ruang", label: tr("Koperasi", "Cooperative") }
        : role === "admin"
          ? { href: "/admin", label: "Admin" }
          : null;
  const nav: { href: string; label: string; short?: string }[] = [
    { href: "/", label: tr("Beranda", "Home") },
    { href: "/proyek", label: tr("Proyek", "Projects") },
    ...(roleHome ? [roleHome] : []),
  ];

  // Dua kelompok, masing-masing menjawab satu pertanyaan: siapa yang di lapangan,
  // dan bagaimana membuktikannya.
  const kelompok: { judul: string; item: ItemTurun[] }[] = [
    {
      judul: tr("Mitra", "Partners"),
      item: [
        {
          href: "/petani",
          label: tr("Petani", "Farmers"),
          sub: tr("Rapor tiap petani: proyek, panen, dan gagal panennya.", "Each farmer's record: projects, harvests, and failures."),
          icon: Users,
        },
        {
          href: "/koperasi",
          label: tr("Koperasi", "Cooperatives"),
          sub: tr("Pendamping petani sekaligus kunci kedua pencairan dana.", "They support farmers and hold the second key for releasing funds."),
          icon: ShieldCheck,
        },
      ],
    },
    {
      judul: tr("Transparansi", "Transparency"),
      item: [
        {
          href: "/transparansi",
          label: tr("Aliran dana", "Fund flow"),
          sub: tr("Ke mana uang tiap proyek pergi, dibaca dari kontrak.", "Where each project's money goes, read from the contract."),
          icon: Landmark,
        },
        {
          href: "/agent",
          label: tr("Agen pemeriksa", "Verifier agent"),
          sub: tr("Identitas ERC-8004, putusan, dan rekam jejaknya.", "Its ERC-8004 identity, verdicts, and track record."),
          icon: ScanEye,
        },
        {
          href: "/pengaman",
          label: tr("Pengaman", "Safeguards"),
          sub: tr("Empat hal yang menjaga uangmu, dari dua kunci sampai saksi cuaca.", "The four things guarding your money, from two keys to the weather witness."),
          icon: Lock,
        },
      ],
    },
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const link = (n: (typeof nav)[number], compact = false) => (
    <Link
      key={n.href}
      href={n.href}
      className={cn(
        "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition",
        diHero
          ? isActive(n.href)
            ? "bg-white/20 text-white"
            : "text-white/75 hover:bg-white/10 hover:text-white"
          : isActive(n.href)
            ? "bg-dasar-kartu/85 text-tinta shadow-sm"
            : "text-tinta/70 hover:bg-dasar-kartu/60 hover:text-tinta",
      )}
    >
      {compact && n.short ? n.short : n.label}
    </Link>
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-500",
        diHero
          ? "bg-transparent text-white"
          : "bg-dasar/55 text-tinta shadow-[inset_0_-1px_0_rgb(255_255_255/0.35)] backdrop-blur-2xl backdrop-saturate-150",
      )}
    >
      <Container className="flex h-16 items-center gap-3">
        <Logo terang={diHero} />
        {/* Garis rambut menembus header, seperti situs acuan: menyambungkan logo,
            menu, dan tombol jadi satu baris horizontal, bukan tiga kelompok terpisah. */}
        <span className={cn("ml-5 hidden h-px flex-1 xl:block", diHero ? "bg-white/25" : "bg-tinta/15")} aria-hidden />
        <nav className="hidden items-center gap-0.5 xl:flex">
          {nav.map((n) => link(n))}
          {kelompok.map((k) => (
            <MenuTurun
              key={k.judul}
              judul={k.judul}
              item={k.item}
              terang={diHero}
              aktif={k.item.some((x) => isActive(x.href))}
            />
          ))}
        </nav>
        <span className={cn("mr-2 hidden h-px flex-1 xl:block", diHero ? "bg-white/25" : "bg-tinta/15")} aria-hidden />
        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <div className="hidden sm:block">
            <FaucetButton />
          </div>
          {role && role !== "tamu" && (
            <span className="hidden rounded-full bg-daun-lembut px-3 py-1 text-xs font-semibold text-daun ring-1 ring-daun/20 md:inline xl:hidden 2xl:inline">
              {ROLE_LABEL[role]}
            </span>
          )}
          <WalletButton />
          <LangToggle terang={diHero} className="ml-1 sm:ml-4" />
        </div>
      </Container>
      <div className={cn("border-t xl:hidden", diHero ? "border-white/20" : "border-garis")}>
        <Container className="flex items-center gap-2 py-2">
          <nav className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {[...nav, ...kelompok.flatMap((k) => k.item.map((x) => ({ href: x.href, label: x.label })))].map((n) => link(n, true))}
          </nav>
          <div className="sm:hidden">
            <FaucetButton compact />
          </div>
        </Container>
      </div>
      <JudgeBanner />
      <NetworkBanner />
    </header>
  );
}

/** Tombol "minta mUSDT": mint 1.000 mUSDT demo ke dompet sendiri. */
function FaucetButton({ compact = false }: { compact?: boolean }) {
  const { address, isConnected } = useAccount();
  const { data: balance } = useUsdtBalance();
  const tx = useTx();
  if (!isConnected || !address || !addresses.usdt) return null;

  return (
    <div className="flex items-center gap-2">
      {!compact && balance !== undefined && (
        <span className="hidden text-xs text-redup 2xl:inline">{tr("Saldo", "Balance")} {formatUsdt(balance)} mUSDT</span>
      )}
      <Button
        size="sm"
        variant="garis"
        loading={tx.busy}
        title={tx.state.status === "error" ? tx.state.message : tr("Isi 1.000 mUSDT (token demo) ke dompetmu", "Add 1,000 mUSDT (demo token) to your wallet")}
        onClick={() => tx.write({ address: addresses.usdt!, abi: mockUSDTAbi, functionName: "mint", args: [address, FAUCET_AMOUNT] })}
      >
        {!tx.busy && <Coins className="size-4 text-daun" aria-hidden />}
        {tx.state.status === "success" ? tr("+1.000 masuk", "+1,000 added") : compact ? "mUSDT" : tr("Minta mUSDT", "Get mUSDT")}
      </Button>
    </div>
  );
}

/** Pita peringatan: jaringan dompet salah, atau chain/kontrak belum siap. */
function NetworkBanner() {
  const { chainId, isConnected } = useAccount();
  const { switchChain, isPending } = useSwitchChain();
  const client = usePublicClient();
  const health = useQuery({
    queryKey: ["chainHealth"],
    enabled: Boolean(client),
    refetchInterval: REFRESH_MS,
    retry: false,
    queryFn: async () => {
      if (!CONTRACTS_READY) return "no-addresses" as const;
      const code = await client!.getCode({ address: addresses.factory! });
      return code && code !== "0x" ? ("ok" as const) : ("no-contracts" as const);
    },
  });

  let message: ReactNode = null;
  if (!IS_LOCAL && isConnected && chainId !== targetChain.id) {
    message = (
      <span className="flex flex-wrap items-center justify-center gap-3">
        {tr("Dompetmu sedang terhubung ke jaringan lain.", "Your wallet is connected to a different network.")}
        <Button size="sm" variant="primary" onClick={() => switchChain({ chainId: targetChain.id })} disabled={isPending}>
          {isPending && <Spinner />} {tr("Pindah ke", "Switch to")} {targetChain.name}
        </Button>
      </span>
    );
  } else if (health.isError) {
    message = IS_LOCAL ? (
      <>
        {tr("Chain lokal belum jalan. Jalankan", "The local chain isn't running. Run")} <Code>npm run dev:chain</Code>{" "}
        {tr("di folder proyek.", "in the project folder.")}
      </>
    ) : (
      tr(`Belum bisa terhubung ke ${targetChain.name}. Coba muat ulang halaman.`, `Can't reach ${targetChain.name} yet. Try reloading the page.`)
    );
  } else if (health.data === "no-addresses") {
    message = (
      <>
        {tr("Alamat kontrak belum diatur. Deploy kontrak dulu, lalu jalankan", "Contract addresses aren't set. Deploy the contracts first, then run")}{" "}
        <Code>npm run sync</Code>.
      </>
    );
  } else if (health.data === "no-contracts") {
    message = IS_LOCAL ? (
      <>
        {tr("Kontrak belum ada di chain lokal. Jalankan ulang", "The contracts aren't on the local chain yet. Rerun")} <Code>npm run dev:chain</Code>.
      </>
    ) : (
      tr("Kontraknya tidak ditemukan di jaringan ini. Cek lagi alamat kontrak.", "The contracts weren't found on this network. Check the contract addresses.")
    );
  }
  if (!message) return null;
  return <div className="bg-daun-lembut px-4 py-2 text-center text-sm font-medium text-daun-tua">{message}</div>;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-dasar-lembut px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>;
}
