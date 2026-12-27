const ALLOWED_INPUT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 MB sorgente
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024; // 5 MB WebP compresso
const MAX_LONG_EDGE_PX = 1200;
const WEBP_QUALITY = 0.88;

export interface CompressedImageResult {
  blob: Blob;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  previewUrl: string;
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Impossibile decodificare l'immagine selezionata."));
    };
    img.src = objectUrl;
  });
}

/**
 * Comprime e converte un'immagine direttamente nel browser in formato image/webp
 * (qualità 0.88, lato lungo max 1200px) prima dell'upload diretto su Cloudflare R2.
 */
export async function compressImageToWebP(
  file: File
): Promise<CompressedImageResult> {
  if (!ALLOWED_INPUT_TYPES.has(file.type)) {
    throw new Error(
      "Formato non supportato. Usa un'immagine JPG, PNG, WebP o AVIF."
    );
  }

  if (file.size === 0 || file.size > MAX_INPUT_BYTES) {
    throw new Error("Il file selezionato supera il limite massimo di 20 MB.");
  }

  const img = await loadHtmlImage(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error("Dimensioni immagine non valide.");
  }

  const longEdge = Math.max(srcWidth, srcHeight);
  const scale = longEdge > MAX_LONG_EDGE_PX ? MAX_LONG_EDGE_PX / longEdge : 1;
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D non disponibile nel browser.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), "image/webp", WEBP_QUALITY);
  });

  if (!blob) {
    throw new Error(
      "Il browser non supporta la conversione in WebP. Usa Chrome, Safari o Edge recente."
    );
  }

  if (blob.type !== "image/webp") {
    throw new Error("Conversione WebP non riuscita sul browser corrente.");
  }

  if (blob.size > MAX_OUTPUT_BYTES) {
    throw new Error("L'immagine compressa supera comunque i 5 MB.");
  }

  const previewUrl = URL.createObjectURL(blob);

  return {
    blob,
    width: targetWidth,
    height: targetHeight,
    originalBytes: file.size,
    compressedBytes: blob.size,
    previewUrl,
  };
}

/**
 * Invia il Blob WebP direttamente all'URL Presigned Cloudflare R2 via PUT
 * riportando la percentuale di avanzamento in tempo reale.
 */
export function uploadBlobWithProgress(
  uploadUrl: string,
  blob: Blob,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.setRequestHeader("Content-Type", "image/webp");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(
          new Error(
            `Upload non riuscito (HTTP ${xhr.status}). Verifica le regole CORS del bucket R2.`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Errore di rete durante l'upload diretto. Verifica la connessione o le impostazioni CORS R2."
        )
      );
    };

    xhr.send(blob);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
