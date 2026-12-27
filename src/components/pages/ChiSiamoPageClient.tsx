"use client";

import { PageShell } from "@/components/layout/PageShell";
import { ChiSiamoStory } from "@/components/sections/chi-siamo/ChiSiamoStory";
import type { SiteSettings } from "@/types/catalog";

interface ChiSiamoPageClientProps {
  settings: SiteSettings;
}

export function ChiSiamoPageClient({ settings }: ChiSiamoPageClientProps) {
  return (
    <PageShell settings={settings} activePath="/chi-siamo" accentColor="#D4AF6A">
      <ChiSiamoStory settings={settings} />
    </PageShell>
  );
}
