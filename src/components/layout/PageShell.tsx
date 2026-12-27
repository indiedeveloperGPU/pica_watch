"use client";

import type { ReactNode } from "react";
import { MicroIntro } from "@/components/brand/MicroIntro";
import { MarbleBackground } from "@/components/effects/MarbleBackground";
import { ConciergeFooter } from "@/components/layout/ConciergeFooter";
import { Navbar, type PublicRoutePath } from "@/components/layout/Navbar";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import type { SiteSettings } from "@/types/catalog";

interface PageShellProps {
  settings: SiteSettings;
  activePath: PublicRoutePath;
  accentColor?: string;
  showMicroIntro?: boolean;
  scrollPaused?: boolean;
  children: ReactNode;
  overlay?: ReactNode;
}

/**
 * Shell condivisa per tutte le pagine pubbliche PICA (/, /collezione, /chi-siamo):
 * centralizza sfondo WebGL marmo, Lenis smooth scroll, Navbar e Footer Concierge.
 */
export function PageShell({
  settings,
  activePath,
  accentColor = "#D4AF6A",
  showMicroIntro = false,
  scrollPaused = false,
  children,
  overlay,
}: PageShellProps) {
  const { scrollToSection } = useSmoothScroll({ paused: scrollPaused });

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <MarbleBackground accentColor={accentColor} />
      {showMicroIntro ? <MicroIntro /> : null}

      <Navbar
        whatsappNumber={settings.whatsappNumber}
        activePath={activePath}
        onNavigate={scrollToSection}
      />

      <main className="relative z-10">
        {children}
        <ConciergeFooter settings={settings} />
      </main>

      {overlay}
    </div>
  );
}
