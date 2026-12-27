"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ELEGANCE_CONTENT } from "@/content/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export function EleganceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useScrollReveal(sectionRef, "[data-elegance-reveal]", { stagger: 0.12 });

  return (
    <section
      id="eleganza"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-6 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#D4AF6A]/18 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
            {/* Testo Editoriale a Sinistra */}
            <div data-elegance-reveal className="lg:col-span-6">
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                  {ELEGANCE_CONTENT.eyebrow}
                </span>
              </div>

              <h2 className="font-serif text-3xl font-medium leading-[1.12] tracking-[-0.01em] text-[#F6F7F9] sm:text-4xl lg:text-[2.85rem]">
                {ELEGANCE_CONTENT.title}
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-[1.82] text-[#B8BFC9] sm:text-[0.98rem]">
                {ELEGANCE_CONTENT.paragraphs.map((text, idx) => (
                  <p key={idx}>{text}</p>
                ))}
                <p className="font-serif text-lg italic leading-relaxed text-[#E8CF89] sm:text-[1.22rem]">
                  {ELEGANCE_CONTENT.closingLine}
                </p>
              </div>

              <div className="mt-7 flex items-center gap-4 pt-2">
                <span className="h-px w-12 bg-gradient-to-r from-[#D4AF6A]/70 to-transparent" />
                <Link
                  href={ELEGANCE_CONTENT.ctaHref}
                  className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#E5C77B] transition-colors hover:text-[#FFF2CC]"
                >
                  <span>{ELEGANCE_CONTENT.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            {/* Fotografia Editoriale a Destra */}
            <div
              data-elegance-reveal
              className="flex justify-center lg:col-span-6 lg:justify-end"
            >
              <div className="group relative w-full max-w-[460px] overflow-hidden rounded-[26px] border border-white/14 bg-[#07080A] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)]">
                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src={ELEGANCE_CONTENT.image.src}
                    alt={ELEGANCE_CONTENT.image.alt}
                    width={ELEGANCE_CONTENT.image.width}
                    height={ELEGANCE_CONTENT.image.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-inset ring-white/15"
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
