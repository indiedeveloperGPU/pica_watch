"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { GallerySection } from "@/components/GallerySection";
import { ConciergeFooter } from "@/components/MaisonFooterSection";
import { MarbleBackground } from "@/components/MarbleBackground";
import { Navbar } from "@/components/Navbar";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ShippingWarrantySection } from "@/components/ShippingWarrantySection";
import type { CatalogData, WatchItem } from "@/types/catalog";

gsap.registerPlugin(ScrollTrigger);

interface CollezioneClientProps {
  catalog: CatalogData;
}

export function CollezioneClient({ catalog }: CollezioneClientProps) {
  const visibleWatches = useMemo(
    () =>
      catalog.watches
        .filter((w) => w.visible)
        .sort((a, b) => a.order - b.order),
    [catalog.watches]
  );

  const [selectedWatch, setSelectedWatch] = useState<WatchItem | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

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

  const activeAccent = selectedWatch?.accentColor || "#D4AF6A";

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <MarbleBackground accentColor={activeAccent} />

      <Navbar
        whatsappNumber={catalog.settings.whatsappNumber}
        activePath="/collezione"
        onNavigate={scrollToSection}
      />

      <main className="relative z-10 pt-24 sm:pt-28">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#A4ABB7] transition-colors hover:text-[#E5C77B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Torna alla Home
            </Link>
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D4AF6A]">
              Catalogo Ufficiale
            </span>
          </div>
        </div>

        {/* Galleria completa interattiva 3D */}
        <GallerySection
          watches={visibleWatches}
          onSelectWatch={setSelectedWatch}
        />

        <ShippingWarrantySection />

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
