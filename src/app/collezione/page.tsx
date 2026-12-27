import type { Metadata } from "next";
import { CollezioneClient } from "@/components/CollezioneClient";
import { readCatalog } from "@/lib/storage";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Collezione — Maison PICA | Orologi Rettangolari & Quadranti d'Autore",
  description:
    "Esplora l'intera collezione di orologi rettangolari PICA: quadranti d'autore, cassa in acciaio finitura oro, pelle selezionata e consulenza privata diretta.",
};

export default async function CollezionePage() {
  const catalog = await readCatalog();
  return <CollezioneClient catalog={catalog} />;
}
