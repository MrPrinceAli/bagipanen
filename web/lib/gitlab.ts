/**
 * Panggilan ke API GitLab dari sisi server.
 *
 * Repo BagiPanen bersifat privat, jadi tidak seperti dulu di GitHub, status
 * pipeline agen tidak bisa dibaca langsung dari browser: setiap panggilan
 * butuh token. Token itu hanya boleh hidup di server, karena itu semua
 * pembacaan lewat sini dan diteruskan ke browser oleh /api/agent-run.
 */

export const GITLAB_PROJECT_ID = process.env.GITLAB_PROJECT_ID ?? "";

/** GET ke API proyek. Mengembalikan null kalau token atau id-nya belum diisi. */
export async function gitlabApi(path: string): Promise<Response | null> {
  const token = process.env.GITLAB_READ_TOKEN ?? process.env.GITLAB_TRIGGER_TOKEN;
  if (!token || !GITLAB_PROJECT_ID) return null;
  return fetch(`https://gitlab.com/api/v4/projects/${GITLAB_PROJECT_ID}${path}`, {
    headers: { "PRIVATE-TOKEN": token },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  }).catch(() => null);
}
