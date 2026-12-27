"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SPECIAL_EDITION_CONTENT } from "@/content/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { queueSectionScroll } from "@/hooks/useSmoothScroll";

export function SpecialEditionSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useScrollReveal(sectionRef, "[data-special-reveal]", { stagger: 0.1 });

  return (
    <section
      id="special-edition"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-5 sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF6A]/14 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-2 items-center gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
            {/* Foto Sinistra */}
            <div data-special-reveal className="order-2 lg:order-1">
              <div className="group relative overflow-hidden rounded-[22px] border border-white/14 bg-[#07080A] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={SPECIAL_EDITION_CONTENT.leftImage.src}
                    alt={SPECIAL_EDITION_CONTENT.leftImage.alt}
                    width={SPECIAL_EDITION_CONTENT.leftImage.width}
                    height={SPECIAL_EDITION_CONTENT.leftImage.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/14"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* Testo Centrale */}
            <div
              data-special-reveal
              className="order-1 col-span-2 flex flex-col items-center px-1 py-2 text-center lg:order-2 lg:col-span-1 lg:px-2"
            >
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#D4AF6A]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#D4AF6A]">
                  {SPECIAL_EDITION_CONTENT.eyebrow}
                </span>
                <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#D4AF6A]" />
              </div>

              <h2 className="mt-4 font-serif text-2xl font-medium uppercase leading-[1.18] tracking-[0.06em] text-[#F6F7F9] sm:text-3xl lg:text-[2.15rem]">
                {SPECIAL_EDITION_CONTENT.title}
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-[1.82] text-[#B8BFC9] sm:text-[0.95rem]">
                {SPECIAL_EDITION_CONTENT.paragraphs.map((text, idx) => (
                  <p key={idx}>{text}</p>
                ))}
              </div>

              <div className="mt-6 border-y border-white/10 py-4">
                <p className="font-serif text-xl font-medium leading-snug text-[#F5F6F8] sm:text-2xl">
                  {SPECIAL_EDITION_CONTENT.coupletTop}
                  <br />
                  <span className="text-[#E8CF89]">
                    {SPECIAL_EDITION_CONTENT.coupletBottom}
                  </span>
                </p>
              </div>

              <p className="mt-5 font-serif text-lg italic tracking-[0.02em] text-[#E5C77B] sm:text-xl">
                {SPECIAL_EDITION_CONTENT.closingLine}
              </p>

              <Link
                href={SPECIAL_EDITION_CONTENT.ctaHref}
                onClick={() =>
                  queueSectionScroll(SPECIAL_EDITION_CONTENT.ctaTargetSection)
                }
                className="liquid-glass-gold-cta group mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FCF0CA]"
              >
                <span>{SPECIAL_EDITION_CONTENT.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Foto Destra */}
            <div data-special-reveal className="order-3">
              <div className="group relative overflow-hidden rounded-[22px] border border-white/14 bg-[#07080A] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={SPECIAL_EDITION_CONTENT.rightImage.src}
                    alt={SPECIAL_EDITION_CONTENT.rightImage.alt}
                    width={SPECIAL_EDITION_CONTENT.rightImage.width}
                    height={SPECIAL_EDITION_CONTENT.rightImage.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/14"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
