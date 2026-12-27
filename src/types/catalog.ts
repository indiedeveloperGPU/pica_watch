export const WATCH_STATUSES = [
  "Disponibile",
  "Edizione Limitata",
  "Su Richiesta",
  "Venduto",
] as const;

export type WatchStatus = (typeof WATCH_STATUSES)[number];

export interface WatchSpecs {
  cassa?: string;
  quadrante?: string;
  cinturino?: string;
  movimento?: string;
}

export const WATCH_COLLECTIONS = ["classica", "special"] as const;

export type WatchCollection = (typeof WATCH_COLLECTIONS)[number];

export interface WatchItem {
  id: string;
  modelName: string;
  dialName: string;
  description: string;
  price: string;
  paypalUrl?: string;
  collection?: WatchCollection;
  status: WatchStatus;
  accentColor: string;
  imageUrl: string;
  imageKey?: string;
  featuredInHero: boolean;
  visible: boolean;
  order: number;
  specs?: WatchSpecs;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  heroPayoff: string;
  heroSubtitle: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  instagramUrl: string;
}

export interface CatalogData {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  watches: WatchItem[];
}

export type StorageMode = "r2" | "local";

export interface PresignResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  mode: StorageMode;
  expiresIn: number;
}

export const LUXURY_ACCENT_PRESETS = [
  { name: "Smeraldo", hex: "#1E8E5A" },
  { name: "Zaffiro", hex: "#235EE0" },
  { name: "Champagne Gold", hex: "#D4AF6A" },
  { name: "Titanio", hex: "#9BA3B0" },
  { name: "Rubino", hex: "#A82B3E" },
] as const;
