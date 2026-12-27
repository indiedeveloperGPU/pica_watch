import { z } from "zod";
import { WATCH_COLLECTIONS, WATCH_STATUSES } from "@/types/catalog";

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
const safeImageKeyRegex = /^watches\/[a-zA-Z0-9._-]+\.(webp|jpg|jpeg|png)$/;

export const watchStatusSchema = z.enum(WATCH_STATUSES);
export const watchCollectionSchema = z.enum(WATCH_COLLECTIONS);

export const watchSpecsSchema = z
  .object({
    cassa: z.string().trim().max(120).optional(),
    quadrante: z.string().trim().max(120).optional(),
    cinturino: z.string().trim().max(120).optional(),
    movimento: z.string().trim().max(120).optional(),
  })
  .optional();

export const watchItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  modelName: z.string().trim().min(1, "Il nome del modello è obbligatorio").max(120),
  dialName: z.string().trim().max(120).default(""),
  description: z.string().trim().max(800).default(""),
  price: z.string().trim().max(48).default(""),
  paypalUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
      "Inserisci un link PayPal valido (https://...)"
    )
    .optional(),
  collection: watchCollectionSchema.default("classica"),
  status: watchStatusSchema,
  accentColor: z
    .string()
    .trim()
    .regex(hexColorRegex, "Inserisci un colore esadecimale valido (es. #D4AF6A)"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "L'immagine dell'orologio è obbligatoria")
    .max(1000)
    .refine(
      (val) =>
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("/demo/") ||
        val.startsWith("/watches/") ||
        val.startsWith("/editorial/") ||
        val.startsWith("/api/local-media/"),
      "URL immagine non valido"
    ),
  imageKey: z
    .string()
    .trim()
    .regex(safeImageKeyRegex, "Chiave oggetto non valida")
    .optional(),
  featuredInHero: z.boolean(),
  visible: z.boolean(),
  order: z.number().int().min(0).max(10000),
  specs: watchSpecsSchema,
  createdAt: z.string().trim().min(1).max(64),
  updatedAt: z.string().trim().min(1).max(64),
});

export const siteSettingsSchema = z.object({
  heroPayoff: z.string().trim().min(1).max(160),
  heroSubtitle: z.string().trim().max(1200).default(""),
  whatsappNumber: z.string().trim().max(64).default(""),
  phone: z.string().trim().max(64).default(""),
  email: z
    .string()
    .trim()
    .max(120)
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Inserisci un indirizzo email valido"
    ),
  instagramUrl: z
    .string()
    .trim()
    .max(240)
    .refine(
      (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
      "Inserisci un URL valido (https://...)"
    )
    .default(""),
});

export const catalogDataSchema = z.object({
  version: z.number().int().min(1).default(1),
  updatedAt: z.string().trim().min(1).max(64),
  settings: siteSettingsSchema,
  watches: z.array(watchItemSchema).max(200),
});

export const presignRequestSchema = z.object({
  contentType: z.literal("image/webp"),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024, "L'immagine compressa supera il limite di 5 MB"),
});

export const deleteImageSchema = z.object({
  key: z.string().trim().regex(safeImageKeyRegex, "Chiave file non valida"),
});

export const deleteWatchSchema = z.object({
  watchId: z.string().trim().min(1).max(80),
});

export const loginRequestSchema = z.object({
  password: z.string().min(1, "Inserisci la password").max(256),
});

export function isValidImageKey(key: string): boolean {
  return safeImageKeyRegex.test(key);
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsappUrl(rawNumber: string, message: string): string {
  const digits = sanitizeWhatsappNumber(rawNumber);
  const encoded = encodeURIComponent(message);
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function formatPriceDisplay(price: string): string {
  const trimmed = price.trim();
  return trimmed.length > 0 ? trimmed : "Su richiesta";
}
