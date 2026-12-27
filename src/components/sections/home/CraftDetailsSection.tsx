"use client";

import { useRef } from "react";
import { CRAFT_DETAILS_CONTENT } from "@/content/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export function CraftDetailsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useScrollReveal(sectionRef, "[data-detail-card]", {
    duration: 0.65,
    stagger: 0.08,
  });

  return (
    <section
      id="dettagli"
      ref={sectionRef}
      className="relative z-10 scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
              {CRAFT_DETAILS_CONTENT.eyebrow}
            </span>
          </div>
          <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F6F7F9] sm:text-5xl">
            {CRAFT_DETAILS_CONTENT.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CRAFT_DETAILS_CONTENT.items.map((item) => (
            <article
              key={item.eyebrow}
              data-detail-card
              className="liquid-glass group relative flex flex-col overflow-hidden rounded-[26px] p-3.5 transition-shadow duration-300 hover:shadow-[0_26px_64px_-20px_rgba(0,0,0,0.9)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-45"
                style={{ backgroundColor: item.accent }}
              />

              <div className="relative aspect-square w-full overflow-hidden rounded-[18px] border border-white/12 bg-[#08090B]">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={375}
                  height={375}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                />
                <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.2em] text-[#E5C77B] backdrop-blur-md">
                  {item.roman}
                </span>
              </div>

              <div className="relative z-10 flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF6A]">
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-medium leading-snug text-[#F5F6F8]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#AEB5C0]">
                    {item.body}
                  </p>
                </div>

                <div className="mt-5 h-px w-10 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
