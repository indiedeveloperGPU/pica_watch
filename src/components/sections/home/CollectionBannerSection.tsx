"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COLLECTION_BANNER_CONTENT } from "@/content/home";

interface CollectionBannerSectionProps {
  watchCount: number;
}

export function CollectionBannerSection({
  watchCount,
}: CollectionBannerSectionProps) {
  return (
    <section
      id="collezione"
      className="relative z-10 scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-5 sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-[#D4AF6A]/14 blur-3xl"
          />

          <div className="relative z-10 flex flex-col gap-5 pb-6 md:flex-row md:items-end md:justify-between lg:pb-8">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                  LA COLLEZIONE · {watchCount} SEGNATEMPO
                </span>
              </div>
              <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F6F7F9] sm:text-5xl">
                {COLLECTION_BANNER_CONTENT.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B2B8C2] sm:text-[0.96rem]">
                {COLLECTION_BANNER_CONTENT.description}
              </p>
            </div>

            <Link
              href={COLLECTION_BANNER_CONTENT.href}
              className="liquid-glass-gold-cta group inline-flex w-fit shrink-0 items-center gap-2.5 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
            >
              <span>{COLLECTION_BANNER_CONTENT.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <Link
            href={COLLECTION_BANNER_CONTENT.href}
            aria-label="Apri la pagina dedicata alla Collezione PICA"
            className="group relative block overflow-hidden rounded-[24px] border border-white/14 bg-[#07080A] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.92)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
          >
            <div className="relative overflow-hidden">
              <img
                src={COLLECTION_BANNER_CONTENT.image.src}
                alt={COLLECTION_BANNER_CONTENT.image.alt}
                width={COLLECTION_BANNER_CONTENT.image.width}
                height={COLLECTION_BANNER_CONTENT.image.height}
                loading="lazy"
                decoding="async"
                className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent md:from-black/65 md:via-black/10"
              />

              <div className="absolute inset-x-6 bottom-5 z-10 hidden items-center justify-between gap-3 md:flex">
                <span className="rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#E5E8EE] backdrop-blur-md">
                  {COLLECTION_BANNER_CONTENT.badgeDesktop}
                </span>

                <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF6A]/45 bg-black/60 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F5E1A6] backdrop-blur-md transition-colors group-hover:border-[#E5C77B] group-hover:bg-[#D4AF6A]/22">
                  <span>{COLLECTION_BANNER_CONTENT.viewAllLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0A0B0E]/90 px-3.5 py-2.5 md:hidden">
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A8AFBC]">
                {COLLECTION_BANNER_CONTENT.badgeMobile}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5E1A6]">
                <span>{COLLECTION_BANNER_CONTENT.viewAllLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B]" />
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-white/14"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
