import type { Metadata } from "next";
import { CollezionePageClient } from "@/components/pages/CollezionePageClient";
import { readCatalog } from "@/lib/storage";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Collezione — Maison PICA | Orologi Rettangolari & Quadranti d'Autore",
  description:
    "Esplora l'intera collezione di orologi rettangolari PICA: quadranti d'autore, cassa in acciaio finitura oro, pelle selezionata e acquisto sicuro tramite PayPal.",
};

export default async function CollezionePage() {
  const catalog = await readCatalog();
  return <CollezionePageClient catalog={catalog} />;
}
