import { HomePageClient } from "@/components/pages/HomePageClient";
import { readCatalog } from "@/lib/storage";

// ISR + revalidazione immediata via revalidateCatalogRoutes() ad ogni salvataggio da /admin
export const revalidate = 3600;

export default async function HomePage() {
  const catalog = await readCatalog();
  return <HomePageClient catalog={catalog} />;
}
