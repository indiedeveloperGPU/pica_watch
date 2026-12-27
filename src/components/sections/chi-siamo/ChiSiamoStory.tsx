"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { PicaLogo } from "@/components/brand/PicaLogo";
import { CHI_SIAMO_CONTENT } from "@/content/chi-siamo";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { buildWhatsappUrl } from "@/lib/validation";
import type { SiteSettings } from "@/types/catalog";

interface ChiSiamoStoryProps {
  settings: SiteSettings;
}

export function ChiSiamoStory({ settings }: ChiSiamoStoryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useScrollReveal(containerRef, "[data-story-reveal]", {
    y: 26,
    duration: 0.72,
    start: "top 88%",
    perElementTrigger: true,
  });

  const conciergeHref = buildWhatsappUrl(
    settings.whatsappNumber,
    CHI_SIAMO_CONTENT.signature.whatsappMessage
  );

  const { chapter1, chapter2, chapter3, chapter4, signature } = CHI_SIAMO_CONTENT;

  return (
    <div ref={containerRef} className="px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pt-40">
      <div className="mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <div className="mb-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#A4ABB7] transition-colors hover:text-[#E5C77B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {CHI_SIAMO_CONTENT.backLabel}
          </Link>
          <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D4AF6A]">
            {CHI_SIAMO_CONTENT.breadcrumbLabel}
          </span>
        </div>

        {/* Intestazione */}
        <header className="liquid-glass relative overflow-hidden rounded-[36px] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF6A]/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-col items-center">
            <PicaLogo size={54} variant="gold" />
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E5C77B]">
              {CHI_SIAMO_CONTENT.founderEyebrow}
            </p>
            <h1 className="mt-5 max-w-3xl font-serif text-4xl font-medium leading-[1.1] tracking-[-0.01em] text-[#F6F7F9] sm:text-5xl lg:text-[3.75rem]">
              {CHI_SIAMO_CONTENT.heroTitle}
            </h1>
            <div className="mt-8 h-px w-20 bg-gradient-to-r from-transparent via-[#D4AF6A] to-transparent" />
          </div>
        </header>

        {/* Capitoli */}
        <div className="mt-10 space-y-8 sm:mt-14 sm:space-y-10">
          {/* I */}
          <article
            data-story-reveal
            className="liquid-glass rounded-[32px] p-7 sm:p-11"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                  {chapter1.title}
                </h2>
              </div>
              <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                {chapter1.roman}
              </span>
            </div>

            <blockquote className="mt-7 border-l-2 border-[#D4AF6A]/65 pl-5 font-serif text-2xl font-medium leading-[1.35] text-[#F6F7F9] sm:pl-6 sm:text-3xl">
              <p>{chapter1.quoteLine1}</p>
              <p className="mt-1 text-[#E8CF89]">{chapter1.quoteLine2}</p>
            </blockquote>

            <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
              {chapter1.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </article>

          {/* II */}
          <article
            data-story-reveal
            className="liquid-glass rounded-[32px] p-7 sm:p-11"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                  {chapter2.title}
                </h2>
              </div>
              <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                {chapter2.roman}
              </span>
            </div>

            <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
              {chapter2.leadParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              <p className="font-serif text-xl text-[#F5F6F8] sm:text-2xl">
                {chapter2.highlightMid}
              </p>
              {chapter2.bodyParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              <p className="border-l-2 border-[#D4AF6A]/65 pl-5 font-serif text-2xl font-medium text-[#E8CF89] sm:text-[1.75rem]">
                {chapter2.closingQuote}
              </p>
            </div>
          </article>

          {/* III */}
          <article
            data-story-reveal
            className="liquid-glass rounded-[32px] p-7 sm:p-11"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                  {chapter3.title}
                </h2>
              </div>
              <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                {chapter3.roman}
              </span>
            </div>

            <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
              {chapter3.openingParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              <p className="font-serif text-2xl font-medium text-[#F6F7F9] sm:text-3xl">
                {chapter3.canvasStatement}
              </p>
              {chapter3.closingParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              <p className="text-sm uppercase tracking-[0.26em] text-[#9EA5B2]">
                {chapter3.triptychLead}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {chapter3.triptych.map((phrase) => (
                <div
                  key={phrase}
                  className="rounded-2xl border border-[#D4AF6A]/25 bg-gradient-to-b from-[#D4AF6A]/10 to-black/30 px-5 py-4 text-center"
                >
                  <span className="font-serif text-2xl font-medium text-[#F5E1A8] sm:text-[1.65rem]">
                    {phrase}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* IV */}
          <article
            data-story-reveal
            className="liquid-glass rounded-[32px] p-7 sm:p-11"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E5C77B]">
                  {chapter4.title}
                </h2>
              </div>
              <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                {chapter4.roman}
              </span>
            </div>

            <div className="mt-7 space-y-5 text-base leading-[1.85] text-[#C6CCD6] sm:text-[1.06rem]">
              {chapter4.openingParagraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}

              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-center font-serif text-2xl font-medium tracking-[0.02em] text-[#F5E2AA] sm:text-[1.75rem]">
                {chapter4.triadStatement}
              </p>

              <p>{chapter4.middleParagraph}</p>

              <p className="font-serif text-xl text-[#F5F6F8] sm:text-2xl">
                {chapter4.valueStatement}
              </p>

              <p>{chapter4.celebrationParagraph}</p>

              <div className="border-t border-white/10 pt-6">
                <p className="font-serif text-2xl font-medium text-[#F6F7F9]">
                  {chapter4.originTitle}
                </p>
                <div className="mt-3 space-y-2 text-[#D2D7E0]">
                  {chapter4.originLines.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
              </div>
            </div>
          </article>

          {/* Sigillo Finale */}
          <section
            data-story-reveal
            className="liquid-glass relative overflow-hidden rounded-[36px] px-6 py-12 text-center sm:px-12 sm:py-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#D4AF6A]/12 to-transparent"
            />

            <div className="relative z-10 flex flex-col items-center">
              <PicaLogo size={62} variant="gold" />
              <p className="mt-5 font-serif text-3xl font-medium uppercase tracking-[0.38em] text-[#F6F7F9] sm:text-4xl">
                {signature.brand}
              </p>
              <p className="mt-3 font-serif text-2xl italic text-[#E8CF89] sm:text-3xl">
                {signature.tagline}
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/collezione"
                  className="liquid-glass-gold-cta inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
                >
                  <span>{signature.collectionCta}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B]" />
                </Link>

                <a
                  href={conciergeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#D8DDE6] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#D4AF6A]" />
                  <span>{signature.whatsappCta}</span>
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
