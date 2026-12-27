import type { Metadata } from "next";
import { ChiSiamoClient } from "@/components/ChiSiamoClient";
import { readCatalog } from "@/lib/storage";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Chi Siamo — Angelo Pica | Maison PICA",
  description:
    "PICA nasce dalla visione di Angelo Pica, dalle sue origini Napoletane, dalla passione per l'arte, per l'eleganza e per l'orologeria. Il tempo è una forma d'arte.",
};

export default async function ChiSiamoPage() {
  const catalog = await readCatalog();
  return <ChiSiamoClient settings={catalog.settings} />;
}
