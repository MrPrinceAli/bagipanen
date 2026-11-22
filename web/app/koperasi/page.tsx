"use client";

import { tr } from "@/lib/i18n";
import { ArrowRight, ShieldCheck, Users, Wheat } from "lucide-react";
import { isAddressEqual } from "viem";
import { KoperasiLogo } from "@/components/KoperasiLogo";
import { AddressLink } from "@/components/common";
import { Reveal } from "@/components/scroll";
import { ButtonLink, Card, EmptyState, Loading, PageBody, PageHero, SectionTitle, Stat } from "@/components/ui";
import { useCampaignList } from "@/lib/campaigns";
import { useFarmerDirectory } from "@/lib/registry";

/**
 * Daftar koperasi pendamping, publik. Sebelumnya menumpang di halaman petani;
 * dipisah supaya submenu Mitra punya tujuan sendiri dan halaman petani tidak
 * mengangkut dua daftar sekaligus.
 *
 * Ruang kerja koperasi yang terkunci peran ada di /koperasi/ruang.
 */
export default function KoperasiPage() {
  const { data, isLoading } = useFarmerDirectory();
  const { data: campaigns } = useCampaignList();
  const koperasi = data?.cooperatives ?? [];
  const petani = data?.farmers ?? [];
  const totalProyek = koperasi.reduce(
    (n, c) => n + (campaigns ?? []).filter((x) => isAddressEqual(x.cooperative, c.address)).length,
    0,
  );

  return (
    <>
      <PageHero
        eyebrow={tr("Mitra", "Partners")}
        title={tr("Koperasi pendamping", "Partner cooperatives")}
        description={tr(
          "Koperasi mendaftarkan petani anggotanya, lalu ikut membantu menjual hasil panennya. Di antara keduanya, mereka memeriksa lahan sebagai kunci kedua pencairan, sesudah agen AI memeriksa fotonya.",
          "Cooperatives register their member farmers, check the field as the second key for releasing funds after the AI agent, then help sell the harvest.",
        )}
        actions={
          <ButtonLink href="/petani" variant="garis">
            {tr("Lihat petani anggotanya", "See their member farmers")} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      />
      <PageBody>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {[
            { icon: ShieldCheck, label: tr("Koperasi terdaftar", "Registered cooperatives"), value: data ? koperasi.length : "…" },
            { icon: Users, label: tr("Petani anggota", "Member farmers"), value: data ? petani.length : "…" },
            { icon: Wheat, label: tr("Proyek didampingi", "Projects supported"), value: campaigns ? totalProyek : "…" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <Stat icon={s.icon} label={s.label} value={s.value} />
            </Reveal>
          ))}
        </div>

        <section>
          <SectionTitle
            eyebrow={tr("Daftar", "Directory")}
            description={tr(
              "Tiap koperasi memegang kunci kedua pencairan, dan alamat dompetnya bisa kamu cek sendiri di penjelajah blok.",
              "Each cooperative holds the second key for releasing funds. Its wallet address can be checked on the block explorer.",
            )}
          >
            {tr("Semua koperasi pendamping", "Every partner cooperative")}
          </SectionTitle>

          {isLoading ? (
            <Loading>{tr("Membaca registri koperasi…", "Reading the cooperative registry…")}</Loading>
          ) : koperasi.length === 0 ? (
            <EmptyState icon={ShieldCheck} title={tr("Belum ada koperasi terdaftar", "No cooperatives registered yet")} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {koperasi.map((c) => {
                const anggota = petani.filter((f) => f.cooperative && isAddressEqual(f.cooperative, c.address)).length;
                const proyek = (campaigns ?? []).filter((x) => isAddressEqual(x.cooperative, c.address)).length;
                return (
                  <Card key={c.address} className="flex h-full flex-col gap-2">
                    <div className="flex items-start gap-3">
                      <KoperasiLogo nama={c.name} />
                      <p className="min-w-0 font-semibold text-tinta">{c.name}</p>
                    </div>
                    <p className="text-sm text-redup">
                      {tr(`${anggota} petani anggota · ${proyek} proyek`, `${anggota} member farmers · ${proyek} projects`)}
                    </p>
                    <AddressLink address={c.address} className="mt-auto text-xs text-redup" />
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </PageBody>
    </>
  );
}
