"use client";

import { useCallback, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { QuickViewModal } from "@/components/sections/collezione/QuickViewModal";
import { CollectionBannerSection } from "@/components/sections/home/CollectionBannerSection";
import { CraftDetailsSection } from "@/components/sections/home/CraftDetailsSection";
import { EleganceSection } from "@/components/sections/home/EleganceSection";
import { HeroDialVault } from "@/components/sections/home/HeroDialVault";
import { MaisonSection } from "@/components/sections/home/MaisonSection";
import { SpecialEditionSection } from "@/components/sections/home/SpecialEditionSection";
import type { CatalogData, WatchItem } from "@/types/catalog";

interface HomePageClientProps {
  catalog: CatalogData;
}

export function HomePageClient({ catalog }: HomePageClientProps) {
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

  const handleCloseModal = useCallback(() => {
    setSelectedWatch(null);
  }, []);

  return (
    <PageShell
      settings={catalog.settings}
      activePath="/"
      accentColor={activeAccent}
      showMicroIntro
      scrollPaused={selectedWatch !== null}
      overlay={
        <QuickViewModal
          watch={selectedWatch}
          settings={catalog.settings}
          onClose={handleCloseModal}
        />
      }
    >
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
    </PageShell>
  );
}
