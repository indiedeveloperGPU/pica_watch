"use client";

import Link from "next/link";
import { ArrowRight, Clock, Layers, RectangleVertical } from "lucide-react";
import { MAISON_CONTENT } from "@/content/home";

const PILLAR_ICONS = {
  form: RectangleVertical,
  movement: Clock,
  material: Layers,
} as const;

export function MaisonSection() {
  return (
    <section
      id="maison"
      className="relative z-10 scroll-mt-24 px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
              <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4AF6A]">
                {MAISON_CONTENT.eyebrow}
              </span>
            </div>
            <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl">
              {MAISON_CONTENT.title}
            </h2>
          </div>

          <Link
            href={MAISON_CONTENT.storyCtaHref}
            className="liquid-glass-pill group inline-flex w-fit items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F2DC9F] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#FFF3CF]"
          >
            <span>{MAISON_CONTENT.storyCtaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {MAISON_CONTENT.pillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.iconKey];
            return (
              <article
                key={pillar.eyebrow}
                className="liquid-glass flex flex-col justify-between rounded-[28px] p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#E5C77B]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-serif text-xl tracking-[0.2em] text-[#7E8591]">
                      {pillar.roman}
                    </span>
                  </div>

                  <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D4AF6A]">
                    {pillar.eyebrow}
                  </p>

                  <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-[#F5F6F8]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#B0B7C2]">
                    {pillar.body}
                  </p>
                </div>

                <div className="mt-6 h-px w-12 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
