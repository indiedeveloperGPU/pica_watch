"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Instagram,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  RectangleVertical,
} from "lucide-react";
import { PicaLogo } from "@/components/PicaLogo";
import { buildWhatsappUrl } from "@/lib/validation";
import type { SiteSettings } from "@/types/catalog";

const PILLARS = [
  {
    icon: RectangleVertical,
    roman: "I",
    eyebrow: "LA FORMA",
    title: "Una geometria che appartiene alla storia.",
    body: "Il rettangolo è una delle espressioni più iconiche dell’orologeria classica. PICA ne reinterpreta le proporzioni con uno sguardo contemporaneo, italiano, essenziale.",
  },
  {
    icon: Clock,
    roman: "II",
    eyebrow: "IL MOVIMENTO",
    title: "La precisione, nascosta.",
    body: "Nel cuore di ogni PICA, un movimento al quarzo: affidabile, preciso, discreto. Una scelta tecnica al servizio di ciò che conta davvero: il tempo.",
  },
  {
    icon: Layers,
    roman: "III",
    eyebrow: "LA MATERIA",
    title: "Pelle, acciaio, proporzione.",
    body: "Acciaio inossidabile e pelle selezionata definiscono ogni PICA. Materie scelte per accompagnare il tempo e valorizzare una forma costruita sull’equilibrio dei dettagli.",
  },
] as const;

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
                L&apos;Essenza della Maison
              </span>
            </div>
            <h2 className="font-serif text-3xl font-medium tracking-[-0.01em] text-[#F5F6F8] sm:text-5xl">
              Rigore geometrico, luce sul polso.
            </h2>
          </div>

          <Link
            href="/chi-siamo"
            className="liquid-glass-pill group inline-flex w-fit items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F2DC9F] transition-colors hover:border-[#D4AF6A]/55 hover:text-[#FFF3CF]"
          >
            <span>La storia di Angelo Pica</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#E5C77B] transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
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

interface ConciergeFooterProps {
  settings: SiteSettings;
}

export function ConciergeFooter({ settings }: ConciergeFooterProps) {
  const whatsappHref = buildWhatsappUrl(
    settings.whatsappNumber,
    "Buongiorno Maison PICA, desidero entrare in contatto per informazioni o collaborazioni."
  );
  const phoneHref = settings.phone
    ? `tel:${settings.phone.replace(/[^\d+]/g, "")}`
    : null;

  return (
    <footer
      id="contatti"
      className="relative z-10 scroll-mt-24 px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pb-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="liquid-glass relative overflow-hidden rounded-[34px] p-7 sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-[#D4AF6A]/14 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Colonna Sinistra: Copy Ufficiale Contatti */}
            <div className="lg:col-span-7">
              <div className="mb-5 flex items-center gap-3.5">
                <PicaLogo size={34} variant="gold" />
                <div className="inline-flex items-center gap-3">
                  <span className="h-px w-7 bg-gradient-to-r from-[#D4AF6A] to-transparent" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D4AF6A]">
                    ENTRIAMO IN CONTATTO
                  </span>
                </div>
              </div>

              <h2 className="font-serif text-3xl font-medium leading-[1.12] tracking-[-0.01em] text-[#F6F7F9] sm:text-4xl lg:text-[2.75rem]">
                PICA è un progetto in evoluzione.
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-[1.82] text-[#B8BFC9] sm:text-[0.96rem]">
                <p>
                  Per informazioni sulla collezione, disponibilità e acquisti, è
                  possibile contattarci direttamente.
                </p>
                <p>
                  Siamo inoltre interessati a conoscere boutique, rivenditori,
                  distributori e realtà professionali che condividano la nostra
                  visione e desiderino portare PICA verso nuovi mercati.
                </p>
                <p>
                  Valutiamo con attenzione proposte di distribuzione,
                  collaborazioni commerciali e progetti capaci di creare nuove
                  connessioni tra orologeria, design e arte contemporanea.
                </p>
              </div>
            </div>

            {/* Colonna Destra: Canali Diretti Ufficiali */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="font-serif text-xl font-medium leading-snug text-[#EFE3C2] sm:text-[1.35rem]">
                  Per informazioni, collaborazioni e opportunità commerciali:
                </p>

                <div className="mt-5 space-y-3">
                  {settings.email ? (
                    <a
                      href={`mailto:${settings.email}`}
                      className="group flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5 transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.055]"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#E5C77B]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8E95A2]">
                          E-Mail
                        </span>
                        <span className="mt-0.5 block truncate text-sm font-medium text-[#F4F5F7] transition-colors group-hover:text-[#F6E2A4]">
                          {settings.email}
                        </span>
                      </div>
                    </a>
                  ) : null}

                  {phoneHref && settings.phone ? (
                    <a
                      href={phoneHref}
                      className="group flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5 transition-colors hover:border-[#D4AF6A]/55 hover:bg-white/[0.055]"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#E5C77B]">
                        <Phone className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8E95A2]">
                          Phone
                        </span>
                        <span className="mt-0.5 block text-sm font-medium text-[#F4F5F7] transition-colors group-hover:text-[#F6E2A4]">
                          {settings.phone}
                        </span>
                      </div>
                    </a>
                  ) : null}

                  {settings.whatsappNumber ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-glass-gold-cta group flex items-center gap-4 rounded-2xl px-4 py-3.5"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C77B]/40 bg-[#D4AF6A]/18 text-[#F6E2A4]">
                        <MessageCircle className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E5C77B]">
                          WhatsApp Direct Line
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-[#FCF0CA]">
                          {settings.whatsappNumber}
                        </span>
                      </div>
                    </a>
                  ) : null}
                </div>

                {settings.instagramUrl ? (
                  <div className="mt-4">
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs text-[#C9CFD8] transition-colors hover:border-[#D4AF6A]/50 hover:text-white"
                    >
                      <Instagram className="h-3.5 w-3.5 text-[#D4AF6A]" />
                      Instagram
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="relative z-10 mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#7E8591] sm:flex-row">
            <div className="flex items-center gap-2.5">
              <PicaLogo size={16} variant="titanium" />
              <span>
                © {new Date().getFullYear()} PICA Watch. Tutti i diritti
                riservati.
              </span>
            </div>

            <div className="flex items-center gap-5">
              <Link
                href="/chi-siamo"
                className="text-[11px] uppercase tracking-[0.2em] text-[#8E95A2] transition-colors hover:text-[#D4AF6A]"
              >
                Chi Siamo
              </Link>

              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#7E8591] transition-colors hover:text-[#D4AF6A]"
              >
                <Lock className="h-3 w-3" />
                Area Riservata
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
