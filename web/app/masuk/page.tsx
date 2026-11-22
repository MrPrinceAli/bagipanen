"use client";

import { tr } from "@/lib/i18n";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ArrowLeft, ArrowRight, Building2, Check, HandCoins, KeyRound, Loader2, LogIn, LogOut, ShieldCheck, Sprout, UserCog, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAccount, useDisconnect } from "wagmi";
import { TautanAsap } from "@/components/Asap";
import { LogoMark } from "@/components/Header";
import { LatarDrone } from "@/components/LatarDrone";
import { AccountPicker, useJudgeLogin } from "@/components/wallet";
import { JUDGE_ACCOUNTS, JUDGE_PROJECT } from "@/lib/demoJudge";
import { IS_LOCAL } from "@/lib/config";
import { shortAddress } from "@/lib/format";
import { ROLE_LABEL, type Role, useRole } from "@/lib/role";

const ROLES: { role: Role; icon: LucideIcon }[] = [
  { role: "investor", icon: HandCoins },
  { role: "petani", icon: Sprout },
  { role: "koperasi", icon: Building2 },
  { role: "admin", icon: UserCog },
];

/** Ruang kerja tujuan setelah masuk, sesuai peran. */
function home(role: Role): { href: string; label: string } {
  switch (role) {
    case "investor":
      return { href: "/dashboard", label: tr("Dashboard investor", "investor dashboard") };
    case "petani":
      return { href: "/dashboard", label: tr("Dashboard petani", "farmer dashboard") };
    case "koperasi":
      return { href: "/koperasi/ruang", label: tr("Ruang kerja koperasi", "cooperative workspace") };
    case "admin":
      return { href: "/admin", label: tr("Panel admin", "admin panel") };
    case "agen":
      return { href: "/agent", label: tr("Profil agen", "agent profile") };
    default:
      return { href: "/", label: tr("Beranda", "home") };
  }
}

const REDIRECT_S = 4;

function SignedIn() {
  const router = useRouter();
  const params = useSearchParams();
  const { address, role, loading } = useRole();
  const { connector } = useAccount();
  const judge = connector?.id === "judgeDemo";
  const { disconnect } = useDisconnect();
  const [left, setLeft] = useState(REDIRECT_S);
  const next = params.get("next");
  const isJudgePetani = Boolean(JUDGE_PROJECT && address && JUDGE_ACCOUNTS.find((a) => a.key === "petani")?.address.toLowerCase() === address.toLowerCase());
  const target =
    next && next.startsWith("/") && !next.startsWith("//")
      ? { href: next, label: tr("halaman sebelumnya", "previous page") }
      : isJudgePetani
        ? { href: `/campaign/${JUDGE_PROJECT}`, label: tr("proyek demo", "demo project") }
        : role
          ? home(role)
          : null;
  const targetHref = target?.href;

  useEffect(() => {
    if (!targetHref || loading || judge) return;
    if (left <= 0) {
      router.push(targetHref);
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, targetHref, loading, judge, router]);

  if (loading || !role)
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <Loader2 className="size-7 animate-spin text-daun" aria-hidden />
        <p className="text-sm text-redup">{tr("Mengenali peran dompetmu…", "Recognizing your wallet's role…")}</p>
      </div>
    );

  const Icon = ROLES.find((r) => r.role === role)?.icon ?? ShieldCheck;
  return (
    <div className="flex flex-col items-center text-center">
      <span className="relative grid size-14 place-items-center rounded-2xl bg-[#0b1d15] text-[#e6b043]">
        <Icon className="size-7" aria-hidden />
        <span className="absolute -right-1.5 -bottom-1.5 grid size-6 place-items-center rounded-full bg-daun text-white ring-4 ring-white">
          <Check className="size-3.5" aria-hidden />
        </span>
      </span>
      <h2 className="judul mt-4 text-xl text-tinta">{tr("Kamu masuk sebagai", "You're signed in as")} {ROLE_LABEL[role]}</h2>
      <p className="mt-1 font-mono text-xs text-redup">{address ? shortAddress(address) : ""}</p>
      {target && (
        <>
          <Link
            href={target.href}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1d15] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13331f]"
          >
            {tr("Buka", "Open")} {target.label} <ArrowRight className="size-4" aria-hidden />
          </Link>
          {!judge && (
            <>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-garis" aria-hidden>
                <div className="h-full rounded-full bg-[#e6b043] transition-[width] duration-1000 ease-linear" style={{ width: `${((REDIRECT_S - left) / REDIRECT_S) * 100}%` }} />
              </div>
              <p className="mt-2 text-xs text-redup">{tr(`Otomatis dibuka dalam ${Math.max(0, left)} detik`, `Opening automatically in ${Math.max(0, left)} s`)}</p>
            </>
          )}
        </>
      )}
      {judge && <PilihPeran judul={tr("Ganti peran akun demo", "Switch demo account role")} />}
      <button type="button" onClick={() => disconnect()} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-redup transition hover:text-red-700">
        <LogOut className="size-4" aria-hidden /> {tr("Ganti dompet / keluar", "Switch wallet / sign out")}
      </button>
    </div>
  );
}

/** Baris akun demo untuk juri: masuk sebagai peran apa pun tanpa dompet. */
function PilihPeran({ judul }: { judul: string }) {
  const login = useJudgeLogin();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const icons: Record<string, LucideIcon> = { investor: HandCoins, petani: Sprout, koperasi: Building2, admin: UserCog };
  if (JUDGE_ACCOUNTS.length === 0) return null;
  return (
    <div className="mt-5 w-full">
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-garis" />
        <span className="text-[11px] text-redup">{judul}</span>
        <span className="h-px flex-1 bg-garis" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {JUDGE_ACCOUNTS.map((a) => {
          const Icon = icons[a.key] ?? Wallet;
          return (
            <button
              key={a.key}
              type="button"
              disabled={busy !== null}
              title={a.does}
              onClick={async () => {
                setError("");
                setBusy(a.key);
                try {
                  await login(a.key);
                } catch (e) {
                  setError(e instanceof Error ? e.message : tr("Gagal masuk sebagai akun demo.", "Couldn't sign in with the demo account."));
                } finally {
                  setBusy(null);
                }
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-garis bg-white/80 px-3 py-2.5 text-sm font-medium text-tinta transition hover:border-daun/40 hover:bg-white disabled:opacity-60"
            >
              {busy === a.key ? <Loader2 className="size-4 animate-spin text-daun" aria-hidden /> : <Icon className="size-4 text-daun" aria-hidden />}
              {a.label}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
      <p className="mt-2.5 text-center text-[11px] leading-snug text-redup">
        {tr("Akun demo memakai dompet testnet, bukan uang sungguhan.", "Demo accounts use testnet wallets, not real money.")}
      </p>
    </div>
  );
}

function SignIn() {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-white text-tinta shadow-[0_6px_18px_-8px_rgb(11_29_21/0.45)] ring-1 ring-garis">
        <LogIn className="size-5" aria-hidden />
      </span>
      <h1 className="judul mt-4 text-2xl text-tinta">{tr("Masuk dengan dompet", "Sign in with a wallet")}</h1>
      <p className="mt-1.5 max-w-[19rem] text-sm leading-relaxed text-pretty text-redup">
        {tr(
          "Tanpa email, tanpa kata sandi. Dompetmu adalah akunmu, dan peranmu dibaca dari alamatnya.",
          "No email, no password. Your wallet is your account, and your role is read from its address.",
        )}
      </p>

      <div className="mt-6 w-full">
        {IS_LOCAL ? (
          <AccountPicker className="[&_select]:h-12 [&_select]:w-full [&_select]:max-w-none" />
        ) : (
          <ConnectButton.Custom>
            {({ openConnectModal, mounted }) => (
              <button
                type="button"
                onClick={openConnectModal}
                disabled={!mounted}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1d15] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#13331f] disabled:opacity-60"
              >
                <Wallet className="size-4" aria-hidden /> {tr("Hubungkan dompet", "Connect wallet")}
              </button>
            )}
          </ConnectButton.Custom>
        )}
        <p className="mt-2.5 flex items-start gap-1.5 text-left text-[11px] leading-snug text-redup">
          <KeyRound className="mt-px size-3.5 shrink-0" aria-hidden />
          {tr(
            "Kami tidak pernah meminta seed phrase. Masuk hanya membagikan alamat dompet.",
            "We never ask for your seed phrase. Signing in only shares your wallet address.",
          )}
        </p>
      </div>

      <PilihPeran judul={tr("Atau masuk sebagai", "Or sign in as")} />

      <div className="mt-5 flex w-full items-center justify-between gap-3 border-t border-garis pt-3.5 text-xs">
        <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="font-semibold text-daun hover:text-daun-tua">
          {tr("Pasang MetaMask", "Install MetaMask")}
        </a>
        <Link href="/coba" className="inline-flex items-center gap-1 text-redup transition hover:text-tinta">
          {tr("Panduan demo", "Demo guide")} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function LoginCard() {
  const { isConnected } = useRole();
  return isConnected ? <SignedIn /> : <SignIn />;
}

export default function LoginPage() {
  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-dasar">
      <LatarDrone />

      {/* Bar atas: lambang di kiri, tombol kembali di kanan. Tidak ada menu,
          supaya halaman ini hanya punya satu pekerjaan. */}
      <div className="relative flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <TautanAsap href="/" className="flex items-center gap-2 rounded-full bg-white/70 py-1.5 pr-4 pl-1.5 ring-1 ring-white/60 backdrop-blur-md transition hover:bg-white/90">
          <LogoMark className="size-7" />
          <span className="judul-kecil text-sm font-semibold text-tinta">BagiPanen</span>
        </TautanAsap>
        <TautanAsap
          href="/"
          aria-label={tr("Kembali ke beranda", "Back to home")}
          title={tr("Kembali ke beranda", "Back to home")}
          className="grid size-10 place-items-center rounded-full bg-white/70 text-tinta ring-1 ring-white/60 backdrop-blur-md transition hover:bg-white/90"
        >
          <ArrowLeft className="size-4.5" aria-hidden />
        </TautanAsap>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[23rem] rounded-[1.75rem] bg-white/80 p-6 shadow-[0_30px_70px_-30px_rgb(11_29_21/0.45)] ring-1 ring-white/70 backdrop-blur-2xl sm:p-7">
          <Suspense fallback={null}>
            <LoginCard />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
