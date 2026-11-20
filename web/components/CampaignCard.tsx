"use client";

import { tr, trTerm } from "@/lib/i18n";
import { Clock, MapPin, Sprout } from "lucide-react";
import Link from "next/link";
import { useIpfsJson } from "@/lib/campaigns";
import { formatPercent, formatRupiah, formatTimeLeft, formatUsdt, projectedInvestorReturn } from "@/lib/format";
import { type CampaignMetadata, type CampaignSummary, Status } from "@/lib/types";
import { IpfsImage, StatusBadge } from "./common";
import { cn, ProgressBar } from "./ui";

export function fundedPercent(c: CampaignSummary) {
  return c.targetAmount === 0n ? 0 : Math.min(100, Math.round(Number((c.raisedAmount * 1000n) / c.targetAmount) / 10));
}

/** Keterangan singkat kondisi kampanye untuk kartu. */
export function campaignMoment(c: CampaignSummary): { label: string; value: string } {
  if (c.status === Status.Funding) return { label: tr("Sisa waktu", "Time left"), value: formatTimeLeft(c.fundingDeadline) };
  if (c.status === Status.Active)
    return c.currentMilestone >= c.milestoneCount
      ? { label: tr("Tahap", "Stage"), value: tr("Menunggu panen", "Awaiting harvest") }
      : { label: tr("Tahap", "Stage"), value: tr(`${c.currentMilestone + 1} dari ${c.milestoneCount}`, `${c.currentMilestone + 1} of ${c.milestoneCount}`) };
  if (c.status === Status.Harvested) return { label: tr("Hasil panen", "Harvest"), value: `${formatUsdt(c.harvestAmount)} USDT` };
  if (c.status === Status.Draft) return { label: "Status", value: tr("Direview admin", "Under admin review") };
  return { label: "Status", value: tr("Selesai", "Finished") };
}

export function CampaignCover({ cid, commodity, className }: { cid?: string; commodity: string; className?: string }) {
  if (cid) return <IpfsImage cid={cid} alt={tr(`Lahan ${commodity}`, `${trTerm(commodity)} field`)} className={cn("h-full rounded-none", className)} link={false} />;
  return (
    <div className={cn("flex h-full items-center justify-center bg-linear-to-br from-daun to-daun-tua", className)} aria-hidden>
      <Sprout className="size-12 text-daun-terang/70" />
    </div>
  );
}

export function CampaignCard({ c }: { c: CampaignSummary }) {
  const { data: meta } = useIpfsJson<CampaignMetadata>(c.metadataCID);
  const ret = projectedInvestorReturn(c.targetAmount, c.estimatedRevenue);
  const pct = fundedPercent(c);
  const moment = campaignMoment(c);

  return (
    <Link
      href={`/campaign/${c.address}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-garis bg-dasar-kartu shadow-soft transition duration-300 hover:-translate-y-1 hover:border-redup/40 hover:shadow-lift"
    >
      <div className="relative h-52 overflow-hidden bg-dasar-lembut">
        <CampaignCover cid={meta?.coverImageCID} commodity={c.commodity} className="transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-daun-tua/80 via-daun-tua/10 to-transparent" aria-hidden />
        <div className="absolute top-3 left-3">
          <StatusBadge status={c.status} failType={c.failType} glass />
        </div>
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2 text-white">
          <span className="rounded-full bg-daun-lembut px-2.5 py-0.5 text-xs font-semibold text-daun-tua">{trTerm(c.commodity)}</span>
          <span className="flex items-center gap-1 truncate text-xs text-white/85">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> {c.locationName}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="judul-kecil line-clamp-2 min-h-[2.8125rem] text-lg text-tinta transition group-hover:text-daun">{/* dikunci setinggi dua baris supaya tinggi semua kartu sama, judul satu baris tidak membuat kartunya lebih pendek */}
          {meta?.title ?? `${trTerm(c.commodity)} ${tr("di", "in")} ${c.locationName}`}
        </h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="tabular-nums text-redup">
              <span className="font-semibold text-tinta">{formatUsdt(c.raisedAmount)} USDT</span> {tr("terkumpul", "raised")}
            </span>
            <span className="font-semibold tabular-nums text-daun">{pct}%</span>
          </div>
          <ProgressBar value={c.raisedAmount} max={c.targetAmount} />
          <p className="text-xs tabular-nums text-redup">
            Target {formatUsdt(c.targetAmount)} USDT · {tr("sekitar", "about")} {formatRupiah(c.targetAmount)}
          </p>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-garis pt-4">
          <div>
            <p className="text-xs text-redup">{tr("Proyeksi imbal hasil", "Projected return")}</p>
            <p className="font-semibold tabular-nums text-daun">{formatPercent(ret)} / {tr("musim", "season")}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-redup">{moment.label}</p>
            <p className="flex items-center justify-end gap-1 font-semibold tabular-nums text-tinta">
              {c.status === Status.Funding && <Clock className="size-3.5 text-daun" aria-hidden />}
              {moment.value}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
