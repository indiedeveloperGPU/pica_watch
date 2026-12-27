"use client";

import { ShieldCheck, Truck } from "lucide-react";

export function ShippingWarrantySection() {
  return (
    <section
      id="spedizione-garanzia"
      className="relative z-10 scroll-mt-24 px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-6 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-64 w-64 rounded-full bg-[#D4AF6A]/14 blur-3xl"
          />

          <div className="relative z-10">
            <div className="mb-8 max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                  SPEDIZIONE E GARANZIA
                </span>
              </div>
              <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F6F7F9] sm:text-4xl lg:text-[2.65rem]">
                La qualità PICA, con la sicurezza che meriti.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
              {/* Card 1: Spedizione Gratuita */}
              <article className="flex flex-col justify-between rounded-[26px] border border-white/12 bg-white/[0.03] p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF6A]/35 bg-[#D4AF6A]/12 text-[#E5C77B]">
                      <Truck className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                      I
                    </span>
                  </div>

                  <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E5C77B]">
                    SPEDIZIONE GRATUITA
                  </h3>

                  <div className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#B8BFC9]">
                    <p>
                      Preparazione e affidamento al corriere entro 1 giorno
                      lavorativo, salvo imprevisti.
                    </p>
                    <p className="text-[#9AA1AE]">
                      I tempi di consegna variano in base al corriere e alla
                      destinazione.
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-px w-12 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
              </article>

              {/* Card 2: Garanzia 2 Anni */}
              <article className="flex flex-col justify-between rounded-[26px] border border-white/12 bg-white/[0.03] p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF6A]/35 bg-[#D4AF6A]/12 text-[#E5C77B]">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-lg tracking-[0.2em] text-[#7E8591]">
                      II
                    </span>
                  </div>

                  <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-[#E5C77B]">
                    GARANZIA 2 ANNI
                  </h3>

                  <p className="mt-3.5 text-sm leading-relaxed text-[#B8BFC9]">
                    Ogni orologio PICA è coperto dalla garanzia legale di
                    conformità di 24 mesi, secondo la normativa vigente.
                  </p>
                </div>

                <div className="mt-6 h-px w-12 bg-gradient-to-r from-[#D4AF6A]/60 to-transparent" />
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
