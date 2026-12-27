"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CollectionBannerSection } from "@/components/CollectionBannerSection";
import { CraftDetailsSection } from "@/components/CraftDetailsSection";
import { EleganceSection } from "@/components/EleganceSection";
import { HeroDialVault } from "@/components/HeroDialVault";
import { ConciergeFooter, MaisonSection } from "@/components/MaisonFooterSection";
import { MarbleBackground } from "@/components/MarbleBackground";
import { MicroIntro } from "@/components/MicroIntro";
import { Navbar } from "@/components/Navbar";
import { QuickViewModal } from "@/components/QuickViewModal";
import { SpecialEditionSection } from "@/components/SpecialEditionSection";
import type { CatalogData, WatchItem } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface ShowcaseClientProps {
  catalog: CatalogData;
}

export function ShowcaseClient({ catalog }: ShowcaseClientProps) {
  const visibleWatches = useMemo(
    () =>
      catalog.watches
        .filter((w) => w.visible)
        .sort((a, b) => a.order - b.order),
    [catalog.watches]
  );

  const initialAccent =
    visibleWatches.find((w) => w.featuredInHero)?.accentColor ||
    visibleWatches[0]?.accentColor ||
    "#D4AF6A";

  const [activeAccent, setActiveAccent] = useState<string>(initialAccent);
  const [selectedWatch, setSelectedWatch] = useState<WatchItem | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling Lenis configurato per rispettare gesture touch native e prefers-reduced-motion
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Sospendi Lenis quando la modale Quick-View è aperta per non interferire con lo scroll interno
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedWatch) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedWatch]);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedWatch(null);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <MarbleBackground accentColor={activeAccent} />
      <MicroIntro />

      <Navbar
        whatsappNumber={catalog.settings.whatsappNumber}
        onNavigate={scrollToSection}
      />

      <main className="relative z-10">
        <HeroDialVault
          watches={visibleWatches}
          settings={catalog.settings}
          onActiveAccentChange={setActiveAccent}
          onSelectWatch={setSelectedWatch}
        />

        <MaisonSection />

        <EleganceSection />

        <CraftDetailsSection />

        <CollectionBannerSection watchCount={visibleWatches.length} />

        <SpecialEditionSection />

        <ConciergeFooter settings={catalog.settings} />
      </main>

      <QuickViewModal
        watch={selectedWatch}
        settings={catalog.settings}
        onClose={handleCloseModal}
      />
    </div>
  );
}
