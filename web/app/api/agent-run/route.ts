import { gitlabApi } from "@/lib/gitlab";

export const runtime = "nodejs";
export const revalidate = 0;

type Pipeline = { id: number; status: string; created_at: string; updated_at: string; web_url: string; source: string };

/**
 * GET /api/agent-run — putaran agen terakhir, untuk kartu status di /agent.
 *
 * Dulu halaman itu memanggil api.github.com langsung dari browser karena repo
 * GitHub-nya bisa dibaca tanpa token. Repo GitLab-nya privat, jadi panggilan
 * yang sama akan ditolak, dan tokennya tidak boleh ikut ke browser. Route ini
 * yang memegang tokennya lalu meneruskan secukupnya saja.
 */
export async function GET() {
  const res = await gitlabApi("/pipelines?per_page=5");
  if (!res?.ok) return Response.json(null, { headers: { "cache-control": "no-store" } });

  const semua = (await res.json()) as Pipeline[];
  // Jadwal snapshot ikut terdaftar di sini; yang dicari hanya putaran agen.
  const agen = semua.find((p) => p.source === "trigger" || p.source === "web") ?? semua[0] ?? null;
  if (!agen) return Response.json(null, { headers: { "cache-control": "no-store" } });

  return Response.json(
    {
      status: agen.status,
      created_at: agen.created_at,
      updated_at: agen.updated_at,
      web_url: agen.web_url,
      source: agen.source,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
