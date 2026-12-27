import { revalidatePath } from "next/cache";

const PUBLIC_CATALOG_ROUTES = ["/", "/collezione", "/chi-siamo", "/admin"] as const;

/**
 * Invalida tutte le pagine pubbliche e la dashboard dopo ogni mutazione su catalog.json.
 */
export function revalidateCatalogRoutes(): void {
  for (const route of PUBLIC_CATALOG_ROUTES) {
    revalidatePath(route);
  }
}
