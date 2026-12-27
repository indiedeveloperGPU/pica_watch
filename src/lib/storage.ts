import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DEFAULT_CATALOG } from "@/lib/default-catalog";
import { catalogDataSchema, isValidImageKey } from "@/lib/validation";
import type { CatalogData, PresignResponse, StorageMode } from "@/types/catalog";

const CATALOG_KEY = "catalog.json";
const LOCAL_STORAGE_ROOT = path.join(process.cwd(), ".local-storage");
const LOCAL_CATALOG_PATH = path.join(LOCAL_STORAGE_ROOT, "catalog.local.json");
const LOCAL_UPLOADS_DIR = path.join(LOCAL_STORAGE_ROOT, "uploads");

let cachedS3Client: S3Client | null = null;

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  const publicBaseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim()?.replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicBaseUrl) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function isR2Configured(): boolean {
  return getR2Config() !== null;
}

export function getStorageMode(): StorageMode {
  return isR2Configured() ? "r2" : "local";
}

function getS3Client(cfg: R2Config): S3Client {
  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      region: "auto",
      endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
  }
  return cachedS3Client;
}

function sortWatches(data: CatalogData): CatalogData {
  return {
    ...data,
    watches: [...data.watches].sort((a, b) => a.order - b.order),
  };
}

export async function readCatalog(): Promise<CatalogData> {
  const r2 = getR2Config();

  if (r2) {
    try {
      const s3 = getS3Client(r2);
      const response = await s3.send(
        new GetObjectCommand({
          Bucket: r2.bucketName,
          Key: CATALOG_KEY,
        })
      );
      const bodyText = await response.Body?.transformToString("utf-8");
      if (!bodyText) {
        return sortWatches(DEFAULT_CATALOG);
      }
      const parsed = catalogDataSchema.safeParse(JSON.parse(bodyText));
      if (!parsed.success) {
        console.error("[PICA] catalog.json non valido su R2:", parsed.error.flatten());
        return sortWatches(DEFAULT_CATALOG);
      }
      return sortWatches(parsed.data);
    } catch (error: unknown) {
      const code =
        typeof error === "object" && error !== null && "name" in error
          ? String((error as { name: unknown }).name)
          : "";
      if (code === "NoSuchKey") {
        return sortWatches(DEFAULT_CATALOG);
      }
      console.error("[PICA] Errore lettura catalog.json da R2:", error);
      return sortWatches(DEFAULT_CATALOG);
    }
  }

  // Modalità Fallback Locale (sviluppo / ambiente senza variabili R2)
  try {
    const raw = await fs.readFile(LOCAL_CATALOG_PATH, "utf-8");
    const parsed = catalogDataSchema.safeParse(JSON.parse(raw));
    if (parsed.success) {
      return sortWatches(parsed.data);
    }
  } catch {
    // Prima esecuzione locale: restituisce catalogo dimostrativo
  }

  return sortWatches(DEFAULT_CATALOG);
}

export async function writeCatalog(catalog: CatalogData): Promise<CatalogData> {
  const normalized: CatalogData = {
    ...catalog,
    version: catalog.version || 1,
    updatedAt: new Date().toISOString(),
    watches: catalog.watches.map((watch, index) => ({
      ...watch,
      order: index,
    })),
  };

  const validated = catalogDataSchema.parse(normalized);
  const serialized = JSON.stringify(validated, null, 2);

  const r2 = getR2Config();
  if (r2) {
    const s3 = getS3Client(r2);
    await s3.send(
      new PutObjectCommand({
        Bucket: r2.bucketName,
        Key: CATALOG_KEY,
        Body: serialized,
        ContentType: "application/json; charset=utf-8",
        CacheControl: "no-cache, no-store, must-revalidate",
      })
    );
    return validated;
  }

  // Fallback Locale
  await fs.mkdir(LOCAL_STORAGE_ROOT, { recursive: true });
  await fs.writeFile(LOCAL_CATALOG_PATH, serialized, "utf-8");
  return validated;
}

export async function createPresignedUpload(): Promise<PresignResponse> {
  const randomSuffix = crypto.randomBytes(6).toString("hex");
  const key = `watches/${Date.now()}-${randomSuffix}.webp`;

  const r2 = getR2Config();
  if (r2) {
    const s3 = getS3Client(r2);
    const command = new PutObjectCommand({
      Bucket: r2.bucketName,
      Key: key,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 });
    return {
      uploadUrl,
      publicUrl: `${r2.publicBaseUrl}/${key}`,
      key,
      mode: "r2",
      expiresIn: 60,
    };
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "Cloudflare R2 non configurato su Vercel. Imposta le variabili R2_* prima di caricare immagini."
    );
  }

  return {
    uploadUrl: `/api/admin/local-upload?key=${encodeURIComponent(key)}`,
    publicUrl: `/api/local-media/${key}`,
    key,
    mode: "local",
    expiresIn: 60,
  };
}

export async function saveLocalUpload(key: string, buffer: Buffer): Promise<void> {
  if (!isValidImageKey(key)) {
    throw new Error("Chiave immagine non valida");
  }
  const filename = path.basename(key);
  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOADS_DIR, filename), buffer);
}

export async function readLocalUpload(key: string): Promise<Buffer | null> {
  if (!isValidImageKey(key)) {
    return null;
  }
  const filename = path.basename(key);
  try {
    return await fs.readFile(path.join(LOCAL_UPLOADS_DIR, filename));
  } catch {
    return null;
  }
}

export async function deleteStoredImage(key: string | undefined): Promise<void> {
  if (!key || !isValidImageKey(key)) {
    return;
  }

  const r2 = getR2Config();
  if (r2) {
    const s3 = getS3Client(r2);
    await s3.send(
      new DeleteObjectCommand({
        Bucket: r2.bucketName,
        Key: key,
      })
    );
    return;
  }

  // Fallback locale
  const filename = path.basename(key);
  try {
    await fs.unlink(path.join(LOCAL_UPLOADS_DIR, filename));
  } catch {
    // File già assente
  }
}
