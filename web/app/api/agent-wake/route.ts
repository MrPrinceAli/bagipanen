import { type Address, createPublicClient, http, isAddress } from "viem";
import { campaignFactoryAbi } from "@/lib/abi/CampaignFactory";
import { harvestCampaignAbi } from "@/lib/abi/HarvestCampaign";
import { addresses } from "@/lib/addresses";
import { IS_LOCAL, testnetChain } from "@/lib/config";
import { gitlabApi, GITLAB_PROJECT_ID } from "@/lib/gitlab";

export const runtime = "nodejs";

/** Status milestone `ProofSubmitted` (lihat HarvestCampaign.MStatus). */
const PROOF_SUBMITTED = 1;
const MIN_INTERVAL_MS = 45_000;
let lastDispatch = 0;

/**
 * POST /api/agent-wake — body { campaign }. Dipanggil web setelah petani mengirim foto bukti:
 * memicu pipeline agen di GitLab saat itu juga, tanpa menunggu jadwal jaring pengaman tiap 6 jam.
 * Inilah jalur utama agen sejak pindah dari GitHub Actions, karena kuota GitLab Free tidak
 * cukup untuk menjadwalkan agen tiap beberapa menit.
 *
 * Aman dipanggil siapa saja: hanya memicu jika kontrak resmi itu benar-benar punya bukti yang
 * menunggu putusan agen, dan dilewati bila agen sudah berjalan/mengantre.
 * Butuh GITLAB_TRIGGER_TOKEN (pipeline trigger token proyek ini) dan GITLAB_PROJECT_ID.
 */
export async function POST(request: Request) {
  const token = process.env.GITLAB_TRIGGER_TOKEN;
  if (IS_LOCAL || !token || !GITLAB_PROJECT_ID) {
    return Response.json({ dispatched: false, reason: "pemicu agen tidak aktif" });
  }

  const body = (await request.json().catch(() => ({}))) as { campaign?: string };
  if (!body.campaign || !isAddress(body.campaign) || !addresses.factory) {
    return Response.json({ error: "Alamat proyek tidak valid." }, { status: 400 });
  }
  const campaign = body.campaign as Address;

  const client = createPublicClient({ chain: testnetChain, transport: http() });
  const official = await client.readContract({ address: addresses.factory, abi: campaignFactoryAbi, functionName: "isCampaign", args: [campaign] });
  if (!official) return Response.json({ error: "Bukan proyek BagiPanen." }, { status: 400 });
  const [summary, milestones] = await Promise.all([
    client.readContract({ address: campaign, abi: harvestCampaignAbi, functionName: "getSummary" }),
    client.readContract({ address: campaign, abi: harvestCampaignAbi, functionName: "getMilestones" }),
  ]);
  const m = milestones[summary.currentMilestone];
  if (!m || m.status !== PROOF_SUBMITTED || m.aiDecided) {
    return Response.json({ dispatched: false, reason: "tidak ada bukti yang menunggu putusan agen" });
  }
  if (Date.now() - lastDispatch < MIN_INTERVAL_MS) return Response.json({ dispatched: false, reason: "agen baru saja dipanggil" });

  // Jangan menumpuk pipeline: kalau agen sudah mengantre atau sedang jalan, run
  // itu akan memproses bukti ini juga.
  for (const status of ["pending", "running"]) {
    const res = await gitlabApi(`/pipelines?status=${status}&per_page=1`);
    if (res?.ok && ((await res.json()) as unknown[]).length) {
      return Response.json({ dispatched: false, reason: "agen sedang berjalan" });
    }
  }

  const form = new FormData();
  form.set("token", token);
  form.set("ref", "main");
  const res = await fetch(`https://gitlab.com/api/v4/projects/${GITLAB_PROJECT_ID}/trigger/pipeline`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!res?.ok) return Response.json({ error: `GitLab menolak pemicu (HTTP ${res?.status ?? "gagal"}).` }, { status: 502 });
  lastDispatch = Date.now();
  return Response.json({ dispatched: true });
}
