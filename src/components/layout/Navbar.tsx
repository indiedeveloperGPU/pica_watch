"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, X } from "lucide-react";
import { PicaLogo } from "@/components/brand/PicaLogo";
import { CONTACTS_CONTENT } from "@/content/contacts";
import { queueSectionScroll } from "@/hooks/useSmoothScroll";
import { buildWhatsappUrl } from "@/lib/validation";

export type PublicRoutePath = "/" | "/collezione" | "/chi-siamo";

interface NavbarProps {
  whatsappNumber: string;
  activePath?: PublicRoutePath;
  onNavigate?: (sectionId: string) => void;
}

export function Navbar({
  whatsappNumber,
  activePath = "/",
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const conciergeHref = buildWhatsappUrl(
    whatsappNumber,
    CONTACTS_CONTENT.navbarWhatsappMessage
  );

  const isHome = activePath === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Navigazione principale PICA"
          className="liquid-glass-pill flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6"
        >
          {isHome ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate?.("top");
              }}
              className="group flex cursor-pointer items-center gap-3 focus:outline-none"
              aria-label="PICA — Torna in cima"
            >
              <PicaLogo
                size={28}
                variant="gold"
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-serif text-lg font-medium uppercase tracking-[0.34em] text-[#F4F5F7] transition-colors group-hover:text-[#E5C77B] sm:text-xl">
                PICA
              </span>
            </button>
          ) : (
            <Link
              href="/"
              className="group flex items-center gap-3 focus:outline-none"
              aria-label="PICA — Torna alla Vetrina"
            >
              <PicaLogo
                size={28}
                variant="gold"
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-serif text-lg font-medium uppercase tracking-[0.34em] text-[#F4F5F7] transition-colors group-hover:text-[#E5C77B] sm:text-xl">
                PICA
              </span>
            </Link>
          )}

          {/* Desktop links */}
          <div className="hidden items-center gap-7 md:flex">
            {isHome ? (
              <button
                type="button"
                onClick={() => onNavigate?.("maison")}
                className="cursor-pointer text-xs font-medium uppercase tracking-[0.22em] text-[#C9CFD8] transition-colors duration-200 hover:text-[#E5C77B]"
              >
                Maison
              </button>
            ) : (
              <Link
                href="/"
                onClick={() => queueSectionScroll("maison")}
                className="text-xs font-medium uppercase tracking-[0.22em] text-[#C9CFD8] transition-colors duration-200 hover:text-[#E5C77B]"
              >
                Maison
              </Link>
            )}

            <Link
              href="/collezione"
              aria-current={activePath === "/collezione" ? "page" : undefined}
              className={`text-xs font-medium uppercase tracking-[0.22em] transition-colors duration-200 ${
                activePath === "/collezione"
                  ? "text-[#E5C77B]"
                  : "text-[#C9CFD8] hover:text-[#E5C77B]"
              }`}
            >
              Collezione
            </Link>

            <Link
              href="/chi-siamo"
              aria-current={activePath === "/chi-siamo" ? "page" : undefined}
              className={`text-xs font-medium uppercase tracking-[0.22em] transition-colors duration-200 ${
                activePath === "/chi-siamo"
                  ? "text-[#E5C77B]"
                  : "text-[#C9CFD8] hover:text-[#E5C77B]"
              }`}
            >
              Chi Siamo
            </Link>

            <button
              type="button"
              onClick={() => onNavigate?.("contatti")}
              className="cursor-pointer text-xs font-medium uppercase tracking-[0.22em] text-[#C9CFD8] transition-colors duration-200 hover:text-[#E5C77B]"
            >
              Contatti
            </button>
          </div>

          {/* Right CTA & Mobile menu toggle */}
          <div className="flex items-center gap-2.5">
            <a
              href={conciergeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-gold-cta inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium tracking-[0.12em] text-[#F7E7BA] sm:px-4"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#E5C77B]" />
              <span className="hidden sm:inline">Concierge WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Chiudi menu" : "Apri menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#C9CFD8] transition-colors hover:border-[#D4AF6A]/40 hover:text-white md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile dropdown */}
        {mobileOpen ? (
          <div className="liquid-glass mt-2.5 rounded-3xl p-4 md:hidden">
            <div className="flex flex-col gap-1">
              {isHome ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigate?.("maison");
                  }}
                  className="rounded-2xl px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.24em] text-[#C9CFD8] transition-colors hover:bg-white/5 hover:text-[#E5C77B]"
                >
                  Maison
                </button>
              ) : (
                <Link
                  href="/"
                  onClick={() => {
                    setMobileOpen(false);
                    queueSectionScroll("maison");
                  }}
                  className="rounded-2xl px-4 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[#C9CFD8] transition-colors hover:bg-white/5 hover:text-[#E5C77B]"
                >
                  Maison
                </Link>
              )}

              <Link
                href="/collezione"
                onClick={() => setMobileOpen(false)}
                className={`rounded-2xl px-4 py-3 text-xs font-medium uppercase tracking-[0.24em] transition-colors hover:bg-white/5 ${
                  activePath === "/collezione"
                    ? "bg-[#D4AF6A]/10 text-[#E5C77B]"
                    : "text-[#C9CFD8] hover:text-[#E5C77B]"
                }`}
              >
                Collezione
              </Link>

              <Link
                href="/chi-siamo"
                onClick={() => setMobileOpen(false)}
                className={`rounded-2xl px-4 py-3 text-xs font-medium uppercase tracking-[0.24em] transition-colors hover:bg-white/5 ${
                  activePath === "/chi-siamo"
                    ? "bg-[#D4AF6A]/10 text-[#E5C77B]"
                    : "text-[#C9CFD8] hover:text-[#E5C77B]"
                }`}
              >
                Chi Siamo
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate?.("contatti");
                }}
                className="rounded-2xl px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.24em] text-[#C9CFD8] transition-colors hover:bg-white/5 hover:text-[#E5C77B]"
              >
                Contatti
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
