import { ShowcaseClient } from "@/components/ShowcaseClient";
import { readCatalog } from "@/lib/storage";

// ISR + revalidazione immediata via revalidatePath('/') ad ogni salvataggio da /admin
export const revalidate = 3600;

export default async function HomePage() {
  const catalog = await readCatalog();
  return <ShowcaseClient catalog={catalog} />;
}
