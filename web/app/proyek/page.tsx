"use client";

import { tr, trTerm } from "@/lib/i18n";
import { ChevronDown, Plus, RotateCcw, Search, Sprout } from "lucide-react";
import { useState } from "react";
import { CampaignCard } from "@/components/CampaignCard";
import { Reveal } from "@/components/scroll";
import { ButtonLink, cn, EmptyState, Notice, PageBody, PageHero, SectionTitle, Skeleton } from "@/components/ui";
import { useCampaignList, useCampaignTitles } from "@/lib/campaigns";
import { HIDDEN_FROM_HOME } from "@/lib/config";
import { useRole } from "@/lib/role";
import { type CampaignSummary, Status } from "@/lib/types";

const STATUS_FILTERS = [
  { key: "all", label: ["Semua", "All"] },
  { key: "funding", label: ["Cari dana", "Funding"] },
  { key: "active", label: ["Berjalan", "Running"] },
  { key: "done", label: ["Selesai", "Done"] },
] as const;
type StatusKey = (typeof STATUS_FILTERS)[number]["key"];

function statusKey(c: CampaignSummary): Exclude<StatusKey, "all"> {
  if (c.status === Status.Funding) return "funding";
  if (c.status === Status.Active) return "active";
  return "done";
}

const provinceOf = (c: CampaignSummary) => c.locationName.split(",").map((s) => s.trim()).at(-1) ?? c.locationName;

/* ================================================================ Bar filter */

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="relative flex min-w-0 flex-1 items-center sm:flex-none">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full appearance-none rounded-xl py-2 pr-9 pl-3.5 text-sm font-medium ring-1 transition outline-none focus-visible:ring-2 focus-visible:ring-hutan-500 sm:w-auto",
          value === "all" ? "bg-white text-stone-600 ring-krem-200 hover:bg-krem-50" : "bg-hutan-50 text-hutan-900 ring-hutan-300",
        )}
      >
        <option value="all">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {trTerm(o)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-stone-400" aria-hidden />
    </label>
  );
}

export default function ProjectsPage() {
  const { data: campaigns, isLoading, isError } = useCampaignList();
  const [status, setStatus] = useState<StatusKey>("all");
  const [commodity, setCommodity] = useState<string>("all");
  const [province, setProvince] = useState<string>("all");
  const [cari, setCari] = useState("");
  const { role } = useRole();

  const visible = (campaigns ?? []).filter(
    (c) => !HIDDEN_FROM_HOME.has(c.address.toLowerCase()) && c.status !== Status.Draft && c.status !== Status.Cancelled,
  );
  // Judul proyek hidup di IPFS, bukan di kontrak, jadi harus diambil terpisah
  // supaya kata kunci bisa mencocokkannya.
  const judul = useCampaignTitles(visible);
  const kunci = cari.trim().toLowerCase();
  const cocokKunci = (c: CampaignSummary) =>
    !kunci ||
    [judul.get(c.address.toLowerCase()) ?? "", c.locationName, trTerm(c.commodity), c.commodity]
      .join(" ")
      .toLowerCase()
      .includes(kunci);
  const commodities = [...new Set(visible.map((c) => c.commodity))].sort();
  const provinces = [...new Set(visible.map(provinceOf))].sort();
  const matches = (c: CampaignSummary) =>
    (status === "all" || statusKey(c) === status) &&
    (commodity === "all" || c.commodity === commodity) &&
    (province === "all" || provinceOf(c) === province) &&
    cocokKunci(c);
  const shown = visible.filter(matches);
  const filtered = status !== "all" || commodity !== "all" || province !== "all" || kunci !== "";

  return (
    <>
      <PageHero
        eyebrow={tr("Proyek tanam", "Crop projects")}
        title={tr("Lahan yang didanai, dari berbagai penjuru Indonesia", "Funded fields from across Indonesia")}
        description={tr(
          "Setiap proyek adalah satu musim tanam satu petani. Saring menurut status, komoditas, atau provinsinya, lalu buka yang mau kamu dukung.",
          "Each project is one growing season of one farmer. Filter by status, crop, or province, then open the one you want to back.",
        )}
        actions={
          <ButtonLink href={role === "petani" ? "/create" : "/masuk?next=%2Fcreate"} variant="daun">
            <Plus className="size-4" aria-hidden /> {tr("Ajukan proyek tanam", "Propose a crop project")}
          </ButtonLink>
        }
      />
      <PageBody>

        <SectionTitle
          eyebrow={tr("Proyek tanam", "Crop projects")}
          description={tr(
            "Setiap proyek adalah satu musim tanam satu petani, lengkap dengan rencana biaya dan perkiraan panennya.",
            "Each project is one growing season of one farmer, with its cost plan and harvest estimate.",
          )}
        >
          {tr("Pilih petani yang mau kamu dukung", "Choose a farmer to support")}
        </SectionTitle>

        {/* Bar filter */}
        <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-soft ring-1 ring-krem-200 lg:flex-row lg:items-center">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-krem-100 p-1 lg:flex" role="tablist" aria-label={tr("Status proyek", "Project status")}>
            {STATUS_FILTERS.map((f) => {
              const n = f.key === "all" ? visible.length : visible.filter((c) => statusKey(c) === f.key).length;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={status === f.key}
                  onClick={() => setStatus(f.key)}
                  className={cn(
                    "rounded-lg px-1.5 py-1.5 text-xs font-medium whitespace-nowrap transition sm:px-3.5 sm:text-sm",
                    status === f.key ? "bg-hutan-900 text-white shadow-soft" : "text-stone-600 hover:bg-white/70",
                  )}
                >
                  {tr(f.label[0], f.label[1])} <span className={cn("ml-0.5 hidden text-xs sm:inline", status === f.key ? "text-emas-300" : "text-stone-400")}>{n}</span>
                </button>
              );
            })}
          </div>
          {/* Kotak cari: judul proyek, lokasi, dan komoditas sekaligus. */}
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-krem-100 px-3 lg:ml-2 lg:max-w-xs">
            <Search className="size-4 shrink-0 text-stone-500" aria-hidden />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder={tr("Cari judul, lokasi, komoditas…", "Search title, location, crop…")}
              aria-label={tr("Cari proyek", "Search projects")}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-hutan-950 outline-none placeholder:text-stone-500"
            />
          </label>
          <div className="flex gap-2 lg:ml-2">
            <Select label={tr("Komoditas", "Crop")} value={commodity} onChange={setCommodity} options={commodities} />
            <Select label={tr("Provinsi", "Province")} value={province} onChange={setProvince} options={provinces} />
          </div>
          <div className="flex items-center justify-between gap-3 px-1.5 lg:ml-auto lg:justify-end">
            <span className="text-sm text-stone-500">
              <span className="font-semibold text-hutan-950">{shown.length}</span> {tr("proyek", "projects")}
            </span>
            {filtered && (
              <button
                type="button"
                onClick={() => {
                  setStatus("all");
                  setCommodity("all");
                  setProvince("all");
                  setCari("");
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-hutan-700 hover:bg-hutan-50"
              >
                <RotateCcw className="size-3.5" aria-hidden /> {tr("Atur ulang", "Reset")}
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[26rem] rounded-3xl" />
            ))}
          </div>
        ) : isError ? (
          <Notice tone="error">
            {tr(
              "Data proyek belum bisa dibaca dari blockchain. Cek koneksi internetmu, lalu muat ulang halaman.",
              "Project data can't be read from the blockchain yet. Check your internet connection, then reload the page.",
            )}
          </Notice>
        ) : shown.length === 0 ? (
          <EmptyState icon={Sprout} title={tr("Tidak ada proyek yang cocok dengan filter ini", "No projects match these filters")} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((c, i) => (
              <Reveal key={`${status}-${commodity}-${province}-${c.address}`} delay={(i % 3) * 80} className="h-full">
                <CampaignCard c={c} />
              </Reveal>
            ))}
          </div>
        )}
      </PageBody>
    </>
  );
}
