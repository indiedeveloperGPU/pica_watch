"use client";

import { useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import { PicaLogo } from "@/components/PicaLogo";
import { buildWhatsappUrl } from "@/lib/validation";

interface NavbarProps {
  whatsappNumber: string;
  onNavigate?: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: "collezione", label: "Collezione" },
  { id: "maison", label: "Maison" },
  { id: "contatti", label: "Contatti" },
] as const;

export function Navbar({ whatsappNumber, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const conciergeHref = buildWhatsappUrl(
    whatsappNumber,
    "Buongiorno Maison PICA, desidero ricevere una consulenza privata sulla collezione."
  );

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    setMobileOpen(false);
    if (onNavigate) {
      event.preventDefault();
      onNavigate(id);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Navigazione principale PICA"
          className="liquid-glass-pill flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6"
        >
          {/* Brand lockup */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, "top")}
            className="group flex items-center gap-3 focus:outline-none"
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
          </a>

          {/* Desktop links */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleLinkClick(e, link.id)}
                className="text-xs font-medium uppercase tracking-[0.22em] text-[#C9CFD8] transition-colors duration-200 hover:text-[#E5C77B]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right CTA & Mobile menu button */}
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
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  className="rounded-2xl px-4 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[#C9CFD8] transition-colors hover:bg-white/5 hover:text-[#E5C77B]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
