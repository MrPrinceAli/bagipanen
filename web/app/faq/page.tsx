"use client";

import { tr } from "@/lib/i18n";
import { ArrowRight, ChevronDown } from "lucide-react";
import { kelompokFaq as groups, type QA } from "@/lib/faq";
import { Reveal } from "@/components/scroll";
import { ButtonLink, IconBubble, PageBody, PageHero } from "@/components/ui";

function Item({ q, a }: QA) {
  return (
    <details className="group border-t border-garis py-4 first:border-t-0">
      <summary className="flex cursor-pointer list-none items-start gap-4 font-semibold text-tinta [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 text-pretty">{q}</span>
        <ChevronDown className="mt-0.5 size-5 shrink-0 text-daun transition group-open:rotate-180" aria-hidden />
      </summary>
      {/* pe-9 = lebar ikon (1.25rem) + gap (1rem), supaya tepi kanan jawaban
          lurus dengan tepi kanan pertanyaan, bukan berhenti sembarangan. */}
      <div className="mt-3 pe-9 text-justify leading-relaxed hyphens-auto text-redup">{a}</div>
    </details>
  );
}

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow={tr("Tanya jawab", "FAQ")}
        title={tr("Hal-hal yang sering ditanyakan", "Frequently asked questions")}
        description={tr("Cara kerja, risiko, dan batasan BagiPanen, dijelaskan apa adanya.", "How BagiPanen works, its risks, and its limits, explained plainly.")}
        actions={
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/coba" variant="daun">
              {tr("Coba demo", "Try the demo")} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/transparansi" variant="light">
              {tr("Lihat transparansi dana", "See fund transparency")}
            </ButtonLink>
          </div>
        }
      />
      <PageBody>
        {groups().map((g, i) => (
          <Reveal key={g.title} delay={i === 0 ? 0 : 60}>
            <section className="rounded-3xl border border-garis bg-dasar-kartu p-5 shadow-soft sm:p-7">
              <div className="mb-4 flex items-center gap-3">
                <IconBubble icon={g.icon} />
                <h2 className="judul-kecil text-2xl text-tinta">{g.title}</h2>
              </div>
              {g.items.map((it) => (
                <Item key={it.q} {...it} />
              ))}
            </section>
          </Reveal>
        ))}
      </PageBody>
    </>
  );
}
