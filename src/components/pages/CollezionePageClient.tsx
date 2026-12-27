"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GallerySection } from "@/components/sections/collezione/GallerySection";
import { QuickViewModal } from "@/components/sections/collezione/QuickViewModal";
import { ShippingWarrantySection } from "@/components/sections/collezione/ShippingWarrantySection";
import { COLLEZIONE_CONTENT } from "@/content/collezione";
import type { CatalogData, WatchItem } from "@/types/catalog";

interface CollezionePageClientProps {
  catalog: CatalogData;
}

export function CollezionePageClient({ catalog }: CollezionePageClientProps) {
  const visibleWatches = useMemo(
    () =>
      catalog.watches
        .filter((w) => w.visible)
        .sort((a, b) => a.order - b.order),
    [catalog.watches]
  );

  const [selectedWatch, setSelectedWatch] = useState<WatchItem | null>(null);

  const handleCloseModal = useCallback(() => {
    setSelectedWatch(null);
  }, []);

  return (
    <PageShell
      settings={catalog.settings}
      activePath="/collezione"
      accentColor={selectedWatch?.accentColor || "#D4AF6A"}
      scrollPaused={selectedWatch !== null}
      overlay={
        <QuickViewModal
          watch={selectedWatch}
          settings={catalog.settings}
          onClose={handleCloseModal}
        />
      }
    >
      <div className="pt-24 sm:pt-28">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#A4ABB7] transition-colors hover:text-[#E5C77B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {COLLEZIONE_CONTENT.backLabel}
            </Link>
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D4AF6A]">
              {COLLEZIONE_CONTENT.breadcrumbLabel}
            </span>
          </div>
        </div>

        <GallerySection
          watches={visibleWatches}
          onSelectWatch={setSelectedWatch}
        />

        <ShippingWarrantySection />
      </div>
    </PageShell>
  );
}
